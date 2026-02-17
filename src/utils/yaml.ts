import { readFileSync } from 'node:fs';

/**
 * Minimal YAML helpers used by this repo
 */

/**
 * Converts leading indentation into a logical depth level
 * One level equals two spaces
 */
function getIndentLevel(line: string): number {
  const leadingSpaces = line.length - line.trimStart().length;
  return Math.floor(leadingSpaces / 2);
}

/**
 * Reads toplevel list items from the first YAML list section
 */
export function getListItemsFromYaml(yamlPath: string): string[] {
  const yamlContent = readFileSync(yamlPath, 'utf8');
  const lines = yamlContent.split(/\r?\n/);
  const items: string[] = [];
  let listIndent: number | null = null;

  for (const rawLine of lines) {
    const line = rawLine.replace(/\t/g, '  ');
    const trimmedLine = line.trim();

    if (!trimmedLine || trimmedLine.startsWith('#')) {
      continue;
    }

    const depth = getIndentLevel(line);
    if (trimmedLine.startsWith('- ')) {
      if (listIndent === null) {
        listIndent = depth;
      }

      if (depth === listIndent) {
        items.push(trimmedLine.slice(2).trim());
      }
      continue;
    }

    if (listIndent !== null && depth <= listIndent) {
      break;
    }
  }

  if (items.length === 0) {
    throw new Error(`Could not extract list items from "${yamlPath}".`);
  }

  return items;
}

/**
 * Loads a simple YAML map
 *
 * Limitations:
 * - No nested objects or arrays
 * - Values may be quoted or unquoted
 */
export function readYamlKeyValues(yamlPath: string): Record<string, string> {
  const yamlContent = readFileSync(yamlPath, 'utf8');
  const result: Record<string, string> = {};

  for (const rawLine of yamlContent.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const colonIdx = line.indexOf(':');
    if (colonIdx <= 0) continue;

    const key = line.slice(0, colonIdx).trim();
    let value = line.slice(colonIdx + 1).trim();

    // Strip quotes if present.
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (key) result[key] = value;
  }

  if (Object.keys(result).length === 0) {
    throw new Error(`Could not extract key/value pairs from "${yamlPath}".`);
  }

  return result;
}

/**
 * Reads a required string field from a key/value YAML file
 */
export function readRequiredYamlValue(yamlPath: string, key: string): string {
  const data = readYamlKeyValues(yamlPath);
  const value = (data[key] ?? '').trim();
  if (!value) {
    throw new Error(`Missing required key "${key}" in "${yamlPath}".`);
  }
  return value;
}

