/**
 * Dead-end notes: the pinned notes shown when a visitor presses a north or
 * south edge that leads nowhere (north of Exhibition, south of Pumping Station,
 * and both north and south of Workshop and Guild Hall).
 *
 * Three sets of five. The first refusal at an edge picks one set at random for
 * that edge; each further refusal there shows the next note of that set. After
 * the fifth, the fifth shows every time. The sets and the counts start again
 * once the visitor has left the sheet and come back.
 *
 * {direction} is replaced with "north" or "south" by the shell.
 *
 * Wording approved 20 Dec.
 */
export const deadEndNoteSets: readonly (readonly string[])[] = [
  // Set 1: the scholar, continuing the globe remark from the prototype
  [
    'Hm. My studies have turned up a seeming flaw with this globe: it does not spin vertically.',
    'I have essayed the passage {direction} a second time. The paper declines to oblige.',
    'Further trials confirm it. Beyond this margin lies nothing but the desk, and a little dust.',
    'Let it be entered in the ledger, with some exasperation, that the map ends here.',
    'Conclusion, underlined twice: there is no {direction}. Do try another edge.',
  ],
  // Set 2: the clerk's notices
  [
    'NOTICE. No sheet is held {direction} of this one. The office regrets any inconvenience.',
    'SECOND NOTICE. The office has looked {direction}ward again, and finds the same absence.',
    'THIRD NOTICE. Applications for the {direction} are received with interest and declined with regularity.',
    'NOTICE (the fourth). The clerk did not draw the map, and is not empowered to lengthen it.',
    'NOTICE, ONCE AND FOR ALL. There is nothing {direction}. The office is closed on this subject.',
  ],
  // Set 3: the sheet's apologetic keeper
  [
    'The sheet did try. Be gentle with it; it has only a corner to lift.',
    'It has tried again, with feeling. A sheet cannot turn to a page that was never bound in.',
    'The binder has been consulted. He confirms the binding is as ordered, and that nobody ordered a {direction}.',
    'The sheet is quite out of breath. Might it lie flat a moment?',
    'The sheet respectfully declines the {direction}, and hopes you think no worse of it. Another edge may suit.',
  ],
];

/**
 * Row notes: pinned when a one-sheet row spins (Drawing Room and Pumping
 * Station). Outside the fifteen. These two are the prototype's
 * wording, kept as placeholders until the question is settled.
 */
export const rowSpinNotes: readonly string[] = [
  'This sheet stands alone in its row. To go round it is only to arrive where one began.',
  'Once more round, and once more home. A pleasant walk, but not a journey.',
];
