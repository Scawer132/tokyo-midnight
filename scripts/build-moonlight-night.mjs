import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyVscodeItalic, clone, withoutItalic } from './theme-utils.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE = 'styles/moonlight-night.json';

const readText = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const writeText = (rel, text) => {
  const target = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, text.endsWith('\n') ? text : `${text}\n`);
};
const writeJson = (rel, value) => writeText(rel, JSON.stringify(value, null, 2));

// 读取仓库内维护的 Moonlight Night 色版，按 theme.json 中的配置生成斜体/非斜体主题。
const baseline = JSON.parse(readText(BASELINE));
const meta = JSON.parse(readText('theme.json'));
const themeSet = (meta.vscode.extraThemes ?? []).find((item) => item.baseline === BASELINE);
if (!themeSet) {
  console.error(`theme.json 的 vscode.extraThemes 中找不到 baseline 为 ${BASELINE} 的配置。`);
  process.exit(1);
}

const italicSource = themeSet.italicFrom ? JSON.parse(readText(themeSet.italicFrom)) : null;
const resolvedBase = italicSource ? applyVscodeItalic(baseline, italicSource) : baseline;
for (const variant of themeSet.variants) {
  const theme = variant.italic ? clone(resolvedBase) : withoutItalic(resolvedBase);
  theme.name = variant.label;
  writeJson(`vscode/themes/${variant.file}`, theme);
}

console.log(`已基于 ${BASELINE} 生成 ${themeSet.variants.length} 个 Moonlight Night VS Code 主题。`);
