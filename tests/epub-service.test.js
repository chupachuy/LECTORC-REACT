import { describe, it, expect } from 'vitest';
import {
  foldText,
  foldTextWithMap,
  normalizeHref,
  buildTocTitleMap,
  getSectionLabel,
} from '../src/services/epub-service';

describe('foldText', function () {
  it('removes accents and lowercases', function () {
    expect(foldText('Árbol Épico')).toBe('arbol epico');
    expect(foldText('Niño')).toBe('nino');
    expect(foldText('HELLO')).toBe('hello');
  });
});

describe('foldTextWithMap', function () {
  it('returns folded text and position map', function () {
    var result = foldTextWithMap('Niño');
    expect(result.folded).toBe('nino');
    expect(result.source).toBe('Niño');
    expect(result.map.length).toBe(result.folded.length);
  });
});

describe('normalizeHref', function () {
  it('normalizes href paths', function () {
    expect(normalizeHref('./chapter1.xhtml')).toBe('chapter1.xhtml');
    expect(normalizeHref('CHAPTER1.XHTML')).toBe('chapter1.xhtml');
    expect(normalizeHref('/path/to/file#anchor')).toBe('path/to/file');
    expect(normalizeHref('')).toBe('');
    expect(normalizeHref(null)).toBe('');
  });
});

describe('buildTocTitleMap', function () {
  it('builds a map from TOC items', function () {
    var toc = [
      {
        href: 'chapter1.xhtml',
        label: 'Capítulo 1',
        subitems: [
          { href: 'chapter1.xhtml#s1', label: 'Sección 1.1' }
        ]
      }
    ];
    var map = buildTocTitleMap(toc);
    expect(map['chapter1.xhtml']).toBe('Capítulo 1');
    expect(map['chapter1.xhtml#s1']).toBeUndefined();
  });
});

describe('getSectionLabel', function () {
  it('returns label from TOC map', function () {
    var section = { href: 'chapter1.xhtml' };
    var map = { 'chapter1.xhtml': 'Capítulo 1' };
    var result = getSectionLabel(section, 0, map);
    expect(result.label).toBe('Capítulo 1');
    expect(result.needsFallback).toBe(false);
  });

  it('generates fallback label', function () {
    var section = { href: 'unknown.xhtml' };
    var result = getSectionLabel(section, 3, {});
    expect(result.label).toBe('Capítulo 4');
    expect(result.needsFallback).toBe(true);
  });
});
