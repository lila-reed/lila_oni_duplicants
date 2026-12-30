using System;
using System.Reflection;
using HarmonyLib;
using WearableType = WearableAccessorizer.WearableType;

namespace Lila.OniDuplicants
{
    // Keep all real equipment and clothing records, including any suit skin.
    // Only change which set of visual overrides ApplyWearable selects.
    internal static class SuitDisplay
    {
        private static readonly MethodInfo Apply = AccessTools.Method(typeof(WearableAccessorizer), "ApplyWearable");
        private static readonly MethodInfo Owner = AccessTools.Method(typeof(HelmetController), "GetAssigneeController");

        private static readonly MethodInfo GetSuit = AccessTools.Method(typeof(WearableAccessorizer), "GetSuitEquippable");
        private static readonly MethodInfo Hide = AccessTools.Method(typeof(HelmetController), "HideHelmet");
        private static readonly MethodInfo Show = AccessTools.Method(typeof(HelmetController), "ShowHelmet");

        private static int Variant(Equippable suit)
        {
            switch (suit?.def?.Id)
            {
                case AtmoSuitConfig.ID: return 0;
                case JetSuitConfig.ID: return 1;
                case LeadSuitConfig.ID: return 2;
                default: return -1;
            }
        }

        internal static int Badge(WearableAccessorizer wearer)
        {
            if (!Preferences.Current.HideSuits || wearer == null) return -1;
            var outfits = wearer.Wearables;
            if (!outfits.TryGetValue(WearableType.CustomSuit, out var suit) &&
                !outfits.TryGetValue(WearableType.Suit, out suit)) return -1;
            if (suit?.BuildAnims == null) return -1;
            foreach (var file in suit.BuildAnims)
            {
                if (file == null) continue;
                switch (file.name)
                {
                    case "body_oxygen_kanim": return 0;
                    case "body_jetpack_kanim": return 1;
                    case "body_leadsuit_kanim": return 2;
                }
            }
            // A custom facade can replace the entire build. Use the item
            // in the suit slot in that case, never infer it from a shirt.
            return Variant(GetSuit.Invoke(wearer, null) as Equippable);
        }

        internal static void Refresh(WearableAccessorizer wearer)
        {
            // On load, deserialization can apply a suit before the new
            // controller has been bound. Re-evaluate once after binding.
            if (Badge(wearer) < 0) return;
            Apply.Invoke(wearer, null);
            var item = GetSuit.Invoke(wearer, null) as Equippable;
            if (item == null || Variant(item) < 0) return;
            var helmet = item.GetComponent<HelmetController>();
            if (helmet == null) return;
            var bound = Chibi.Bound(wearer.GetComponent<KBatchedAnimController>());
            (bound ? Hide : Show).Invoke(helmet, null);
        }

        [HarmonyPatch(typeof(WearableAccessorizer), "GetHighestAccessory")]
        private static class SuitLayer
        {
            private static void Postfix(WearableAccessorizer __instance, ref WearableType __result)
            {
                if (Badge(__instance) < 0 || !Chibi.Bound(__instance.GetComponent<KBatchedAnimController>())) return;
                __result = WearableType.Basic;
                __instance.GetComponent<SymbolOverrideController>()?.MarkDirty();
            }
        }

        // The helmet has its own controller. Suppress just its drawing,
        // including tracked exhaust, leaving navigation and oxygen intact.
        [HarmonyPatch(typeof(HelmetController), "ShowHelmet")]
        private static class Helmet
        {
            private static bool Prefix(HelmetController __instance)
            {
                if (!Preferences.Current.HideSuits) return true;
                if (Variant(__instance.GetComponent<Equippable>()) < 0) return true;
                if (!Chibi.Bound(Owner.Invoke(__instance, null) as KBatchedAnimController)) return true;
                // On deserialization the native suit makes the helmet pin visible
                // before the body is bound. Hiding it also clears the red placeholder.
                Hide.Invoke(__instance, null);
                return false;
            }
        }
    }
}
