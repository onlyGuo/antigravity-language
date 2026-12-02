# Antigravity Language & Theme Universe (`v7.1.0`)

<p align="center">
  <strong>专为 macOS 版 Antigravity Desktop 打造的零修改运行时国际化（i18n）与液态玻璃主题皮肤套件</strong>
</p>

<p align="center">
  <img alt="Platform" src="https://img.shields.io/badge/platform-macOS-black?style=flat-square" />
  <img alt="Node" src="https://img.shields.io/badge/node-%3E%3D18-339933?style=flat-square" />
  <img alt="Zero Modification" src="https://img.shields.io/badge/app.bundle-Zero%20Modification-0ea5e9?style=flat-square" />
  <img alt="Themes" src="https://img.shields.io/badge/themes-12%20Bespoke%20%2B%20Native-f59e0b?style=flat-square" />
</p>

本项目通过 V8 Inspector 运行时内存注入技术，在不修改 `/Applications/Antigravity.app` 任何原始文件的前提下，为 Antigravity 桌面端提供**全量多语言翻译**（简体中文 / 繁體中文 / 日本語 / English）、**12 套独立定制的液态玻璃（Liquid Glass）主题皮肤**、**实时 Canvas 动态粒子特效**，以及**双模型配额与上下文 HUD**、**渐进式项目列表**等效率增强功能。

> [!WARNING]
> **插件与补丁冲突提示**
>
> - **请勿与其他汉化插件、UI 美化插件或 `app.asar` 静态补丁同时使用**（例如第三方 Antigravity 汉化插件、自定义 CSS/JS 注入工具等）。
> - 本项目会接管界面文本翻译、菜单栏本地化、主题 CSS 变量以及输入框/侧边栏布局；同时启用多个汉化或皮肤插件会导致**文本重复/错乱翻译、样式覆盖闪烁、快捷键冲突或白屏异常**。
> - 如果此前安装过其他汉化插件或静态补丁，请先禁用或卸载原插件（若修改过 `app.asar`，可先恢复原版或执行 `node bin/cli.js uninstall`），再使用本套件启动。

---

## 界面预览

<table>
  <tr>
    <td align="center" width="50%">
      <img src="assets/screenshots/obsidian-gold.jpg" alt="黑金奢华 obsidian-gold" />
      <br /><sub><b>黑金奢华 (<code>obsidian-gold</code>)</b> · 流动流金丝带 + 切角金框 + 漂浮金粉</sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/screenshots/prism-crystal.jpg" alt="冰雪水晶 prism-crystal" />
      <br /><sub><b>冰雪水晶 (<code>prism-crystal</code>)</b> · 冰晶棱镜极光 + 顶部积雪 + 漂浮晶面</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="assets/screenshots/imperial-crimson.jpg" alt="大红大金 imperial-crimson" />
      <br /><sub><b>大红大金 (<code>imperial-crimson</code>)</b> · 宫廷朱红飞檐 + 双层鎏金回纹框</sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/screenshots/rainy-glass.jpg" alt="雨夜窗棂 rainy-glass" />
      <br /><sub><b>雨夜窗棂 (<code>rainy-glass</code>)</b> · 霓虹夜雨背景 + 窗面重力滚落水珠</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="assets/screenshots/bamboo-grove.jpg" alt="翠影竹林 bamboo-grove" />
      <br /><sub><b>翠影竹林 (<code>bamboo-grove</code>)</b> · 晨雾翠竹山峦 + 青玉玻璃 + 飘落竹叶</sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/screenshots/theme-gallery.jpg" alt="主题宇宙画廊" />
      <br /><sub><b>主题宇宙画廊 (<code>⌘ + ⌥ + U</code>)</b> · 一键切换 12 套皮肤、语言与动态开关</sub>
    </td>
  </tr>
</table>

---

## 核心特性

