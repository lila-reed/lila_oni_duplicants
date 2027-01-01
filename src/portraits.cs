using System;
using System.Collections.Generic;
using System.Reflection;
using System.Runtime.CompilerServices;
using HarmonyLib;
using UnityEngine;
using UnityEngine.UI;

namespace Lila.OniDuplicants
{
    internal static class Portraits
    {
        private static int Code(Accessory hair)
        {
            if (hair?.animFile == null || hair.animFile.name != "lila_crew_kanim" ||
                !hair.Id.StartsWith("hair_", StringComparison.Ordinal) ||
                !int.TryParse(hair.Id.Substring(5), out int code) ||
                code < Crew.First || code >= Crew.First + Crew.Ids.Length) return -1;
            return code;
        }

        // CrewPortrait and DSS write overrides directly. Bind the art to the
        // actual UI controller after the native setter has finished.
        private static void Bind(KBatchedAnimController controller, Accessory hair)
        {
            if (controller == null) return;
            int code = Code(hair);
            Chibi.Apply(controller, code >= 0 ? hair : null);
        }

        private static Accessory Hair(IAssignableIdentity identity)
        {
            if (identity is MinionAssignablesProxy proxy) identity = proxy.target;
            var slots = Db.Get()?.AccessorySlots;
            if (slots == null) return null;
            if (identity is MinionIdentity minion) return minion.GetComponent<Accessorizer>()?.GetAccessory(slots.Hair);
            if (identity is StoredMinionIdentity stored) return stored.GetAccessory(slots.Hair);
            return null;
        }

        [HarmonyPatch(typeof(CrewPortrait), nameof(CrewPortrait.SetPortraitData))]
        private static class CrewPortraitBinding
        {
            private static void Postfix(IAssignableIdentity identityObject, KBatchedAnimController controller)
            {
                Bind(controller, Hair(identityObject));
            }
        }

        private sealed class StaticPortrait
        {
            internal Image Icon;
            internal float Scale;
        }

        private static readonly ConditionalWeakTable<CrewPortrait, StaticPortrait> staticPortraits =
            new ConditionalWeakTable<CrewPortrait, StaticPortrait>();

        // The stock Image shares a KAnim/UI material. A plain child Image
        // keeps the RGBA portrait intact without inheriting the anim shader.
        [HarmonyPatch(typeof(CrewPortrait), "Rebuild")]
        private static class CrewPortraitImage
        {
            private static void Postfix(CrewPortrait __instance)
            {
                var image = __instance.targetImage;
                var controller = __instance.controller;
                if (image == null || controller == null) return;
                int code = Code(Hair(__instance.identityObject));
                if (code < 0 || !Assets.Sprites.TryGetValue("dreamIcon_LILA_" + Crew.Ids[code - Crew.First], out var sprite))
                {
                    if (staticPortraits.TryGetValue(__instance, out var old))
                    {
                        old.Icon.enabled = false;
                        controller.animScale = old.Scale;
                        controller.SetDirty();
                    }
                    return;
                }
                if (!staticPortraits.TryGetValue(__instance, out var state))
                {
                    var child = new GameObject("Lila Portrait", typeof(RectTransform), typeof(CanvasRenderer), typeof(Image));
                    child.layer = image.gameObject.layer;
                    var icon = child.GetComponent<Image>();
                    icon.raycastTarget = false;
                    icon.preserveAspect = true;
                    var rect = icon.rectTransform;
                    rect.SetParent(image.rectTransform, false);
                    rect.anchorMin = new Vector2(-.10f, -.10f);
                    rect.anchorMax = new Vector2(1.10f, 1.10f);
                    rect.offsetMin = rect.offsetMax = Vector2.zero;
                    state = new StaticPortrait { Icon = icon, Scale = controller.animScale };
                    staticPortraits.Add(__instance, state);
                }
                state.Icon.enabled = true;
                state.Icon.sprite = sprite;
                state.Icon.color = new Color(1, 1, 1, Mathf.Clamp01(controller.TintColour.a));
                controller.animScale = 0;
                controller.SetDirty();
            }
        }

