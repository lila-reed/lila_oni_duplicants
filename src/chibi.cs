using System;
using System.Collections;
using System.Runtime.CompilerServices;
using HarmonyLib;
using UnityEngine;

namespace Lila.OniDuplicants
{
    // Override only the rendered base layer. Save files retain the original face
    // and limb references, so 0.1 colonies do not need an accessory migration.
    internal sealed class Chibi
    {
        private static readonly ConditionalWeakTable<KBatchedAnimController, Chibi> Active =
            new ConditionalWeakTable<KBatchedAnimController, Chibi>();
        private static readonly string[] Limbs =
            { "leg", "foot", "leg_skin", "arm_upper", "arm_lower", "hand_paint" };
        // MinionIdentity.OnSpawn binds the vanilla chewing cheeks at priority 1.
        private const int CheekLayer = 2;
        private readonly KAnim.Build atlas;
        private readonly int code;
        private readonly WearableAccessorizer wearer;
        private readonly KAnim.Build.Symbol sleeve, upper, badges;
        private readonly KBatchedAnimController controller;
        private readonly SymbolOverrideController swaps;
        private bool awaitingFirstFrame = true;
        private bool resting;
        private bool checkRaisedHead;
        private enum EyePose { Normal, Chew, Rest, Interrupted, Stir }
        private EyePose eyePose;
        internal readonly KAnim.Build.Symbol Eyes, Mouth, ProfileMouth, Cheek, Blink;
        private readonly KAnim.Build.Symbol meal;
        private readonly FacePlacement.Lettering lettering;

        private Chibi(int code, KBatchedAnimController controller)
        {
            this.code = code;
            this.controller = controller;
            swaps = controller.GetComponent<SymbolOverrideController>();
            atlas = Assets.GetAnim("lila_crew_kanim").GetData().build;
            wearer = controller.GetComponent<WearableAccessorizer>();
            sleeve = Part("arm_sleeve");
            upper = Part("arm_upper", true);
            badges = Part("equipment", true);
            Eyes = Part("eyes");
            Mouth = Part("mouth");
            meal = Part("meal");
            if (code == Crew.First + 4)
            {
                lettering = new FacePlacement.Lettering(Part("hair"), Part("zpin"),
                    Part("belt"), Part("zbelt"), Part("headshape"), Part("zraised"));
            }
            ProfileMouth = Part("profile_mouth");
            Cheek = Part("cheek");
            Blink = Part("blink");
        }

        private KAnim.Build.Symbol Part(string name, bool shared = false)
        {
            string key = name + "_" + (shared ? Crew.First : code);
            return atlas.GetSymbol(key) ?? throw new InvalidOperationException("Missing KAnim symbol " + key);
        }

        internal static bool Bound(KBatchedAnimController controller) =>
            controller != null && Active.TryGetValue(controller, out _);

        internal static void Apply(Accessorizer accessories)
        {
            if (accessories == null) return;
            Apply(accessories.GetComponent<KBatchedAnimController>(), accessories.GetAccessory(Db.Get().AccessorySlots.Hair));
        }

        internal static void Apply(KBatchedAnimController controller, Accessory hair)
        {
            if (controller == null || controller.GetComponent<SymbolOverrideController>() == null) return;
            if (Active.TryGetValue(controller, out var previous))
            {
                controller.onAnimEnter -= previous.UpdatePose;
                // A recycled portrait may already have received someone else's outfit.
                foreach (var old in previous.swaps.GetSymbolOverrides)
                    if (old.sourceSymbol?.build == previous.atlas &&
                        (old.priority == CheekLayer || old.priority == 3 ||
                         (old.priority == 0 && IsExtra(old.targetSymbol))))
                        previous.swaps.RemoveSymbolOverride(old.targetSymbol, old.priority);
                // Removing a symbol from the list doesn't clear the GPU slot.
                // DSS and the bed selector reuse controllers across characters.
                if (controller.GetBatch() != null && controller.symbolOverrideInfoGpuData != null)
                    previous.ClearAttachments();
                Active.Remove(controller);
            }
            if (hair == null || hair.animFile == null || hair.animFile.name != "lila_crew_kanim")
            {
                if (previous != null) SuitDisplay.Refresh(previous.wearer);
                return;
            }
            if (!int.TryParse(hair.Id.Substring("hair_".Length), out int code) ||
                code < Crew.First || code >= Crew.First + Crew.Ids.Length) return;

            var look = new Chibi(code, controller);
            Active.Add(controller, look);
            var swaps = look.swaps;
            // Priority 0 is the same layer as Accessorizer. Outfits, suits and
            // speech still take precedence. Swapping to a vanilla dupe replaces it.
            swaps.AddSymbolOverride("snapto_headshape", look.Part("headshape"));
            swaps.AddSymbolOverride("snapto_cheek", look.Cheek, CheekLayer);
            swaps.AddSymbolOverride("snapto_eyes", look.Eyes);
            swaps.AddSymbolOverride("snapto_mouth", look.Mouth);
            foreach (string target in Limbs)
                swaps.AddSymbolOverride(target, look.Part(target,
                    target == "hand_paint" || target == "arm_upper" || target == "arm_lower"));
            int index = code - Crew.First;
            if (index == 0 || (index >= 2 && index <= 4))
                swaps.AddSymbolOverride(Motion.Tail, look.Part("tail"));
            if (index == 0) swaps.AddSymbolOverride(Motion.Wings, look.Part("wings"));
            SuitDisplay.Refresh(look.wearer);
            controller.onAnimEnter += look.UpdatePose;
            look.UpdatePose(HashedString.Invalid);
        }

