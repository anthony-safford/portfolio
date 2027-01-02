/**
 * The word for each sheet on the label of an edge that leads to it, the same
 * wherever the sheet is reached from.
 *
 * @remarks
 * Bare words: the shell puts the parentheses around them.
 */
export const edgeLabelWords: Readonly<Record<string, string>> = {
  crossroads: 'CROSSROADS',
  workshop: 'WORK',
  'guild-hall': 'CONSULT',
  exhibition: 'PROJECTS',
  'drawing-room': 'CONTACT',
  'pumping-station': 'SITE',
};
