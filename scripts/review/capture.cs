// Optional, local-only recorder. The release project compiles src/*.cs only.
// Use an isolated Lila-Review.sav with the eleven characters visible and paused.
using System;
using System.Collections;
using System.IO;
using System.Linq;
using System.Reflection;
using HarmonyLib;
using UnityEngine;

namespace Lila.ReviewCapture
{
    [HarmonyPatch(typeof(MinionIdentity), "OnSpawn")]
    internal static class Attach
    {
        internal static bool InReview => SaveGame.Instance != null &&
            Path.GetFileNameWithoutExtension(SaveLoader.GetActiveSaveFilePath()) == "Lila-Review";

        private static void Postfix(MinionIdentity __instance)
        {
            if (__instance.nameStringKey == "LILA_CHATGPT" && InReview)
                __instance.gameObject.AddComponent<Recorder>();
        }
    }

    // Keep the original clip and absolute frame. Changing these fields on the
    // paused controller avoids triggering chore events or advancing the sim.
    internal sealed class Actor
    {
        private static readonly FieldInfo Clip = AccessTools.Field(typeof(KAnimControllerBase), "curAnim");
        private static readonly FieldInfo Frame = AccessTools.Field(typeof(KAnimControllerBase), "curAnimFrameIdx");
        private readonly KAnim.Anim original;
        private readonly int index;
        private readonly bool flipped;
        internal readonly KBatchedAnimController controller;

        internal Actor(MinionIdentity identity)
        {
            controller = identity.GetComponent<KBatchedAnimController>();
            original = controller.CurrentAnim;
            index = controller.GetCurrentFrameIndex();
            flipped = controller.FlipX;
            if (original == null || index < 0 || !controller.IsVisible())
                throw new InvalidOperationException("All eleven characters must be visible with an active pose.");
        }

        internal void Show(KAnim.Anim clip, int absolute)
        {
            bool changed = controller.CurrentAnim != clip;
            Clip.SetValue(controller, clip);
            Frame.SetValue(controller, absolute);
            if (changed)
            {
                // Refresh only the MOD's visual state, never broadcast onAnimEnter.
                var type = AccessTools.TypeByName("Lila.OniDuplicants.Chibi");
                var active = AccessTools.Field(type, "Active").GetValue(null);
                object[] args = { controller, null };
                if (!(bool)active.GetType().GetMethod("TryGetValue").Invoke(active, args))
                    throw new InvalidOperationException("Character appearance is not bound.");
                AccessTools.Method(type, "UpdatePose").Invoke(args[1], new object[] { HashedString.Invalid });
            }
            controller.GetComponent<SymbolOverrideController>().MarkDirty();
            controller.SetDirty();
        }

        internal void Restore()
        {
            if (controller == null) return;
            controller.GetBatchInstanceData().ClearOverrideTransformMatrix();
            controller.FlipX = flipped;
            Show(original, index);
        }
    }

    public sealed class Recorder : MonoBehaviour
    {
        private const int Width = 1600, Height = 1200;
        private static readonly string Root = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Lila.OniDuplicants", "review");
        private static readonly string[] Order =
            "CHATGPT CLAUDE DEEPSEEK GEMINI GLM GROK HUNYUAN KIMI MINIMAX QWEN SEED".Split(' ');
        private Actor[] actors;
        private RenderTexture target;
        private Texture2D pixels;

