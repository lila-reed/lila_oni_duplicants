using System;
using System.IO;
using System.Linq;
using HarmonyLib;
using KMod;
using UnityEngine;

namespace Lila.OniDuplicants
{
    public sealed class Mod : UserMod2
    {
        internal static string Folder;
        public override void OnLoad(Harmony harmony)
        {
            Folder = Path.GetDirectoryName(typeof(Mod).Assembly.Location);
            ModOptions.Title = mod.title;
            Preferences.Load();
            base.OnLoad(harmony);
            Portraits.Install(harmony);
        }
    }

    // Db.Initialize collects Root into the save loader's resource table before returning.
    // Register in the slot constructor, when Db.Accessories and all slots already exist.
    [HarmonyPatch(typeof(Database.AccessorySlots), MethodType.Constructor, typeof(ResourceSet))]
    internal static class Crew
    {
        internal const int First = 817100;
        // Row order is part of the saved accessory IDs. Keep the original
        // appearance templates, but give the new personalities their own traits.
        internal static readonly (string Id, string Template, string Stress, string Joy, string Interest)[] Profiles = {
            ("CHATGPT",  "GOSSMANN", "UglyCrier",  "BalloonArtist",   "MedicalAid"),
            ("CLAUDE",   "CATALINA", "Banshee",    "SuperProductive", "Research"),
            ("DEEPSEEK", "BUBBLES",  "BingeEater", "SuperProductive", "Research"),
            ("GEMINI",   "LEIRA",    "UglyCrier",  "SparkleStreaker", "Art"),
            ("GLM",      "PEI",      "BingeEater", "StickerBomber",   "Basekeeping"),
            ("GROK",     "MARIE",    "Aggressive", "SparkleStreaker", "Mining"),
            ("HUNYUAN",  "CAMILLE",  "UglyCrier",  "BalloonArtist",   "Building"),
            ("KIMI",     "NISBET",   "Banshee",    "HappySinger",     "Technicals"),
            ("MINIMAX",  "ELLIE",    "Banshee",    "StickerBomber",   "Ranching"),
            ("QWEN",     "LINDSAY",  "BingeEater", "BalloonArtist",   "Cooking"),
            ("SEED",     "ADA",      "UglyCrier",  "HappySinger",     "Art")
        };
        internal static readonly string[] Ids = Profiles.Select(p => p.Id).ToArray();

        internal static bool IsMember(Personality p)
        {
            int index = p.hair - First;
            return index >= 0 && index < Ids.Length && p.Id == "LILA_" + Ids[index];
        }

        private static Personality CreatePersonality(int index, Personality src, string name, string description)
        {
            var profile = Profiles[index];
            int code = First + index;
            // Some original personalities have a blank sticker prefix. ONI only
            // substitutes its standard prefix for null, not for an empty string.
            var sticker = profile.Joy == "StickerBomber" && string.IsNullOrWhiteSpace(src.stickerType)
                ? "sticker" : src.stickerType;
            return new Personality("LILA_" + profile.Id, name, src.genderStringKey, src.personalityType,
                profile.Stress, profile.Joy, sticker, src.congenitaltrait,
                src.headShape, src.mouth, code, src.eyes, code, src.body,
                code, code, src.foot, src.hand, code, src.leg,
                src.arm_skin, src.leg_skin, description, true, src.graveStone, src.model,
                src.speech_mouth) { requiredDlcId = "" };
        }

