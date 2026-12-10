# Tokyo Midnight

一款基于 Tokyo Night Dark 的 VS Code 深色主题，在蓝紫色配色的基础上加入更清晰的面板与菜单边框。

![Tokyo Midnight 预览](assets/preview.png)

## 主题

- `tokyo midnight`：默认版本，保留斜体样式。
- `tokyo midnight (no italics)`：移除斜体样式，适合偏好纯正文字的代码编辑器配置。

## 安装

在项目根目录打包扩展：

```bash
npx @vscode/vsce package
```

然后在 VS Code 中安装生成的 `.vsix`，或执行：

```bash
code --install-extension tokyo-midnight-0.1.0.vsix
```

也可以在 VS Code 的扩展视图中选择「Install from VSIX…」并手动选择该文件。

## 切换主题

使用 `Ctrl+K Ctrl+T`（macOS：`Cmd+K Cmd+T`），然后选择 `tokyo midnight` 或 `tokyo midnight (no italics)`。

## 仓库结构

- `package.json`：扩展清单与主题入口。
- `themes/`：两套颜色主题定义。
- `assets/preview.png`：主题预览图。
- `LICENSE.txt`：MIT 许可证。

## 许可证

[MIT](LICENSE.txt)