        private IEnumerator Start()
        {
            string request = Path.Combine(Root, "request.txt");
            while (Attach.InReview)
            {
                yield return new WaitForSecondsRealtime(.5f);
                if (SpeedControlScreen.Instance == null || !SpeedControlScreen.Instance.IsPaused ||
                    !File.Exists(request)) continue;
                // The request is a list of clip names and frame indices, never paths.
                var lines = File.ReadAllLines(request);
                File.Delete(request);
                try
                {
                    var live = Components.LiveMinionIdentities.Items;
                    actors = Order.Select(id => new Actor(live.Single(m => m.nameStringKey == "LILA_" + id))).ToArray();
                    target = new RenderTexture(Width, Height, 24, RenderTextureFormat.ARGB32);
                    target.Create();
                    pixels = new Texture2D(Width, Height, TextureFormat.RGB24, false);
                    var group = KAnimBatchManager.Instance().GetBatchGroupData(actors[0].controller.batchGroupID);
                    var tick = new WaitForEndOfFrame();
                    for (int i = 0; i < lines.Length; i++)
                    {
                        var fields = lines[i].Split(' ');
                        var clip = group.anims.First(a => a.animFile.name.Replace("_kanim", "") + "/" + a.name == fields[0]);
                        int frame = int.Parse(fields[1]);
                        if (clip.numFrames != int.Parse(fields[2]) || (uint)frame >= clip.numFrames)
                            throw new InvalidDataException("Animation has changed: " + fields[0]);
                        int absolute = clip.firstFrameIdx + frame;
                        if (fields.Length != 3 && (fields.Length != 4 || fields[3] != "left"))
                            throw new InvalidDataException("Expected clip, frame, length and optional left.");
                        Place(group, clip, absolute, fields.Length == 4);
                        yield return tick;
                        yield return tick;
                        if (!Attach.InReview || !SpeedControlScreen.Instance.IsPaused) yield break;
                        if (actors.Any(a => a.controller.GetCurrentFrameIndex() != absolute || !a.controller.IsVisible()))
                            throw new InvalidOperationException("A character moved or left the camera.");
                        Draw(Path.Combine(Root, i.ToString("D4") + ".png"));
                    }
                    File.WriteAllLines(Path.Combine(Root, "complete.txt"), lines);
                }
                finally
                {
                    ResetScene();
                }
            }
        }

        private void ResetScene()
        {
            if (actors == null) return;
            foreach (var actor in actors)
            {
                try { actor.Restore(); }
                catch (Exception e) { Debug.LogException(e); }
            }
            actors = null;
            if (target != null) { target.Release(); Destroy(target); }
            if (pixels != null) Destroy(pixels);
            Debug.Log("[Lila.ReviewCapture] Restored controllers");
        }

        private void OnDestroy() => ResetScene();

        // Center the grid on the spine. Leave extra space above the eyes for horns.
        private void Place(KBatchGroupData group, KAnim.Anim clip, int absolute, bool left)
        {
            var pose = group.animFrames[absolute];
            Matrix2x3 torso = default, head = default;
            for (int i = 0; i < pose.numElements; i++)
            {
                var part = group.GetFrameElement(pose.firstElementIdx + i);
                if (part.symbol == new KAnimHashedString("torso")) torso = part.transform;
                if (part.symbol == new KAnimHashedString("snapto_headshape")) head = part.transform;
            }
            float x = .52f * torso.m02 + .48f * head.m02;
            float y = .5f * (torso.m12 + head.m12) - 55;
            const float scale = .0072f;
            // The capture matrix bypasses the controller's facing. Keep the
            // two in sync so asymmetric art is tested on a real turn.
            float horizontal = left ? -scale : scale;
            for (int i = 0; i < actors.Length; i++)
            {
                actors[i].controller.FlipX = left;
                var m = new Matrix2x3 {
                    m00 = horizontal, m11 = -scale,
                    m02 = 2 + 4 * (i % 4) - x * horizontal,
                    m12 = 10 - 4 * (i / 4) + y * scale
                };
                actors[i].controller.GetBatchInstanceData().SetOverrideTransformMatrix(m);
                actors[i].Show(clip, absolute);
            }
        }

        private void Draw(string file)
        {
            var previous = RenderTexture.active;
            var cmd = new UnityEngine.Rendering.CommandBuffer();
            try
            {
                cmd.SetRenderTarget(target);
                cmd.ClearRenderTarget(true, true, new Color(.285f, .265f, .365f, 1));
                cmd.SetViewProjectionMatrices(Matrix4x4.identity, Matrix4x4.Ortho(0, 16, 0, 12, -1000, 1000));
                foreach (var batch in actors.Select(a => a.controller.GetBatch()).Distinct())
                    cmd.DrawMesh(batch.group.mesh, Matrix4x4.Translate(new Vector3(0, 0, batch.position.z)),
                        batch.group.GetMaterial(batch.materialType), 0, -1, batch.matProperties);
                Graphics.ExecuteCommandBuffer(cmd);
                RenderTexture.active = target;
                pixels.ReadPixels(new Rect(0, 0, Width, Height), 0, 0, false);
                File.WriteAllBytes(file, ImageConversion.EncodeToPNG(pixels));
            }
            finally
            {
                RenderTexture.active = previous;
                cmd.Release();
            }
        }
    }
}
