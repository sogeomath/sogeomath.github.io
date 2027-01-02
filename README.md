<p align="center">
  <a href="https://sogeomath.github.io/"><img src="assets/readme/banner-zh.webp" width="100%" alt="Sogeo 立体几何绘图器：画得出，转得动，讲得清"></a>
</p>

<p align="center">
  <b>简体中文</b> ｜ <a href="README.en.md">English</a>
</p>

<p align="center">
  <a href="https://sogeomath.github.io/app/"><img src="https://img.shields.io/badge/%E7%BD%91%E9%A1%B5%E7%89%88-%E6%89%93%E5%BC%80%E5%B0%B1%E8%83%BD%E7%94%A8-1f5fe0?style=for-the-badge" alt="网页版，打开就能用"></a>
  <a href="https://sogeomath.github.io/#get"><img src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fsogeomath.github.io%2Fnotice.json&query=%24.app.apk.version&label=%E5%AE%89%E5%8D%93%E7%89%88&color=2f9e62&style=for-the-badge" alt="安卓版的版本号"></a>
  <a href="https://sogeomath.github.io/#get"><img src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fsogeomath.github.io%2Fnotice.json&query=%24.app.win.version&label=Windows&color=f2780c&style=for-the-badge" alt="Windows 版的版本号"></a>
</p>

<p align="center">
  <a href="https://sogeomath.github.io/">官网</a> ·
  <a href="https://sogeomath.github.io/app/">开始画图</a> ·
  <a href="https://sogeomath.github.io/guide/">接入 AI 教程</a> ·
  <a href="#下载与安装">下载安装</a> ·
  QQ 群 <b>1106992101</b>
</p>

---

**Sogeo** 是给数学课用的立体几何绘图器。画一个底面，拉起来就是立体；转到哪个角度，虚线实线都自动画对。截面、翻折、外接球、动点、最值，都能当场拖给学生看。

画好的图可以直接上大屏讲，也可以导出成一个网页发给学生，双击就能打开、能转能拖。不装软件、不注册，画图也不需要 AI。

<table>
<tr>
<td width="33%" align="center"><img src="assets/readme/turn.gif" alt="正方体带着截面转动，被挡住的棱自动变成虚线"><br><b>虚实线自动画</b><br>转到哪，虚线跟到哪</td>
<td width="33%" align="center"><img src="assets/readme/fold.gif" alt="正方形沿对角线折起，角度和线段长度实时变化"><br><b>翻折</b><br>拖一下就折起来，数字跟着变</td>
<td width="33%" align="center"><img src="assets/readme/move.gif" alt="点 M 在对角线上移动，线段 ME 的精确长度实时变化"><br><b>动点与最值</b><br>直接给出 √5、√14/2 这样的精确值</td>
</tr>
</table>

## 目录

