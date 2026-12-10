import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const readText = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const writeText = (rel, text) => {
  const target = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, text.endsWith('\n') ? text : `${text}\n`);
};
const writeJson = (rel, value) => writeText(rel, JSON.stringify(value, null, 2));
const clone = (value) => JSON.parse(JSON.stringify(value));

const meta = JSON.parse(readText('theme.json'));
const baseline = JSON.parse(readText(meta.baseline));
const zedTemplate = JSON.parse(readText(meta.zed.baseline));

// 背景提亮：编辑区用 #14141b（VS Code 的 input.background / dropdown.background），
// 面板/侧栏等外围区域用 #101014（VS Code 的 notifications.background / peekViewTitle.background），
// 保留编辑区比外围亮一档的层次关系。
const ZED_BACKGROUND_OVERRIDES = {
  background: '#14141b',
  'editor.background': '#14141b',
  'editor.gutter.background': '#14141b',
  'surface.background': '#101014',
  'panel.background': '#101014',
  'elevated_surface.background': '#101014',
  'title_bar.background': '#101014',
  'tab_bar.background': '#101014',
  'status_bar.background': '#101014',
  'terminal.background': '#101014',
  'tab.active_background': '#101014',
  'tab.inactive_background': '#101014',
  'editor.subheader.background': '#101014',
  'editor.document_highlight.bracket_background': '#101014',
  'toolbar.background': '#101014',
  'error.background': '#101014',
  'warning.background': '#101014',
  'info.background': '#101014',
  'hint.background': '#101014',
  'success.background': '#101014',
  'created.background': '#101014',
  'deleted.background': '#101014',
};

// 参考 nvim-nightfox 的分层边框结构，并按 VS Code 基准提亮菜单/浮层边框。
// Zed 没有独立的 menu.border，通用 border 会用于命令面板、上下文菜单、补全菜单等浮层；
// #737aa2 对应 VS Code 的 menu.border / dropdown.border / widget.border，
// focused 用同色系更亮的强调色，transparent 用于隐藏标签激活指示线。
const ZED_BORDER_OVERRIDES = {
  border: '#737aa2',
  'border.disabled': '#101014',
  'border.focused': '#7aa2f7',
  'border.selected': '#737aa2',
  'border.transparent': '#0a0a0d00',
  'border.variant': '#3b4261',
  'panel.focused_border': '#737aa2FF',
  'pane.focused_border': '#545c7e',
  'pane_group.border': '#363b54',
  'drop_target.border': '#7aa2f7',
};

// Zed 的 Markdown 高亮依赖这些捕获名；模板只覆盖代码类捕获，需按 VS Code 基准补齐。
const ZED_MARKDOWN_SYNTAX = {
  title: { color: '#7aa2f7', font_weight: 700 },
  emphasis: { color: '#c0caf5', font_style: 'italic' },
  'emphasis.strong': { color: '#c0caf5', font_weight: 700 },
  link_text: { color: '#73daca' },
  link_uri: { color: '#73daca' },
  'text.literal': { color: '#bb9af7' },
  embedded: { color: '#89ddff' },
};

// 按 VS Code 基准补齐斜体：Zed 没有 keyword.control / storage.modifier 等细粒度捕获，
// 用最接近的 keyword、attribute、parameter 承载。`hint` 是 LSP inlay hints 的样式入口，
// 因此行内类型推断提示也会变成斜体。
const ZED_ITALIC_SYNTAX = {
  comment: { font_style: 'italic' },
  'comment.doc': { color: '#5a638c', font_style: 'italic' },
  keyword: { font_style: 'italic' },
  'keyword.import': { font_style: 'italic' },
  attribute: { color: '#bb9af7', font_style: 'italic' },
  parameter: { font_style: 'italic' },
  'variable.parameter': { font_style: 'italic' },
  hint: { color: '#0da0ba', font_style: 'italic' },
  'emphasis.strong': { font_style: 'italic' },
};

// 合并语法样式时保留模板已有颜色和其他属性，只覆盖显式给出的字段。
function mergeZedSyntax(base, ...overrides) {
  const result = clone(base);
  for (const override of overrides) {
    for (const [key, style] of Object.entries(override)) {
      result[key] = { ...(result[key] ?? {}), ...style };
    }
  }
  return result;
}