        private static bool IsExtra(HashedString slot)
        {
            if (slot == "snapto_headshape" || slot == "snapto_eyes" || slot == "snapto_mouth" ||
                slot == Motion.Tail || slot == Motion.Wings) return true;
            foreach (var limb in Limbs) if (slot == limb) return true;
            return false;
        }

        private static readonly KAnimHashedString[] Tucked = {
            "snapto_hair", "snapto_hair_always", "snapto_hat_hair", Motion.Tail, Motion.Wings,
            Motion.Shoulder, Motion.Cap, Motion.Badge
        };

        private bool helmeted;
        private KAnim.Build.Symbol helmet;

        private void ClearAttachments()
        {
            var group = KAnimBatchManager.Instance().GetBatchGroupData(controller.batchGroupID);
            var empty = new KAnim.Build.SymbolFrameInstance();
            for (int n = 3; n < Tucked.Length; ++n)
            {
                var slot = group.GetSymbol(Tucked[n]);
                if (slot == null) continue;
                for (int i = 0; i < slot.numFrames; ++i)
                    controller.SetSymbolOverride(slot.firstFrameIdx + i, ref empty);
            }
        }

        private void FitOutfit()
        {
            var manager = KAnimBatchManager.Instance();
            var group = manager.GetBatchGroupData(controller.batchGroupID);
            var marker = group.GetSymbol(Motion.Badge);
            if (marker == null) return;
            int index = swaps.GetAtlasIdx(atlas.GetTexture(0));
            if (index < 0) return;
            var source = manager.GetBatchGroupData(atlas.batchTag);
            var empty = new KAnim.Build.SymbolFrameInstance { buildImageIdx = index };

            void MoveArm(KAnimHashedString original, KAnimHashedString adjusted, KAnim.Build.Symbol art)
            {
                var from = group.GetSymbol(original);
                var to = group.GetSymbol(adjusted);
                if (from == null || to == null) return;
                for (int i = 0; i < from.numFrames; ++i)
                    controller.SetSymbolOverride(from.firstFrameIdx + i, ref empty);
                controller.SetSymbolOverrides(to.firstFrameIdx, to.numFrames, index, source,
                    art.firstFrameIdx, art.numFrames);
            }

            MoveArm("arm_upper", Motion.Shoulder, upper);
            MoveArm("arm_sleeve", Motion.Cap, sleeve);
            int variant = SuitDisplay.Badge(wearer);
            if (variant < 0) controller.SetSymbolOverride(marker.firstFrameIdx, ref empty);
            else controller.SetSymbolOverrides(marker.firstFrameIdx, 1, index, source,
                badges.firstFrameIdx + variant, 1);
        }

        // The game's oxygen mask uses the goggles pin. Its stock reservoir
        // reaches above the eyes on these smaller faces. Scale just the three
        // submitted rectangles, keeping the valve near the mouth.
        private void FitMask(KAnim.Build.Symbol mask)
        {
            var manager = KAnimBatchManager.Instance();
            var target = manager.GetBatchGroupData(controller.batchGroupID).GetSymbol("snapto_goggles");
            if (target == null || mask.numFrames != 3 || target.numFrames != 3) return;
            var texture = mask.build.GetTexture(0);
            int atlas = controller.GetBatch().atlases.GetAtlasIdx(texture);
            if (atlas < 0) atlas = swaps.GetAtlasIdx(texture);
            if (atlas < 0) return;
            var source = manager.GetBatchGroupData(mask.build.batchTag);
            for (int i = 0; i < 3; i++)
            {
                var frame = source.symbolFrameInstances[mask.firstFrameIdx + i];
                var shift = i == 0 ? new Vector2(-8, 27) : i == 1 ? new Vector2(9, 20) : new Vector2(-13, 26);
                frame.bboxMin = frame.bboxMin * .62f + shift;
                frame.bboxMax = frame.bboxMax * .62f + shift;
                frame.buildImageIdx = atlas;
                controller.SetSymbolOverride(target.firstFrameIdx + i, ref frame);
            }
        }

