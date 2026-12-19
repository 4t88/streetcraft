import { describe, expect, it } from 'vitest';
import en from './locales/en/common.json';

/**
 * English interface text is lowercase (D-58), including screen-reader labels,
 * instructions, and announcements. The lowercase is written in the catalog
 * itself; CSS `text-transform` is not used.
 *
 * A string may keep capital letters only if it is listed here, by key path,
 * with the reason: an acronym, an official third-party name, or a URL whose
 * spelling must be kept. Code, technical identifiers, and documentation are
 * outside the rule and never appear in this catalog.
 */
const LOWERCASE_EXCEPTIONS: readonly { key: string; reason: string }[] = [];

/** Every string in a nested catalog, keyed by its dotted path. */
function catalogStrings(
  node: unknown,
  path = '',
): readonly (readonly [string, unknown])[] {
  if (node !== null && typeof node === 'object' && !Array.isArray(node)) {
    return Object.entries(node).flatMap(([key, child]) =>
      catalogStrings(child, path ? `${path}.${key}` : key),
    );
  }
  return [[path, node]];
}

/** Any uppercase or titlecase letter, in any script. */
const CAPITAL_LETTER = /[\p{Lu}\p{Lt}]/u;

const strings = catalogStrings(en);
const exceptionKeys = new Set(LOWERCASE_EXCEPTIONS.map(({ key }) => key));

describe('lowercase English catalog (D-58)', () => {
  it('contains only strings', () => {
    expect(strings.length).toBeGreaterThan(0);
    for (const [key, value] of strings) {
      expect(typeof value, key).toBe('string');
    }
  });

  it('has no capital letters outside the listed exceptions', () => {
    const offenders = strings
      .filter(
        ([key, value]) =>
          !exceptionKeys.has(key) &&
          typeof value === 'string' &&
          CAPITAL_LETTER.test(value),
      )
      .map(([key, value]) => `${key}: ${String(value)}`);

    expect(offenders).toEqual([]);
  });

  it('lists each exception once, with a reason, for a key that exists and needs it', () => {
    const keys = new Map(strings);

    expect(exceptionKeys.size).toBe(LOWERCASE_EXCEPTIONS.length);
    for (const { key, reason } of LOWERCASE_EXCEPTIONS) {
      expect(reason.trim(), `reason for ${key}`).not.toBe('');
      expect(keys.has(key), `${key} exists in the catalog`).toBe(true);
      expect(
        CAPITAL_LETTER.test(String(keys.get(key))),
        `${key} still contains a capital letter`,
      ).toBe(true);
    }
  });

  it('detects a capital letter, so the check can fail', () => {
    expect(CAPITAL_LETTER.test('zoom in')).toBe(false);
    expect(CAPITAL_LETTER.test('Zoom in')).toBe(true);
    expect(CAPITAL_LETTER.test('ünd Ä')).toBe(true);
  });
});
