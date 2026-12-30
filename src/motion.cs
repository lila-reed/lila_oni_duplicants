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
    // two optional accessories their own pins, transparent on other builds.
    // For poses needing a different drawing order keep a separate render
    // frame. Navigation, events, facial expressions and the animation clock
    // all continue to use the original indices.
    internal static class Motion
    {
        internal const string Tail = "lila_tail", Wings = "lila_wings";
        private static readonly KAnimHashedString Torso = "torso", Belt = "belt", Pelvis = "pelvis",
            Head = "snapto_headshape", Lips = "snapto_mouth", Eyes = "snapto_eyes",
            Hair = "snapto_hair", Hat = "snapto_hat", HatHair = "snapto_hat_hair", Always = "snapto_hair_always",
            Upper = "arm_upper", Sleeve = "arm_sleeve", Lower = "arm_lower", ShortSleeve = "arm_lower_sleeve",
            Hand = "hand_paint", Cuff = "cuff", Plume = Tail, Feathers = Wings;

        private sealed class Table
        {
            internal int[] pose;
            internal int[] shoulder;
        }
        private static readonly Dictionary<HashedString, Table> Tables = new Dictionary<HashedString, Table>();

        private static void Slot(KBatchGroupData data, KAnimHashedString name)
        {
            int start = data.symbolFrameInstances.Count, index = data.GetSymbolCount();
            data.AddBuildSymbol(new KAnim.Build.Symbol
            {
                build = data.GetSymbol(Torso).build, hash = name, firstFrameIdx = start,
                numFrames = 1, numLookupFrames = 1, frameLookup = new[] { start }, symbolIndexInSourceBuild = index
            });
            data.symbolFrameInstances.Add(new KAnim.Build.SymbolFrameInstance { symbolIdx = index, duration = 1 });
        }

        [HarmonyPatch(typeof(KGlobalAnimParser), nameof(KGlobalAnimParser.PostParse))]
        private static class Prepare
        {
            private static void Postfix(KBatchGroupData data)
            {
                if (data.animFrames.Count < 1000 || data.GetSymbol(Torso) == null || data.GetSymbol(Hair) == null ||
                    data.GetSymbol(Sleeve) == null || data.GetSymbol(Plume) != null) return;
                var frames = data.animFrames;
                var elements = data.frameElements;
                int count = frames.Count, cursor = 0;
                // Never rewrite a non-contiguous or already extended foreign layout.
                foreach (var f in frames)
                {
                    if (f.firstElementIdx != cursor || f.numElements > 118) return;
                    cursor += f.numElements;
                }
                if (cursor != elements.Count) return;
                Slot(data, Feathers);
                Slot(data, Plume);
                var table = new Table { pose = new int[count], shoulder = new int[count] };
                Tables[data.groupID] = table;

                // Expand from the end, leaving native symbol order and all frame numbers intact.
                // The body group is large. Do not keep a second full set of frame elements.
                int expanded = elements.Count + 2 * count;
                // Reserve the measured U60 alternate layers too, avoiding a
                // capacity doubling near the end of this large build.
                elements.Capacity = Math.Max(elements.Capacity, expanded + count * 12);
                while (elements.Count < expanded) elements.Add(default);
                for (int i = count - 1; i >= 0; --i)
                {
                    var f = frames[i];
                    int from = f.firstElementIdx;
                    f.firstElementIdx += i * 2;
                    for (int j = f.numElements - 1; j >= 0; --j)
                        elements[f.firstElementIdx + j] = elements[from + j];
                    int end = f.firstElementIdx + f.numElements;
                    elements[end] = new LayerPart { symbol = Feathers };
                    elements[end + 1] = new LayerPart { symbol = Plume };
                    f.numElements += 2;
                    frames[i] = f;
                }
                data.UpdateMaxVisibleSymbols(data.maxVisibleSymbols + 2);
                var scratch = new List<LayerPart>(120);
                foreach (var anim in data.anims)
                {
                    string file = anim.animFile.name;
                    bool gesture = file.Contains("thumbsup") || file.Contains("highfive") || file.Contains("wave") ||
                        file.Contains("fingergun") || file.Contains("cheer") || file.Contains("clap") || file.Contains("dance");
                    bool idle = file.StartsWith("anim_idle", StringComparison.Ordinal);
                    bool pole = file.Contains("firepole");
                    bool sleeping = file.Contains("sleep");
                    bool portal = file.Contains("warp_portal");
                    bool soft = idle || gesture || file.Contains("sleep") || file.Contains("stretch") ||
                        file.Contains("fall") || file.Contains("portal") || file.Contains("teleport") || file.Contains("loco_new");
                    for (int n = 0; n < anim.numFrames; ++n)
                    {
                        int idx = anim.firstFrameIdx + n;
                        if ((uint)idx >= count) break;
                        var f = frames[idx];
                        int end = f.firstElementIdx + f.numElements - 2;
                        LayerPart torso = default;
                        bool rear = false, raised = false, hasHead = false;
                        Matrix2x3 face = default;
                        for (int j = f.firstElementIdx; j < end; ++j)
                        {
                            var e = elements[j];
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
                        float lean = Mathf.Clamp(t.m10, -.55f, .55f);
                        float beat = Mathf.Sin(phase + .94f);
                        var tail = torso;
                        tail.frame = 0;
                        tail.symbol = Plume;
                        float side = rear ? -1 : 1;
                        float size = lying || sleeping ? .49f : pole ? .70f : folded ? .68f : rear ? .92f : 1.06f;
                        tail.transform = Local(t, 26, -22, side * size, size, 0,
                            side * ((idle ? .15f : .105f) * swing - .62f * lean));
                        if (rear) Shift(ref tail.transform, t, -52, 0);
                        var wings = torso;
                        wings.frame = 0;
                        wings.symbol = Feathers;
                        size = lying || sleeping ? .56f : folded ? .65f : rear ? .88f : 1f;
                        wings.transform = Local(t, 0, -62, size * (.96f + beat * .04f),
                            size * (.88f + .18f * beat), 0, -.23f * lean);
                        Shift(ref wings.transform, t, 0, -9 + 4 * beat);
                        elements[end] = wings;
                        elements[end + 1] = tail;
                        if (!rear && !soft && !raised && !pole)
                        {
                            LiftWings(elements, f.firstElementIdx, end);
                            continue;
                        }
                        scratch.Clear();
                        for (int j = f.firstElementIdx; j < end; ++j)
                        {
                            var e = elements[j];
                            // Slot 3 contains its own fringe and closed eyelids.
                            // It also occurs in stress and injury animations.
                            if (raised && (e.symbol == Hair || e.symbol == HatHair || e.symbol == Always || e.symbol == Eyes)) continue;
                            if (emerging && e.symbol == Pelvis) continue;
                            if (lying && e.symbol == Head) e.transform = face;
                            if (raised && e.symbol == Lips && (lying || e.frame != 17))
                            {
                                e.transform = face;
                                Shift(ref e.transform, face, e.frame == 17 ? 32 : 19, e.frame == 17 ? -93 : -53);
                            }
                            if (pole && (e.symbol == Sleeve || e.symbol == Upper))
                                e.transform = Local(e.transform, 0, 15, .78f, 1, 0, 0);
                            if ((soft || rear) && (e.symbol == Belt || e.symbol == Pelvis))
                            {
                                float delay = (.37f * lean - .083f * Mathf.Sin(phase - 1.6f));
                                e.transform = Local(e.transform, 0, -43, 1, 1 - .028f * swing, delay, 0);
                            }
                            scratch.Add(e);
                        }
                        if (lying) BringFaceForward(scratch);
                        else if (rear) BringForward(scratch, true);
                        else if (gesture || idle) BringForward(scratch, false);
                        if (emerging) wings.multAlpha = tail.multAlpha = 0;
                        scratch.Add(wings);
                        scratch.Add(tail);
                        if (!rear)
                        {
                            LiftWings(elements, f.firstElementIdx, end);
                            if (!lying) LiftWings(scratch, 0, scratch.Count - 2);
                        }
                        table.pose[idx] = Append(data, f, scratch);
                        if (!idle || rear) continue;
                        // Seed's shoulder armour has a lower socket. Move the shoulder
                        // end first and compensate down the upper arm to keep the elbow.
                        for (int j = 0; j < scratch.Count; ++j)
                        {
                            var e = scratch[j];
                            if (e.symbol != Sleeve && e.symbol != Upper) continue;
                            var m = e.transform;
                            float dx = (m.m02 < t.m02 ? -1 : 1) * 5f;
                            float dy = 12f + 2f * Mathf.Sin(phase + .28f);
                            m.m02 += dx; m.m12 += dy;
                            m.m01 -= dx / 49f; m.m11 -= dy / 49f;
                            e.transform = m;
                            scratch[j] = e;
                        }
                        table.shoulder[idx] = Append(data, f, scratch);
                    }
                }
                Debug.Log($"[Lila.OniDuplicants] Motion {count} native, {frames.Count - count} alternate frames");
            }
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
                parts.Insert(0, part);
                break;
            }
            for (int i = 1; i < parts.Count; ++i)
            {
                var part = parts[i];
                if (part.symbol != Lips) continue;
                parts.RemoveAt(i);
                parts.Insert(0, part);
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

        // The face and the rear locks share one head image. Keep the wing
        // tips above that image, beneath the bangs and foreground hands.
        private static void LiftWings(List<LayerPart> parts, int start, int wing)
        {
            var item = parts[wing];
            for (int i = wing - 1; i >= start; --i)
            {
                if (parts[i].symbol != Head) continue;
                for (int j = wing; j > i; --j) parts[j] = parts[j - 1];
                parts[i] = item;
                break;
            }
        }

        private static void BringForward(List<LayerPart> parts, bool rear)
        {
            // Stable partition, keeping fingers in front of cuffs and hats above hair.
            int front = 0;
            for (int i = 0; i < parts.Count; ++i)
            {
                var e = parts[i];
                var s = e.symbol;
                if (rear ? (s != Hat && s != Hair && s != HatHair && s != Always)
                         : (s != Hand && s != Cuff && s != ShortSleeve && s != Lower && s != Sleeve && s != Upper))
                    continue;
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
                int frame = code == Crew.First + 10 && table.shoulder[i] != 0 ? table.shoulder[i] : table.pose[i];
                // U60 AnimInstanceData starts with a float frame index. Only change
                // this instance's submitted copy, never the controller's real frame.
                var data = output_bytes.Reinterpret<float>(1);
                data[output_index / sizeof(float)] = frame;
            }
        }
    }
}
