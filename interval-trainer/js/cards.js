// Builds the practice cards for a key.
//
// A card = a starting note and a target note, both in the key and in the singing range.
//   - Intervals up to a perfect 12th, up or down.
//   - Notes below the tonic only pair with notes up to the tonic (leading into it:
//     ti-do, la-ti-do, sol-do in major; sol-la, fa-sol-la, mi-la in minor).
//   - "Always start from do/la": the starting note must be the tonic (any octave).

import { CARD_ROWS } from './cards-data.js';
import { scaleNotes, intervalCode, keyById } from './theory.js';

export { midiOf, prettyNote } from './theory.js';

// Interval codes -> names and the practice group each one belongs to.
export const INTERVALS = {
  m2:  { name: 'Minor 2nd',       group: 'm2' },
  M2:  { name: 'Major 2nd',       group: 'M2' },
  m3:  { name: 'Minor 3rd',       group: 'm3' },
  M3:  { name: 'Major 3rd',       group: 'M3' },
  P4:  { name: 'Perfect 4th',     group: 'P4' },
  A4:  { name: 'Augmented 4th',   group: 'TT', note: 'tritone' },
  d5:  { name: 'Diminished 5th',  group: 'TT', note: 'tritone' },
  P5:  { name: 'Perfect 5th',     group: 'P5' },
  m6:  { name: 'Minor 6th',       group: 'm6' },
  M6:  { name: 'Major 6th',       group: 'M6' },
  m7:  { name: 'Minor 7th',       group: 'm7' },
  M7:  { name: 'Major 7th',       group: 'M7' },
  P8:  { name: 'Perfect octave',  group: 'P8' },
  m9:  { name: 'Minor 9th',       group: 'BIG' },
  M9:  { name: 'Major 9th',       group: 'BIG' },
  m10: { name: 'Minor 10th',      group: 'BIG' },
  M10: { name: 'Major 10th',      group: 'BIG' },
  P11: { name: 'Perfect 11th',    group: 'BIG' },
  A11: { name: 'Augmented 11th',  group: 'BIG', note: 'tritone + octave' },
  d12: { name: 'Diminished 12th', group: 'BIG', note: 'tritone + octave' },
  P12: { name: 'Perfect 12th',    group: 'BIG' },
};

// The interval buttons on the home screen. "on" = selected the very first time.
export const GROUPS = [
  { id: 'm2', label: 'min 2nd', on: true },
  { id: 'M2', label: 'Maj 2nd', on: true },
  { id: 'm3', label: 'min 3rd', on: true },
  { id: 'M3', label: 'Maj 3rd', on: true },
  { id: 'P4', label: 'Perf 4th', on: true },
  { id: 'TT', label: 'Tritone', on: true },
  { id: 'P5', label: 'Perf 5th', on: true },
  { id: 'm6', label: 'min 6th', on: true },
  { id: 'M6', label: 'Maj 6th', on: true },
  { id: 'm7', label: 'min 7th', on: true },
  { id: 'M7', label: 'Maj 7th', on: true },
  { id: 'P8', label: 'Octave', on: true },
  { id: 'BIG', label: 'Beyond the octave', on: false, wide: true },
];

const MAX_STEPS = 11; // a 12th

// Card numbers from the printed B-flat major deck, so she can find the paper card.
const PDF_NUMBERS = new Map(CARD_ROWS.filter(r => r[0] <= 132).map(([num, , from, to]) => [`${from}-${to}`, num]));
export const cardId = (keyId, from, to) => `${keyId}|${from}-${to}`;

// start: 'tonic' (always start from do / la) or 'all' (all diatonic intervals)
export function buildDeck(keyId, start) {
  const notes = scaleNotes(keyById(keyId));
  const tonicIndex = notes.find(n => n.isTonic && !n.below).index;
  const cards = [];
  for (const a of notes) {
    if (start === 'tonic' && !a.isTonic) continue;
    for (const b of notes) {
      const steps = Math.abs(b.index - a.index);
      if (steps === 0 || steps > MAX_STEPS) continue;
      // notes below the tonic only lead into the tonic
      if ((a.below && b.index > tonicIndex) || (b.below && a.index > tonicIndex)) continue;
      const code = intervalCode(a, b);
      const iv = INTERVALS[code];
      cards.push({
        id: cardId(keyId, a.id, b.id),
        code,
        name: iv.name,
        note: iv.note || '',
        group: iv.group,
        up: b.midi > a.midi,
        from: a.id,
        to: b.id,
        fromSyl: a.syl,
        toSyl: b.syl,
        pdfNum: keyId === 'Bb-major' ? PDF_NUMBERS.get(`${a.id}-${b.id}`) : undefined,
      });
    }
  }
  return cards;
}

export function cardsFor(deck, groupIds, direction) {
  return deck.filter(c =>
    groupIds.includes(c.group) &&
    (direction === 'both' || (direction === 'up') === c.up));
}

// Old saved progress used the printed card numbers (B-flat major only). Map them to new ids.
export function oldNumberToId(num) {
  const row = CARD_ROWS.find(r => r[0] === num);
  return row ? cardId('Bb-major', row[2], row[3]) : null;
}
