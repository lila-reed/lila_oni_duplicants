using System;
using System.Collections.Generic;
using HarmonyLib;
using Unity.Collections;
using UnityEngine;
using LayerPart = KAnim.Anim.FrameElement;
using Frame = KAnim.Anim.Frame;

namespace Lila.OniDuplicants
{
    // KAnim bakes every element's transform once, during loading. Give the
    // custom upper arms and accessories separate pins, transparent on other builds.
    // For poses needing a different drawing order keep a separate render
    // frame. Navigation, events, facial expressions and the animation clock
    // all continue to use the original indices.
    internal static class Motion
    {
        internal const string Tail = "lila_tail", Wings = "lila_wings", Locks = "lila_locks", Mantle = "lila_mantle";
        internal const string Badge = "lila_badge", Shoulder = "lila_shoulder", Cap = "lila_sleeve";
        private static readonly KAnimHashedString Torso = "torso", Belt = "belt", Pelvis = "pelvis",
            Head = "snapto_headshape", Lips = "snapto_mouth", Eyes = "snapto_eyes",
            Hair = "snapto_hair", Hat = "snapto_hat", HatHair = "snapto_hat_hair", Always = "snapto_hair_always",
            Upper = "arm_upper", Sleeve = "arm_sleeve", Lower = "arm_lower", ShortSleeve = "arm_lower_sleeve",
            Hand = "hand_paint", Cuff = "cuff", Plume = Tail, Feathers = Wings,
            Marker = Badge, ArmPin = Shoulder, SleevePin = Cap, Cascade = Locks, HipPin = Mantle;

        private sealed class Table
        {
            internal int[] pose;
        }
        private static readonly Dictionary<HashedString, Table> Tables = new Dictionary<HashedString, Table>();

        private static void Slot(KBatchGroupData data, KAnimHashedString name, KAnim.Build.Symbol source = null,
            int slots = 1)
        {
            int start = data.symbolFrameInstances.Count, index = data.GetSymbolCount();
            int count = source?.numFrames ?? slots;
            var lookup = new int[source?.frameLookup.Length ?? slots];
            for (int i = 0; i < lookup.Length; i++)
                lookup[i] = source == null ? start + i : source.frameLookup[i] < 0 ? -1 :
                    start + source.frameLookup[i] - source.firstFrameIdx;
            data.AddBuildSymbol(new KAnim.Build.Symbol
            {
                build = data.GetSymbol(Torso).build, hash = name, firstFrameIdx = start,
                numFrames = count, numLookupFrames = lookup.Length, frameLookup = lookup, symbolIndexInSourceBuild = index
            });
            for (int i = 0; i < count; i++)
                data.symbolFrameInstances.Add(new KAnim.Build.SymbolFrameInstance { symbolIdx = index, duration = 1 });
        }

        // Express each upper-arm pivot in the torso's own plane. Move it off
        // the collar toward the sleeve seam. Rotate the width axis with the
        // adjusted bone, preserving the elbow and the hand/tool trajectory.
        private static Matrix2x3 FitShoulder(Matrix2x3 arm, Matrix2x3 t, int frame)
        {
            float det = t.m00 * t.m11 - t.m01 * t.m10;
            if (Mathf.Abs(det) < .05f) return arm;
            float x = arm.m02 - t.m02, y = arm.m12 - t.m12;
            float u = (t.m11 * x - t.m01 * y) / det;
            float v = (t.m00 * y - t.m10 * x) / det;
            if (v < -130f || v > -48f || Mathf.Abs(u) > 65f) return arm;
            float spread = Mathf.Clamp(u / 16f, -1, 1) * Mathf.Clamp(36f - Mathf.Abs(u), 0, 14f);
            float drop = Mathf.Clamp(-76f - v, 0, 13f);
            float dx = spread * t.m00 + drop * t.m01;
            float dy = spread * t.m10 + drop * t.m11;
            float length = frame < 3 ? 49f : 109f;
            float ax = arm.m01, ay = arm.m11;
            float nx = ax - dx / length, ny = ay - dy / length;
            float dot = ax * nx + ay * ny, cross = ax * ny - ay * nx;
            float mag = Mathf.Sqrt(dot * dot + cross * cross);
            if (mag < .05f || dot <= 0) return arm;
            float px = arm.m00, py = arm.m10;
            arm.m00 = (px * dot - py * cross) / mag;
            arm.m10 = (px * cross + py * dot) / mag;
            arm.m01 = nx; arm.m11 = ny;
            arm.m02 += dx; arm.m12 += dy;
            return arm;
        }