        [HarmonyPatch(typeof(CrewPortrait), nameof(CrewPortrait.SetAlpha))]
        private static class CrewPortraitAlpha
        {
            private static void Postfix(CrewPortrait __instance, float value)
            {
                if (staticPortraits.TryGetValue(__instance, out var state))
                    state.Icon.color = new Color(1, 1, 1, value);
            }
        }

        [HarmonyPatch(typeof(FullBodyUIMinionWidget), nameof(FullBodyUIMinionWidget.SetPortraitAnimator))]
        private static class FullBodyBinding
        {
            private static void Postfix(FullBodyUIMinionWidget __instance, IAssignableIdentity assignableIdentity)
            {
                // The default path already calls ApplyMinionPersonality.
                if (assignableIdentity == null || assignableIdentity.IsNull()) return;
                Bind(__instance.animController, Hair(assignableIdentity));
            }
        }

        // UIMinion (also used by DSS's live skin browser) normally fits a
        // 100 x 120 dupe into a square preview. Preserve the drawing's aspect
        // ratio there. Keep the original size for the next vanilla selection.
        [HarmonyPatch(typeof(UIMinion), nameof(UIMinion.SetMinion))]
        private static class PreviewAspect
        {
            private sealed class Original { internal Vector2 Size; }
            private static readonly ConditionalWeakTable<KBatchedAnimController, Original> Sizes =
                new ConditionalWeakTable<KBatchedAnimController, Original>();

            private static void Postfix(UIMinion __instance, Personality personality)
            {
                var avatar = __instance.SpawnedAvatar;
                if (avatar == null) return;
                var controller = avatar.GetComponent<KBatchedAnimController>();
                if (controller == null || controller.setScaleFromAnim) return;
                if (personality == null || !Crew.IsMember(personality))
                {
                    if (!Sizes.TryGetValue(controller, out var previous)) return;
                    controller.animOverrideSize = previous.Size;
                    Sizes.Remove(controller);
                }
                else
                {
                    var rect = avatar.GetComponent<RectTransform>();
                    if (rect == null) return;
                    if (!Sizes.TryGetValue(controller, out var original))
                    {
                        original = new Original { Size = controller.animOverrideSize };
                        Sizes.Add(controller, original);
                    }
                    var size = rect.rect.size;
                    float aspect = size.x > 0 && size.y > 0 ? size.x / size.y : 1f;
                    controller.animOverrideSize = new Vector2(aspect * original.Size.y, original.Size.y);
                }
                controller.SetDirty();
            }
        }

        private static Harmony optionalHarmony;
        private static readonly HashSet<MethodBase> patched = new HashSet<MethodBase>();

        internal static void Install(Harmony harmony)
        {
            if (optionalHarmony != null) return;
            optionalHarmony = harmony;
            AppDomain.CurrentDomain.AssemblyLoad += OnAssemblyLoad;
            foreach (var assembly in AppDomain.CurrentDomain.GetAssemblies()) PatchOptional(assembly);
        }

        private static void OnAssemblyLoad(object sender, AssemblyLoadEventArgs args) => PatchOptional(args.LoadedAssembly);

