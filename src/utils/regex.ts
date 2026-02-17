/**
 * Escapes a string so it is safe to use inside a RegExp pattern
 */
export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Builds a case insensitive regex for exact text match with flexible whitespace
 */
export function exactTextRegex(value: string): RegExp {
  const normalized = value.replace(/\s+/g, ' ').trim();
  const escaped = escapeRegExp(normalized).replace(/ /g, '\\s+');
  return new RegExp(`^\\s*${escaped}\\s*$`, 'i');
}