        [HarmonyPatch(typeof(KGlobalAnimParser), nameof(KGlobalAnimParser.PostParse))]
        private static class Prepare
        {
            private static void Postfix(KBatchGroupData data)
            {
                if (data.animFrames.Count < 1000 || data.GetSymbol(Torso) == null || data.GetSymbol(Hair) == null ||
                    data.GetSymbol(Sleeve) == null || data.GetSymbol(Pelvis) == null || data.GetSymbol(Plume) != null) return;
                var frames = data.animFrames;
                var elements = data.frameElements;
                int count = frames.Count, cursor = 0, extra = 0, maxExtra = 0;
                var additions = new byte[count];
                // Keep existing indices and draw order. An upper-arm copy
                // costs one element, instead of duplicating a whole frame.
                for (int i = 0; i < count; i++)
                {
                    var f = frames[i];
                    if (f.firstElementIdx != cursor) return;
                    int add = 5;
                    for (int j = 0; j < f.numElements; j++)
                    {
                        var id = elements[cursor++].symbol;
                        if (id == Sleeve || id == Upper) add++;
                    }
                    if (f.numElements + add > 120) return;
                    additions[i] = (byte)add;
                    extra += add;
                    maxExtra = Math.Max(maxExtra, add);
                }
                if (cursor != elements.Count) return;
                Slot(data, Feathers);
                Slot(data, Cascade, slots: 3);
                Slot(data, HipPin, data.GetSymbol(Pelvis));
                Slot(data, Plume);
                Slot(data, Marker);
                Slot(data, ArmPin, data.GetSymbol(Upper));
                Slot(data, SleevePin, data.GetSymbol(Sleeve));
                var table = new Table { pose = new int[count] };
                Tables[data.groupID] = table;

                int expanded = elements.Count + extra;
                elements.Capacity = Math.Max(elements.Capacity, expanded + count * 15);
                while (elements.Count < expanded) elements.Add(default);
                int dest = expanded;
                for (int i = count - 1; i >= 0; --i)
                {
                    var f = frames[i];
                    elements[--dest] = new LayerPart { symbol = Plume };
                    int mantle = --dest;
                    elements[mantle] = new LayerPart { symbol = HipPin };
                    int locks = --dest;
                    elements[locks] = new LayerPart { symbol = Cascade };
                    elements[--dest] = new LayerPart { symbol = Feathers };
                    for (int j = f.numElements - 1; j >= 0; --j)
                    {
                        var original = elements[f.firstElementIdx + j];
                        elements[--dest] = original;
                        // The custom pelvis drawing fills the gap between the
                        // long locks. Keep it behind both arms, even on turns.
                        if (original.symbol == Pelvis)
                        {
                            var mass = original;
                            mass.symbol = HipPin;
                            elements[mantle] = mass;
                        }
                        // Copy even head-only poses. The rear view already has
                        // its own long hair on the crown, above the clothing.
                        if (original.symbol == Head && original.frame != 1 && (uint)original.frame <= 3)
                        {
                            var hair = original;
                            hair.symbol = Cascade;
                            hair.frame = original.frame == 0 ? 0 : original.frame - 1;
                            elements[locks] = hair;
                        }
                        if (original.symbol != Sleeve && original.symbol != Upper) continue;
                        original.symbol = original.symbol == Sleeve ? SleevePin : ArmPin;
                        elements[--dest] = original;
                    }
                    elements[--dest] = new LayerPart { symbol = Marker };
                    f.firstElementIdx = dest;
                    f.numElements += additions[i];
                    frames[i] = f;
                }
                data.UpdateMaxVisibleSymbols(data.maxVisibleSymbols + maxExtra);
                var scratch = new List<LayerPart>(120);
                foreach (var anim in data.anims)
                {
                    string file = anim.animFile.name;
                    bool gesture = file.Contains("thumbsup") || file.Contains("highfive") || file.Contains("wave") ||
                        file.Contains("fingergun") || file.Contains("cheer") || file.Contains("clap") || file.Contains("dance");
                    bool idle = file.StartsWith("anim_idle", StringComparison.Ordinal);
                    bool pole = file.Contains("firepole");
                    bool sleeping = file.Contains("sleep");
                    bool breathing = file.StartsWith("anim_emotes_default", StringComparison.Ordinal) &&
                        anim.name.Contains("breathe_");
                    bool tuck = file.StartsWith("anim_sleep_bed", StringComparison.Ordinal) ||
                        file.StartsWith("anim_sleep_floor", StringComparison.Ordinal);
                    bool portal = file.Contains("warp_portal");
                    bool soft = idle || gesture || sleeping || file.Contains("stretch") ||
                        file.Contains("fall") || file.Contains("portal") || file.Contains("teleport") || file.Contains("loco_new");
                    for (int n = 0; n < anim.numFrames; ++n)
                    {
                        int idx = anim.firstFrameIdx + n;
                        if ((uint)idx >= count) break;
                        var f = frames[idx];
                        int end = f.firstElementIdx + f.numElements - 4;
                        LayerPart torso = default;
                        bool rear = false, raised = false, hasHead = false;
                        bool fringe = false, covered = false;
                        Matrix2x3 face = default;
                        for (int j = f.firstElementIdx; j < end; ++j)
                        {
                            var e = elements[j];
                            if (e.symbol == Hair || e.symbol == HatHair || e.symbol == Always) fringe = true;
                            if (fringe && torso.symbol != Torso && (e.symbol == Hand || e.symbol == Lower))
                                covered = true;
                            if (e.symbol == Torso) torso = e;
                            if (e.symbol == Head)
                            {
                                hasHead = true;
                                raised = e.frame == 3;
                                face = e.transform;
                            }
                            if (e.symbol == Hair && e.frame == 1) rear = true;
                        }
                        if (torso.symbol != Torso) continue;
                        // When a portal prints a body from the feet up, avoid
                        // showing hair ends or the shoulder pins ahead of the head.
                        bool emerging = portal && !hasHead;
                        bool lying = raised && torso.frame == 20 && torso.transform.m01 > .6f;
                        if (lying) face = Recline(face, torso.transform);
                        float cycles = Mathf.Max(1, Mathf.Round(anim.numFrames / (idle ? 46f : 38f)));
                        float phase = n * (2 * Mathf.PI * cycles / anim.numFrames);
                        float swing = Mathf.Sin(phase - .78f);
                        bool folded = torso.frame == 2 || (torso.frame >= 10 && torso.frame <= 12);
                        var t = torso.transform;
                        if (hasHead && !emerging)
                        {
                            var badge = torso;
                            badge.symbol = Marker;
                            badge.frame = 0;
                            // Clear the ponytails and hair ornaments even on wide rear views.
                            badge.transform = new Matrix2x3 {
                                m00 = 1, m11 = 1, m02 = face.m02 + 133, m12 = face.m12 - 156
                            };
                            elements[f.firstElementIdx] = badge;
                        }
                        for (int j = f.firstElementIdx + 1; j < end; j++)
                        {
                            var arm = elements[j];
                            if (arm.symbol != SleevePin && arm.symbol != ArmPin) continue;
                            arm.transform = FitShoulder(arm.transform, t, arm.frame);
                            elements[j] = arm;
                        }
                        float lean = Mathf.Clamp(t.m10, -.55f, .55f);
                        float tailSize = lying || sleeping ? .49f : pole ? .70f : folded ? .68f : rear ? .92f : 1.06f;
                        float wingSize = lying || sleeping ? .56f : folded ? .65f : rear ? .88f : 1f;
                        var tail = PlaceTail(torso, tailSize, lean, swing, idle);
                        var wings = PlaceWings(torso, wingSize, lean, Mathf.Sin(phase + .94f));
                        // Smaller indices are in front. Native hands, props, face
                        // and torso all precede the wings, then long hair and tail.
                        elements[end] = wings;
                        var locks = elements[end + 1];
                        var mantle = elements[end + 2];
                        elements[end + 3] = tail;
                        if (!rear && !soft && !raised && !pole && !covered && !breathing) continue;
                        scratch.Clear();
                        for (int j = f.firstElementIdx; j < end; ++j)
                        {
                            var e = elements[j];
                            // Slot 3 contains its own fringe and closed eyelids.
                            // It also occurs in stress and injury animations.
                            if (raised && (e.symbol == Hair || e.symbol == HatHair || e.symbol == Always || e.symbol == Eyes)) continue;
                            if (emerging && e.symbol == Pelvis) continue;
                            if (lying && e.symbol == Head) e.transform = face;
                            if (breathing && e.symbol == Eyes && e.frame < 28)
                                e.transform = LevelEyes(e.transform, face);
                            if (raised && e.symbol == Lips && (lying || e.frame != 17))
                            {
                                e.transform = face;
                                Shift(ref e.transform, face, e.frame == 17 ? 32 : 19, e.frame == 17 ? -93 : -53);
                            }
                            if (pole && (e.symbol == SleevePin || e.symbol == ArmPin))
                                e.transform = Local(e.transform, 0, 15, .78f, 1, 0, 0);
                            if ((soft || rear) && (e.symbol == Belt || e.symbol == Pelvis))
                            {
                                float delay = (.37f * lean - .083f * Mathf.Sin(phase - 1.6f));
                                e.transform = Local(e.transform, 0, -43, 1, 1 - .028f * swing, delay, 0);
                                if (e.symbol == Pelvis) mantle.transform = e.transform;
                            }
                            scratch.Add(e);
                        }
                        if (lying)
                        {
                            BringFaceForward(scratch);
                            locks.transform = face;
                        }
                        else if (rear || gesture || idle || covered)
                            BringArmsForward(scratch, rear, !rear && (gesture || idle));
                        if (breathing && hasHead && !rear && torso.frame == 4)
                        {
                            // As the neck bends, tuck the top of the hip-anchored
                            // hair under the head. Keep the ends on the hips.
                            var m = mantle.transform;
                            m.m01 -= Mathf.Clamp(face.m02 - m.m02 + 100 * m.m01, -46, 46) / 157;
                            m.m11 -= Mathf.Clamp(face.m12 - m.m12 + 100 * m.m11, 0, 50) / 157;
                            mantle.transform = m;
                        }
                        if (tuck)
                        {
                            // Compress around the hairline, not the neck pivot.
                            locks.transform = Local(locks.transform, 0, -121, 1, .73f, 0, 0);
                            Shift(ref locks.transform, face, 0, 9);
                        }
                        if (emerging) wings.multAlpha = mantle.multAlpha = tail.multAlpha = 0;
                        scratch.Add(wings);
                        scratch.Add(locks);
                        scratch.Add(mantle);
                        scratch.Add(tail);
                        table.pose[idx] = Append(data, f, scratch);
                    }
                }
                Debug.Log($"[Lila.OniDuplicants] Motion {count} native, {frames.Count - count} alternate frames");
            }
        }

