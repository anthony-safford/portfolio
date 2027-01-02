// Types for draw.js, which is art and is not type-checked itself. The shape is
// the one its header documents.

/** Pieces done, then pieces in all. */
export type Progress = [done: number, total: number];
export type Machine = 'foundation' | 'shell' | 'assets' | 'runtime';
export type Sheet = 'crossroads' | 'workshop' | 'guildhall' | 'exhibition' | 'drawing' | 'pumping';

export type RoadmapData = Record<Machine, Progress> & {
  now: string;
  bench: [string, string];
  sheets: Record<Sheet, Progress>;
};

export function roadmap(data: RoadmapData): string;