        private void FitHelmet()
        {
            var manager = KAnimBatchManager.Instance();
            var group = manager.GetBatchGroupData(controller.batchGroupID);
            var head = group.GetSymbol(HeadSlot);
            int index = swaps.GetAtlasIdx(atlas.GetTexture(0));
            if (head == null || index < 0) return;
            if (helmet == null) helmet = Part("helmet");
            controller.SetSymbolOverrides(head.firstFrameIdx, head.numFrames, index,
                manager.GetBatchGroupData(atlas.batchTag), helmet.firstFrameIdx, helmet.numFrames);
            // The gathered style contains both hair layers. Clear their normal
            // art for this submission only. Untouched suit symbols own the visor.
            var empty = new KAnim.Build.SymbolFrameInstance { buildImageIdx = index };
            foreach (var slot in Tucked)
            {
                var target = group.GetSymbol(slot);
                if (target == null) continue;
                for (int n = 0; n < target.numFrames; ++n)
                    controller.SetSymbolOverride(target.firstFrameIdx + n, ref empty);
            }
        }
        internal static int Style(KBatchedAnimController controller)
        {
            return Active.TryGetValue(controller, out var look) && !look.helmeted ? look.code : -1;
        }

        private void UpdatePose(HashedString _)
        {
            var anim = controller.CurrentAnim;
            // A paused colony can submit frame -1 before a dupe's first idle
            // is assigned. That assignment can take several render frames.
            // Redraw once on the first valid pose, without advancing the clock.
            if (awaitingFirstFrame && anim != null && controller.GetCurrentFrameIndex() >= 0)
            {
                awaitingFirstFrame = false;
                controller.SetDirty();
            }

            // Tuck long hair against the mattress without moving the face or hands.
            string file = anim?.animFile?.name;
            checkRaisedHead = file != null &&
                (file.StartsWith("anim_react_morning_stretch", StringComparison.Ordinal) ||
                 IsEating(file));
            bool next = file != null && (file.StartsWith("anim_sleep_bed", StringComparison.Ordinal) ||
                                         file.StartsWith("anim_sleep_floor", StringComparison.Ordinal));
            if (next != resting)
            {
                resting = next;
                swaps.AddSymbolOverride("snapto_headshape", Part(resting ? "resting" : "headshape"));
            }
            var pose = GetEyePose(anim);
            if (pose == eyePose) return;
            eyePose = pose;
            swaps.MarkDirty();
            if (pose == EyePose.Interrupted && controller.isActiveAndEnabled)
                controller.StartCoroutine(EndStartle(anim));
        }

        // A mess table has its own animation, including _l and _r for shared
        // tables. Hat and salt variants reuse the same meal sockets.
        private static bool IsEating(string file) =>
            file.StartsWith("anim_eat_table", StringComparison.Ordinal) ||
            file.StartsWith("anim_eat_floor", StringComparison.Ordinal) ||
            file.StartsWith("anim_eat_swim", StringComparison.Ordinal) ||
            file.StartsWith("anim_eat_overeat", StringComparison.Ordinal);

        // U60 squashes the eye socket independently in these clips. A fixed
        // counter-rotation is sufficient for walking, digging and most poses.
        private static EyePose GetEyePose(KAnim.Anim anim)
        {
            var file = anim?.animFile?.name;
            if (file == null) return EyePose.Normal;
            if (IsEating(file)) return EyePose.Chew;
            if (!file.StartsWith("anim_sleep_bed", StringComparison.Ordinal)) return EyePose.Normal;
            if (anim.name == "working_loop") return EyePose.Rest;
            if (anim.name == "interrupt_light") return EyePose.Stir;
            return anim.name == "interrupt" && anim.numFrames == 197 ? EyePose.Interrupted : EyePose.Normal;
        }