- **100% 零文件修改与安全机制**：默认采用 `--inspect-brk=0` 启动瞬间注入内存，不改动 `Antigravity.app` 任何文件，不破坏 macOS Apple 签名；不拦截、不修改模型请求域名或网络链路，不额外发起模型 API 请求。
- **12 套独立视觉皮肤 + 原版纯净模式**：每套主题均配备专属 1600px 高清壁纸、统一透亮的液态玻璃（Liquid Glass）面板、无边框透明对话主舞台、专属装饰边框与按钮风格，以及实时 Canvas 粒子/雨滴/烟花特效。
- **全量多语言本地化**：内置简体中文（`zh-CN`）、繁體中文（`zh-TW`）、日本語（`ja`）、English（`en`），覆盖 Electron 原生菜单栏与前端 UI，并严格保护 `.monaco-editor` 代码编辑器与 `.xterm` 终端不被误翻。
- **工作台效率增强**：
  - **双模型额度与上下文 HUD**：输入框底部实时显示 `Gemini 5h/7d · Claude/GPT 5h/7d · 上下文 %`，点击可直达「模型与用量」刷新最新配额。
  - **渐进式项目列表**：默认折叠长项目列表，点击项目自动手风琴展开/收起。
  - **快速导航与禅意模式**：支持 `⌘ + ⌥ + U` 打开主题画廊、`⌘ + ⌥ + Z` 一键进入/退出禅意专注模式。

---

## 环境要求

- **操作系统**：macOS（已安装 `/Applications/Antigravity.app`）
- **运行环境**：Node.js `>= 18`（仅 CLI 启动器与测试使用，零第三方 npm 运行时依赖）

---

## 快速开始与使用方式

### 1. 获取项目

```bash
git clone https://github.com/your-org/antigravity-language.git
cd antigravity-language
```

*(若使用 `.zip` 分发包，解压后直接 `cd antigravity-language` 即可。)*

### 2. 方式一：命令行直接启动（推荐）

无需 `sudo`，直接注入启动桌面端（`--restart` 会自动关闭正在运行的旧实例后重新拉起）：

```bash
# 默认以「黑金奢华」主题 + 简体中文启动
node bin/cli.js launch --lang zh-CN --theme obsidian-gold --restart

# 也可以直接指定其他任意主题启动，例如：
node bin/cli.js launch --lang zh-CN --theme prism-crystal --restart
node bin/cli.js launch --lang zh-CN --theme rainy-glass --restart
node bin/cli.js launch --lang zh-CN --theme bamboo-grove --restart
```

### 3. 方式二：生成一键桌面/启动台图标（`.app` 启动器）

如果不想每次打开终端敲命令，可以生成一个原生 macOS 启动器应用：

```bash
node bin/cli.js create-launcher --lang zh-CN --theme obsidian-gold
```

执行后会在 `~/Applications/Antigravity (i18n).app` 生成启动图标：
- 可直接在 **Spotlight 聚焦搜索**、**启动台 / 访达** 中双击运行；
- 可直接**拖入程序坞（Dock）**，之后每次点击图标都会自动以中文与所选皮肤启动；
- 如需自定义生成位置，可追加 `--out ~/Desktop/Antigravity.app`。

### 4. 方式三：浏览器离线交互预览

在启动客户端前，可直接用浏览器打开独立预览页体验各套主题的布局与动态粒子效果：

```bash
open preview/studio-showcase.html
```

### 5. （可选）静态补丁模式

项目提供将引导代码写入 `app.asar` 的静态模式，**仅在特殊场景下使用**（会修改应用包内容，应用更新后需重新注入）：

```bash
node bin/cli.js install     # 静态注入 app.asar（会自动备份原文件）
node bin/cli.js uninstall   # 还原备份，恢复原版 app.asar
```

---

## 全部主题列表（`--theme`）

