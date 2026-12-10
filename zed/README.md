# Tokyo Midnight for Zed

基于已安装 Tokyo Night Dark 插件配色的 Zed 深色主题：面板背景统一为 `#14141b`，顶部标题栏与底部状态栏保留 `#101014`；结构边框统一为 `#737aa2`，诊断与 Git 状态边框保留模板语义色。样式基准为仓库根目录的 `styles/zed-template.json`，覆盖定义在 `scripts/build-themes.mjs` 的 `ZED_BACKGROUND_OVERRIDES` 与 `ZED_BORDER_OVERRIDES`，`ZED_MARKDOWN_SYNTAX` 补齐模板缺失的 Markdown 语法捕获，`ZED_ITALIC_SYNTAX` 按 VS Code 基准配置斜体，其中 `hint` 同时用于 LSP 行内类型推断提示。

## 本地安装

在 Zed 的扩展页面选择 **Install Dev Extension**，然后选择本仓库的 `zed/` 目录。

## 主题

主题族中包含两个变体：

- `tokyo midnight`：默认版本，保留斜体。
- `tokyo midnight (no italics)`：移除斜体。

安装后通过命令面板的 Theme 选择器切换。

面板配色统一为 `#14141b`：编辑区、面板、侧栏、终端、标签栏、工具栏及诊断浮层同色；仅顶部标题栏与底部状态栏保留 `#101014` 作为上下边界。

结构边框统一为 `#737aa2`（VS Code 的 `menu.border` / `dropdown.border` / `widget.border`），涵盖通用边框、聚焦/选中/禁用态、面板与分栏边框及拖放目标；Zed 没有独立的菜单边框键，这些值通过通用 `border` 作用于命令面板、上下文菜单、补全菜单等浮层。`border.transparent` 保持透明以隐藏标签激活指示线；错误、警告、Git 状态等诊断边框保留模板语义色，不参与统一。

Zed 的语法捕获比 VS Code 的作用域粗：控制流/存储修饰符等落在通用 `keyword`，Vue 属性/装饰器落在 `attribute`，函数实参落在 `parameter` / `variable.parameter`；这些键均会按 VS Code 基准显示为斜体。`no italics` 变体会移除斜体但保留配色。

## 说明

`extension.toml` 与 `themes/tokyo-midnight.json` 由仓库根目录的 `scripts/build-themes.mjs` 生成，请勿直接修改；配色请改 `styles/zed-template.json`，再重新生成。
