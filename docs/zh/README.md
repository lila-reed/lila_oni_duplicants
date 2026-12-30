# Lila ONI Duplicants · 简体中文

[简体中文](../zh/README.md) · [English](../en/README.md) · [한국어](../ko/README.md) · [Русский](../ru/README.md)

11 位 AI 娘可以出现在《缺氧》的开局名单和打印舱里。她们用游戏原本的骨骼行走、劳动和休息。头发、五官、服装、翅膀和尾巴由 MOD 绘制。当前验证环境为 Windows Steam 版 U60，构建号 766861。

[查看全员造型](../../art/lineup.png) · [十一份小传和二创来源](../../stories.md) · [动作检查页](../../review/index.html) · [测试记录](../../testing.md)

## 安装与招募

1. 备份存档并退出游戏。将构建好的 `Lila.OniDuplicants.zip` 解压到“文档”下的 `Klei/OxygenNotIncluded/mods/Local/Lila.OniDuplicants/`。检查 `mod.yaml` 和 `Lila.OniDuplicants.dll` 是否就在这个目录里。下载源码的玩家请先看下方的构建步骤。
2. 在游戏的“模组”菜单启用 **Lila ONI Duplicants**，按提示重启。在新游戏中重选普通复制人，或在已有基地等候下一轮打印。
3. 已招募的人保留名字、特质和兴趣。用过这些角色的存档请保持本 MOD 启用。移除后读档的兼容性没有保证。

本 MOD 可以单独运行。安装 Duplicant Stat Selector（DSS）时会调整预览比例，安装 Duplicant Status Bar 时会按表情组合动态头像。资料面板和床位列表也有专用头像。

## 主菜单里的设置

打开 **模组 → Lila ONI Duplicants → 设置**。修改后点 **保存**。点 **恢复默认** 后也需要保存。配置保存在游戏文档目录的 `mods/config/Lila.OniDuplicants/settings.json`，同一台电脑上的存档共用。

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

## 从源码构建

在仓库根目录打开 PowerShell。准备 .NET SDK 和本机游戏。仓库已经包含 KAnim 和头像，只改 C# 或文案时无需重新绘图。

```powershell
./build.ps1
./build.ps1 -Install
```

第一条命令生成 `bin/Lila.OniDuplicants.zip`。第二条还会安装到本机，执行前先退出游戏。游戏不在默认 Steam 库时，可以传 `-GameDir` 或设置 `ONI_GAME_DIR`，指向包含 `OxygenNotIncluded.exe` 的目录。编译会引用本机程序集，发行包只带 MOD 自己的 DLL、清单和资源。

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

- 在 [art](../../art/) 改绘图源。`proportions.cjs` 控制脸型和五官位置，`faces.cjs`、`irises.cjs` 和 `hair.cjs` 负责表情、眼睛和头发。衣服、裙子和尾翼见 `outfits.cjs`、`dresses.cjs`。立绘只展示站姿。
- [生成脚本](../../scripts/make_art.cjs) 在 `obj/spriter/catalog/` 生成部件与 SCML，再打包、裁透明边并按游戏单位校正锚点。提交改过的绘图源和生成结果。不要手修图集，也不要把中间 SCML 直接装进游戏。
- 角色顺序和编号 `817100–817110` 关联存档。修改中文小传时同步 [art/crew.json](../../art/crew.json) 与[四语文案](../../resources/languages.json)，运行 `npm run art` 更新资源副本。原画只作造型参考，重建无需外部素材。
- 检查动作时先看 [poses.cjs](../../scripts/poses.cjs) 的帧号映射。游戏编号有跳号，例如眼睛的 29 号姿势在从零开始的第 28 个槽。修改 [motion.cs](../../src/motion.cs) 时保留原始动作时序，尾巴朝躯干局部负 X，整体转向交给游戏。侧脸只画近侧半张嘴，进食时用半透明红晕。游戏更新后请重新核对挂点与图层。

## 查看和更新动作页

把仓库下载到本地，用浏览器打开 [review/index.html](../../review/index.html)。保留整个 `review` 文件夹。点角色可放大，固定一帧后切换动作，拖动金色分界线做对照。每段从实机取 12 帧，帧号从 0 开始。页面使用已录制的图像，改图后需要重新录制。它不验证寻路、任务完成或设备遮挡。

只有更新样片才需要录制工具。先设好 `ONI_GAME_DIR`，安装刚构建的 MOD，再单独编译录制工具。

```powershell
dotnet build scripts/review/capture.csproj -c Release
```

1. 游戏关闭时，将 `scripts/review/bin/Release/netstandard2.1/Lila.ReviewCapture.dll` 临时放在正式 MOD 的 DLL 旁。准备单独的 `Lila-Review.sav` 副本，保留原档。
2. 加载副本后暂停，确保 11 人各有一名、都在画面中且穿着专属衣服。运行 `npm run review:request`。录制期间不要移动镜头、切档或解除暂停。
3. 等待本机 `%LOCALAPPDATA%/Lila.OniDuplicants/review/complete.txt` 出现并确认日志中有 `Restored controllers`。运行 `npm run review:pack`，重新打开检查页核对结果。动作和帧数由 [plan.js](../../review/plan.js) 指定。
4. 确认仍在暂停，正常退出游戏，移除临时 DLL。只提交审核过的 WebP 图表和页面源码。请勿上传游戏程序集、存档、个人配置和原始截图。
