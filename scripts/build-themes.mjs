import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyVscodeItalic, clone, stripItalic, withoutItalic } from './theme-utils.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const readText = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const writeText = (rel, text) => {
  const target = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, text.endsWith('\n') ? text : `${text}\n`);
};
const writeJson = (rel, value) => writeText(rel, JSON.stringify(value, null, 2));

const meta = JSON.parse(readText('theme.json'));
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

// Zed 的 no-italics 变体：仅从模板移除 italic，颜色与其他样式保持不变。
function withoutZedItalic(style) {
  const next = clone(style);
  for (const [key, value] of Object.entries(next.syntax ?? {})) {
    next.syntax[key] = stripItalic(value, 'font_style');
  }
  return next;
}

// 1. VS Code 主题变体
const vscodeThemeSets = [
  { baseline: meta.baseline, variants: meta.variants },
  ...(meta.vscode.extraThemes ?? []),
];
const vscodeThemes = [];
for (const themeSet of vscodeThemeSets) {
  const base = JSON.parse(readText(themeSet.baseline));
  const italicSource = themeSet.italicFrom ? JSON.parse(readText(themeSet.italicFrom)) : null;
  const resolvedBase = italicSource ? applyVscodeItalic(base, italicSource) : base;
  for (const variant of themeSet.variants) {
    const theme = variant.italic ? clone(resolvedBase) : withoutItalic(resolvedBase);
    theme.name = variant.label;
    writeJson(`vscode/themes/${variant.file}`, theme);
    vscodeThemes.push({ label: variant.label, uiTheme: 'vs-dark', path: `./themes/${variant.file}` });
  }
}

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
fs.mkdirSync(path.join(ROOT, 'vscode', 'assets', 'background'), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'assets', 'tokyo-midnight-preview-vscode.png'), path.join(ROOT, 'vscode', 'assets', 'preview.png'));
fs.copyFileSync(path.join(ROOT, 'assets', 'moonlight-night-preview-vscode.png'), path.join(ROOT, 'vscode', 'assets', 'moonlight-night-preview.png'));
fs.copyFileSync(path.join(ROOT, 'assets', 'background', 'SunsetForest.jpg'), path.join(ROOT, 'vscode', 'assets', 'background', 'SunsetForest.jpg'));

// 4. Zed 主题族：沿用已安装插件的配色，补齐 Markdown/斜体并叠加自定义边框，按变体派生斜体/非斜体版本。
const [zedBase] = zedTemplate.themes;
const zedStyleWithSyntax = {
  ...zedBase.style,
  syntax: mergeZedSyntax(zedBase.style.syntax, ZED_MARKDOWN_SYNTAX, ZED_ITALIC_SYNTAX),
};
writeJson(`zed/themes/${meta.zed.themeFile}`, {
  $schema: 'https://zed.dev/schema/themes/v0.2.0.json',
  name: meta.zed.displayName,
  author: meta.author,
  themes: meta.variants.map((variant) => {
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

console.log(`已生成 ${vscodeThemes.length} 个 VS Code 主题、1 个 Zed 主题族（${meta.variants.length} 个变体）。`);