- [为什么用它](#为什么用它)
- [下载与安装](#下载与安装)
- [五分钟上手](#五分钟上手)
- [功能一览](#功能一览)
- [上课用：黑板与画笔](#上课用黑板与画笔)
- [AI 画图](#ai-画图)
- [导出](#导出)
- [快捷键](#快捷键)
- [数据与隐私](#数据与隐私)
- [常见问题](#常见问题)
- [给开发者](#给开发者)
- [反馈与交流](#反馈与交流)
- [致谢](#致谢)

## 为什么用它

- **画得对。** 立体的面会挡住后面的线，被挡住的棱自动画成虚线，转个角度又变回实线。
- **改得动。** 点、线、面之间的关系一直成立。拖一个点、改一个尺寸，截面、垂足、外接球都跟着变。
- **算得准。** 长度、角度、面积、体积尽量给出精确值，比如 √6/3、4π。还能反过来：把二面角改成 50°，图形自己调整到位。
- **讲得清。** 一键进黑板，边写边转图；最值问题拖着滑动条看，最低点在哪一眼就明白。
- **发得出去。** 导出的网页是一个独立文件，没网也能打开，学生自己就能转、能拖。

## 下载与安装

| 平台 | 怎么用 | 说明 |
| --- | --- | --- |
| **网页版** | [打开就能用](https://sogeomath.github.io/app/) | 电脑、平板、手机都行，建议用新版的 Chrome 或 Edge |
| **安卓版** | [到官网下载](https://sogeomath.github.io/#get) | 手机和平板。新版可以直接盖在旧版上安装，画的图还在 |
| **Windows 安装版** | [到官网下载](https://sogeomath.github.io/#get) | Windows 10 / 11，64 位 |
| **Windows 免安装版** | [到官网下载](https://sogeomath.github.io/#get) | 双击就开，适合放在 U 盘里带去教室 |

官网的下载点了没反应时，可以到 [Releases](https://github.com/zhengjy654321/Solid-geometry-drawing/releases) 下载。

> [!NOTE]
> - 安装包没有购买微软的签名。Windows 第一次打开时如果弹出蓝色提示，点“更多信息 → 仍要运行”。
> - 苹果手机、平板和 Mac 请直接用网页版。
> - 安卓版和 Windows 版不联网也能画图；有新版本时，打开软件会提醒。

## 五分钟上手

1. **画一个立体。** 点左边的“立体”，选正方体、棱锥、圆柱……尺寸随时能改。也可以先用“平面图形”画好底面，再“拉伸成柱”或“收成锥”。
2. **转一转。** 拖动空白处旋转，滚轮缩放，按住 Shift 拖动平移。手机和平板上，单指转图，双指缩放。
3. **加点、连线。** 用“点”和“线”直接画，靠近中点、三等分点会自动对准。
4. **选中，再操作。** 选中对象后，画布下方会列出能做的事：选两个点可以连线、取中点、量距离；选一个立体可以作外接球、算体积。
5. **讲或者导出。** 点“黑板”上课用，点“导出”做成图片、网页或视频。

试试看：画一个正方体，在三条棱上各取一个点，点“截面”，依次选这三个点，截面就出来了。

## 功能一览

<details open>
<summary><b>画图</b></summary>

| 类别 | 能做什么 |
| --- | --- |
| 立体 | 正方体、长方体、正棱柱、正棱锥、矩形底四棱锥、正棱台、正四面体、墙角三棱锥、鳖臑、堑堵、圆柱、圆锥、圆台、球 |
| 平面图形 | 各种三角形、平行四边形、矩形、菱形、梯形、正多边形、圆、圆弧、扇形、弓形 |
| 由底面生成 | 拉伸成直棱柱、斜棱柱，收成锥，生成棱台；圆、立体的面、截面也能接着往外长 |
| 点 | 中点、等分点、任意比例点、垂足、投影、对称点、交点、三角形的四心、坐标点、各种动点 |
| 线与面 | 垂线、平行线、延长线；过三点、垂直于直线、平行于平面、与平面成定角的平面 |
| 曲线与曲面 | 用公式画空间曲线和曲面，旋转体，斜圆柱，斜圆锥 |
| 画法 | 任意角度的正投影，或者课本里的斜二测 |

</details>

<details open>
<summary><b>截面、翻折与球</b></summary>

| 类别 | 能做什么 |
| --- | --- |
| 截面 | 选三个点就能截，多面体、圆锥、球都行，交点自动命名 |
| 取出截面图 | 把截面上的点、线、圆画成正对着你的平面图，还能标出圆的半径 |
| 切开 | 用平面切掉一块，只留一侧 |
| 翻折 | 选好要折的部分和折痕，拖动角度，或者播放翻折过程 |
| 球 | 外接球、内切球、棱切球、过四点的球、球的截面圆、球面与多面体各面的交线 |

</details>

<details open>
<summary><b>度量、动点与参数</b></summary>

| 类别 | 能做什么 |
| --- | --- |
| 度量 | 长度、点线距、点面距、异面直线的距离、面积、表面积、体积 |
| 角 | 平面角、异面直线所成角、线面角、二面角 |
| 反过来改图 | 直接修改度量的数值，图形自动调整 |
| 动点与轨迹 | 点可以拖、可以自动来回走，还能画出完整的轨迹 |
| 参数联动 | 棱长填 `x`，半径填 `x/2`，拖动 `x`，它们一起变 |
| 演示面板 | 自己做滑动条、按钮、开关，放在画面左上角 |

</details>

## 上课用：黑板与画笔

<p align="center"><img src="assets/board/2.webp" width="88%" alt="黑板模式：左边是正方体，右边是手写的推导过程"></p>

点一下“黑板”，整个屏幕变成板面，工具都收到边上。

- **边写边讲**：笔、手指、鼠标都能写，有荧光笔、橡皮和圈选。
- **图转过去，板书不动**：换个角度看清楚，写好的字留在原处。也可以打开“跟随图形”，让字迹和图一起转。
- **接着讲下一题**：把画面往上推就有新地方，两道题的图各转各的。
- **后排也看得清**：线条和字母能单独加粗、放大，颜色自动调亮。
- **换一块板**：墨绿、藏青、黑灰、米黄，也能自己挑颜色。退出后颜色恢复原样。

## AI 画图

> AI 是可选的。不用 AI，画图、度量、讲课、导出的功能都能用。

<table>
<tr>
<td width="50%"><img src="assets/pen/a2.webp" alt="AI 笔：手写“取出截面，标出半径”，截面图就画在旁边"></td>
<td width="50%"><img src="assets/pen/c2.webp" alt="AI 笔：手写一道题，正四棱锥和截面就画出来"></td>
</tr>
<tr>
<td align="center">手写一句要求，它就照着画</td>
<td align="center">手抄一道题，图就出来</td>
</tr>
</table>

| 功能 | 说明 |
| --- | --- |
| **AI 笔** | 在图上手写要求、画草图、抄题目，AI 照着画出来 |
| **从题目新建** | 粘贴题目文字或截图，自动认题、画图，并做好这道题的滑动条和演示按钮 |
| **辅助作图** | 说一句“过 BD 作与底面成 60° 的平面”，就画上去 |
| **聊题目** | 对着当前的图问思路、查步骤 |
| **最值算两遍** | 最值由 AI 和程序各算一次，对不上会告诉你 |

### 接入方式

**方式一：填自己的 API Key（推荐）。** 在“设置”里添加密钥就能用，支持 DeepSeek、MiniMax、千问 AI 平台、OpenAI，以及其他兼容 OpenAI 的接口。不会接的话，看[图文教程](https://sogeomath.github.io/guide/)，一步一步照着做就行。费用由模型官方收取，Sogeo 不收费。

**方式二：交给你的 Agent。** 豆包、WorkBuddy 这类能执行任务的 Agent，可以安装 [Sogeo 作图技能](https://sogeomath.github.io/skill/)：发一道题，它就画好一张能转能拖的图给你。

AI 也会出错，用在课堂上之前请自己核对一遍。

## 导出

| 格式 | 适合 |
| --- | --- |
| **可交互网页** | 发给学生、在教室电脑上打开。一个文件，没网也能转、能拖 |
| **PNG / SVG / PDF** | 放进 Word、PPT、试卷。可以透明底、黑白，也可以只导出选中的部分 |
| **TikZ** | 贴进 LaTeX 讲义，可以直接编译 |
| **GIF / 视频** | 录下转动、滑动条变化，或者你自己的操作 |
| **JSON** | Sogeo 自己的文件，以后打开接着改 |

看看导出的网页是什么样：[球面与四棱锥的交线](https://sogeomath.github.io/demos/sphere.html) · [把正方形折起来](https://sogeomath.github.io/demos/fold.html) · [圆台里的四个球](https://sogeomath.github.io/demos/frustum.html) · [动点与最小值](https://sogeomath.github.io/demos/moving-point.html)

## 快捷键

| 键 | 作用 | 键 | 作用 |
| :---: | --- | :---: | --- |
| `V` | 选择 | `B` | 画笔 |
| `P` | 点 | `F` | 适应窗口 |
| `S` | 线段 | `L` | 显示 / 隐藏标签 |
| `G` | 多边形 | `Delete` | 删除 |
| `M` | 中点 | `Ctrl` + `Z` / `Y` | 撤销 / 重做 |
| `T` | 文字 | `Ctrl` + `S` | 保存成文件 |

`Enter` 完成多边形，`Esc` 取消，按住 `Alt` 拖动时不自动对准。

## 数据与隐私

- **图存在你自己的设备上**，没有账号，也不会上传。换设备时，用“保存”下载成文件带走。
- **API Key 只存在你自己的设备上**，使用 AI 时直接发给你选的接口，不经过我们。
- **用 AI 时**，题目、当前的图和你写的内容会发给你选的模型服务商。
- **联网通知**：打开时会从官网读取通知和最新版本号，只读取，不上传任何内容。
- **访问统计**：官网和网页版用百度统计记录访问次数和下载点击，用一个随机编号区分新老访客，百度能看到访问者的 IP 和浏览器信息。网页里不运行百度的程序，只请求一张计数图片，密钥、图和题目都不会发出去。安卓版、Windows 版和导出的网页不含统计。
- **导出的网页**里不含密钥。

## 常见问题

<details>
<summary><b>要钱吗？</b></summary>

Sogeo 不收费。用 AI 时，费用由你选的模型官方收取。
</details>

<details>
<summary><b>没有网能用吗？</b></summary>

安卓版、Windows 版和导出的网页，没网也能用。网页版第一次打开需要联网。AI 功能需要联网。
</details>

<details>
<summary><b>在微信、豆包里打开，有些按钮没反应？</b></summary>

这些应用里的网页窗口限制比较多，编辑、下载、全屏可能用不了。点右上角，选“在浏览器中打开”就好。
</details>

<details>
<summary><b>画的图怎么换到另一台电脑？</b></summary>

点“保存”下载成 `.json` 文件，在另一台电脑上点“打开”选它。导出的可交互网页也能用“打开”读回来接着改。
</details>

<details>
<summary><b>清理浏览器数据后，图还在吗？</b></summary>

网页版的图存在浏览器里，清理网站数据会一起清掉。重要的图请用“保存”下载一份。
</details>

## 给开发者

纯前端，原生 JavaScript，没有框架，不需要构建。画图内核不依赖任何第三方图形库，消隐、截面、求交都是自己实现的。

### 在本机运行

```bash
git clone https://github.com/sogeomath/sogeomath.github.io.git
cd sogeomath.github.io
python3 -m http.server 8000
```

打开 <http://localhost:8000/app/> 就是画图器，<http://localhost:8000/> 是介绍页。

### 目录结构

```text
├─ index.html · css/ · js/     介绍页
├─ app/                        画图器
│  ├─ js/core/                 几何内核：场景、立体、截面、度量、精确值（不依赖界面）
│  ├─ js/render/               投影、消隐、画布与 SVG 输出
│  ├─ js/ui/                   界面：工具、面板、画笔、黑板、导出
│  ├─ js/ai/                   提示词、作图指令、各家接口
│  ├─ docs/                    作图指令、题目面板、联网通知的格式说明
│  └─ tests/                   自动测试（Playwright）
├─ guide/                      接入 AI 的图文教程
├─ skill/                      给 Agent 用的作图技能
├─ demos/                      导出的示例网页
├─ js/stat.js                  访问统计
└─ notice.json                 联网通知和最新版本号
```

### 作图指令

界面上的工具、AI 和 Agent 技能，最后用的都是同一套 JSON 指令。例如，画一个正方体，再过三条棱的中点作截面：

```json
[
  { "op": "solid", "shape": "cube", "a": 2 },
  { "op": "midpoint", "name": "E", "a": "C", "b": "C1" },
  { "op": "midpoint", "name": "F", "a": "A1", "b": "B1" },
  { "op": "midpoint", "name": "G", "a": "A", "b": "D" },
  { "op": "section", "solid": "ABCD-A1B1C1D1", "plane": ["E", "F", "G"] }
]
```

在画图器右侧“AI 助手 → 指令”里粘贴就能执行。完整说明见 [app/docs/commands.md](app/docs/commands.md)。

### 测试

需要 Node 和 Playwright。每个文件都可以单独运行：

```bash
npm i --no-save playwright && npx playwright install chromium
node app/tests/export.js
```

测试里写的浏览器路径是 `/opt/pw-browsers/chromium`，在自己电脑上运行时，要先改成本机的 Chromium 路径。

安卓版和 Windows 版的打包流程，在 [Solid-geometry-drawing](https://github.com/zhengjy654321/Solid-geometry-drawing) 仓库里。

## 反馈与交流

- **官方 QQ 群**：**1106992101**，用的时候有问题、有建议，都可以进群说
- **提问题**：[Issues](https://github.com/sogeomath/sogeomath.github.io/issues)，最好附上截图，或者用“保存”下载的 `.json` 文件
- **哔哩哔哩**：[常数在尝数](https://space.bilibili.com/3546799715387789)

## 致谢

Sogeo 用到了这些项目，感谢它们的作者：

| 项目 | 用途 | 许可 |
| --- | --- | --- |
| [marked](https://github.com/markedjs/marked) | 显示 AI 回复的排版 | MIT |
| [DOMPurify](https://github.com/cure53/DOMPurify) | 过滤不安全的网页内容 | Apache-2.0 / MPL-2.0 |
| [Inter](https://github.com/rsms/inter) | 界面的西文和数字 | OFL-1.1 |
| [思源黑体（Noto Sans SC）](https://github.com/notofonts/noto-cjk) | 界面的中文 | OFL-1.1 |

---

<p align="center">© 2027 Sogeo · <a href="https://sogeomath.github.io/">sogeomath.github.io</a></p>