        // The tail drawing already points towards -X. Keep the pivot on the
        // same hip through turns. The actor's own flip mirrors every layer once.
        private static LayerPart PlaceTail(LayerPart torso, float size, float lean, float swing, bool idle)
        {
            var tail = torso;
            tail.symbol = Plume;
            tail.frame = 0;
            float sway = (idle ? .15f : .105f) * swing - .62f * lean;
            tail.transform = Local(torso.transform, -26, -22, size, size, 0, sway);
            return tail;
        }

        private static LayerPart PlaceWings(LayerPart torso, float size, float lean, float beat)
        {
            var wings = torso;
            wings.symbol = Feathers;
            wings.frame = 0;
            // Leave the tips visible beyond the hair even on the downbeat.
            wings.transform = Local(torso.transform, 0, -62, size * (1.03f + beat * .035f),
                size * (.88f + .18f * beat), 0, -.23f * lean);
            Shift(ref wings.transform, torso.transform, 0, -9 + 4 * beat);
            return wings;
        }

        // The native prone pose flattens the face against the floor. Align
        // the closed-eye drawing to the torso and keep it above the sleeve.
        private static Matrix2x3 Recline(Matrix2x3 pin, Matrix2x3 body)
        {
            float angle = Mathf.Atan2(body.m10, body.m00);
            float c = Mathf.Cos(angle) * .83f, s = Mathf.Sin(angle) * .83f;
            pin.m00 = pin.m11 = c;
            pin.m10 = s;
            pin.m01 = -s;
            pin.m02 -= 9;
            pin.m12 -= 53;
            return pin;
        }

