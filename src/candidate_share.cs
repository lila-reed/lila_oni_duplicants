using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using HarmonyLib;

namespace Lila.OniDuplicants
{
    // Limit weighting to random character cards. Fixed personalities, world
    // encounters, debug spawns and care-package selection bypass this scope.
    [HarmonyPatch(typeof(CharacterContainer), nameof(CharacterContainer.GenerateCharacter))]
    internal static class CandidateShareScope
    {
        [ThreadStatic] internal static CharacterContainer Current;

        private static void Prefix(CharacterContainer __instance, out CharacterContainer __state)
        {
            __state = Current;
            Current = __instance;
        }

        private static void Finalizer(CharacterContainer __state)
        {
            Current = __state;
        }
    }

    [HarmonyPatch(typeof(Database.Personalities), nameof(Database.Personalities.GetRandom),
        new Type[] { typeof(List<Tag>), typeof(bool), typeof(bool) })]
    internal static class CandidateShare
    {
        private static readonly FieldInfo Containers = AccessTools.Field(typeof(CharacterContainer), "containers");

        private static bool Prefix(List<Tag> models, bool onlyEnabledMinions, bool onlyStartingMinions,
            ref Personality __result)
        {
            int percent = Preferences.Current.CrewPercent;
            var current = CandidateShareScope.Current;
            if (percent < 0 || current == null || Containers == null || models == null) return true;

            // GetAll applies the game's enabled, starter and current-save DLC filters.
            // Mirror IsCharacterInvalid before choosing a group so exhausted groups
            // cannot force repeated rolls or duplicate already-recruited characters.
            var containers = Containers.GetValue(null) as List<CharacterContainer>;
            var crew = new List<Personality>();
            var other = new List<Personality>();
            foreach (var p in Db.Get().Personalities.GetAll(onlyEnabledMinions, onlyStartingMinions))
            {
                if (!models.Contains(p.model)) continue;
                if (containers != null && containers.Any(c => c != null && c != current &&
                    c.Stats != null && c.Stats.IsValid && c.Stats.personality?.Id == p.Id)) continue;
                if (p.model != GameTags.Minions.Models.Bionic &&
                    Components.LiveMinionIdentities.Items.Any(id => id.personalityResourceId == p.Id)) continue;
                (Crew.IsMember(p) ? crew : other).Add(p);
            }

            // Only roll the share if both groups can fill this card.
            if (crew.Count == 0 && other.Count == 0) return true;
            bool wantCrew = other.Count == 0 || (crew.Count > 0 &&
                (percent == 100 || (percent > 0 && UnityEngine.Random.Range(0, 100) < percent)));
            var group = wantCrew ? crew : other;
            __result = group[UnityEngine.Random.Range(0, group.Count)];
            return false;
        }
    }
}