| 主题 ID | 中文名称 | 风格与动态特效 |
| --- | --- | --- |
| `obsidian-gold` | **黑金奢华** | 流动金丝壁纸 · 切角金框 · 漂浮金粉微尘 |
| `prism-crystal` | **冰雪水晶** | 冰晶极光壁纸 · 积雪顶饰 · 漂浮旋转晶面 |
| `imperial-crimson` | **大红大金** | 宫廷朱红飞檐 · 双层鎏金边框 · 升腾火星 |
| `matrix-hacker` | **矩阵黑客** | 零圆角赛博终端 · 底部 `tmux` 栏 · 绿色矩阵代码雨 |
| `cyberpunk-neon` | **赛博霓虹** | 霓虹都市网格 · 洋红/电青双色切角 · 脉冲火花 |
| `velvet-nebula` | **深空星海** | 宇宙星云壁纸 · 失重圆角玻璃岛 · 闪烁星辰 |
| `sakura-glass` | **樱落浮世** | 月夜樱花壁纸 · 和风柔美圆角 · 飘落樱花花瓣 |
| `bamboo-grove` | **翠影竹林** | 晨雾翠竹山峦 · 青玉液态玻璃 · 飘落青竹叶 |
| `ink-wash` | **丹青水墨** | 宣纸远山近黛 · 朱红印章点缀 · 古典留白 |
| `spring-festival` | **喜庆新春** | 红灯笼与金穗 · 年味赤金边框 · 实时绽放烟花 |
| `red-heritage` | **红色党政** | 正红底色与飘带 · 金色晨晖射线 · 庄重政务框 |
| `rainy-glass` | **雨夜窗棂** | 雨夜城市霓虹 · 玻璃凝水透光 · 重力滚落水珠 |
| `native-original` | **原版纯净** | 关闭所有皮肤与动效覆盖，仅保留多语言翻译 |

---

## 应用内快捷操作

- **`⌘ + ⌥ + U`** 或点击左侧栏发光 **`✦`** 图标：打开「主题宇宙画廊」，随时切换全部 13 套主题、界面语言、字号缩放、粒子动效、禅意模式与 HUD 开关。
- **`⌘ + ⌥ + Z`**：快速切换禅意专注模式。
- **顶部 macOS 原生菜单栏 `✦ 外观与语言`**：随时切换主题、开关特效或语言。
- **刷新底部额度显示**：点击输入框底部的 `Gemini --/-- · Claude/GPT --/-- · 上下文 %`，打开「模型与用量」面板即可自动抓取并缓存实时 `5h / 7d` 配额。

---

## 常用 CLI 命令

```bash
node bin/cli.js list-themes              # 查看全部可用主题
node bin/cli.js set-theme rainy-glass    # 修改默认主题配置
node bin/cli.js set-lang zh-CN           # 修改默认语言 (zh-CN / zh-TW / ja / en)
node bin/cli.js status                   # 查看当前安装与运行状态
node bin/cli.js sync                     # 将最新脚本、壁纸与语言包同步到 ~/.antigravity-i18n
node bin/cli.js build-preview            # 重新生成 preview/studio-showcase.html
npm test                                 # 运行完整单元测试套件
```

---

## 常见问题

<details>
<summary><b>1. 为什么切换皮肤或修改源码后重启没生效？</b></summary>

1. 先执行 `node bin/cli.js sync` 确保 `~/.antigravity-i18n` 已更新到最新版本。
2. 如果你平时通过 `Antigravity (i18n).app` 启动，请先按 `⌘ + Q` 完全退出 Antigravity，再重新打开（否则旧进程仍在后台驻留）。
</details>

<details>
<summary><b>2. 如何彻底恢复官方原版，不留任何改动？</b></summary>

- 若一直使用 `launch` 或 `Antigravity (i18n).app`（运行时注入模式）：直接从 `/Applications/Antigravity.app` 原版图标启动即可，原应用本身未做任何修改；如需清理缓存，可删除 `~/.antigravity-i18n` 与 `~/Applications/Antigravity (i18n).app`。
- 若曾使用过 `install`（静态补丁模式）：运行 `node bin/cli.js uninstall` 还原 `app.asar`。
</details>
