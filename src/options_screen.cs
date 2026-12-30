using HarmonyLib;
using TMPro;
using UnityEngine;
using UnityEngine.UI;

namespace Lila.OniDuplicants
{
    // Use the game's existing mod row, language font and modal stack. No
    // options library or additional DLL is required.
    [HarmonyPatch(typeof(ModsScreen), "BuildDisplay")]
    internal static class ModOptions
    {
        internal static string Title;

        private static void Postfix(ModsScreen __instance, Transform ___entryParent)
        {
            var text = Preferences.Text;
            for (int i = ___entryParent.childCount - 1; i >= 0; --i)
            {
                var row = ___entryParent.GetChild(i);
                if (row.name != Title) continue;
                var refs = row.GetComponent<HierarchyReferences>();
                if (refs == null) continue;
                var manage = refs.GetReference<KButton>("ManageButton");
                if (manage == null || manage.transform.parent.Find("LilaOptions") != null) return;
                var button = Object.Instantiate(manage, manage.transform.parent, false);
                button.name = "LilaOptions";
                button.transform.SetSiblingIndex(manage.transform.GetSiblingIndex());
                button.ClearOnClick();
                button.isInteractable = true;
                var label = button.GetComponentInChildren<LocText>(true);
                label.text = text.Options;
                var tip = button.GetComponent<ToolTip>();
                if (tip != null) tip.toolTip = text.Appearance;
                var about = refs.GetReference<ToolTip>("Description");
                if (about != null) about.toolTip = text.About;
                button.onClick += () => OptionsScreen.Open(__instance, label.font);
                button.gameObject.SetActive(true);
                return;
            }
        }
    }

    internal sealed class OptionsScreen : KModalScreen
    {
        private readonly KInputTextField[] inputs = new KInputTextField[Crew.Ids.Length];
        private TMP_FontAsset font;
        private Toggle hideSuits, hideClothes;
        private KInputTextField percent;
        private TextMeshProUGUI error;
        private static readonly Color Ink = new Color32(43, 44, 60, 255);
        private static readonly Color Muted = new Color32(194, 198, 218, 255);
        private static readonly Color Accent = new Color32(157, 70, 109, 255);
        private static readonly Color Slate = new Color32(76, 82, 106, 255);

        internal static void Open(ModsScreen screen, TMP_FontAsset font)
        {
            var root = new GameObject("LilaSettings", typeof(RectTransform));
            root.SetActive(false);
            var rect = (RectTransform)root.transform;
            rect.SetParent(screen.transform, false);
            rect.anchorMin = Vector2.zero;
            rect.anchorMax = Vector2.one;
            rect.offsetMin = rect.offsetMax = Vector2.zero;
            root.AddComponent<LayoutElement>().ignoreLayout = true;
            var modal = root.AddComponent<OptionsScreen>();
            modal.pause = false;
            modal.font = font;
            modal.Build(rect);
            modal.Activate();
        }

        public override float GetSortKey() => 150f;

        private static RectTransform Box(Transform parent, string name, float x, float y, float w, float h)
        {
            var child = new GameObject(name, typeof(RectTransform));
            var rect = (RectTransform)child.transform;
            rect.SetParent(parent, false);
            rect.anchorMin = rect.anchorMax = rect.pivot = new Vector2(0, 1);
            rect.sizeDelta = new Vector2(w, h);
            rect.anchoredPosition = new Vector2(x, -y);
            return rect;
        }

        private static Image Fill(RectTransform rect, Color color)
        {
            var image = rect.gameObject.AddComponent<Image>();
            image.color = color;
            return image;
        }

        private TextMeshProUGUI Label(Transform parent, string text, float x, float y, float w, float h,
            float size, Color color, TextAlignmentOptions alignment = TextAlignmentOptions.MidlineLeft)
        {
            var rect = Box(parent, "Label", x, y, w, h);
            var label = rect.gameObject.AddComponent<TextMeshProUGUI>();
            label.font = font;
            label.fontSize = size;
            label.alignment = alignment;
            label.raycastTarget = false;
            label.richText = false;
            label.color = color;
            label.text = text;
            return label;
        }

        private void AddButton(Transform parent, string caption, float x, float width, Color bg,
            UnityEngine.Events.UnityAction action, float y = 685)
        {
            var rect = Box(parent, caption, x, y, width, 44);
            var image = Fill(rect, bg);
            var button = rect.gameObject.AddComponent<Button>();
            button.targetGraphic = image;
            button.onClick.AddListener(action);
            Label(rect, caption, 4, 0, width - 8, 44, 18, Color.white, TextAlignmentOptions.Center);
        }

        private Toggle Choice(Transform parent, string title, string help, float x, bool enabled)
        {
            var row = Box(parent, title, x, 72, 412, 39);
            var bg = Fill(row, Slate);
            var mark = Fill(Box(row, "Mark", 13, 9, 21, 21), Ink);
            var toggle = row.gameObject.AddComponent<Toggle>();
            toggle.targetGraphic = bg;
            toggle.graphic = Fill(Box(mark.transform, "On", 3, 3, 15, 15), new Color32(115, 242, 204, 255));
            toggle.toggleTransition = Toggle.ToggleTransition.None;
            toggle.isOn = enabled;
            Label(row, title, 47, 0, 360, 39, 18, Color.white);
            Label(parent, help, x + 2, 115, 408, 62, 16, Muted);
            return toggle;
        }

