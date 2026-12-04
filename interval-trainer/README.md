# Interval Singing

An ear-training and singing practice app for diatonic intervals in any major or minor key
(movable do). Major keys are do-centred; minor keys are la-centred (natural minor).
It started from a printed deck of B♭ major interval flash cards; all 132 printed cards are still
in the B♭ major set, and show their card number.

- **Key:** all 15 major and 15 minor keys, with the key signature on the staff.
- **Range:** A below middle C to the A above the staff. The tonic is the lowest one in that range.
  Notes below the tonic only lead into it (ti-do, la-ti-do, sol-do; in minor sol-la, fa-sol-la, mi-la).
  The range is set at the top of `js/theory.js`.
- **Starting note:** "Always start from do" (major) / "Always start from la" (minor), or all diatonic intervals.

- **Practice mode:** choose intervals and directions; hear the starting pitch, sing, compare, show the answer.
- **Test mode:** 10 questions, answer and interval hidden until she taps "I sang it"; score and missed cards at the end.
- No microphone, no accounts, no tracking. Progress is stored only on the device.
- Works offline after the first visit and can be added to the iPhone/iPad home screen.

## Files

| File | What it holds |
|---|---|
| `js/theory.js` | Keys, scales, solfege, singing range and interval names |
| `js/cards-data.js` | The printed B♭ deck (used to show its card numbers) |
| `js/cards.js` | Builds the cards for the chosen key; interval groups |
| `js/staff.js` | Draws the treble clef staff with the key signature |
| `js/audio.js` | The piano-like sound |
| `js/progress.js` | Saving progress and choosing which card comes next |
| `js/app.js` | The screens and buttons |
| `css/style.css` | Colors and layout |
| `sw.js` | Offline copy. **Change `VERSION` whenever any file changes** so devices update. |

## Credits

Treble clef, flat, and notehead shapes come from the [Bravura](https://github.com/steinbergmedia/bravura)
font by Steinberg, used under the SIL Open Font License 1.1.