        private static void BringFaceForward(List<LayerPart> parts)
        {
            for (int i = parts.Count - 1; i >= 0; --i)
            {
                var part = parts[i];
                if (part.symbol != Head) continue;
                parts.RemoveAt(i);
                parts.Insert(1, part);
                break;
            }
            for (int i = 1; i < parts.Count; ++i)
            {
                var part = parts[i];
                if (part.symbol != Lips) continue;
                parts.RemoveAt(i);
                parts.Insert(1, part);
                break;
            }
        }

        private static int Append(KBatchGroupData data, Frame f, List<LayerPart> parts)
        {
            f.firstElementIdx = data.frameElements.Count;
            f.numElements = parts.Count;
            data.frameElements.AddRange(parts);
            data.animFrames.Add(f);
            return data.animFrames.Count - 1;
        }

        // The breathing animation squashes the eye pin more than the head.
        // Rotate the artwork around its centre without replacing the expression.
        private static Matrix2x3 LevelEyes(Matrix2x3 eye, Matrix2x3 face)
        {
            float y = face.m00 * eye.m11 - face.m10 * eye.m01;
            if (Mathf.Abs(y) < .0001f) return eye;
            float angle = Mathf.Atan((face.m10 * eye.m00 - face.m00 * eye.m10) / y) - 9.84f * Mathf.Deg2Rad;
            if (Mathf.Abs(angle) > .15f) return eye;
            float c = Mathf.Cos(angle), s = Mathf.Sin(angle);
            return Local(eye, -4, 36, c, c, -s, s);
        }

