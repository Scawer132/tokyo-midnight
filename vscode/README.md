# Tokyo Midnight for VS Code

基于 Tokyo Night Dark 的深色主题，在蓝紫色配色的基础上加入更清晰的面板与菜单边框；另附深色背景沿用 Moonlight Night、界面其余配色与代码语法着色参照 Catppuccin Mocha 的变体，并复用 Tokyo Midnight 的斜体规则。

| Tokyo Midnight | Moonlight Night |
| --- | --- |
| ![Tokyo Midnight 预览](assets/preview.png) | ![Moonlight Night 预览](assets/moonlight-night-preview.png) |

## 主题

- `tokyo midnight`：默认版本，保留斜体样式。
- `tokyo midnight (no italics)`：移除斜体样式，适合偏好纯正文字的代码编辑器配置。
- `moonlight night`：深色背景沿用 Moonlight Night，界面其余前景/强调色与代码着色（`tokenColors`、`semanticTokenColors`、`semanticHighlighting`）均参照 Catppuccin Mocha 调色板，并复用 `tokyo midnight` 的 VS Code 斜体规则。
- `moonlight night (no italics)`：移除斜体样式。

## 背景图

`moonlight night` 推荐搭配扩展内置的 `assets/background/SunsetForest.jpg` 作为编辑器背景。VS Code 原生主题不支持设置背景图，可安装 Background 等背景插件后加载该图片。

## 打包与安装

在 `vscode/` 目录下打包扩展：

```bash
npx @vscode/vsce package
```

然后在 VS Code 中安装生成的 `.vsix`，或执行：

```bash
code --install-extension tokyo-midnight-0.1.0.vsix
```

也可以在扩展视图中选择「Install from VSIX…」并手动选择该文件。

## 切换主题

使用 `Ctrl+K Ctrl+T`（macOS：`Cmd+K Cmd+T`），然后选择 `tokyo midnight`、`tokyo midnight (no italics)`、`moonlight night` 或 `moonlight night (no italics)`。

## 说明

本扩展的清单、主题文件及 `assets` 下的预览图与背景图由仓库根目录的 `scripts/build-themes.mjs` 生成，请勿直接修改；本 README 由人工维护。样式基准位于 `styles/tokyo-midnight.json` 与 `styles/moonlight-night.json`；Moonlight Night 的斜体规则在生成时从 `styles/tokyo-midnight.json` 提取，只覆盖 `fontStyle`，代码着色与界面配色仍取自 Catppuccin Mocha。

## 许可证

[MIT](LICENSE.txt)
