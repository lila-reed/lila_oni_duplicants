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
            // Deserialization can apply clothing before the controller is bound.
            // Re-evaluate on binding and when a reused controller loses its look.
            if (wearer == null || wearer.Wearables.Count == 0 ||
                (!Preferences.Current.HideClothes && Badge(wearer) < 0)) return;
            Apply.Invoke(wearer, null);
            if (Badge(wearer) < 0) return;
            var item = GetSuit.Invoke(wearer, null) as Equippable;
            if (item == null || Variant(item) < 0) return;
            var helmet = item.GetComponent<HelmetController>();
            if (helmet == null) return;
            var bound = Chibi.Bound(wearer.GetComponent<KBatchedAnimController>());
            (bound ? Hide : Show).Invoke(helmet, null);
        }

        private static WearableType Visible(WearableAccessorizer wearer, WearableType original)
        {
            // Preserve the original suit toggle: its badge replaces the suit
            // and the underlying clothing. Clothing has its own switch when
            // no suit is being suppressed.
            if (Badge(wearer) >= 0) return WearableType.Basic;
            if (!Preferences.Current.HideClothes) return original;
            WearableType result = WearableType.Basic;
            foreach (var type in wearer.Wearables.Keys)
            {
                if (type == WearableType.CustomClothing || type == WearableType.Outfit ||
                    type == WearableType.Shoes) continue;
                if (type > result) result = type;
            }
            return result;
        }

        private static bool Customize(WearableAccessorizer wearer) =>
            (Preferences.Current.HideClothes || Preferences.Current.HideSuits) &&
            Chibi.Bound(wearer.GetComponent<KBatchedAnimController>());

        [HarmonyPatch(typeof(WearableAccessorizer), "GetHighestAccessory")]
        private static class SuitLayer
        {
            private static void Postfix(WearableAccessorizer __instance, ref WearableType __result)
            {
                if (!Customize(__instance)) return;
                var visible = Visible(__instance, __result);
                if (__result != visible)
                {
                    __result = visible;
                    __instance.GetComponent<SymbolOverrideController>()?.MarkDirty();
                }
            }
        }

        // The wardrobe also calls UpdateVisibleSymbols independently of
        // ApplyWearable. Use the same selection for its visibility flags so
        // sleeves, trousers, skirts and shoes agree with the active build.
        [HarmonyPatch(typeof(WearableAccessorizer), "UpdateVisibleSymbols", new[] { typeof(WearableType) })]
        private static class VisibleSymbols
        {
            private static void Prefix(WearableAccessorizer __instance, ref WearableType wearableType)
            {
                if (Customize(__instance))
                {
                    wearableType = Visible(__instance, wearableType);
                    // SkirtHACK adds a separate torso override for cropped
                    // tops. ApplyWearable removes the original symbol names,
                    // which do not include this synthesized torso target.
                    if (wearableType == WearableType.Basic &&
                        __instance.Wearables.TryGetValue(WearableType.CustomClothing, out var clothes))
                        __instance.GetComponent<SymbolOverrideController>()?.RemoveSymbolOverride(
                            "torso", clothes.buildOverridePriority);
                }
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