        private static void PatchOptional(Assembly assembly)
        {
            try
            {
                string name = assembly.GetName().Name;
                if (name != "SetStartDupes" && name != "DuplicantStatusBar") return;
                var dss = assembly.GetType("UtilLibs.KanimUtils", false);
                Patch(dss?.GetMethod("ApplyNewAccessories", BindingFlags.Public | BindingFlags.Static),
                    postfix: nameof(DssAccessories));
                var edits = assembly.GetType("SetStartDupes.DuplicityEditing.DuplicantEditableStats", false);
                Patch(edits?.GetMethod("Apply", BindingFlags.NonPublic | BindingFlags.Instance),
                    prefix: nameof(DssEditBefore), postfix: nameof(DssEdit));
                var dsb = assembly.GetType("DuplicantStatusBar.UI.PortraitCompositor", false);
                if (dsb == null) return;
                Patch(dsb.GetMethod("ComposePortrait", BindingFlags.Public | BindingFlags.Static), prefix: nameof(ComposePrefix));
                Patch(dsb.GetMethod("TryGetCachedPortrait", BindingFlags.NonPublic | BindingFlags.Static), prefix: nameof(CachePrefix));
                Patch(dsb.GetMethod("ClearCaches", BindingFlags.Public | BindingFlags.Static), postfix: nameof(ClearPortraits));
            }
            catch (Exception e) { Debug.LogWarning("[Lila.OniDuplicants] Portrait integration unavailable: " + e.Message); }
        }

        private static void Patch(MethodInfo original, string prefix = null, string postfix = null)
        {
            if (original == null || patched.Contains(original)) return;
            var flags = BindingFlags.NonPublic | BindingFlags.Static;
            var type = typeof(Portraits);
            optionalHarmony.Patch(original,
                prefix == null ? null : new HarmonyMethod(type.GetMethod(prefix, flags)),
                postfix == null ? null : new HarmonyMethod(type.GetMethod(postfix, flags)));
            patched.Add(original);
        }

        // DSS supplies the selected accessory IDs to its animation preview.
        private static void DssAccessories(KBatchedAnimController __0, List<KeyValuePair<string, string>> __2)
        {
            Accessory hair = null;
            if (__2 != null)
                foreach (var entry in __2)
                {
                    if (entry.Value == null || !entry.Value.StartsWith("hair_", StringComparison.Ordinal)) continue;
                    hair = Db.Get().AccessorySlots.Hair.Lookup(entry.Value);
                    break;
                }
            Bind(__0, hair);
        }

        // DSS also edits the live Accessorizer directly. Refresh the custom
        // overrides after its changes to hair and the vanilla cheek layer.
        private static void DssEditBefore(bool ___AppearancePending, out bool __state)
        {
            __state = ___AppearancePending;
        }

        private static void DssEdit(MinionAssignablesProxy __0, bool __state)
        {
            if (!__state || __0 == null) return;
            var target = __0.GetTargetGameObject();
            if (target == null) return;
            var accessories = target.GetComponent<Accessorizer>();
            if (accessories == null) return;
            // DSS only adds the slots that changed. Restore the unchanged
            // native slots before replacing the custom head and limbs.
            accessories.ApplyAccessories();
            Chibi.Apply(accessories);
        }

        private static bool ComposePrefix(object[] __args, ref Sprite __result)
        {
            if (!TryPortrait(__args[0] as MinionIdentity, __args[1], out var sprite)) return true;
            __result = sprite;
            return false;
        }

        private static bool CachePrefix(object[] __args, ref bool __result)
        {
            if (!TryPortrait(__args[0] as MinionIdentity, __args[1], out var sprite)) return true;
            __args[2] = sprite;
            __result = true;
            return false;
        }

        private static readonly Dictionary<(int, int, int, string), Sprite> portraits =
            new Dictionary<(int, int, int, string), Sprite>();
        private static bool warned;

        private static bool TryPortrait(MinionIdentity identity, object frames, out Sprite sprite)
        {
            sprite = null;
            if (identity == null || frames == null) return false;
            int code = Code(Hair(identity));
            if (code < 0) return false;
            try
            {
                var type = frames.GetType();
                int eyes = (int)type.GetField("EyeFrame").GetValue(frames);
                int mouth = (int)type.GetField("MouthFrame").GetValue(frames);
                string hat = identity.GetComponent<MinionResume>()?.CurrentHat ?? "";
                var key = (code, eyes, mouth, hat);
                if (portraits.TryGetValue(key, out sprite) && sprite != null) return true;
                sprite = Render(code, eyes, mouth, hat);
                if (sprite == null) return false;
                if (portraits.Count == 0) Debug.Log("[Lila.OniDuplicants] Status Bar portrait ready");
                portraits[key] = sprite;
                return true;
            }
            catch (Exception e)
            {
                if (!warned) Debug.LogWarning("[Lila.OniDuplicants] Status Bar portrait fallback: " + e.Message);
                warned = true;
                return false;
            }
        }

