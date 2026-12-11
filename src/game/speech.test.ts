import { describe, expect, it } from 'vitest';
import { say } from '../levels/dsl';
import { lineAt } from './speech';

const lines = [say(10, 'boss', 'A'), say(12, 'boss', 'B', 4)] as Parameters<typeof lineAt>[0];

describe('lineAt', () => {
  it('shows a line for its beats, the newest winning an overlap, then nothing', () => {
    expect(lineAt(lines, 9.9)).toBeNull();
    expect(lineAt(lines, 10)?.text).toBe('A');
    expect(lineAt(lines, 12.5)?.text).toBe('B');
    expect(lineAt(lines, 15.9)?.text).toBe('B');
    expect(lineAt(lines, 16)).toBeNull();
  });
});
