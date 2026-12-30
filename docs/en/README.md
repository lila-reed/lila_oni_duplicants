# AI Duplicants

[简体中文](../zh/README.md) · [English](../en/README.md) · [한국어](../ko/README.md) · [Русский](../ru/README.md)

Eleven AI-inspired Duplicants can join your colony at game start or through the Printing Pod. They use the game's movement and work animations, with their own faces, expressions, hair and clothes. Wings and tails move independently. Tested on the Windows Steam edition of *Oxygen Not Included*, U60 build 766861.

**Watch the crew in action**　[YouTube (English)](https://youtu.be/_yWAkGQtOUg) · [Bilibili (Chinese)](https://www.bilibili.com/video/BV1qX21ztEHF)

[Meet the crew](../../art/lineup.png) · [Animation viewer](../../review/index.html) · [Stories and fan references in Chinese](../../stories.md) · [Test log in Chinese](../../testing.md)

## Install and play

**Steam Workshop**　[Subscribe to AI Duplicants](https://steamcommunity.com/sharedfiles/filedetails/?id=3866453089). Once Steam finishes downloading, enable it under **Mods** on the main menu and restart when prompted. If you already have a local copy, enable only one version.

**Manual installation**　Follow these steps for a build you packaged yourself.

1. Back up your saves and quit the game. Extract the built `Lila.OniDuplicants.zip` into `Klei/OxygenNotIncluded/mods/Local/Lila.OniDuplicants/` under Documents. Check that `mod.yaml` and `Lila.OniDuplicants.dll` sit directly inside that folder. If you downloaded the source, build the ZIP first.
2. Enable **AI Duplicants** under **Mods** and restart when prompted. Reroll a standard Duplicant when starting a colony, or wait for your next print.
3. Existing recruits keep their names, traits and interests. Keep the mod enabled for saves that use these characters. Loading such saves after removing the mod has not been verified.

No other mods are required. The mod supplies portraits for the character panel and bed assignments. It also adjusts preview proportions in Duplicant Stat Selector (DSS) and animates portraits in Duplicant Status Bar when installed.

## Settings

Go to **Mods → AI Duplicants → Settings** on the main menu. Choose **Save** to apply changes, including after **Restore defaults**. The file `mods/config/Lila.OniDuplicants/settings.json` in the game's Documents folder applies to all local colonies.

- **Default names for new Duplicants** accepts up to 32 characters per name. Leave a field blank to use the default for the current language. Only Chinese changes the names of Hunyuan, Qwen and Doubao.
- **Keep signature outfits in suits** shows a blue tank for an Atmo Suit, an orange rocket for a Jet Suit or a yellow radiation symbol for a Lead Suit. The marker disappears when the suit comes off.
- **Ignore clothing and wardrobe skins** keeps each character's clothes, sleeves and shoes visible. Both appearance switches start on in a fresh installation. Gear bonuses and wardrobe selections still apply. Updating preserves your saved choices.
- **Share of MOD candidates** defaults to **Auto**, which leaves selection to the game. When both pools are available, each random Duplicant slot has the chosen percentage chance (0–100) of drawing from this crew. If one pool runs out of eligible characters, the other fills the slot. Printing frequency, slot counts and Care Package odds stay the same.

## Crew preferences

On an unrestricted roll, there's a 50% chance to reserve one of the usual one to three interest slots for a favorite activity. A normal roll can also land on it. This grants no extra points. A specified interest or trait takes priority, and debug spawns skip the preference. DSS presets and reaction settings can override the defaults.

| Duplicant | Favorite activity | Stress response | Overjoyed response |
| --- | --- | --- | --- |
| ChatGPT | Doctoring | Ugly Crier | Balloon Artist |
| Claude | Researching | Banshee | Super Productive |
| DeepSeek | Researching | Binge Eater | Super Productive |
| Gemini | Decorating | Ugly Crier | Sparkle Streaker |
| GLM | Tidying | Binge Eater | Sticker Bomber |
| Grok | Digging | Destructive | Sparkle Streaker |
| Hunyuan | Building | Ugly Crier | Balloon Artist |
| Kimi | Operating | Banshee | Yodeler |
| MiniMax | Ranching | Banshee | Sticker Bomber |
| Qwen | Cooking | Binge Eater | Balloon Artist |
| Doubao | Decorating | Ugly Crier | Yodeler |

## Build your first package

To play, subscribe on the Workshop. To make your own build on Windows, follow these steps.

1. Install *Oxygen Not Included* through Steam and get the [.NET SDK](https://dotnet.microsoft.com/download). Choose the **SDK** download. The animation files and portraits are included, so you can build without the art tools.
2. On [GitHub](https://github.com/lila-reed/lila_oni_duplicants), choose **Code → Download ZIP**, extract the source and open the folder that contains both `build.ps1` and `mod.yaml`.
3. Type `powershell` in the File Explorer address bar and press Enter. Run `dotnet --version` to check the SDK, then run the following command.

```powershell
./build.ps1
```

4. Once you see `Packaged`, open **`bin/Lila.OniDuplicants.zip`**. This is the installable package. The ZIP downloaded from GitHub contains the source code.
5. To test locally, quit ONI and run `./build.ps1 -Install`. Disable the Workshop copy while testing. Reroll a Duplicant in a test colony and check the artwork, names and settings.

If the script cannot find ONI, right-click the game in Steam and choose **Manage → Browse local files**. Substitute the folder containing `OxygenNotIncluded.exe` in this example.

```powershell
./build.ps1 -GameDir 'D:\SteamLibrary\steamapps\common\OxygenNotIncluded'
```

## Publish to the Steam Workshop

1. Right-click the built ZIP and choose **Extract All**. Start with an empty folder each time. Open it until you see `mod.yaml`, `mod_info.yaml`, `Lila.OniDuplicants.dll`, `anim`, `portraits` and two JSON files together.
2. In your Steam Library, include **Tools** in the filter and launch **Oxygen Not Included Uploader**. Choose **Add** for a new item. To update an existing item, check its name and File ID before choosing **Edit**.
3. Under **Update Data**, select the folder from step 1. Every file inside will be uploaded. Keep the repository, `bin`, game files, ZIP archives, saves and recording tools out of this folder.
4. Select [workshop/preview.png](../../workshop/preview.png) under **Update Preview Image**. Under **Update Details**, enter the name and description. Use the [bilingual listing](../../workshop/description.txt) as a template. Choose the appropriate **Mod Type** and **DLC Compatibility** tags. For a fork, credit the creators and explain what changed.
5. Check the paths, credits and tags, then choose **Publish!**. When the status reads **Published**, choose **View this mod on Steam Workshop**. Check the cover, description and visibility. New items may start out private. You can make them public on the item page. For updates, tick only the sections you want to replace.

## Add more Duplicants

Expand the roster in the source. Append each recruit in the same order to [Crew.Profiles](../../src/mod.cs), the [crew list](../../art/crew.json) and [all four locales](../../resources/languages.json). Preserve existing IDs. Draw the face, hair and outfits for every view, then update the roster size in tests, the preview and the viewer layout. Rebuild the art and package as described below. The candidate share setting only changes the odds of seeing a character.

## Change the artwork

Use Windows x64, Node.js 26 and npm. Adjust the path below to match your installation. The setup script downloads [kanimal-SE 1.3.31](https://github.com/skairunner/kanimal-SE/releases/tag/1.3.31) and verifies its SHA-256 digest. After the initial setup, start at `npm run art` for subsequent edits.

```powershell
$env:ONI_GAME_DIR = 'D:\Program Files (x86)\Steam\steamapps\common\OxygenNotIncluded'
npm ci
./scripts/setup_tools.ps1
npm run art
npm test
npm run check:motion
./build.ps1
```

The cover uses the current standing poses. Run `npm run preview` to regenerate `workshop/preview.png`. Edit [workshop_preview.cjs](../../scripts/workshop_preview.cjs) to arrange the cast.

- Edit the drawing sources in [art](../../art/). Start with `proportions.cjs` for face shape and spacing, `faces.cjs` and `irises.cjs` for expressions, and `hair.cjs` for hair. Clothing and attachments live in `outfits.cjs` and `dresses.cjs`. The lineup is a standing preview.
- [The generator](../../scripts/make_art.cjs) writes individual parts and SCML under `obj/spriter/catalog/`. It packs drawings, trims transparent borders and restores pivots in game units. Commit the sources and generated assets together. Manual atlas edits will be overwritten. Keep intermediate SCML out of the game.
- Saves depend on the crew order and IDs `817100–817110`. When changing stories, keep the Chinese text in [art/crew.json](../../art/crew.json) and all four entries in [languages.json](../../resources/languages.json) in sync. Run `npm run art` to refresh the roster copy. A rebuild needs no external reference art.
- Check [poses.cjs](../../scripts/poses.cjs) before changing frame numbers. ONI skips some numbers, so eye pose 29 uses zero-based slot 28. In [motion.cs](../../src/motion.cs), keep the original event timing. The tail points along local negative X and the game mirrors the rig. Profiles show the near half of the mouth. Chewing adds a translucent blush. Check attachment points and draw order again after game updates.

## Review and refresh animation samples

Open [review/index.html](../../review/index.html) in a browser from a local checkout. Keep the whole `review` directory together. Select someone, pin a frame, change clips and drag the gold divider. Each clip shows twelve samples from a paused game, with zero-based source frame numbers. Refresh samples after art changes. The viewer isolates the characters and cannot verify pathfinding, completed chores or occlusion by machines.

Check both the floor and table animations. Watch how the mouth moves after the first bite. Mirror shows a separate in-game capture for GLM so you can check the Z on her ribbon and belt. It flips the image for everyone else.

To record new samples, set `ONI_GAME_DIR`, install the new mod build and compile the optional recorder separately.

```powershell
dotnet build scripts/review/capture.csproj -c Release
```

1. With the game closed, put `scripts/review/bin/Release/netstandard2.1/Lila.ReviewCapture.dll` beside the installed mod DLL. Make a separate copy of your test save called `Lila-Review.sav`. Keep the original.
2. Load the copy and pause. Frame one of each of the eleven characters in their signature outfits. Run `npm run review:request`. Keep the game paused and the camera still throughout capture.
3. Wait for `%LOCALAPPDATA%/Lila.OniDuplicants/review/complete.txt` and the log entry `Restored controllers`. Run `npm run review:pack` and reopen the viewer to inspect the sheets. [plan.js](../../review/plan.js) specifies clips and frame counts.
4. Confirm the game is still paused, quit normally and remove the recorder DLL. Commit only the reviewed WebP sheets and viewer sources. Keep saves, game assemblies, personal settings and raw captures out of Git.

## Credits and rights

Developed with AI assistance by **Codex GPT 6.3 Astra**. The code is available under the [MIT license](../../LICENSE). [ZipZipPipe on Bilibili](https://space.bilibili.com/4168597) owns the original character designs. Commercial use of these designs requires prior permission from the artist.
