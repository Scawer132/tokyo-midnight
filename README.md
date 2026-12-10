# Tokyo Midnight

一套基于 Tokyo Night Dark 的深色主题。VS Code 版本在蓝紫色配色基础上加入更清晰的面板与菜单边框；Zed 版本沿用已安装 Tokyo Night Dark 插件的语法配色，面板背景与结构边框另行统一，并保留顶栏/状态栏区分及诊断语义色。本仓库同时维护两个编辑器插件。

| VS Code | Zed |
| --- | --- |
| ![Tokyo Midnight 预览](assets/preview-vscode.png) | ![Tokyo Midnight 预览](assets/preview-zed.png) |



## 主题变体

- `tokyo midnight`：默认版本，保留斜体样式。
- `tokyo midnight (no italics)`：移除斜体样式，适合偏好纯正文字的编辑器配置。

## 仓库结构

```text
tokyo-midnight/
├─ theme.json                    # 名称、版本、作者、变体等共用元数据
├─ styles/tokyo-midnight.json    # VS Code 样式基准（Tokyo Night + 自定义边框）
├─ styles/zed-template.json      # Zed 样式基准（已安装插件的主题文件）
├─ styles/zed-overrides.json     # Zed 背景/边框/语法覆盖
├─ scripts/build-themes.mjs      # 生成两端主题、清单与打包附带文件
├─ assets/preview.png            # 预览图
├─ vscode/                       # VS Code 扩展目录
├─ zed/                          # Zed 扩展目录
└─ LICENSE.txt                   # MIT 许可证
```

`vscode/` 和 `zed/` 下的清单、主题文件均为生成产物，两端 README 由人工维护。VS Code 样式改 `styles/tokyo-midnight.json`；Zed 模板配色改 `styles/zed-template.json`，统一背景/边框与语法补齐改 `styles/zed-overrides.json`，再重新生成。

## 生成

需要 Node.js（使用内置的 `node:fs` 等模块，无第三方依赖）：

```bash
node scripts/build-themes.mjs
```

该命令会：

- 从基准生成两个 VS Code 主题文件及 `vscode/package.json`；
- 将 `LICENSE.txt` 和预览图复制到 `vscode/`（供 vsce 打包）；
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
