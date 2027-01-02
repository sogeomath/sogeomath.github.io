<p align="center">
  <a href="https://sogeomath.github.io/?lang=en"><img src="assets/readme/banner-en.webp" width="100%" alt="Sogeo: solid geometry, in motion"></a>
</p>

<p align="center">
  <a href="README.md">简体中文</a> ｜ <b>English</b>
</p>

<p align="center">
  <a href="https://sogeomath.github.io/app/"><img src="https://img.shields.io/badge/Web-open%20and%20draw-1f5fe0?style=for-the-badge" alt="Web version"></a>
  <a href="https://sogeomath.github.io/?lang=en#get"><img src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fsogeomath.github.io%2Fnotice.json&query=%24.app.apk.version&label=Android&color=2f9e62&style=for-the-badge" alt="Android version number"></a>
  <a href="https://sogeomath.github.io/?lang=en#get"><img src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fsogeomath.github.io%2Fnotice.json&query=%24.app.win.version&label=Windows&color=f2780c&style=for-the-badge" alt="Windows version number"></a>
</p>

<p align="center">
  <a href="https://sogeomath.github.io/?lang=en">Website</a> ·
  <a href="https://sogeomath.github.io/app/">Start drawing</a> ·
  <a href="https://sogeomath.github.io/guide/">AI setup guide (Chinese)</a> ·
  <a href="#download">Download</a>
</p>

---

**Sogeo** is a solid-geometry drawing tool made for maths lessons. Draw a base, pull it up, and you have a solid. Turn it any way you like: hidden edges become dashed by themselves. Sections, folds, circumscribed spheres, moving points and minimum values can all be dragged live in front of the class.

Show a figure on the big screen, or export it as a single web page that students can open, turn and drag. There is nothing to sign up for, and drawing does not need AI.

> [!NOTE]
> The app's interface is in Chinese. The website is available in Chinese and English.

<table>
<tr>
<td width="33%" align="center"><img src="assets/readme/turn.gif" alt="A cube with a cross-section turning; hidden edges become dashed"><br><b>Automatic hidden lines</b><br>Dashes follow every turn</td>
<td width="33%" align="center"><img src="assets/readme/fold.gif" alt="A square folding along its diagonal while the angle and length update"><br><b>Folding</b><br>Drag to fold, and the numbers follow</td>
<td width="33%" align="center"><img src="assets/readme/move.gif" alt="Point M moves along a diagonal while the exact length of ME updates"><br><b>Moving points</b><br>Exact values such as √5 and √14/2</td>
</tr>
</table>

## Contents