        // The Status Bar normally composes vanilla accessory images. Our head
        // and eyes are supplied by the custom KAnim build, so compose those
        // same frames in the coordinates used by art/preview.cjs.
        private static Sprite Render(int code, int eye, int mouth, string hat)
        {
            var build = Assets.GetAnim("lila_crew_kanim")?.GetData()?.build;
            if (build == null) return null;
            KAnim.Build.Symbol Part(string name) => build.GetSymbol(name + "_" + code);
            var head = Part("headshape");
            var eyes = Part("eyes");
            var lips = Part("mouth");
            var hair = Part(string.IsNullOrEmpty(hat) ? "hair" : "hat_hair");
            if (head == null || eyes == null || lips == null || hair == null) return null;
            const int size = 125;
            var pixels = new Color32[size * size];
            const float scale = size / 252f;

            // Atlas bounds are in the KAnim pin's coordinates. Translate each
            // pin to the front view and undo the eye socket's authored tilt.
            void Draw(KAnim.Build.Symbol symbol, int frame, float dx, float dy, float angle = 0f, float factor = 1f)
            {
                if (symbol == null || symbol.numFrames <= 0) return;
                frame = Mathf.Clamp(frame, 0, symbol.numFrames - 1);
                var f = symbol.GetFrame(frame);
                var ink = ReadFrame(symbol, f, out int width, out int height);
                if (ink == null) return;
                float rad = angle * Mathf.Deg2Rad, cos = Mathf.Cos(rad), sin = Mathf.Sin(rad);
                for (int y = 0; y < size; y++) for (int x = 0; x < size; x++)
                {
                    float ax = (x + .5f) / scale - 120f;
                    float ay = 164f - (y + .5f) / scale;
                    if (angle != 0f)
                    {
                        float ox = ax - 7.5f, oy = ay - 74.48f;
                        ax = 7.5f + cos * ox - sin * oy;
                        ay = 74.48f + sin * ox + cos * oy;
                    }
                    float u = ((ax - dx) / factor - f.bboxMin.x) / (f.bboxMax.x - f.bboxMin.x);
                    float v = ((ay - dy) / factor - f.bboxMin.y) / (f.bboxMax.y - f.bboxMin.y);
                    if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
                    int index = y * size + x;
                    pixels[index] = Blend(pixels[index], Sample(ink, width, height, u, v));
                }
            }

            Draw(Part("locks"), 0, 0, 121);
            Draw(head, 0, 0, 121);
            Draw(eyes, eye >= 0 && eye < eyes.numFrames ? eye : 0, 11.5f, 38.48f, 9.84f);
            Draw(lips, mouth >= 0 && mouth < lips.numFrames ? mouth : 0, 13.4f, 80.6f);
            Draw(hair, 0, 0, 0);
            // Retain a visible equipped hat when the game provides its symbol.
            if (!string.IsNullOrEmpty(hat))
            {
                var item = Db.Get().AccessorySlots.Hat.Lookup(hat);
                if (item?.symbol != null && item.symbol.numFrames > 0)
                {
                    var frame = item.symbol.GetFrame(0);
                    float w = frame.bboxMax.x - frame.bboxMin.x, h = frame.bboxMax.y - frame.bboxMin.y;
                    if (w > 0 && h > 0)
                    {
                        float fit = Mathf.Min(270f / w, 150f / h);
                        Draw(item.symbol, 0, 7f - (frame.bboxMin.x + w / 2) * fit,
                            20f - frame.bboxMax.y * fit, 0f, fit);
                    }
                }
            }
            var texture = new Texture2D(size, size, TextureFormat.RGBA32, false);
            texture.hideFlags = HideFlags.HideAndDontSave;
            texture.filterMode = FilterMode.Bilinear;
            texture.SetPixels32(pixels);
            texture.Apply(false, true);
            var sprite = Sprite.Create(texture, new Rect(0, 0, size, size), new Vector2(.5f, .5f));
            sprite.hideFlags = HideFlags.HideAndDontSave;
            return sprite;
        }

