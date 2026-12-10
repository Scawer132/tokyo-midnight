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
const zedOverrides = JSON.parse(readText(meta.zed.overrides));
const {
  background: ZED_BACKGROUND_OVERRIDES,
  border: ZED_BORDER_OVERRIDES,
  markdownSyntax: ZED_MARKDOWN_SYNTAX,
  italicSyntax: ZED_ITALIC_SYNTAX,
} = zedOverrides;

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