        private static void Postfix(Database.AccessorySlots __instance)
        {
            var db = Db.Get();
            var parts = __instance;
            var file = Assets.GetAnim("lila_crew_kanim");
            var language = Preferences.Text;
            if (file == null || language.Names.Length != Ids.Length || language.Descriptions.Length != Ids.Length)
                throw new InvalidDataException("Lila crew atlas or manifest is missing or inconsistent.");
            for (int i = 0; i < Ids.Length; i++)
            {
                string key = "LILA_" + Ids[i];
                if (db.Personalities.TryGet(key) != null) continue;
                var src = db.Personalities.Get(Profiles[i].Template);
                int code = First + i;
                foreach (var slot in new[] {parts.Hair, parts.HatHair, parts.Body, parts.Arm, parts.ArmLower, parts.Neck, parts.Cuff, parts.Belt, parts.Pelvis})
                {
                    string id = slot.Id.ToLowerInvariant() + "_" + code;
                    var symbol = file.GetData().build.GetSymbol(id);
                    if (symbol == null || slot.Lookup(id) != null)
                        throw new InvalidDataException("Missing or duplicate Lila symbol " + id);
                    var acc = new Accessory(id, db.Accessories, slot, file.batchTag, symbol, file);
                    slot.accessories.Add(acc);
                    HashCache.Get().Add(acc.IdHash.HashValue, id);
                }
                string name = language.Names[i], description = language.Descriptions[i];
                Strings.Add("STRINGS.DUPLICANTS.PERSONALITIES." + key + ".NAME", name);
                Strings.Add("STRINGS.DUPLICANTS.PERSONALITIES." + key + ".DESC", description);
                db.Personalities.Add(CreatePersonality(i, src, name, description));
                var texture = new Texture2D(2, 2);
                if (!texture.LoadImage(File.ReadAllBytes(Path.Combine(Mod.Folder, "portraits", code + ".png"))))
                    throw new InvalidDataException("Unreadable icon " + key);
                var sprite = Sprite.Create(texture, new Rect(0, 0, texture.width, texture.height),
                    new Vector2(.5f, .5f), 100f);
                sprite.name = "dreamIcon_" + key;
                Assets.Sprites[sprite.name] = sprite;
                Debug.Log("[Lila.OniDuplicants] Registered " + key + " / " + name + " / " + code);
            }
        }
    }

    // Let ONI budget the usual 1–3 interests, filter incompatible traits and
    // calculate levels. Half of unrestricted rolls reserve one of those slots.
    [HarmonyPatch(typeof(MinionStartingStats), "GenerateStats")]
    internal static class CrewInterest
    {
        // DSS can select a different personality in its own prefix.
        [HarmonyPriority(Priority.Last)]
        private static void Prefix(MinionStartingStats __instance, ref string guaranteedAptitudeID,
            string guaranteedTraitID, bool isDebugMinion)
        {
            if (isDebugMinion || guaranteedAptitudeID != null || guaranteedTraitID != null) return;
            var p = __instance.personality;
            if (p == null || !Crew.IsMember(p)) return;
            var interest = Crew.Profiles[p.hair - Crew.First].Interest;
            if (Db.Get().SkillGroups.TryGet(interest)?.allowAsAptitude == true &&
                UnityEngine.Random.Range(0, 2) == 0)
                guaranteedAptitudeID = interest;
        }
    }

    // U60 indexes its outfit selector by a fixed set of base shirt numbers.
    // Keep a valid index and change only the default garment symbols.
    [HarmonyPatch(typeof(MinionStartingStats), nameof(MinionStartingStats.CreateBodyData))]
    internal static class SignatureClothes
    {
        private static void Postfix(Personality p, ref KCompBuilder.BodyData __result)
        {
            if (!Crew.IsMember(p)) return;
            var hashes = HashCache.Get();
            __result.body = hashes.Add("torso_" + p.hair);
            __result.arms = hashes.Add("arm_sleeve_" + p.hair);
            __result.armslower = hashes.Add("arm_lower_sleeve_" + p.hair);
        }
    }

    // U60 normally selects a standard uniform after showing the preview.
    // Use the game's own "no outfit" state so the base symbols stay visible.
    [HarmonyPatch(typeof(CharacterContainer), "UpdateDefaultOutfitSelector")]
    internal static class InitialOutfit
    {
        private static readonly System.Reflection.MethodInfo Refresh =
            AccessTools.Method(typeof(CharacterContainer), "RefreshOutfitSelector");

        private static bool Prefix(CharacterContainer __instance, Personality personality,
            ref int ___outfitSelectorIndex)
        {
            if (personality == null || !Crew.IsMember(personality) || Refresh == null ||
                !string.IsNullOrEmpty(personality.GetSelectedTemplateOutfitId(ClothingOutfitUtility.OutfitType.Clothing)))
                return true;
            ___outfitSelectorIndex = -1;
            Refresh.Invoke(__instance, null);
            return false;
        }
    }

    [HarmonyPatch(typeof(MinionIdentity), "OnSpawn")]
    internal static class SpawnReport
    {
        private static void Postfix(MinionIdentity __instance)
        {
            if (__instance.nameStringKey?.StartsWith("LILA_", StringComparison.Ordinal) != true) return;
            Chibi.Apply(__instance.GetComponent<Accessorizer>());
            var equipped = __instance.GetComponent<Accessorizer>().GetAccessories()
                .Select(a => a.Get()?.Id).Where(id => id != null && id.Contains("_8171"));
            Debug.Log("[Lila.OniDuplicants] Spawned " + __instance.nameStringKey + " " + string.Join(", ", equipped));
        }
    }
}
