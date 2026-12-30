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
        private Toggle hide;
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
            UnityEngine.Events.UnityAction action)
        {
            var rect = Box(parent, caption, x, 558, width, 44);
            var image = Fill(rect, bg);
            var button = rect.gameObject.AddComponent<Button>();
            button.targetGraphic = image;
            button.onClick.AddListener(action);
            Label(rect, caption, 4, 0, width - 8, 44, 18, Color.white, TextAlignmentOptions.Center);
        }

        private void Build(RectTransform root)
        {
            var text = Preferences.Text;
            var panel = Box(root, "Options", 0, 0, 896, 628);
            panel.anchorMin = panel.anchorMax = panel.pivot = new Vector2(.5f, .5f);
            var canvas = root.GetComponentInParent<Canvas>();
            if (canvas != null)
            {
                var size = ((RectTransform)canvas.rootCanvas.transform).rect.size;
                panel.localScale = Vector3.one * Mathf.Min(1f, size.x / 920, size.y / 664);
            }
            Fill(panel, Ink);
            Fill(Box(panel, "Title", 0, 0, 896, 54), Accent);
            Label(panel, text.Appearance, 25, 0, 650, 54, 23, Color.white);
            Label(panel, "LILA  /  ONI DUPLICANTS", 662, 0, 210, 54, 14, Color.white, TextAlignmentOptions.MidlineRight);
            var row = Box(panel, "Suit", 24, 72, 848, 39);
            var bg = Fill(row, Slate);
            var mark = Fill(Box(row, "Mark", 13, 9, 21, 21), Ink);
            hide = row.gameObject.AddComponent<Toggle>();
            hide.targetGraphic = bg;
            hide.graphic = Fill(Box(mark.transform, "On", 3, 3, 15, 15), new Color32(115, 242, 204, 255));
            hide.toggleTransition = Toggle.ToggleTransition.None;
            hide.isOn = Preferences.Current.HideSuits;
            Label(row, text.HideSuits, 47, 0, 797, 39, 19, Color.white);
            Label(panel, text.SuitHelp, 26, 115, 842, 42, 16, Muted);
            Label(panel, text.Defaults, 26, 165, 842, 32, 21, Color.white);
            Label(panel, text.NameHelp, 26, 197, 842, 40, 16, Muted);
            for (int i = 0; i < inputs.Length; ++i)
            {
                float x = i < 6 ? 24 : 462, y = 249 + i % 6 * 48;
                var title = text.Names[i];
                if (Assets.Sprites.TryGetValue("dreamIcon_LILA_" + Crew.Ids[i], out var portrait))
                {
                    var icon = Fill(Box(panel, "Icon", x, y, 39, 39), Color.white);
                    icon.sprite = portrait;
                    icon.preserveAspect = true;
                }
                Label(panel, title, x + 46, y, 110, 38, 17, Color.white);
                var field = Box(panel, Crew.Ids[i], x + 149, y, 259, 38);
                var surface = Fill(field, new Color32(245, 245, 251, 255));
                var area = Box(field, "Viewport", 8, 1, 243, 36);
                area.gameObject.AddComponent<RectMask2D>();
                var inputText = Label(area, "", 0, 0, 243, 36, 18, Ink);
                inputText.textWrappingMode = TextWrappingModes.NoWrap;
                var placeholder = Label(area, title, 0, 0, 243, 36, 17, new Color32(126, 132, 152, 255));
                var input = field.gameObject.AddComponent<KInputTextField>();
                input.targetGraphic = surface;
                input.textViewport = area;
                input.textComponent = inputText;
                input.placeholder = placeholder;
                input.richText = false;
                input.characterLimit = 32;
                input.lineType = TMP_InputField.LineType.SingleLine;
                input.text = Preferences.Current.CustomName(i);
                inputs[i] = input;
            }
            error = Label(panel, "", 462, 487, 408, 43, 16, new Color32(255, 165, 155, 255));
            AddButton(panel, text.Reset, 24, 222, Slate, () => {
                hide.isOn = false;
                foreach (var input in inputs) input.text = "";
            });
            AddButton(panel, text.Cancel, 547, 148, Slate, Deactivate);
            AddButton(panel, text.Save, 710, 162, Accent, Save);
        }

        private void Save()
        {
            var settings = new Preferences { HideSuits = hide.isOn };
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
