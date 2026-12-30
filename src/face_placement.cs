using System;
using UnityEngine;

namespace Lila.OniDuplicants
{
    // The U60 eating cycle animates the jaw, mouth and two cheeks on
    // different pins. Move each copy in its own basis. Never edit the shared
    // animation frames, the atlas or another duplicant's current expression.
    internal static class FacePlacement
    {
        internal static readonly KAnimHashedString MouthSlot = "snapto_mouth";
        private static readonly KAnimHashedString HeadSlot = "snapto_headshape";
        private static readonly KAnimHashedString CheekSlot = "snapto_cheek";
        private static readonly KAnimHashedString HairSlot = "snapto_hair";
        private static readonly KAnimHashedString RearHairSlot = "snapto_hair_always";

        // The tilted head has an integral, foreshortened fringe. A second
        // crown would rotate through the forehead. Collapse only the copy
        // submitted to this instance's GPU buffer for the current pose.
        // The following ApplyOverrides restores it even if the clip is cut short.
        internal static void FitCrown(KBatchedAnimController controller, SymbolOverrideController swaps,
            KAnim.Build art, System.Collections.Generic.IList<SymbolOverrideController.SymbolEntry> layers)
        {
            int frame = controller.GetCurrentFrameIndex();
            var group = KAnimBatchManager.Instance().GetBatchGroupData(controller.batchGroupID);
            if (frame < 0 || !group.TryGetFrame(frame, out var pose)) return;
            KAnim.Build.Symbol hair = null;
            bool raised = false;
            for (int n = 0; n < pose.numElements; n++)
            {
                var elem = group.GetFrameElement(pose.firstElementIdx + n);
                if (elem.symbol == HeadSlot) raised = elem.frame == 3;
                else if (elem.frame == 0 && (elem.symbol == HairSlot || elem.symbol == RearHairSlot))
                    hair = group.GetSymbol(elem.symbol);
            }
            if (!raised || hair == null || hair.numFrames == 0) return;
            // ApplyOverrides orders entries by priority. Never displace a
            // helmet or another mod that owns the visible accessory.
            for (int i = layers.Count - 1; i >= 0; i--)
            {
                var layer = layers[i];
                if ((KAnimHashedString)layer.targetSymbol != hair.hash) continue;
                if (layer.sourceSymbol?.build != art) return;
                int atlas = swaps.GetAtlasIdx(art.GetTexture(0));
                if (atlas < 0) return;
                var empty = new KAnim.Build.SymbolFrameInstance { buildImageIdx = atlas };
                controller.SetSymbolOverride(hair.firstFrameIdx, ref empty);
                return;
            }
        }

        // GLM has lettering on her ribbon and belt. A turn may reflect the
        // actor, an individual pin or both. The raised head owns its fringe.
        internal sealed class Lettering
        {
            private static readonly KAnimHashedString BeltSlot = "belt";
            private readonly KAnim.Build.Symbol hair, pin, belt, buckle, head, raised;

            internal Lettering(KAnim.Build.Symbol hair, KAnim.Build.Symbol pin,
                KAnim.Build.Symbol belt, KAnim.Build.Symbol buckle,
                KAnim.Build.Symbol head, KAnim.Build.Symbol raised)
            {
                this.hair = hair;
                this.pin = pin;
                this.belt = belt;
                this.buckle = buckle;
                this.head = head;
                this.raised = raised;
            }

            internal void Apply(KBatchedAnimController controller, SymbolOverrideController swaps,
                System.Collections.Generic.IList<SymbolOverrideController.SymbolEntry> layers)
            {
                int frame = controller.GetCurrentFrameIndex();
                var manager = KAnimBatchManager.Instance();
                var group = manager.GetBatchGroupData(controller.batchGroupID);
                if (frame < 0 || !group.TryGetFrame(frame, out var pose)) return;
                bool flipped = controller.FlipX ^ controller.FlipY;
                for (int i = 0; i < pose.numElements; ++i)
                {
                    var item = group.GetFrameElement(pose.firstElementIdx + i);
                    var m = item.transform;
                    if (flipped == (m.m00 * m.m11 < m.m10 * m.m01)) continue;
                    if (item.symbol == HairSlot || item.symbol == RearHairSlot) Replace(item, hair, pin);
                    else if (item.symbol == BeltSlot) Replace(item, belt, buckle);
                    else if (item.symbol == HeadSlot && item.frame == 3) Replace(item, head, raised);
                }

                void Replace(KAnim.Anim.FrameElement item, KAnim.Build.Symbol normal, KAnim.Build.Symbol alternate)
                {
                    // The belt has gaps in its source frame numbers. Resolve the
                    // actual GPU slot before looking up the matching drawing.
                    var slot = group.GetSymbol(item.symbol);
                    if (slot == null || item.frame < 0 || slot.frameLookup == null) return;
                    int dst = slot.GetFrameIdx(item.frame);
                    int offset = alternate == raised ? 0 : dst - slot.firstFrameIdx;
                    if (dst < slot.firstFrameIdx || dst >= slot.firstFrameIdx + slot.numFrames ||
                        (uint)offset >= alternate.numFrames) return;
                    for (int j = layers.Count - 1; j >= 0; --j)
                    {
                        var layer = layers[j];
                        if ((KAnimHashedString)layer.targetSymbol != item.symbol) continue;
                        if (layer.sourceSymbol != normal) return;
                        int atlas = swaps.GetAtlasIdx(alternate.build.GetTexture(0));
                        if (atlas < 0) return;
                        var data = manager.GetBatchGroupData(alternate.build.batchTag);
                        controller.SetSymbolOverrides(dst, 1, atlas, data, alternate.firstFrameIdx + offset, 1);
                        return;
                    }
                }
            }
        }