        private static Color32 Blend(Color32 dst, Color32 src)
        {
            float a = src.a / 255f, b = dst.a / 255f * (1 - a), total = a + b;
            if (total <= 0) return default;
            return new Color32((byte)((src.r * a + dst.r * b) / total),
                (byte)((src.g * a + dst.g * b) / total), (byte)((src.b * a + dst.b * b) / total),
                (byte)(255 * total));
        }

        private static Color32 Sample(Color32[] ink, int width, int height, float u, float v)
        {
            float x = u * width - .5f, y = (1f - v) * height - .5f;
            int ix = Mathf.FloorToInt(x), iy = Mathf.FloorToInt(y);
            float tx = x - ix, ty = y - iy;
            float r = 0, g = 0, b = 0, a = 0;
            for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++)
            {
                var c = ink[Mathf.Clamp(iy + j, 0, height - 1) * width + Mathf.Clamp(ix + i, 0, width - 1)];
                float weight = (i == 0 ? 1 - tx : tx) * (j == 0 ? 1 - ty : ty) * c.a;
                r += c.r * weight;
                g += c.g * weight;
                b += c.b * weight;
                a += weight;
            }
            if (a < .01f) return default;
            return new Color32((byte)(r / a), (byte)(g / a), (byte)(b / a), (byte)Mathf.Clamp(Mathf.RoundToInt(a), 0, 255));
        }

        private static readonly Dictionary<(KAnim.Build.Symbol, Vector2, Vector2), Color32[]> framesCache =
            new Dictionary<(KAnim.Build.Symbol, Vector2, Vector2), Color32[]>();

        private static Color32[] ReadFrame(KAnim.Build.Symbol symbol, KAnim.Build.SymbolFrameInstance frame,
            out int width, out int height)
        {
            var texture = symbol.build.GetTexture(0);
            var lo = Vector2.Min(frame.uvMin, frame.uvMax);
            var hi = Vector2.Max(frame.uvMin, frame.uvMax);
            width = Mathf.RoundToInt((hi.x - lo.x) * texture.width);
            height = Mathf.RoundToInt((hi.y - lo.y) * texture.height);
            if (width <= 0 || height <= 0) return null;
            var key = (symbol, lo, hi);
            if (framesCache.TryGetValue(key, out var cached)) return cached;
            var rt = RenderTexture.GetTemporary(width, height, 0, RenderTextureFormat.ARGB32);
            var previous = RenderTexture.active;
            Texture2D copy = null;
            try
            {
                Graphics.Blit(texture, rt, hi - lo, lo);
                RenderTexture.active = rt;
                copy = new Texture2D(width, height, TextureFormat.RGBA32, false);
                copy.ReadPixels(new Rect(0, 0, width, height), 0, 0);
                copy.Apply();
                var result = copy.GetPixels32();
                framesCache[key] = result;
                return result;
            }
            finally
            {
                RenderTexture.active = previous;
                RenderTexture.ReleaseTemporary(rt);
                if (copy != null) UnityEngine.Object.Destroy(copy);
            }
        }

        private static void ClearPortraits()
        {
            foreach (var sprite in portraits.Values)
            {
                if (sprite == null) continue;
                var texture = sprite.texture;
                UnityEngine.Object.Destroy(sprite);
                if (texture != null) UnityEngine.Object.Destroy(texture);
            }
            portraits.Clear();
            framesCache.Clear();
        }
    }
}
