import { describe, it, expect, beforeEach } from 'vitest';
import { getItem, setItem, removeItem } from '../src/services/storage-service';

describe('storage-service', function () {
  beforeEach(function () {
    localStorage.clear();
  });

  it('sets and gets values', function () {
    setItem('test-key', { name: 'test' });
    expect(getItem('test-key')).toEqual({ name: 'test' });
  });

  it('returns default when key not found', function () {
    expect(getItem('nonexistent', 'default')).toBe('default');
    expect(getItem('nonexistent')).toBe(null);
  });

  it('removes values', function () {
    setItem('test-key', 'value');
    removeItem('test-key');
    expect(getItem('test-key')).toBe(null);
  });

  it('uses lectorcc prefix', function () {
    setItem('test', 'hello');
    var raw = localStorage.getItem('lectorcc:test');
    expect(raw).toBe('"hello"');
  });
});
