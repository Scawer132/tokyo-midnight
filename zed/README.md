# Tokyo Midnight for Zed

基于已安装 Tokyo Night Dark 插件配色、提亮背景与菜单边框并参考 nvim-nightfox 叠加分层边框的 Zed 深色主题，样式基准为仓库根目录的 `styles/zed-template.json`，背景覆盖定义在 `scripts/build-themes.mjs` 的 `ZED_BACKGROUND_OVERRIDES`（编辑区 `#14141b`、面板/侧栏 `#101014`），边框覆盖在同文件的 `ZED_BORDER_OVERRIDES`（菜单/浮层边框 `#737aa2`、聚焦态 `#7aa2f7`），`ZED_MARKDOWN_SYNTAX` 补齐模板缺失的 Markdown 语法捕获，`ZED_ITALIC_SYNTAX` 按 VS Code 基准配置斜体，其中 `hint` 同时用于 LSP 行内类型推断提示。

## 本地安装

在 Zed 的扩展页面选择 **Install Dev Extension**，然后选择本仓库的 `zed/` 目录。

## 主题

主题族中包含两个变体：

- `tokyo midnight`：默认版本，保留斜体。
- `tokyo midnight (no italics)`：移除斜体。

安装后通过命令面板的 Theme 选择器切换。

背景提亮保持编辑区比面板/侧栏亮一档：编辑区 `#14141b`，面板、侧栏、终端、标签栏、状态栏、工具栏及诊断浮层等 `#101014`。菜单/浮层通用边框为 `#737aa2`（VS Code 的 `menu.border` / `dropdown.border` / `widget.border`），聚焦态 `#7aa2f7`；Zed 没有独立的菜单边框键，这些值通过通用 `border` 作用于命令面板、上下文菜单、补全菜单等浮层。

Zed 的语法捕获比 VS Code 的作用域粗：控制流/存储修饰符等落在通用 `keyword`，Vue 属性/装饰器落在 `attribute`，函数实参落在 `parameter` / `variable.parameter`；这些键均会按 VS Code 基准显示为斜体。`no italics` 变体会移除斜体但保留配色。

## 说明

`extension.toml` 与 `themes/tokyo-midnight.json` 由仓库根目录的 `scripts/build-themes.mjs` 生成，请勿直接修改；配色请改 `styles/zed-template.json`，再重新生成。