        // Eye 2 is reused near the end of the clip without the initial squash.
        // Request one refresh after the first 16 frames, even when paused or
        // playing at a different speed. Never change the simulation clock.
        private IEnumerator EndStartle(KAnim.Anim anim)
        {
            while (controller != null && controller.CurrentAnim == anim && eyePose == EyePose.Interrupted)
            {
                if (controller.GetCurrentFrameIndex() - anim.firstFrameIdx >= 17)
                {
                    if (Active.TryGetValue(controller, out var look) && look == this) swaps.MarkDirty();
                    yield break;
                }
                yield return null;
            }
        }

        private static readonly KAnimHashedString EyeSlot = "snapto_eyes";
        private static readonly KAnimHashedString HeadSlot = "snapto_headshape";

        // The extra frames follow the native 46 slots (see scripts/poses.cjs).
        // Only replace secondary slots. FaceGraph still owns slot 0 and the
        // blink monitor keeps its higher priority while the eyes are closed.
        private static void FitEyes(KBatchedAnimController controller, SymbolOverrideController swaps,
            KAnim.Build.Symbol eyes, KAnim.Anim anim, int frame)
        {
            var pose = GetEyePose(anim);
            if (pose == EyePose.Normal || eyes.numFrames < 53) return;
            var manager = KAnimBatchManager.Instance();
            var group = manager.GetBatchGroupData(controller.batchGroupID);
            var target = group.GetSymbol(EyeSlot);
            int atlas = swaps.GetAtlasIdx(eyes.build.GetTexture(0));
            if (target == null || target.numFrames <= 22 || atlas < 0) return;
            var data = manager.GetBatchGroupData(eyes.build.batchTag);
            void Set(int slot, int source) =>
                controller.SetSymbolOverrides(target.firstFrameIdx + slot, 1, atlas, data,
                    eyes.firstFrameIdx + source, 1);
            if (pose == EyePose.Chew) Set(8, 46);
            else if (pose == EyePose.Interrupted)
            {
                if (frame < 17) Set(2, 48);
                Set(22, 49);
            }
            else
            {
                int slot = pose == EyePose.Rest ? 8 : 4;
                if (!LidSlope(group, anim.firstFrameIdx + frame, slot, out float slope)) return;
                // Use the nearest drawn angle so that a squint stays a squint.
                // The remaining vertical adjustment is local to this dupe.
                int source;
                float angle;
                if (slot == 8) { source = 47; angle = 8.88f; }
                else if (slope > .38f) { source = 52; angle = 27.97f; }
                else if (slope > .244f) { source = 51; angle = 16.5f; }
                else if (slope > .192f) { source = 50; angle = 12f; }
                else { source = 4; angle = 9.84f; }
                float scale = slope / Mathf.Tan(angle * Mathf.Deg2Rad);
                if (scale < .8f || scale > 1.2f) return;
                SetScaledEye(controller, target.firstFrameIdx + slot, data, eyes.firstFrameIdx + source, atlas, scale);
            }
        }

        private static void SetScaledEye(KBatchedAnimController controller, int slot, KBatchGroupData data,
            int source, int atlas, float scale)
        {
            var image = data.symbolFrameInstances[source];
            image.buildImageIdx = atlas;
            const float centre = 36f; // Eye pivot in scripts/make_art.cjs
            image.bboxMin.y = centre + (image.bboxMin.y - centre) * scale;
            image.bboxMax.y = centre + (image.bboxMax.y - centre) * scale;
            controller.SetSymbolOverride(slot, ref image);
        }

        // Just before a bite, U60 compresses the open eyes on two frames.
        // Slot 0 holds the live expression, including a possible blink. Keep
        // its illustration and correct the local height on the submitted copy.
        private static void FitBite(KBatchedAnimController controller, SymbolOverrideController swaps,
            KAnim.Build.Symbol eyes, KAnim.Build.Symbol blink, KAnim.Anim anim, FaceGraph graph,
            System.Collections.Generic.IList<SymbolOverrideController.SymbolEntry> layers)
        {
            if (!anim.name.EndsWith("_pre", StringComparison.Ordinal)) return;
            int frame = controller.GetCurrentFrameIndex();
            var manager = KAnimBatchManager.Instance();
            var group = manager.GetBatchGroupData(controller.batchGroupID);
            if (!LidSlope(group, frame, 0, out float slope)) return;
            float scale = slope / Mathf.Tan(9.84f * Mathf.Deg2Rad);
            if (scale < 1.01f || scale > 1.15f) return;
            var target = group.GetSymbol(EyeSlot);
            if (target == null) return;
            for (int i = layers.Count - 1; i >= 0; i--)
            {
                var layer = layers[i];
                if ((KAnimHashedString)layer.targetSymbol != EyeSlot) continue;
                var source = layer.sourceSymbol;
                if (source != eyes && source != blink) return;
                int index = source == blink || graph == null ? 0 : FrontExpression(graph);
                if (index < 0 || index >= source.numFrames) return;
                int atlas = swaps.GetAtlasIdx(source.build.GetTexture(0));
                if (atlas < 0) return;
                SetScaledEye(controller, target.firstFrameIdx, manager.GetBatchGroupData(source.build.batchTag),
                    source.firstFrameIdx + index, atlas, scale);
                return;
            }
        }

