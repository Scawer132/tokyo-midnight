export const clone = (value) => JSON.parse(JSON.stringify(value));

// 从样式对象中移除 italic，保留其余字体样式；key 为 fontStyle 或 font_style。
export function stripItalic(style, key) {
  if (!style || style[key] === undefined) return style;
  const next = { ...style };
  const parts = String(next[key]).split(/\s+/).filter((word) => word && word !== 'italic');
  if (parts.length) next[key] = parts.join(' ');
  else delete next[key];
  return next;
}

// VS Code 的 no-italics 变体：从基准主题移除 italic，并丢弃因此变空的规则。
export function withoutItalic(theme) {
  const next = clone(theme);
  next.semanticTokenColors = Object.fromEntries(
    Object.entries(next.semanticTokenColors ?? {}).flatMap(([key, style]) => {
      const stripped = stripItalic(style, 'fontStyle');
      return Object.keys(stripped).length ? [[key, stripped]] : [];
    })
  );
  next.tokenColors = (next.tokenColors ?? [])
    .map((token) => ({ ...token, settings: stripItalic(token.settings, 'fontStyle') }))
    .filter((token) => Object.keys(token.settings).length > 0);
  return next;
}

// 将来源主题的 VS Code 斜体配置应用到目标主题：只追加 fontStyle（含显式取消斜体的空值），保留目标主题原有颜色。
export function applyVscodeItalic(theme, source) {
  const next = clone(theme);
  const italicRules = (source.tokenColors ?? [])
    .filter((rule) => {
      const fontStyle = rule.settings?.fontStyle;
      return typeof fontStyle === 'string' && (fontStyle === '' || fontStyle.split(/\s+/).includes('italic'));
    })
    .map((rule) => {
      const copy = {};
      if (rule.name) copy.name = rule.name;
      if (rule.scope !== undefined) copy.scope = clone(rule.scope);
      copy.settings = { fontStyle: rule.settings.fontStyle };
      return copy;
    });
  next.tokenColors = [...(next.tokenColors ?? []), ...italicRules];

  next.semanticTokenColors = clone(next.semanticTokenColors ?? {});
  for (const [key, sourceStyle] of Object.entries(source.semanticTokenColors ?? {})) {
    const fontStyle = sourceStyle && typeof sourceStyle === 'object' ? sourceStyle.fontStyle : undefined;
    if (typeof fontStyle !== 'string' || !fontStyle.split(/\s+/).includes('italic')) continue;
    const existing = next.semanticTokenColors[key] ?? {};
    const words = String(existing.fontStyle ?? '').split(/\s+/).filter(Boolean);
    for (const word of fontStyle.split(/\s+/).filter(Boolean)) {
      if (!words.includes(word)) words.push(word);
    }
    next.semanticTokenColors[key] = { ...existing, fontStyle: words.join(' ') };
  }
  return next;
}
