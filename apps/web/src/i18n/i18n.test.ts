import { afterEach, describe, expect, it, vi } from 'vitest';
import { stageLabel } from '../pipeline/board';
import { en } from './en';
import {
  currentLanguage,
  detectLanguage,
  i18n,
  LANGUAGE_STORAGE_KEY,
  setLanguage,
} from '.';
import { uk } from './uk';

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ''): Map<string, string> {
  const out = new Map<string, string>();
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') out.set(path, value);
    else for (const [k, v] of flatten(value, path)) out.set(k, v);
  }
  return out;
}

const placeholders = (text: string) =>
  [...text.matchAll(/\{\{(\w+)\}\}/g)].map(([, name]) => name).sort();

describe('detectLanguage', () => {
  afterEach(() => vi.restoreAllMocks());

  it('prefers a saved choice', () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'uk');
    expect(detectLanguage()).toBe('uk');
  });

  it('falls back to a Ukrainian browser, ignoring an unknown saved value', () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'de');
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('uk-UA');
    expect(detectLanguage()).toBe('uk');
  });

  it('defaults to English', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('de-DE');
    expect(detectLanguage()).toBe('en');
  });
});

describe('setLanguage', () => {
  it('switches the language, saves it and sets <html lang>', async () => {
    await setLanguage('uk');
    expect(currentLanguage()).toBe('uk');
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('uk');
    expect(document.documentElement.lang).toBe('uk');
    expect(stageLabel('hired')).toBe('Найнято');
  });
});

describe('Ukrainian plurals', () => {
  it.each([
    [1, '1 кандидат'],
    [2, '2 кандидати'],
    [5, '5 кандидатів'],
    [11, '11 кандидатів'],
    [21, '21 кандидат'],
    [24, '24 кандидати'],
  ])('%i → %s', async (count, expected) => {
    await setLanguage('uk');
    expect(i18n.t('candidates.count', { count })).toBe(expected);
  });
});

describe('uk resources', () => {
  const enStrings = flatten(en);
  const ukStrings = flatten(uk);

  it('fill every string', () => {
    for (const [key, value] of ukStrings) {
      expect(value.trim(), key).not.toBe('');
    }
  });

  it('use the same placeholders as English', () => {
    for (const [key, value] of ukStrings) {
      // uk's extra plural forms take their placeholders from en's `_other`
      const enKey = key.replace(/_(few|many)$/, '_other');
      expect(placeholders(value), key).toEqual(
        placeholders(enStrings.get(enKey) ?? ''),
      );
    }
  });
});
