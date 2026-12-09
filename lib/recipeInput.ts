// Splits form text into trimmed, non-empty items (one per line for ingredients and
// instructions, comma-separated for tags).
export function toList(text: string, separator: string | RegExp): string[] {
    return text.split(separator).map(item => item.trim()).filter(Boolean);
}
