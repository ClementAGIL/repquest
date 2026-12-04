/** Lower-case ASCII slug: "Bench Press (incline)" → "bench-press-incline". */
export function slugify(text: string, separator: '-' | '_' = '-'): string {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .join(separator);
}
