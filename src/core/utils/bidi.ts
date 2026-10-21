export function textDirection(text: string): "ltr" | "rtl" {
  for (const character of text) {
    if (!/\p{Letter}/u.test(character)) continue;
    const cp = character.codePointAt(0)!;
    return (cp >= 0x0590 && cp <= 0x08ff) || (cp >= 0xfb1d && cp <= 0xfdff) ||
      (cp >= 0xfe70 && cp <= 0xfeff) || (cp >= 0x1ee00 && cp <= 0x1eeff) ? "rtl" : "ltr";
  }
  return "ltr";
}

export function missingCodepoints(text: string, supported: ReadonlySet<number>): number[] {
  const missing = new Set<number>();
  for (const character of text) {
    if (/[\s\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}]/u.test(character)) continue;
    const cp = character.codePointAt(0)!;
    if (!supported.has(cp)) missing.add(cp);
  }
  return [...missing].sort((a, b) => a - b);
}
