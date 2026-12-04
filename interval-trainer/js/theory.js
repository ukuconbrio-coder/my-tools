// Music theory for the app: keys, scales, solfege, and interval names.
//
// Major keys are do-centred (the tonic is do). Minor keys are la-centred (the tonic is la),
// using the natural minor scale. Everything is diatonic: only notes of the key are used.

// ---- Singing range (change these to widen or narrow it) ----
export const RANGE_LOW = 'A3';   // A below middle C
export const RANGE_HIGH = 'A5';  // A above the treble staff
// Notes below the tonic are only used to lead into it (ti-do, la-ti-do, sol-do; in minor
// sol-la, fa-sol-la, mi-la). This is how far below the tonic they may go: 5 semitones = a 4th.
export const LOW_APPROACH_SEMITONES = 5;

const LETTERS = 'CDEFGAB';
const LETTER_SEMIS = [0, 2, 4, 5, 7, 9, 11];
const SHARP_ORDER = 'FCGDAEB';
const FLAT_ORDER = 'BEADGCF';

// [tonic, number of sharps (+) or flats (-)]
const MAJOR = [['C', 0], ['G', 1], ['D', 2], ['A', 3], ['E', 4], ['B', 5], ['F#', 6], ['C#', 7],
  ['F', -1], ['Bb', -2], ['Eb', -3], ['Ab', -4], ['Db', -5], ['Gb', -6], ['Cb', -7]];
const MINOR = [['A', 0], ['E', 1], ['B', 2], ['F#', 3], ['C#', 4], ['G#', 5], ['D#', 6], ['A#', 7],
  ['D', -1], ['G', -2], ['C', -3], ['F', -4], ['Bb', -5], ['Eb', -6], ['Ab', -7]];

export const pretty = s => s.replace(/^([A-G])b/, '$1♭').replace(/^([A-G])#/, '$1♯');

export const KEYS = [
  ...MAJOR.map(([t, sig]) => ({ id: `${t}-major`, tonic: t, sig, mode: 'major', label: `${pretty(t)} major` })),
  ...MINOR.map(([t, sig]) => ({ id: `${t}-minor`, tonic: t, sig, mode: 'minor', label: `${pretty(t)} minor` })),
];
export const keyById = id => KEYS.find(k => k.id === id);

// ---------- notes ----------
// A note id looks like "Bb3", "F#4" or "C5".
export function parseNote(id) {
  const m = /^([A-G])([#b]?)(\d)$/.exec(id);
  return { letter: m[1], acc: m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0, octave: Number(m[3]) };
}
// Line/space count on the staff (C4 = 28; E4 = 30 is the bottom line of the treble staff)
export function staffStepOf(id) {
  const n = parseNote(id);
  return n.octave * 7 + LETTERS.indexOf(n.letter);
}
export function midiOf(id) {
  const n = parseNote(id);
  return 12 * (n.octave + 1) + LETTER_SEMIS[LETTERS.indexOf(n.letter)] + n.acc;
}
export const prettyNote = id => pretty(id);

// Which letters are sharp or flat in a key signature: { F: 1, C: 1 } or { B: -1, E: -1 }
function accidentals(sig) {
  const out = {};
  const order = sig > 0 ? SHARP_ORDER : FLAT_ORDER;
  for (let i = 0; i < Math.abs(sig); i++) out[order[i]] = Math.sign(sig);
  return out;
}

// Positions of the sharps or flats in the treble-clef key signature (staff steps).
export const SHARP_STEPS = [38, 35, 39, 36, 33, 37, 34];  // F C G D A E B
export const FLAT_STEPS = [34, 37, 33, 36, 32, 35, 31];   // B E A D G C F

// ---------- solfege ----------
const SYLLABLES = ['do', 're', 'mi', 'fa', 'sol', 'la', 'ti'];
const markFor = block => (block < 0 ? '͵'.repeat(-block) : ['', '′', '″', '‴'][block]);

// Every note of the key within the singing range, low to high, with its solfege.
// Octave marks count from the tonic: plain from the tonic up, ′ an octave higher, ͵ below the tonic.
export function scaleNotes(key) {
  const accs = accidentals(key.sig);
  const t = parseNote(key.tonic + '4');
  const low = midiOf(RANGE_LOW);
  const high = midiOf(RANGE_HIGH);
  const make = index => {
    const letter = LETTERS[((index % 7) + 7) % 7];
    const octave = Math.floor(index / 7);
    const acc = accs[letter] || 0;
    const id = letter + (acc > 0 ? '#' : acc < 0 ? 'b' : '') + octave;
    return { id, index, midi: midiOf(id) };
  };
  // The tonic is the lowest one at or above the bottom of the range.
  let tonicIndex = 2 * 7 + LETTERS.indexOf(t.letter);
  while (make(tonicIndex).midi < low) tonicIndex += 7;
  const tonicMidi = make(tonicIndex).midi;

  const notes = [];
  for (let i = tonicIndex - 7; make(i).midi <= high; i++) {
    const n = make(i);
    if (n.midi < low) continue;
    const below = i < tonicIndex;
    if (below && tonicMidi - n.midi > LOW_APPROACH_SEMITONES) continue;
    const degree = (((i - tonicIndex) % 7) + 7) % 7;       // 0 = tonic
    const syllable = SYLLABLES[key.mode === 'major' ? degree : (degree + 5) % 7];
    const block = Math.floor((i - tonicIndex) / 7);
    notes.push({ ...n, isTonic: degree === 0, below, syl: syllable + markFor(block) });
  }
  return notes;
}

// What the tonic is called in this key, and where it sits (for the home screen).
export function tonicSyllable(key) { return key.mode === 'major' ? 'do' : 'la'; }

export function describeTonic(key) {
  const tonic = scaleNotes(key).find(n => n.isTonic && !n.below);
  const where = tonic.midi < 60 ? 'below middle C' : tonic.midi === 60 ? 'middle C' : 'above middle C';
  return tonic.midi === 60 ? `${tonicSyllable(key)} = middle C`
    : `${tonicSyllable(key)} = ${pretty(tonic.id.replace(/\d/, ''))} ${where}`;
}

export function keySignatureText(key) {
  if (!key.sig) return 'no sharps or flats';
  const n = Math.abs(key.sig);
  return `${n} ${key.sig > 0 ? 'sharp' : 'flat'}${n > 1 ? 's' : ''}`;
}

// ---------- interval names ----------
// Reference size (in semitones) of the major or perfect interval, by interval number.
const REF = { 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11, 8: 12, 9: 14, 10: 16, 11: 17, 12: 19 };
const PERFECT = new Set([4, 5, 8, 11, 12]);

// a and b are notes from scaleNotes(). Returns a code like "m3", "P5", "A4".
export function intervalCode(a, b) {
  const number = Math.abs(b.index - a.index) + 1;
  const diff = Math.abs(b.midi - a.midi) - REF[number];
  if (PERFECT.has(number)) return (diff === 0 ? 'P' : diff > 0 ? 'A' : 'd') + number;
  return (diff === 0 ? 'M' : 'm') + number;
}
