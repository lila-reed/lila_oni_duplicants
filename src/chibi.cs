using System;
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
        private readonly KAnim.Build atlas;
        private readonly int code;
        internal readonly KAnim.Build.Symbol Eyes, Mouth, Blink;

        private Chibi(int code)
        {
            this.code = code;
            atlas = Assets.GetAnim("lila_crew_kanim").GetData().build;
            Eyes = Part("eyes");
            Mouth = Part("mouth", true);
            Blink = Part("blink", true);
        }

        private KAnim.Build.Symbol Part(string name, bool shared = false)
        {
            string key = name + "_" + (shared ? Crew.First : code);
            return atlas.GetSymbol(key) ?? throw new InvalidOperationException("Missing KAnim symbol " + key);
        }

        internal static void Apply(Accessorizer accessories)
        {
            if (accessories == null) return;
            var controller = accessories.GetComponent<KBatchedAnimController>();
            if (controller == null) return;
            Active.Remove(controller);
            var hair = accessories.GetAccessory(Db.Get().AccessorySlots.Hair);
            if (hair == null || hair.animFile == null || hair.animFile.name != "lila_crew_kanim") return;
            if (!int.TryParse(hair.Id.Substring("hair_".Length), out int code) ||
                code < Crew.First || code >= Crew.First + Crew.Ids.Length) return;

            var look = new Chibi(code);
            Active.Add(controller, look);
            var swaps = accessories.GetComponent<SymbolOverrideController>();
            // Priority 0 is the same layer as Accessorizer. Outfits, suits and
            // speech still take precedence. Swapping to a vanilla dupe replaces it.
            swaps.AddSymbolOverride("snapto_headshape", look.Part("headshape"));
            swaps.AddSymbolOverride("snapto_eyes", look.Eyes);
            swaps.AddSymbolOverride("snapto_mouth", look.Mouth);
            foreach (string target in Limbs)
                swaps.AddSymbolOverride(target, look.Part(target,
                    target == "hand_paint" || target == "arm_upper" || target == "arm_lower"));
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

        // FaceGraph writes the current expression directly after symbol overrides.
        // Keep its expression/side-view selection, changing only the source art.
        [HarmonyPatch(typeof(FaceGraph), "ApplyShape", new Type[] {typeof(KAnim.Build.Symbol),
            typeof(KBatchedAnimController), typeof(KAnimFile), typeof(KAnimHashedString), typeof(bool)})]
        internal static class Expression
        {
            private static readonly KAnimHashedString EyeSlot = "snapto_eyes";
            private static readonly KAnimHashedString MouthSlot = "snapto_mouth";
            private static void Prefix(ref KAnim.Build.Symbol variation_symbol,
                KBatchedAnimController controller, KAnimHashedString symbol_name_in_shape_file)
            {
                if (!Active.TryGetValue(controller, out var look)) return;
                if (symbol_name_in_shape_file == EyeSlot) variation_symbol = look.Eyes;
                else if (symbol_name_in_shape_file == MouthSlot) variation_symbol = look.Mouth;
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
