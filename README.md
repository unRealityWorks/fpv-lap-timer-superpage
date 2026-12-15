# FPV Lap Timer Superpage

A feature matrix of ESP32 FPV lap timers: one column per project, one row per feature, a mark in each cell.

**Open it:** https://unrealityworks.github.io/fpv-lap-timer-superpage/

Marks come from each project's own README and docs, checked on the date shown at the top of the page.
"Not found" means the project's docs don't mention the feature, not that it can't do it. Corrections are
welcome as issues.

## Files

| Path | What |
|---|---|
| `index.html`, `matrix.js`, `matrix.css` | The page. Everything it shows comes from `data.json`. |
| `data.json` | Projects, feature groups, marks and recent updates. |
| `img/` | One picture per project, made from screenshots in that project's README. |
| `emu/` | Unofficial emulators of three projects' web pages (see below). |

## Emulators

Each file in `emu/` runs one project's own web page, unmodified, with a simulated device added so it can be
tried without hardware. They are unofficial and not affiliated with or endorsed by those projects' authors.
Each keeps its project's licence:

| File | Project | Licence |
|---|---|---|
| `emu/fpvgate.html` | [FPVGate](https://github.com/LouisHitchcock/FPVGate) by Louis Hitchcock | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
| `emu/fpv-laptimer.html` | [fpv-laptimer](https://github.com/bli-blu-bla/fpv-laptimer) by bli-blu-bla | [GPL-3.0](https://www.gnu.org/licenses/gpl-3.0.html) |
| `emu/lapdog.html` | [LapDog](https://github.com/FunkyNERD/lapdog-firmware) by FunkyNERD | [GPL-3.0](https://www.gnu.org/licenses/gpl-3.0.html) |

If you are one of these authors and want an emulator changed or taken down, open an issue.

## Licence

The page (`index.html`, `matrix.js`, `matrix.css`) and `data.json` are GPL-3.0-or-later (`LICENSE`).
The emulators keep their projects' licences, above. Pictures are from each project's README.