- [Why Sogeo](#why-sogeo)
- [Download](#download)
- [Quick start](#quick-start)
- [Features](#features)
- [Teaching: blackboard and pen](#teaching-blackboard-and-pen)
- [Drawing with AI](#drawing-with-ai)
- [Export](#export)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [Data and privacy](#data-and-privacy)
- [FAQ](#faq)
- [For developers](#for-developers)
- [Feedback](#feedback)
- [Credits](#credits)

## Why Sogeo

- **Correct figures.** Faces hide the lines behind them. Hidden edges are dashed automatically and turn solid again when you rotate the figure.
- **Live figures.** Relations between points, lines and planes always hold. Drag a point or change a size, and sections, feet of perpendiculars and spheres all follow.
- **Exact results.** Lengths, angles, areas and volumes are given as exact values where possible, such as √6/3 or 4π. It also works backwards: set a dihedral angle to 50° and the figure adjusts itself.
- **Clear explanations.** Switch to the blackboard in one click, write while you turn the figure, and drag a slider to show where a minimum occurs.
- **Easy to share.** An exported page is one self-contained file. It opens offline, and students can turn and drag it themselves.

## Download

| Platform | How to get it | Notes |
| --- | --- | --- |
| **Web** | [Open it](https://sogeomath.github.io/app/) | Works on computers, tablets and phones. A recent Chrome or Edge is recommended |
| **Android** | [Download from the website](https://sogeomath.github.io/?lang=en#get) | Phones and tablets. Install a new version over the old one; your figures stay |
| **Windows installer** | [Download from the website](https://sogeomath.github.io/?lang=en#get) | Windows 10 / 11, 64-bit |
| **Windows portable** | [Download from the website](https://sogeomath.github.io/?lang=en#get) | Double-click to run. Handy on a USB stick |

If a download does not start, get the files from [Releases](https://github.com/zhengjy654321/Solid-geometry-drawing/releases).

> [!NOTE]
> - The installers are not signed with a Microsoft certificate. If Windows shows a blue warning the first time, choose **More info → Run anyway**.
> - On iPhone, iPad and Mac, please use the web version.
> - The Android and Windows versions can draw offline, and they tell you when a new version is out.

## Quick start

1. **Make a solid.** Choose 立体 (Solids) on the left and pick a cube, pyramid, cylinder and so on. You can change sizes at any time. Or draw a base with 平面图形 (Plane figures), then extrude it into a prism or close it into a pyramid.
2. **Turn it.** Drag an empty area to rotate, scroll to zoom, hold Shift and drag to pan. On touch screens, use one finger to rotate and two to zoom.
3. **Add points and lines.** Points snap to midpoints and trisection points.
4. **Select, then act.** The bar below the canvas lists what you can do with the selection: join or measure two points, or add a circumscribed sphere to a solid.
5. **Teach or export.** Open 黑板 (Blackboard) for class, or use 导出 (Export) for images, web pages and videos.

Try this: make a cube, place a point on each of three edges, choose 截面 (Section) and click the three points.

## Features

<details open>
<summary><b>Drawing</b></summary>

| Area | What you can do |
| --- | --- |
| Solids | Cube, cuboid, regular prisms, pyramids and frustums, pyramid on a rectangular base, regular tetrahedron, trirectangular tetrahedron, *bienao* and *qiandu* from classical Chinese geometry, cylinder, cone, conical frustum, sphere |
| Plane figures | Triangles, parallelogram, rectangle, rhombus, trapezoids, regular polygons, circle, arc, sector, circular segment |
| From a base | Extrude into right or oblique prisms, close into a pyramid, cut into a frustum. Circles, faces and sections can also be extended |
| Points | Midpoints, division points, feet of perpendiculars, projections, reflections, intersections, triangle centres, coordinates, several kinds of moving points |
| Lines and planes | Perpendiculars, parallels, extensions; planes through three points, perpendicular to a line, parallel to a plane, or at a given angle to a plane |
| Curves and surfaces | Space curves and surfaces from formulas, solids of revolution, oblique cylinders and cones |
| Views | Orthographic projection at any angle, or the oblique drawing used in Chinese textbooks |

</details>

<details open>
<summary><b>Sections, folding and spheres</b></summary>

| Area | What you can do |
| --- | --- |
| Sections | Choose three points to cut polyhedra, cones and spheres. Intersection points are named for you |
| Flat section view | Redraw everything in the section plane as a figure facing you, with circle radii marked if you like |
| Cutting | Cut a solid with a plane and keep one side |
| Folding | Choose the part to fold and the crease, then drag the angle or play the motion |
| Spheres | Circumscribed, inscribed and edge-tangent spheres, spheres through four points, section circles, and the curves where a sphere meets each face of a polyhedron |

</details>

<details open>
<summary><b>Measuring, moving points and parameters</b></summary>

| Area | What you can do |
| --- | --- |
| Measures | Lengths, point–line, point–plane and skew-line distances, areas, surface areas, volumes |
| Angles | Plane angles, angles between skew lines, line–plane angles, dihedral angles |
| Working backwards | Edit a measured value, and the figure adjusts to match |
| Moving points | Drag a point, let it move by itself, or trace its whole path |
| Parameters | Set an edge to `x` and a radius to `x/2`, then drag `x` to change both |
| Control panel | Build your own sliders, buttons and switches, shown at the top left of the canvas |

</details>

## Teaching: blackboard and pen

<p align="center"><img src="assets/board/2.webp" width="88%" alt="Blackboard mode: a cube on the left and a handwritten solution on the right"></p>

One click turns the whole screen into a board and moves the tools to the edges.

- **Write as you explain** with a stylus, a finger or a mouse. There is a highlighter, an eraser and a lasso.
- **Turn the figure while the writing stays put**, or let the writing follow the figure.
- **Move on to the next problem** by pushing the board up. Each figure turns on its own.
- **Readable from the back row**: lines and letters can be made thicker and larger, and colours are brightened.
- **Pick a board**: dark green, navy, charcoal, cream or your own colour. Original colours return when you leave.

## Drawing with AI

> AI is optional. Drawing, measuring, teaching and exporting all work without it.

<table>
<tr>
<td width="50%"><img src="assets/pen/a2.webp" alt="AI pen: a handwritten request produces a flat section view"></td>
<td width="50%"><img src="assets/pen/c2.webp" alt="AI pen: a handwritten problem becomes a pyramid with a plane"></td>
</tr>
<tr>
<td align="center">Write a request and it draws it</td>
<td align="center">Copy out a problem and get the figure</td>
</tr>
</table>

| Feature | What it does |
| --- | --- |
| **AI pen** | Write a request, make a sketch or copy a problem on the canvas, and the AI draws it |
| **Start from a problem** | Paste text or a screenshot. It reads the problem, draws it, and builds sliders and demo buttons for it |
| **Draw by asking** | “Through BD, draw a plane at 60° to the base” |
| **Talk it through** | Ask about the figure on screen, or have your steps checked |
| **Checked twice** | Maximum and minimum values are computed by both the AI and the program, and you are told if they differ |

### Two ways to connect

**1. Use your own API key (recommended).** Add a key in 设置 (Settings). DeepSeek, MiniMax, the Qianwen AI platform, OpenAI and other OpenAI-compatible endpoints are supported. The [setup guide](https://sogeomath.github.io/guide/) (in Chinese) goes step by step. Usage is billed by the model provider; Sogeo charges nothing.

**2. Give it to your agent.** Agents that can run tasks can install the [Sogeo drawing skill](https://sogeomath.github.io/skill/). Send a problem, and the agent returns an interactive figure.

AI can make mistakes. Please check figures before using them in class.

## Export

| Format | Good for |
| --- | --- |
| **Interactive web page** | Sending to students or opening on a classroom computer. One file, works offline |
| **PNG / SVG / PDF** | Word, PowerPoint and exam papers. Transparent or black-and-white, the whole figure or just the selection |
| **TikZ** | Pasting into LaTeX documents, ready to compile |
| **GIF / video** | Recording a rotation, a slider or your own actions |
| **JSON** | Sogeo's own format, for editing later |

Examples of exported pages: [sphere meets pyramid](https://sogeomath.github.io/demos/sphere.html) · [folding a square](https://sogeomath.github.io/demos/fold.html) · [four spheres in a frustum](https://sogeomath.github.io/demos/frustum.html) · [a moving point and its minimum](https://sogeomath.github.io/demos/moving-point.html)

## Keyboard shortcuts

| Key | Action | Key | Action |
| :---: | --- | :---: | --- |
| `V` | Select | `B` | Pen |
| `P` | Point | `F` | Fit to window |
| `S` | Segment | `L` | Show / hide labels |
| `G` | Polygon | `Delete` | Delete |
| `M` | Midpoint | `Ctrl` + `Z` / `Y` | Undo / redo |
| `T` | Text | `Ctrl` + `S` | Save to a file |

`Enter` finishes a polygon, `Esc` cancels, and holding `Alt` while dragging turns snapping off.

## Data and privacy

- **Figures stay on your device.** There are no accounts and nothing is uploaded. To move to another device, save the figure to a file.
- **API keys stay on your device.** They are sent directly to the endpoint you choose, never through us.
- **When you use AI**, the problem, the current figure and what you write are sent to the model provider you chose.
- **Online notices**: on start, the app reads notices and the latest version number from the website. It only reads and uploads nothing.
- **Visit statistics**: the website and the web version use Baidu Tongji to count visits and download clicks. A random ID tells new and returning visitors apart, and Baidu can see a visitor's IP address and browser details. No Baidu code runs on the pages: they only request a counting image, so keys, figures and problems are never sent. The Android and Windows versions and exported pages contain no statistics.
- **Exported pages** contain no keys.

## FAQ

<details>
<summary><b>Does it cost anything?</b></summary>

Sogeo is free of charge. If you use AI, the model provider bills you for usage.
</details>

<details>
<summary><b>Does it work offline?</b></summary>

The Android and Windows versions and exported pages do. The web version needs a connection the first time you open it. AI features need a connection.
</details>

<details>
<summary><b>Some buttons do nothing when I open it inside another app.</b></summary>

Browsers built into chat apps are restricted, so editing, downloading and full screen may not work. Open the page in a normal browser.
</details>

<details>
<summary><b>How do I move a figure to another computer?</b></summary>

Use 保存 (Save) to download a `.json` file, then 打开 (Open) on the other computer. Exported interactive pages can be opened and edited too.
</details>

<details>
<summary><b>What happens if I clear my browser data?</b></summary>

The web version stores figures in the browser, so clearing site data removes them. Save important figures to a file.
</details>

## For developers

Sogeo is plain front-end JavaScript with no framework and no build step. The geometry engine uses no third-party graphics library: hidden-line removal, sections and intersections are implemented here.

### Run locally

```bash
git clone https://github.com/sogeomath/sogeomath.github.io.git
cd sogeomath.github.io
python3 -m http.server 8000
```

Open <http://localhost:8000/app/> for the app or <http://localhost:8000/> for the website.

### Project layout

```text
├─ index.html · css/ · js/     Website
├─ app/                        The drawing app
│  ├─ js/core/                 Geometry: scene, solids, sections, measures, exact values (no UI)
│  ├─ js/render/               Projection, hidden lines, canvas and SVG output
│  ├─ js/ui/                   Tools, panels, pen, blackboard, export
│  ├─ js/ai/                   Prompts, drawing commands, provider clients
│  ├─ docs/                    Formats: commands, problem panel, online notices
│  └─ tests/                   Automated tests (Playwright)
├─ guide/                      AI setup guide
├─ skill/                      Drawing skill for agents
├─ demos/                      Exported example pages
├─ js/stat.js                  Visit statistics
└─ notice.json                 Online notices and latest versions
```

### Drawing commands

The tools, the AI and the agent skill all use one set of JSON commands. This draws a cube and cuts it through the midpoints of three edges:

```json
[
  { "op": "solid", "shape": "cube", "a": 2 },
  { "op": "midpoint", "name": "E", "a": "C", "b": "C1" },
  { "op": "midpoint", "name": "F", "a": "A1", "b": "B1" },
  { "op": "midpoint", "name": "G", "a": "A", "b": "D" },
  { "op": "section", "solid": "ABCD-A1B1C1D1", "plane": ["E", "F", "G"] }
]
```

Paste it into AI 助手 → 指令 (AI assistant → Commands) in the app to run it. The full reference, in Chinese, is [app/docs/commands.md](app/docs/commands.md).

### Tests

You need Node and Playwright. Each file runs on its own:

```bash
npm i --no-save playwright && npx playwright install chromium
node app/tests/export.js
```

The tests use `/opt/pw-browsers/chromium` as the browser path. Change it to your local Chromium before running them.

The Android and Windows packaging workflows are in [Solid-geometry-drawing](https://github.com/zhengjy654321/Solid-geometry-drawing).

## Feedback

- **Report a problem**: [Issues](https://github.com/sogeomath/sogeomath.github.io/issues). A screenshot or a saved `.json` file helps
- **QQ group**: **1106992101**
- **Bilibili**: [常数在尝数](https://space.bilibili.com/3546799715387789)

## Credits

Sogeo uses these projects. Thanks to their authors:

| Project | Used for | Licence |
| --- | --- | --- |
| [marked](https://github.com/markedjs/marked) | Formatting AI replies | MIT |
| [DOMPurify](https://github.com/cure53/DOMPurify) | Filtering unsafe HTML | Apache-2.0 / MPL-2.0 |
| [Inter](https://github.com/rsms/inter) | Latin text and numbers | OFL-1.1 |
| [Noto Sans SC](https://github.com/notofonts/noto-cjk) | Chinese text | OFL-1.1 |

---

<p align="center">© 2027 Sogeo · <a href="https://sogeomath.github.io/">sogeomath.github.io</a></p>