        // FaceGraph's first eye element is the front view. Leave its original
        // selection untouched if a different head master supplies no match.
        private static int FrontExpression(FaceGraph graph)
        {
            HashedString expression = graph.currentExpression?.face.hash ?? new HashedString("neutral");
            var shapes = Assets.GetAnim("head_master_swap_kanim")?.GetData();
            if (shapes == null) return -1;
            var data = KAnimBatchManager.Instance().GetBatchGroupData(shapes.animBatchTag);
            for (int i = 0; i < shapes.animCount; i++)
            {
                var pose = shapes.GetAnim(i);
                if (pose.hash != expression || !pose.TryGetFrame(shapes.build.batchTag, 0, out var first)) continue;
                for (int n = 0; n < first.numElements; n++)
                {
                    var element = data.GetFrameElement(first.firstElementIdx + n);
                    if (element.symbol == EyeSlot) return element.frame;
                }
            }
            return -1;
        }

        // U60 varies the eye height independently of the head during breathing
        // and brief sleep interruptions. Solve for the local line (1, slope)
        // which the eye transform maps parallel to the head's horizontal axis.
        private static bool LidSlope(KBatchGroupData group, int frame, int slot, out float slope)
        {
            slope = 0;
            if (!group.TryGetFrame(frame, out var pose)) return false;
            Matrix2x3 eye = default, head = default;
            for (int i = 0; i < pose.numElements; i++)
            {
                var item = group.GetFrameElement(pose.firstElementIdx + i);
                if (item.symbol == EyeSlot && item.frame == slot) eye = item.transform;
                else if (item.symbol == HeadSlot) head = item.transform;
            }
            float y = head.m00 * eye.m11 - head.m10 * eye.m01;
            if (Math.Abs(y) < .0001f) return false;
            slope = (head.m10 * eye.m00 - head.m00 * eye.m10) / y;
            return slope > 0f && slope < 1f;
        }

        [HarmonyPatch(typeof(Accessorizer), nameof(Accessorizer.ApplyMinionPersonality))]
        internal static class Appearance
        {
            // Harmony must run after the vanilla slots have been populated.
            private static void Postfix(Accessorizer __instance) => Apply(__instance);
        }

        [HarmonyPatch(typeof(Accessorizer), nameof(Accessorizer.ApplyBodyData))]
        internal static class BodyPreview
        {
            private static void Postfix(Accessorizer __instance) => Apply(__instance);
        }

        // Apply the moving jaw after the base face, including frames on which
        // conversation skips FaceGraph's normal mouth pass. Slot 0 stays live.
        [HarmonyPatch(typeof(SymbolOverrideController), nameof(SymbolOverrideController.ApplyOverrides))]
        internal static class RaisedHead
        {
            private static void Postfix(SymbolOverrideController __instance, KBatchedAnimController ___animController,
                System.Collections.Generic.List<SymbolOverrideController.SymbolEntry> ___symbolOverrides, FaceGraph ___faceGraph)
            {
                if (___animController == null || !Active.TryGetValue(___animController, out var look)) return;
                look.helmeted = false;
                look.lettering?.Apply(___animController, __instance, ___symbolOverrides);
                if (look.eyePose == EyePose.Chew)
                    FacePlacement.FitMeal(___animController, __instance, look.Mouth, look.meal, look.Cheek,
                        ___animController.GetCurrentFrameIndex());
                // ApplyOverrides sorts by priority, so the last entry for a slot wins.
                KAnim.Build.Symbol mask = null;
                foreach (var entry in ___symbolOverrides)
                    if (entry.targetSymbol == "snapto_goggles") mask = entry.sourceSymbol;
                if (mask?.build.name == "mask_oxygen") look.FitMask(mask);
                foreach (var part in ___symbolOverrides)
                {
                    if (part.priority <= 0 || part.targetSymbol != "torso" || part.sourceSymbol.build == look.atlas) continue;
                    string name = part.sourceSymbol.build.name;
                    if (name.StartsWith("body_oxygen", StringComparison.OrdinalIgnoreCase) ||
                        name.StartsWith("body_jetpack", StringComparison.OrdinalIgnoreCase) ||
                        name.StartsWith("body_leadsuit", StringComparison.OrdinalIgnoreCase))
                    {
                        look.helmeted = true;
                        look.FitHelmet();
                    }
                    // Ordinary clothing keeps its own sleeves, but still needs
                    // the hand in front of long hair and the rear locks outside.
                    else look.ClearAttachments();
                    return;
                }
                look.FitOutfit();
                if (!__instance.applySymbolOverridesEveryFrame || !look.checkRaisedHead) return;
                FacePlacement.FitCrown(___animController, __instance, look.atlas, ___symbolOverrides);
                if (look.eyePose == EyePose.Chew && ___animController.CurrentAnim != null)
                    FitBite(___animController, __instance, look.Eyes, look.Blink, ___animController.CurrentAnim,
                        ___faceGraph, ___symbolOverrides);
            }
        }

