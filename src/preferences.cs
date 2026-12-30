using System;
using System.Collections.Generic;
using System.IO;
using System.Text;
using HarmonyLib;
using Newtonsoft.Json;
using UnityEngine;

namespace Lila.OniDuplicants
{
    internal sealed class Language
    {
        public string[] Names { get; set; }
        public string[] Descriptions { get; set; }
        public string About { get; set; }
        public string Options { get; set; }
        public string Appearance { get; set; }
        public string HideSuits { get; set; }
        public string SuitHelp { get; set; }
        public string HideClothes { get; set; }
        public string ClothesHelp { get; set; }
        public string Chance { get; set; }
        public string ChanceHelp { get; set; }
        public string Automatic { get; set; }
        public string Defaults { get; set; }
        public string NameHelp { get; set; }
        public string Save { get; set; }
        public string Cancel { get; set; }
        public string Reset { get; set; }
        public string Failed { get; set; }
    }

    internal sealed class Preferences
    {
        public bool HideSuits { get; set; } = true;
        public bool HideClothes { get; set; } = true;
        // -1 delegates selection entirely to the game's original picker.
        private int crewPercent = -1;
        public int CrewPercent
        {
            get => crewPercent;
            set => crewPercent = Mathf.Clamp(value, -1, 100);
        }
        public Dictionary<string, string> Names { get; set; } = new Dictionary<string, string>();

        internal static Preferences Current { get; private set; } = new Preferences();
        private static Dictionary<string, Language> languages;
        private static string FilePath => Path.Combine(KMod.Manager.GetDirectory(), "config", "Lila.OniDuplicants", "settings.json");

        internal static Language Text => ForLocale(Localization.GetLocale()?.Code);
        internal static Language ForLocale(string locale)
        {
            string key = (locale ?? "").Split('-', '_')[0].ToLowerInvariant();
            return languages.TryGetValue(key, out var language) ? language : languages["en"];
        }

        internal static void Load()
        {
            languages = JsonConvert.DeserializeObject<Dictionary<string, Language>>(
                File.ReadAllText(Path.Combine(Mod.Folder, "languages.json")));
            try
            {
                if (!File.Exists(FilePath)) return;
                // A saved 0.6 profile used ordinary clothes and has no HideClothes key.
                var settings = new Preferences { HideClothes = false };
                JsonConvert.PopulateObject(File.ReadAllText(FilePath), settings);
                Current = settings;
                if (Current.Names == null) Current.Names = new Dictionary<string, string>();
            }
            catch (Exception e)
            {
                Debug.LogWarning("[Lila.OniDuplicants] Could not read settings. Using defaults. " + e.Message);
            }
        }

        internal string CustomName(int index)
        {
            return Names.TryGetValue(Crew.Ids[index], out string name) ? Clean(name) : "";
        }

        // Names appear inside rich text. Keep markup and line breaks out of
        // generated stats, even if the user edited the configuration by hand.
        internal static string Clean(string value)
        {
            if (string.IsNullOrWhiteSpace(value)) return "";
            var text = new StringBuilder();
            foreach (char c in value)
                if (!char.IsControl(c) && c != '<' && c != '>') text.Append(c);
            return text.ToString().Trim();
        }

        internal bool Save()
        {
            try
            {
                string file = FilePath;
                Directory.CreateDirectory(Path.GetDirectoryName(file));
                string temp = file + ".tmp";
                File.WriteAllText(temp, JsonConvert.SerializeObject(this, Formatting.Indented));
                if (File.Exists(file)) File.Replace(temp, file, null);
                else File.Move(temp, file);
                Current = this;
                return true;
            }
            catch (Exception e)
            {
                Debug.LogWarning("[Lila.OniDuplicants] Could not save settings. " + e.Message);
                return false;
            }
        }

        // Personalities and saved MinionIdentity names remain stable. Both
        // the starting crew and the printing pod use this generator.
        [HarmonyPatch(typeof(MinionStartingStats), "GenerateStats")]
        private static class StartingName
        {
            private static void Postfix(MinionStartingStats __instance)
            {
                var personality = __instance.personality;
                if (personality == null || !Crew.IsMember(personality)) return;
                string name = Current.CustomName(personality.hair - Crew.First);
                if (name.Length > 0) __instance.Name = name;
            }
        }
    }
}
