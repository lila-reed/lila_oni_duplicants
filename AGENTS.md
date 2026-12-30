# 给协作开发者和 AI 助手

这是独立的《缺氧》角色 MOD。先读 [中文开发说明](docs/zh/README.md)或 [English guide](docs/en/README.md)，再按任务查阅 [韩文](docs/ko/README.md)、[俄文](docs/ru/README.md)、[故事来源](stories.md)和[验证记录](testing.md)。命令均在仓库根目录用 PowerShell 执行。

## 开始之前

1. 查看 `git status -sb`、`git diff` 和 `git diff --cached`。保留已有工作和暂存状态。确认本次范围是改图、行为、界面还是文案。只改文档时不必启动游戏。
2. 动手改外观前，打开本地 [动作检查页](review/index.html)找一帧能复现的问题。记下角色、动作名、原帧号、朝向和服装开关。改完后按相同条件对照。立绘方便看比例，游戏截图才看得出图层顺序。
3. 游戏目录由 `ONI_GAME_DIR` 指定，指向含 `OxygenNotIncluded.exe` 的文件夹。不要把开发机路径写进脚本。禁止提交游戏 DLL、反编译文件、存档、令牌、个人设置、下载工具和未经许可的原始参考图。

## 找到要改的地方

| 任务 | 入口与约束 |
| --- | --- |
| 角色和抽取 | `src/mod.cs` 的 `Crew.Profiles`、`art/crew.json` 和四语数组共用顺序。保留 `817100–817110`、`LILA_*`、`SEED` 与 `Lila.OniDuplicants` 的身份映射。候选占比只在 `src/candidate_share.cs` 的随机卡片范围生效。尊重指定兴趣、特质、DLC 过滤、去重及存档中已有的属性。 |
| 设置和文案 | 先看 `src/preferences.cs` 与 `src/options_screen.cs`。新增选项要区分全新安装和旧配置，补齐 `resources/languages.json` 的 zh、en、ko、ru。保留玩家改名，中文仅本地化千问、豆包、混元。中文故事和 `art/crew.json` 保持一致。 |
| 绘图 | 修改 `art/*.cjs`。脸型看 `proportions`，眼睛看 `irises` 和 `faces`，前后发层看 `hair`，服饰看 `outfits` 和 `dresses`。检查 `preview.cjs` 的立绘、半身像和游戏绘图是否同步。 |
| 打包与定位 | `scripts/make_art.cjs` 定义视口与各部件的中心、宽高。`scripts/atlas.cjs` 去重并补偿透明裁边。留出滤波边距，避免同一张贴图复用时丢掉各帧自己的锚点。区分 `scripts/poses.cjs` 中的游戏帧号与连续物理槽。 |
| 动作与表情 | `src/motion.cs` 负责挂点和遮挡，`src/chibi.cs` 绑定角色，`src/face_placement.cs` 处理仰头与咀嚼。侧脸要同时检查闲置、说话和梯上工作。尾巴指向局部负 X，避免按世界朝向二次翻转。保留原动作帧、事件与手持工具轨迹。 |
| 换装与头像 | 查 `src/suit_display.cs` 和 `src/portraits.cs`。仅更改 MOD 角色的显示，保留装备效果。复用预览控制器时清除旧覆盖。检查换回原版角色、床铺分配和资料面板。有 DSS 或 Duplicant Status Bar 时分别复查。 |

## 验证顺序

- 首次制作美术运行 `npm ci` 和 `./scripts/setup_tools.ps1`。修改绘图或角色源数据后运行 `npm run art`，检查 KAnim、头像、`art/lineup.png` 和 `resources/crew.json` 的差异。重复生成应得到相同结果。不要手改产物或用降低阈值掩盖失败。
- 执行 `npm test`。涉及动作、帧号或游戏更新时还要运行 `npm run check:motion`。这项检查只读本机游戏资源。缺少游戏时说明哪些验证未做。
- C# 或资源变化后运行 `./build.ps1`。版本同时修改 `lila_oni_duplicants.csproj` 与 `mod_info.yaml`。核对 ZIP 根目录只有正式 MOD 的 DLL、清单和资源，检查页和录制器独立于发行包。
- 调整外观后实际复查待机、两种朝向、上下梯、挖掘、吃饭、睡起、手势和穿脱防护服。覆盖一位短发、一位长发、带尾角色与原版角色。比较时记录检查范围，区分静态图、暂停回放、实际任务和未验证项。

## 实机与收尾

- 先确认授权和游戏进程。保护玩家正在玩的存档，不强退、不自动续玩、不覆盖运行中的 DLL。确认游戏已退出再用 `./build.ps1 -Install`。优先使用获准的独立测试副本。
- 录制工具仅用于已暂停的 `Lila-Review.sav`。完整步骤见[中文说明](docs/zh/README.md)。录制前核对副本、11 人和镜头，完成后确认控制器恢复、游戏仍暂停。正常退出并移除临时 DLL。发生中断时也要复查暂停和存档状态。
- 保留 `review/plan.js`、页面源码和审核过的 `review/frames/*.webp`。在浏览器用本地文件测试四种语言、逐帧、切人、镜像和对照。变更公开功能、路径或命令时同步四份 README，根 README 只留简短介绍和入口。
- 最后查看 `git diff --check`、`git diff --cached --check` 和文件清单。只提交任务相关文件。推送前确认用户授权和目标分支，推送后核对远端提交号。报告实际通过、失败和跳过的检查。
