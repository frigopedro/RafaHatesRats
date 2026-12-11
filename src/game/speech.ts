// Speech bubbles from the chart's `say` cues: a white balloon with a tail over whoever speaks. Cosmetic and a pure
// function of the beat (the fx beat, so lines after the win play too), so pause, restart and checkpoints come free.
// The game never stops for them.
import Phaser from 'phaser';
import type { CueEvent, Speaker } from '../types';

type Say = Extract<CueEvent, { cue: 'say' }>;
/** World point just above a speaker's head; missing = not on stage (no bubble). */
export type Anchors = Partial<Record<Speaker, { x: number; y: number }>>;

/** The line showing at `beat`: the latest one begun with its `beats` not yet over. */
export function lineAt(lines: readonly Say[], beat: number): Say | null {
  let on: Say | null = null;
  for (const l of lines) if (l.beat <= beat && beat < l.beat + l.beats && (!on || l.beat >= on.beat)) on = l;
  return on;
}

const FONT = '"Jersey 15", system-ui, sans-serif';
const PAD = 22, TAIL = 34, EDGE = 16, WRAP = 620;

export class Speech {
  private readonly lines: Say[];
  private readonly g: Phaser.GameObjects.Graphics;
  private readonly text: Phaser.GameObjects.Text;
  private shown: Say | null = null;

  constructor(scene: Phaser.Scene, cues: readonly CueEvent[]) {
    this.lines = cues.filter((c): c is Say => c.cue === 'say');
    this.g = scene.add.graphics().setDepth(30).setVisible(false);
    this.text = scene.add.text(0, 0, '', { fontFamily: FONT, fontSize: '56px', color: '#15131a', align: 'center', wordWrap: { width: WRAP } })
      .setOrigin(0.5, 1).setDepth(30.1).setVisible(false);
  }

  /** `view` = the camera's world rect: the balloon stays inside it, its tail pointing at the speaker. */
  draw(beat: number, at: Anchors, view: { left: number; top: number; w: number }): void {
    const l = lineAt(this.lines, beat), a = l && at[l.who];
    this.g.setVisible(!!a);
    this.text.setVisible(!!a);
    if (!l || !a) return;
    if (this.shown !== l) {
      this.shown = l;
      this.text.setFontFamily(FONT).setText(l.text); // re-set the family: the CSS font may have loaded since
    }
    const w = this.text.width + 2 * PAD, h = this.text.height + 2 * PAD;
    const cx = Math.min(view.left + view.w - EDGE - w / 2, Math.max(view.left + EDGE + w / 2, a.x));
    const bottom = Math.max(view.top + EDGE + h, a.y - TAIL); // never above the top of the view
    const tip = Math.min(view.left + view.w - EDGE, Math.max(view.left + EDGE, a.x));
    const base = Math.min(cx + w / 2 - 40, Math.max(cx - w / 2 + 40, tip)); // tail root on the balloon's bottom edge
    const tipY = bottom + TAIL;
    this.text.setPosition(Math.round(cx), Math.round(bottom - PAD));
    this.g.clear().fillStyle(0x15131a, 1).fillRoundedRect(cx - w / 2 - 6, bottom - h - 6, w + 12, h + 12, 30)
      .fillTriangle(base - 26, bottom - 2, base + 26, bottom - 2, tip, tipY + 8)
      .fillStyle(0xffffff, 1).fillRoundedRect(cx - w / 2, bottom - h, w, h, 24)
      .fillTriangle(base - 18, bottom - 4, base + 18, bottom - 4, tip, tipY);
  }
}