// VS Code 的 no-italics 变体：从基准主题移除 italic，并丢弃因此变空的规则。
function withoutItalicStyle(style) {
  if (!style || style.fontStyle === undefined) return style;
  const next = { ...style };
  const parts = String(next.fontStyle).split(/\s+/).filter((word) => word && word !== 'italic');
  if (parts.length) next.fontStyle = parts.join(' ');
  else delete next.fontStyle;
  return next;
}

function withoutItalic(theme) {
  const next = clone(theme);
  next.semanticTokenColors = Object.fromEntries(
    Object.entries(next.semanticTokenColors ?? {}).flatMap(([key, style]) => {
      const stripped = withoutItalicStyle(style);
      return Object.keys(stripped).length ? [[key, stripped]] : [];
    })
  );
  next.tokenColors = (next.tokenColors ?? [])
    .map((token) => ({ ...token, settings: withoutItalicStyle(token.settings) }))
    .filter((token) => Object.keys(token.settings).length > 0);
  return next;
}

// Zed 的 no-italics 变体：仅从模板移除 italic，颜色与其他样式保持不变。
function withoutZedItalic(style) {
  const next = clone(style);
  for (const value of Object.values(next.syntax ?? {})) {
    if (!value || value.font_style === undefined) continue;
    const parts = String(value.font_style).split(/\s+/).filter((word) => word && word !== 'italic');
    if (parts.length) value.font_style = parts.join(' ');
    else delete value.font_style;
  }
  return next;
}

// 1. VS Code 主题变体
const vscodeThemes = meta.vscode.variants.map((variant) => {
  const theme = variant.italic ? clone(baseline) : withoutItalic(baseline);
  theme.name = variant.label;
  writeJson(`vscode/themes/${variant.file}`, theme);
  return { label: variant.label, uiTheme: 'vs-dark', path: `./themes/${variant.file}` };
});

// 2. VS Code 扩展清单
writeJson('vscode/package.json', {
  name: meta.name,
  displayName: meta.displayName,
  description: meta.description,
  version: meta.version,
  publisher: meta.publisher,
  repository: { type: 'git', url: meta.repository },
  license: meta.license,
  engines: meta.vscode.engines,
  categories: meta.vscode.categories,
  contributes: { themes: vscodeThemes },
});

// 3. VS Code 打包所需的共用文件
fs.copyFileSync(path.join(ROOT, 'LICENSE.txt'), path.join(ROOT, 'vscode', 'LICENSE.txt'));
fs.mkdirSync(path.join(ROOT, 'vscode', 'assets'), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'assets', 'preview.png'), path.join(ROOT, 'vscode', 'assets', 'preview.png'));

// 4. Zed 主题族：沿用已安装插件的配色，补齐 Markdown/斜体并叠加自定义边框，按变体派生斜体/非斜体版本。
const [zedBase] = zedTemplate.themes;
const zedStyleWithSyntax = {
  ...zedBase.style,
  syntax: mergeZedSyntax(zedBase.style.syntax, ZED_MARKDOWN_SYNTAX, ZED_ITALIC_SYNTAX),
};
writeJson('zed/themes/tokyo-midnight.json', {
  $schema: 'https://zed.dev/schema/themes/v0.2.0.json',
  name: meta.zed.displayName,
  author: meta.author,
  themes: meta.vscode.variants.map((variant) => {
    const style = variant.italic ? clone(zedStyleWithSyntax) : withoutZedItalic(zedStyleWithSyntax);
    return {
      name: variant.label,
      appearance: zedBase.appearance,
      style: { ...style, ...ZED_BORDER_OVERRIDES, ...ZED_BACKGROUND_OVERRIDES },
    };
  }),
});

// 5. Zed 扩展清单
const tomlString = (value) => `"${String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
writeText(
  'zed/extension.toml',
  [
    '# 由 scripts/build-themes.mjs 生成，请勿手动修改。',
    `id = ${tomlString(meta.zed.id)}`,
    `name = ${tomlString(meta.zed.displayName)}`,
    `version = ${tomlString(meta.version)}`,
    `schema_version = ${meta.zed.schemaVersion}`,
    `authors = [${meta.maintainers.map(tomlString).join(', ')}]`,
    `description = ${tomlString(meta.description)}`,
    `repository = ${tomlString(meta.repository)}`,
  ].join('\n')
);

console.log(`已生成 ${vscodeThemes.length} 个 VS Code 主题、1 个 Zed 主题族（2 个变体）。`);
