# Tokyo Midnight

一套基于 Tokyo Night Dark 的深色主题。VS Code 版本在蓝紫色配色基础上加入更清晰的面板与菜单边框，并额外提供背景沿用 Moonlight Night、界面其余配色与代码语法着色采用 Catppuccin Mocha 方案的变体；Zed 版本沿用已安装 Tokyo Night Dark 插件的语法配色，面板背景与结构边框另行统一，并保留顶栏/状态栏区分及诊断语义色。本仓库同时维护两个编辑器插件。

| Tokyo Midnight · VS Code | Tokyo Midnight · Zed | Moonlight Night · VS Code |
| --- | --- | --- |
| ![Tokyo Midnight VS Code 预览](assets/tokyo-midnight-preview-vscode.png) | ![Tokyo Midnight Zed 预览](assets/tokyo-midnight-preview-zed.png) | ![Moonlight Night VS Code 预览](assets/moonlight-night-preview-vscode.png) |



## 主题变体

- `tokyo midnight`：默认版本，保留斜体样式。
- `tokyo midnight (no italics)`：移除斜体样式，适合偏好纯正文字的编辑器配置。
- `moonlight night`：VS Code 专属，界面与代码着色除深色背景外均参照 Catppuccin Mocha 调色板（语法 `tokenColors`、`semanticTokenColors`、`semanticHighlighting` 与界面前景/强调色均取 Catppuccin Mocha 对应键值，缺失键按该调色板映射），背景保留 Moonlight Night 的深色底面，并复用 `tokyo midnight` 的全部 VS Code 斜体规则。
- `moonlight night (no italics)`：VS Code 专属，移除斜体样式。

`moonlight night` 推荐搭配 [`assets/background/SunsetForest.jpg`](assets/background/SunsetForest.jpg) 作为编辑器背景图，上方预览图即使用该背景的效果。VS Code 原生主题不支持设置背景图，可在安装 Background 等背景插件后加载这张图片。

## 仓库结构

```text
tokyo-midnight/
├─ theme.json                    # 名称、版本、作者、变体等共用元数据
├─ styles/tokyo-midnight.json    # VS Code 样式基准（Tokyo Night + 自定义边框，同时提供斜体规则）
├─ styles/moonlight-night.json   # VS Code Moonlight Night 基准（Moonlight Night 深色背景 + 其余 Catppuccin Mocha 配色）
├─ styles/zed-template.json      # Zed 样式基准（已安装插件的主题文件）
├─ styles/zed-overrides.json     # Zed 背景/边框/语法覆盖
├─ scripts/build-moonlight-night.mjs # 基于本地色版生成 Moonlight Night 主题
├─ scripts/build-themes.mjs      # 生成两端主题、清单与打包附带文件
├─ scripts/theme-utils.mjs       # 主题构建共用的斜体处理函数
├─ assets/tokyo-midnight-preview-vscode.png  # Tokyo Midnight VS Code 预览图
├─ assets/tokyo-midnight-preview-zed.png     # Tokyo Midnight Zed 预览图
├─ assets/moonlight-night-preview-vscode.png # Moonlight Night VS Code 预览图（使用 SunsetForest 背景）
├─ assets/background/SunsetForest.jpg        # Moonlight Night 推荐背景图
├─ vscode/                       # VS Code 扩展目录
├─ zed/                          # Zed 扩展目录
└─ LICENSE.txt                   # MIT 许可证
```

`vscode/` 和 `zed/` 下的清单、主题文件均为生成产物，两端 README 由人工维护。VS Code 默认样式改 `styles/tokyo-midnight.json`。Moonlight Night 的色版（保留 Moonlight Night 深色背景，其余界面配色与代码着色取 Catppuccin Mocha 调色板）位于 `styles/moonlight-night.json`，与 `styles/tokyo-midnight.json` 一样独立维护、不依赖已安装扩展；其斜体规则在生成时从 `styles/tokyo-midnight.json` 中提取，仅应用 `fontStyle` 并保留自身代码配色。Zed 模板配色改 `styles/zed-template.json`，统一背景/边框与语法补齐改 `styles/zed-overrides.json`，再重新生成。

## 生成

需要 Node.js（使用内置的 `node:fs` 等模块，无第三方依赖）：

```bash
node scripts/build-moonlight-night.mjs
node scripts/build-themes.mjs
```

`build-moonlight-night.mjs` 会基于仓库内的 `styles/moonlight-night.json` 色版生成两个 `moonlight night` VS Code 主题文件，无需安装对应扩展。`build-themes.mjs` 会：

- 从基准生成两个主 VS Code 主题（`tokyo midnight`）及 `theme.json` 中 `vscode.extraThemes` 定义的额外主题（`moonlight night`，含斜体/非斜体变体），并写入 `vscode/package.json`；
- 将 `LICENSE.txt`、预览图和 `assets/background/SunsetForest.jpg` 背景图复制到 `vscode/`（供 vsce 打包）；
- 从 `styles/zed-template.json` 与 `styles/zed-overrides.json` 生成 Zed 主题族（变体由 `theme.json` 的 `variants` 定义）和 `zed/extension.toml`；在模板配色上统一面板背景与结构边框、按 VS Code 基准补齐斜体（含 LSP 行内类型推断提示），no-italic 变体仅去掉斜体。

## VS Code

在 `vscode/` 目录下打包：

```bash
cd vscode
npx @vscode/vsce package
```

安装生成的 `.vsix`：

```bash
code --install-extension tokyo-midnight-0.1.0.vsix
```

使用 `Ctrl+K Ctrl+T`（macOS：`Cmd+K Cmd+T`）切换主题。详见 [vscode/README.md](vscode/README.md)。

## Zed

在 Zed 扩展页面选择 **Install Dev Extension**，然后选中本仓库的 `zed/` 目录；安装后通过命令面板的 Theme 选择器切换主题。详见 [zed/README.md](zed/README.md)。

## 版本与发布

版本号统一在 `theme.json` 中维护。若两端独立发版，可使用带前缀的 tag（如 `vscode-v0.2.0`、`zed-v0.1.0`）。Zed 官方扩展商店要求扩展仓库根目录包含 `extension.toml`；如需上架，可将 `zed/` 独立成仓。

## 许可证

[MIT](LICENSE.txt)