        // FaceGraph writes the current expression directly after symbol overrides.
        // Keep its expression/side-view selection, changing only the source art.
        [HarmonyPatch(typeof(FaceGraph), "ApplyShape", new Type[] {typeof(KAnim.Build.Symbol),
            typeof(KBatchedAnimController), typeof(KAnimFile), typeof(KAnimHashedString), typeof(bool)})]
        internal static class Expression
        {
            private static void Prefix(ref KAnim.Build.Symbol variation_symbol,
                KBatchedAnimController controller, KAnimHashedString symbol_name_in_shape_file,
                bool should_use_sideways_symbol)
            {
                if (!Active.TryGetValue(controller, out var look)) return;
                if (symbol_name_in_shape_file == EyeSlot)
                {
                    variation_symbol = look.Eyes;
                    var anim = controller.CurrentAnim;
                    if (look.eyePose != EyePose.Normal && anim != null)
                        FitEyes(controller, look.swaps, look.Eyes, anim,
                            controller.GetCurrentFrameIndex() - anim.firstFrameIdx);
                }
                else if (symbol_name_in_shape_file == FacePlacement.MouthSlot)
                {
                    variation_symbol = should_use_sideways_symbol ? look.ProfileMouth : look.Mouth;
                }
            }
        }

        // Keep the speech state machine and its timing, but do not let its
        // wide vanilla mouth replace the small mouth on these eleven faces.
        [HarmonyPatch(typeof(SpeechMonitor.Instance), nameof(SpeechMonitor.Instance.DrawMouth))]
        internal static class Talking
        {
            private static readonly int[] Shapes = { 22, 9, 8, 14, 0, 24, 11, 9, 22 };
            private static bool Prefix(SpeechMonitor.Instance __instance)
            {
                var controller = __instance.AnimController;
                if (!Active.TryGetValue(controller, out var look)) return true;
                var speech = __instance.mouth;
                if (speech == null || speech.currentFrame < 0) return false;
                var manager = KAnimBatchManager.Instance();
                var group = manager.GetBatchGroupData(controller.batchGroupID);
                var target = group.GetSymbol(FacePlacement.MouthSlot);
                var source = FacePlacement.InProfile(group, controller.GetCurrentFrameIndex())
                    ? look.ProfileMouth : look.Mouth;
                int atlas = look.swaps.GetAtlasIdx(source.build.GetTexture(0));
                if (target == null || atlas < 0) return true;
                int idx = Shapes[speech.currentFrame % Shapes.Length];
                var frame = manager.GetBatchGroupData(source.build.batchTag)
                    .symbolFrameInstances[source.firstFrameIdx + idx];
                frame.buildImageIdx = atlas;
                controller.SetSymbolOverride(target.firstFrameIdx, ref frame);
                return false;
            }
        }

        [HarmonyPatch(typeof(BlinkMonitor), nameof(BlinkMonitor.UpdateBlinking))]
        internal static class Blinking
        {
            private static bool Prefix(BlinkMonitor.Instance smi)
            {
                if (!Active.TryGetValue(smi.AnimController, out var look)) return true;
                smi.SymbolOverrideController.AddSymbolOverride("snapto_eyes", look.Blink, 3);
                return false;
            }
        }
    }
}