        private static void BringArmsForward(List<LayerPart> parts, bool rear, bool both)
        {
            // Keep the near arm above the rear hair, leaving the far arm
            // behind the torso. Preserve the order within each group.
            int front = 1;
            if (!rear && !both)
            {
                // Do not disturb a tool or grip already in front of the fringe.
                while (front < parts.Count)
                {
                    var id = parts[front].symbol;
                    if (id == Hair || id == HatHair || id == Always) break;
                    ++front;
                }
            }
            for (int i = front; i < parts.Count; ++i)
            {
                var e = parts[i];
                var s = e.symbol;
                if (!both && s == Torso) break;
                // In a back view the sleeve seam starts under the hair.
                if (s != Hand && s != Cuff && s != ShortSleeve && s != Lower &&
                    (rear || (s != Sleeve && s != Upper && s != ArmPin && s != SleevePin)))
                    continue;
                if (i != front) { parts.RemoveAt(i); parts.Insert(front, e); }
                front++;
            }
            if (!rear) return;
            for (int i = front; i < parts.Count; ++i)
            {
                var e = parts[i];
                if (e.symbol != Hat && e.symbol != Hair && e.symbol != HatHair && e.symbol != Always) continue;
                if (i != front) { parts.RemoveAt(i); parts.Insert(front, e); }
                front++;
            }
        }

        private static void Shift(ref Matrix2x3 m, Matrix2x3 t, float x, float y)
        {
            m.m02 += t.m00 * x + t.m01 * y;
            m.m12 += t.m10 * x + t.m11 * y;
        }

        private static Matrix2x3 Local(Matrix2x3 t, float x, float y, float sx, float sy, float xy, float yx)
        {
            var m = t;
            m.m00 = t.m00 * sx + t.m01 * yx; m.m01 = t.m00 * xy + t.m01 * sy;
            m.m10 = t.m10 * sx + t.m11 * yx; m.m11 = t.m10 * xy + t.m11 * sy;
            m.m02 += (t.m00 - m.m00) * x + (t.m01 - m.m01) * y;
            m.m12 += (t.m10 - m.m10) * x + (t.m11 - m.m11) * y;
            return m;
        }

        [HarmonyPatch(typeof(KBatchedAnimInstanceData), nameof(KBatchedAnimInstanceData.WriteToTexture))]
        private static class Render
        {
            private static void Postfix(KAnimConverter.IAnimConverter ___target, NativeArray<byte> output_bytes, int output_index)
            {
                if (!(___target is KBatchedAnimController actor) || !Tables.TryGetValue(actor.batchGroupID, out var table)) return;
                int i = actor.GetCurrentFrameIndex();
                if ((uint)i >= table.pose.Length || table.pose[i] == 0) return;
                int code = Chibi.Style(actor);
                if (code < 0) return;
                int frame = table.pose[i];
                // U60 AnimInstanceData starts with a float frame index. Only change
                // this instance's submitted copy, never the controller's real frame.
                var data = output_bytes.Reinterpret<float>(1);
                data[output_index / sizeof(float)] = frame;
            }
        }
    }
}