        internal static bool InProfile(KBatchGroupData group, int frame)
        {
            if (frame < 0 || !group.TryGetFrame(frame, out var pose)) return false;
            for (int i = 0; i < pose.numElements; i++)
            {
                var item = group.GetFrameElement(pose.firstElementIdx + i);
                if (item.symbol == HeadSlot) return item.frame == 2;
            }
            return false;
        }

        // Two chews per 28-frame loop. At 6 and 20 the jaw is compressed.
        // The last shape flows into either the next loop or the swallow.
        private static readonly byte[] Chew = { 3, 3, 2, 2, 1, 0, 0, 0, 1, 1, 2, 2, 3, 3 };

        private static int MealPose(KAnim.Anim clip, int local)
        {
            // The table prelude is shorter than the floor bite. Work back
            // from its end so that hat/salt variants release at the same time.
            if (clip.name.EndsWith("_pre", StringComparison.Ordinal))
                return clip.numFrames - local > 3 ? 5 : 4;
            if (clip.name.EndsWith("_pst", StringComparison.Ordinal))
                return local < 2 ? 2 : local < 4 ? 1 : 0;
            return Chew[local % Chew.Length];
        }

        internal static void FitMeal(KBatchedAnimController controller, SymbolOverrideController swaps,
            KAnim.Build.Symbol mouth, KAnim.Build.Symbol meal, KAnim.Build.Symbol cheek, int frame)
        {
            var clip = controller.CurrentAnim;
            if (frame < 0 || clip == null || frame < clip.firstFrameIdx) return;
            var manager = KAnimBatchManager.Instance();
            var group = manager.GetBatchGroupData(controller.batchGroupID);
            if (!group.TryGetFrame(frame, out var pose)) return;
            var target = group.GetSymbol(MouthSlot);
            int atlas = swaps.GetAtlasIdx(mouth.build.GetTexture(0));
            if (target == null || target.numFrames <= 17 || atlas < 0) return;
            var data = manager.GetBatchGroupData(mouth.build.batchTag);
            Matrix2x3 head = default, lips = default, left = default, right = default;
            int shape = -1, face = -1;
            for (int i = 0; i < pose.numElements; i++)
            {
                var part = group.GetFrameElement(pose.firstElementIdx + i);
                if (part.symbol == HeadSlot)
                {
                    head = part.transform;
                    face = part.frame;
                }
                else if (part.symbol == MouthSlot)
                {
                    lips = part.transform;
                    shape = part.frame;
                }
                else if (part.symbol == CheekSlot)
                {
                    if (part.frame == 15) left = part.transform;
                    if (part.frame == 16) right = part.transform;
                }
            }
            if (face < 0) return;

            // Local face origin in the headshape image is (6, -121).
            // Keep part of the authored motion, including the chewing bounce.
            void Anchor(Matrix2x3 pin, int dst, int src, float x, float y, float u, float v, float weight)
            {
                float det = pin.m00 * pin.m11 - pin.m10 * pin.m01;
                if (Math.Abs(det) < .0001f) return;
                var delta = head * new Vector3(6 + u, -121 + v) - pin * new Vector3(x, y);
                var shift = new Vector2(pin.m11 * delta.x - pin.m01 * delta.y,
                    pin.m00 * delta.y - pin.m10 * delta.x) * (weight / det);
                if (shift.sqrMagnitude > 40f * 40f) return;
                var frameData = data.symbolFrameInstances[src];
                frameData.bboxMin += shift;
                frameData.bboxMax += shift;
                frameData.buildImageIdx = atlas;
                controller.SetSymbolOverride(dst, ref frameData);
            }

            int destination = target.firstFrameIdx + shape;
            int source = mouth.firstFrameIdx + shape;
            if (shape == 17 && face == 3)
                Anchor(lips, destination, source, -19, 51, 7.5f, 78, .8f);
            else if (shape == 11 && face == 0)
                Anchor(lips, destination, meal.firstFrameIdx + 6, -6, 11, 7.5f, 91.6f, .8f);
            else if (shape == 14 && face == 0)
            {
                int drawing = MealPose(clip, frame - clip.firstFrameIdx);
                Anchor(lips, destination, meal.firstFrameIdx + drawing, -6, 11, 7.5f, 90, .93f);
                var cheeks = group.GetSymbol(CheekSlot);
                if (cheeks == null || cheeks.numFrames != 2) return;
                // The original cheek symbols are numbered 15 and 16 but
                // occupy the first two physical slots.
                Anchor(left, cheeks.firstFrameIdx, cheek.firstFrameIdx, -27, 2, -26, 89, .88f);
                Anchor(right, cheeks.firstFrameIdx + 1, cheek.firstFrameIdx + 1, 20, 2, 40, 89, .88f);
            }
        }
    }
}
