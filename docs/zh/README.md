# AI Duplicants · 简体中文

[简体中文](../zh/README.md) · [English](../en/README.md) · [한국어](../ko/README.md) · [Русский](../ru/README.md)

11 位 AI 娘可以出现在《缺氧》的开局名单和打印舱里。她们用游戏原本的骨骼行走、劳动和休息。头发、五官、服装、翅膀和尾巴由 MOD 绘制。当前验证环境为 Windows Steam 版 U60，构建号 766861。

**实机演示**　[哔哩哔哩（中文）](https://www.bilibili.com/video/BV1qX21ztEHF) · [YouTube（英文）](https://youtu.be/_yWAkGQtOUg)

[查看全员造型](../../art/lineup.png) · [十一份小传和二创来源](../../stories.md) · [动作检查页](../../review/index.html) · [测试记录](../../testing.md)

## 安装与招募

**从工坊安装**　[订阅 AI Duplicants](https://steamcommunity.com/sharedfiles/filedetails/?id=3866453089)，等 Steam 下载完成后，在游戏主菜单的“模组”里启用它，按提示重启。已经有本地版的玩家，请只启用其中一份。

**手动安装**　如果你使用自己打包的版本，请按下面的步骤操作。

1. 备份存档并退出游戏。将构建好的 `Lila.OniDuplicants.zip` 解压到“文档”下的 `Klei/OxygenNotIncluded/mods/Local/Lila.OniDuplicants/`。检查 `mod.yaml` 和 `Lila.OniDuplicants.dll` 是否就在这个目录里。下载源码的玩家请先看下方的构建步骤。
2. 在游戏的“模组”菜单启用 **AI Duplicants**，按提示重启。在新游戏中重选普通复制人，或在已有基地等候下一轮打印。
3. 已招募的人保留名字、特质和兴趣。用过这些角色的存档请保持本 MOD 启用。移除后读档的兼容性没有保证。

本 MOD 可以单独运行。安装 Duplicant Stat Selector（DSS）时会调整预览比例，安装 Duplicant Status Bar 时会按表情组合动态头像。资料面板和床位列表也有专用头像。

## 主菜单里的设置

打开 **模组 → AI Duplicants → 设置**。修改后点 **保存**。点 **恢复默认** 后也需要保存。配置保存在游戏文档目录的 `mods/config/Lila.OniDuplicants/settings.json`，同一台电脑上的存档共用。

- **新生成角色的默认名称** 每人最多 32 个字符。留空就用当前语言的默认名字。中文显示千问、豆包和混元，其他名字保留英文。
- **防护服内保留专属服装** 保留日常造型，在头旁用蓝色气瓶、橙色火箭、黄色辐射图标分别表示气压服、喷气服和铅服。脱下时图标消失。
- **忽略日常服装和衣橱外观** 保留角色原有的衣裙、袖子和鞋。新安装时两个外观开关都开启。它们只改变显示，装备效果和衣橱选择照常生效。升级时优先沿用现有设置。
- **MOD 角色候选占比** 选“自动”沿用游戏的抽取方式。手动填 0 到 100 时，只要两组都有人可选，每个普通复制人名额就按这个百分比抽取 MOD 角色。某组无人可选时会从另一组抽。打印次数、复制人名额和补给包概率都不变。

## 她们适合做什么

自由生成新角色时，有一半机会把一项偏好填入原有的 1 至 3 个兴趣名额。普通随机抽取也可能抽到同一项。不会额外加点。指定兴趣、指定特质或调试生成时跳过这个偏向。DSS 的禁用反应选项和手动预设仍可改变结果。

| 角色 | 偏好 | 压力反应 | 喜悦反应 |
| --- | --- | --- | --- |
| ChatGPT | 医疗 | 大哭 | 气球艺术家 |
| Claude | 研究 | 鬼嚎 | 超级生产力 |
| DeepSeek | 研究 | 狂吃 | 超级生产力 |
| Gemini | 装饰 | 大哭 | 闪光飞奔者 |
| GLM | 整理 | 狂吃 | 贴纸炸弹人 |
| Grok | 挖掘 | 毁坏 | 闪光飞奔者 |
| 混元 | 建造 | 大哭 | 气球艺术家 |
| Kimi | 操作 | 鬼嚎 | 轻曲哼唱者 |
| MiniMax | 养殖 | 鬼嚎 | 贴纸炸弹人 |
| 千问 | 烹饪 | 狂吃 | 气球艺术家 |
| 豆包 | 装饰 | 大哭 | 轻曲哼唱者 |

## 第一次打包

只想玩的话，订阅创意工坊版本即可。自己改了代码或角色，才需要重新打包。以下步骤以 Windows 为例。

1. 在 Steam 安装《缺氧》。安装 [.NET SDK](https://dotnet.microsoft.com/download)，下载时选 **SDK**。本仓库已包含动画和头像，直接打包无须另装绘图工具。
2. 打开[源码仓库](https://github.com/lila-reed/lila_oni_duplicants)，点 **Code → Download ZIP**，把源码解压到一个新文件夹。打开能看到 `build.ps1` 和 `mod.yaml` 的那一层。
3. 在资源管理器的地址栏输入 `powershell`，按回车。先用 `dotnet --version` 检查 SDK 是否可用，再运行下面的命令。

```powershell
./build.ps1
```

4. 看到 `Packaged` 后，打开 `bin` 文件夹。里面的 **`Lila.OniDuplicants.zip`** 就是发行包。GitHub 下载的 ZIP 里是源码，不能直接装进游戏。
5. 想先在本机试用，退出游戏后运行 `./build.ps1 -Install`。启用本地版时请停用工坊版。在测试存档里重选一次复制人，检查造型、名字和设置。

如果提示找不到游戏，在 Steam 库右键《缺氧》，选择“管理 → 浏览本地文件”。复制包含 `OxygenNotIncluded.exe` 的文件夹路径，替换下方示例中的路径。

```powershell
./build.ps1 -GameDir 'D:\SteamLibrary\steamapps\common\OxygenNotIncluded'
```

## 上传到 Steam 创意工坊

1. 右键发行包，选“全部解压”，每次都用空文件夹。打开后应直接看到 `mod.yaml`、`mod_info.yaml`、`Lila.OniDuplicants.dll`、`anim`、`portraits` 和两份 JSON 文件。若外面还有一层文件夹，继续点进去。
2. 打开 Steam 库，在筛选器里勾选“工具”，搜索并启动 **Oxygen Not Included Uploader**。首次发布点 **Add**。更新已有作品时先核对名称和 File ID，再点 **Edit**。
3. 在 **Update Data** 选第 1 步的文件夹。上传器会上传这个目录下的全部文件。不要选整个仓库、`bin`、游戏目录或 ZIP，也不要带上存档或录制工具。
4. 在 **Update Preview Image** 选 [workshop/preview.png](../../workshop/preview.png)。在 **Update Details** 填写名称和简介，可参考[双语文案](../../workshop/description.txt)。按实际情况勾选 **Mod Type** 和 **DLC Compatibility**。发布自己的扩展版时，请明确标注差异、来源和作者。
5. 确认路径、版权说明和标签后点 **Publish!**。等列表显示 **Published**，点 **View this mod on Steam Workshop** 核对封面、简介和可见性。新条目可能仅自己可见，需要公开时在工坊页面修改可见性。更新时只勾选要上传的部分。

## 如何扩充角色

增加角色需要修改源码。按现有顺序在 [Crew.Profiles](../../src/mod.cs)、[角色表](../../art/crew.json) 和[四语文案](../../resources/languages.json) 的末尾追加条目，保留旧角色的编号。为新人补齐脸、头发、服装及各个朝向，更新人数相关的测试、预览图和检查页布局，再按下节步骤生成资源并打包。设置里的候选占比只影响抽取概率。

## 改图与验证

修改美术需要 Windows x64、Node.js 26 和 npm。把示例路径改成本机安装位置。`npm ci` 按锁文件安装依赖，工具脚本下载 [kanimal-SE 1.3.31](https://github.com/skairunner/kanimal-SE/releases/tag/1.3.31) 并核验 SHA-256。首次准备好后，只改图时可从 `npm run art` 开始。

```powershell
$env:ONI_GAME_DIR = 'D:\Program Files (x86)\Steam\steamapps\common\OxygenNotIncluded'
npm ci
./scripts/setup_tools.ps1
npm run art
npm test
npm run check:motion
./build.ps1
```

封面使用当前的角色立绘。运行 `npm run preview` 可重新生成 `workshop/preview.png`。调整人物站位请编辑 [workshop_preview.cjs](../../scripts/workshop_preview.cjs)。

- 在 [art](../../art/) 改绘图源。`proportions.cjs` 控制脸型和五官位置，`faces.cjs`、`irises.cjs` 和 `hair.cjs` 负责表情、眼睛和头发。衣服、裙子和尾翼见 `outfits.cjs`、`dresses.cjs`。立绘只展示站姿。
- [生成脚本](../../scripts/make_art.cjs) 在 `obj/spriter/catalog/` 生成部件与 SCML，再打包、裁透明边并按游戏单位校正锚点。提交改过的绘图源和生成结果。不要手修图集，也不要把中间 SCML 直接装进游戏。
- 角色顺序和编号 `817100–817110` 关联存档。修改中文小传时同步 [art/crew.json](../../art/crew.json) 与[四语文案](../../resources/languages.json)，运行 `npm run art` 更新资源副本。原画只作造型参考，重建无需外部素材。
- 检查动作时先看 [poses.cjs](../../scripts/poses.cjs) 的帧号映射。游戏编号有跳号，例如眼睛的 29 号姿势在从零开始的第 28 个槽。修改 [motion.cs](../../src/motion.cs) 时保留原始动作时序，尾巴朝躯干局部负 X，整体转向交给游戏。侧脸只画近侧半张嘴，进食时用半透明红晕。游戏更新后请重新核对挂点与图层。

## 查看和更新动作页

把仓库下载到本地，用浏览器打开 [review/index.html](../../review/index.html)。保留整个 `review` 文件夹。点角色可放大，固定一帧后切换动作，拖动金色分界线做对照。每段从实机取 12 帧，帧号从 0 开始。页面使用已录制的图像，改图后需要重新录制。它不验证寻路、任务完成或设备遮挡。

检查吃饭动作时，分别看席地和餐桌两组，尤其注意第一口之后的连续咀嚼。切换镜像时，GLM 会显示从游戏中单独录下的另一面，便于检查发饰和腰扣上的 Z。其他角色直接翻转画面。

只有更新样片才需要录制工具。先设好 `ONI_GAME_DIR`，安装刚构建的 MOD，再单独编译录制工具。

```powershell
dotnet build scripts/review/capture.csproj -c Release
```

1. 游戏关闭时，将 `scripts/review/bin/Release/netstandard2.1/Lila.ReviewCapture.dll` 临时放在正式 MOD 的 DLL 旁。准备单独的 `Lila-Review.sav` 副本，保留原档。
2. 加载副本后暂停，确保 11 人各有一名、都在画面中且穿着专属衣服。运行 `npm run review:request`。录制期间不要移动镜头、切档或解除暂停。
3. 等待本机 `%LOCALAPPDATA%/Lila.OniDuplicants/review/complete.txt` 出现并确认日志中有 `Restored controllers`。运行 `npm run review:pack`，重新打开检查页核对结果。动作和帧数由 [plan.js](../../review/plan.js) 指定。
4. 确认仍在暂停，正常退出游戏，移除临时 DLL。只提交审核过的 WebP 图表和页面源码。请勿上传游戏程序集、存档、个人配置和原始截图。

## 署名与版权

本模组使用 AI 辅助开发，开发署名为 **Codex GPT 6.3 Astra**。代码采用 [MIT 许可](../../LICENSE)。原角色形象版权归原作者 [ZipZipPipe（哔哩哔哩个人空间）](https://space.bilibili.com/4168597) 所有。未经原作者授权，禁止将这些形象用于商业用途。
