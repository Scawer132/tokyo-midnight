# Tokyo Midnight for Zed

基于已安装 Tokyo Night Dark 插件配色、并参考 nvim-nightfox 叠加分层边框的 Zed 深色主题，样式基准为仓库根目录的 `styles/zed-template.json`，边框覆盖定义在 `scripts/build-themes.mjs` 的 `ZED_BORDER_OVERRIDES`，同文件中 `ZED_MARKDOWN_SYNTAX` 补齐了模板缺失的 Markdown 语法捕获，`ZED_ITALIC_SYNTAX` 按 VS Code 基准配置斜体，其中 `hint` 同时用于 LSP 行内类型推断提示。

## 本地安装

在 Zed 的扩展页面选择 **Install Dev Extension**，然后选择本仓库的 `zed/` 目录。

## 主题

主题族中包含两个变体：

- `tokyo midnight`：默认版本，保留斜体。
- `tokyo midnight (no italics)`：移除斜体。

安装后通过命令面板的 Theme 选择器切换。

Zed 的语法捕获比 VS Code 的作用域粗：控制流/存储修饰符等落在通用 `keyword`，Vue 属性/装饰器落在 `attribute`，函数实参落在 `parameter` / `variable.parameter`；这些键均会按 VS Code 基准显示为斜体。`no italics` 变体会移除斜体但保留配色。

## 说明

`extension.toml` 与 `themes/tokyo-midnight.json` 由仓库根目录的 `scripts/build-themes.mjs` 生成，请勿直接修改；配色请改 `styles/zed-template.json`，再重新生成。
