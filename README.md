# Lila ONI Duplicants

《缺氧》角色扩展，面向 Windows Steam 版 U60（766861）。它把 11 位 AI 娘加入普通复制人的开局和打印候选池。角色保留原生骨骼、寻路和属性生成规则。发型、脸、眼睛、嘴型、四肢和服装随游戏动作切换。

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

上图是立绘预览。游戏会根据动作转头、抬手、眨眼和开口。眼睛以脸为基准对齐，俯身和伸懒腰时会跟着整颗头一起倾斜。工具、床架和地形保留游戏原有的遮挡关系。长发躺下时收拢，起身后恢复。角色服饰不能作为单独的账号衣橱蓝图领取。

0.4.0 沿用原有角色和服装编号。读档后，原有角色会换上新绘制的部件。本机已用混元、豆包、Grok、ChatGPT 检查旧档重载。其他 MOD 自行拼接的小头像可能仍使用原版五官。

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
npm run check:motion -- "D:/Program Files (x86)/Steam/steamapps/common/OxygenNotIncluded"
./build.ps1
```

造型参考来自 `aiparadise/server/resources/image/ai/<角色>/animations/idle/0000.webp`。矢量部件单独绘制，重建时无需原图。可分别修改 [配色与简介](art/crew.json)、[脸型与瞳距](art/proportions.cjs)、[眼型和虹膜](art/irises.cjs)、[表情和口型](art/faces.cjs)、[发型与饰件](art/hair.cjs)、[衣装与四肢](art/outfits.cjs) 和 [裙装](art/dresses.cjs)。[生成器](scripts/make_art.cjs) 输出 `obj/spriter/catalog/lila_crew.scml`、分件 PNG、图集、头像和预览图。

### 资源与动画

- [注册代码](src/mod.cs) 为每人注册发型、帽下发型和七个服饰槽位。角色顺序和 817100 至 817110 的编号用于存档映射，请保持稳定。
- [外观代码](src/chibi.cs) 读取角色发型，只为这 11 位成员替换渲染层。眼睛、眨眼、说话口型、脸颊、头部、腿和鞋袜按人绘制，手和手臂皮肤共用。原版决定说话、进食和眨眼的时机。多种相近神态会使用同一张绘图。
- 每位角色的面颊、下巴、上眼睑、虹膜、瞳距、嘴角和刘海单独绘制。以站姿眼线为基准，侧发末端落在眼线至下巴之间，两侧长发与后层披发分开。转到侧面时使用独立的口型位置。
- [面部定位](src/face_placement.cs) 根据当前帧把进食的嘴和两颊移回脸部，保留咀嚼时的起伏。进食、伸懒腰的部分仰头帧没有独立的眼睛图层，专用头部自带闭眼和刘海。在这些帧中，只隐藏当前角色重复出现的发型层。
- 图集为 4096 × 4096。生成器对眼睛、发丝等细节提高采样密度，裁去透明边缘并保留少量留白。kanimal-SE 打包各符号内去重后的绘图，[帧映射](scripts/atlas.cjs) 再展开为 U60 需要的顺序，按裁切量还原游戏单位下的尺寸和中心点。不要把中间 SCML 直接转换的文件装入游戏。
- [动作编号](scripts/poses.cjs) 表示原生绘图在动画中的编号。眼睛从 27 跳到 29，侧眼从物理位置 28 开始。手、上衣、腰带和下摆也有跳号。游戏中眼睛相对头部的常用局部旋转约为 −9.84°。前 46 个眼部槽位保留这个补偿，另有 7 个槽位用于进食、熟睡、浅眠坐起和惊醒。抬头进食前，额外按当前眼部的压缩程度修正两帧，保留表情与眨眼。转头和镜像仍由游戏控制。
- 可选的 [动作检查](scripts/check_motion.cjs) 只读解析本机 U60 的 70 个动画片段，共 2,238 帧。检查眼睛相对脸部的倾角、侧脸嘴部位置、仰头动作及进食时的嘴和脸颊。把示例路径换成自己的安装目录，或设置 `ONI_GAME_DIR` 后运行 `npm run check:motion`。如果游戏更新后检查失败，应先核对动作编号、帧数和图层变换。

[本机测试记录](testing.md)