        private KInputTextField Field(Transform parent, string id, string hint, float x, float y, float width)
        {
            var field = Box(parent, id, x, y, width, 38);
            var surface = Fill(field, new Color32(245, 245, 251, 255));
            var area = Box(field, "Viewport", 8, 1, width - 16, 36);
            area.gameObject.AddComponent<RectMask2D>();
            var inputText = Label(area, "", 0, 0, width - 16, 36, 18, Ink);
            inputText.textWrappingMode = TextWrappingModes.NoWrap;
            var input = field.gameObject.AddComponent<KInputTextField>();
            input.targetGraphic = surface;
            input.textViewport = area;
            input.textComponent = inputText;
            input.placeholder = Label(area, hint, 0, 0, width - 16, 36, 17, new Color32(126, 132, 152, 255));
            input.richText = false;
            input.characterLimit = 32;
            input.lineType = TMP_InputField.LineType.SingleLine;
            return input;
        }

        private void Build(RectTransform root)
        {
            var text = Preferences.Text;
            var panel = Box(root, "Options", 0, 0, 896, 755);
            panel.anchorMin = panel.anchorMax = panel.pivot = new Vector2(.5f, .5f);
            var canvas = root.GetComponentInParent<Canvas>();
            if (canvas != null)
            {
                var size = ((RectTransform)canvas.rootCanvas.transform).rect.size;
                panel.localScale = Vector3.one * Mathf.Min(1f, size.x / 920, size.y / 791);
            }
            Fill(panel, Ink);
            Fill(Box(panel, "Title", 0, 0, 896, 54), Accent);
            Label(panel, text.Appearance, 25, 0, 650, 54, 23, Color.white);
            Label(panel, "LILA  /  ONI DUPLICANTS", 662, 0, 210, 54, 14, Color.white, TextAlignmentOptions.MidlineRight);
            hideSuits = Choice(panel, text.HideSuits, text.SuitHelp, 24, Preferences.Current.HideSuits);
            hideClothes = Choice(panel, text.HideClothes, text.ClothesHelp, 460, Preferences.Current.HideClothes);

            Label(panel, text.Chance, 26, 189, 265, 42, 20, Color.white);
            percent = Field(panel, "CrewPercent", text.Automatic, 300, 191, 99);
            percent.characterValidation = TMP_InputField.CharacterValidation.Digit;
            percent.characterLimit = 3;
            int chance = Preferences.Current.CrewPercent;
            percent.text = chance < 0 ? "" : chance.ToString();
            percent.onEndEdit.AddListener(value => {
                if (int.TryParse(value, out int n)) percent.text = Mathf.Clamp(n, 0, 100).ToString();
            });
            Label(panel, "%", 409, 189, 35, 42, 20, Color.white);
            float left = 460;
            foreach (string value in new[] { "0", "25", "50", "100" })
            {
                AddButton(panel, value + "%", left, 68, Slate, () => percent.text = value, 188);
                left += 78;
            }
            AddButton(panel, text.Automatic, left, 100, Slate, () => percent.text = "", 188);
            Label(panel, text.ChanceHelp, 26, 236, 844, 49, 16, Muted);
            Label(panel, text.Defaults, 26, 292, 842, 32, 21, Color.white);
            Label(panel, text.NameHelp, 26, 324, 842, 40, 16, Muted);
            for (int i = 0; i < inputs.Length; ++i)
            {
                float x = i < 6 ? 24 : 462, y = 376 + i % 6 * 48;
                var title = text.Names[i];
                if (Assets.Sprites.TryGetValue("dreamIcon_LILA_" + Crew.Ids[i], out var portrait))
                {
                    var icon = Fill(Box(panel, "Icon", x, y, 39, 39), Color.white);
                    icon.sprite = portrait;
                    icon.preserveAspect = true;
                }
                Label(panel, title, x + 46, y, 110, 38, 17, Color.white);
                inputs[i] = Field(panel, Crew.Ids[i], title, x + 149, y, 259);
                inputs[i].text = Preferences.Current.CustomName(i);
            }
            error = Label(panel, "", 462, 614, 408, 43, 16, new Color32(255, 165, 155, 255));
            AddButton(panel, text.Reset, 24, 222, Slate, () => {
                hideSuits.isOn = hideClothes.isOn = true;
                percent.text = "";
                foreach (var input in inputs) input.text = "";
            });
            AddButton(panel, text.Cancel, 547, 148, Slate, Deactivate);
            AddButton(panel, text.Save, 710, 162, Accent, Save);
        }

        private void Save()
        {
            var settings = new Preferences {
                HideSuits = hideSuits.isOn,
                HideClothes = hideClothes.isOn,
                CrewPercent = int.TryParse(percent.text, out int value) ? value : -1
            };
            for (int i = 0; i < inputs.Length; ++i)
            {
                string name = Preferences.Clean(inputs[i].text);
                if (name.Length > 0) settings.Names[Crew.Ids[i]] = name;
            }
            if (settings.Save()) Deactivate();
            else error.text = Preferences.Text.Failed;
        }
    }
}
