# Lila ONI Duplicants

《缺氧》角色扩展，面向 Windows Steam 版 U60（766861）。它把 11 位 AI 娘加入普通复制人的开局和打印候选池。她们仍使用原版的行动、表情、兴趣和属性生成规则。

![11 位 AI 娘的造型示意](art/lineup.png)

| 角色 | 造型识别点 |
| --- | --- |
| ChatGPT | 白发、双角和银色花结 |
| Claude | 橙色长发、橙花和深色发带 |
| DeepSeek | 深蓝渐变发梢、鲸鳍和白色发箍 |
| Gemini | 紫粉渐变发、猫耳和星芒 |
| GLM | 黑色兽耳、眼罩和白色蕾丝 |
| Grok | 金色双马尾和小皇冠 |
| 混元 | 深色长发、流苏簪和红围巾 |
| Kimi | 银白卷发、蕾丝发箍和音符 |
| MiniMax | 珊瑚色短发和红白帽 |
| 千问 | 蓝色侧辫、星饰和斜戴小帽 |
| 豆包 | 紫蓝侧马尾和青色发圈 |

## 游玩

1. 退出游戏。将发行包解压到“文档”下的 `Klei/OxygenNotIncluded/mods/Local/Lila.OniDuplicants`，使 `mod.yaml` 与 DLL 同级。
2. 在 MOD 菜单启用 **Lila ONI Duplicants** 并重启游戏。无需 Dupery、Outfits Included 或 AI 助手。
3. 新建游戏，重选标准复制人即可随机遇到新角色。现有复制人不会自动替换。角色专属穿搭是基础外观，原生衣服和装备可以覆盖它。若预设覆盖了角色服装，请在选人界面选择无套装。
4. 使用这些复制人的存档请保持此 MOD 启用。停用或更新前备份存档。尚未验证移除角色资源后的读档兼容性。

上图用于展示配色与头饰，游戏内的脸型、肤色和表情由原生部件决定。服饰随角色提供，未注册为账号衣橱蓝图。

## 从源码构建

已随仓库提供编译好的 KAnim 和图标。需要 PowerShell、.NET SDK 及本机游戏。默认读取 Steam 安装路径，也可传入 `-GameDir` 指定游戏目录。

```powershell
./build.ps1
./build.ps1 -Install
```

生成 `bin/Lila.OniDuplicants.zip`。安装命令只复制 MOD，启用由游戏管理。游戏程序集仅供本地编译引用。

## 重新制作美术资源

使用 Node.js 26、npm 和 Windows x64。工具脚本下载 [kanimal-SE 1.3.31](https://github.com/skairunner/kanimal-SE/releases/tag/1.3.31) 并校验 SHA256。开发工具不会打入 MOD。

```powershell
./scripts/setup_tools.ps1
npm ci
npm run art
npm test
./build.ps1
```

造型参考来自 `aiparadise/server/resources/image/ai/<角色>/animations/idle/0000.webp`。矢量部件单独绘制，重建时无需原图。修改 [配色与简介](art/crew.json) 和 [矢量部件](art/costumes.cjs) 后运行以上流程。[生成器](scripts/make_art.cjs) 输出 `obj/spriter/lila_crew.scml`、分件 PNG、图集、头像和预览图。

每个角色使用九组符号，分别是头发、帽下发型、衣领、上衣、上下袖、袖口、腰带和下摆。SCML 的 catalog 时间线供打包使用，游戏按自身动作取对应帧。角色顺序对应 [注册代码](src/mod.cs) 中的固定 ID 和 817100 至 817110 的资源编号。扩展时需保持既有映射以便旧档还原。

[本机测试记录](testing.md)
