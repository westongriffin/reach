# Reach brand standard

The rules the prototype follows. Change a rule here first, then in `prototype.html`.

## Name and voice

- The app is **Reach**. In running text it takes a capital R.
- The wordmark and page headers are **lowercase**: "reach", "reaching for you", "connections". Names of people and places keep their capital: "trip to Denver".
- The main action buttons are lowercase too: "reach out" and "reach back".
- Vocabulary: reach out, reach back, reaching for you, connections. Never "like", "match" (for people), or "swipe". The match meter keeps its name.
- Claims and research wording follow `docs/mission.md` and Section 1.3 of `docs/methodology-spec.md`.

## Logo

- Two rounded bars leaning toward each other, on a teal rounded square.
- Source geometry and all icon files come from `tools/make_icons.py`.

## Eve

- Eve is Reach's AI guide. Her avatar is the logo's two leaning lines on their own, with no background shape and no outline, so they can move.
- Four motions: resting (a slow lean), noticing (one line leans toward the other), thinking (the lines trade places), and answering (a short pulse).
- She is always labelled as an AI, never presented as a person or a therapist.
- Her voice is warm and a little playful, not all business. She'll suggest "What's your favorite joke?" as readily as a research-based question, and she says which is which.
- All motion stops for people who have asked their device to reduce motion.

## Color

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--accent` | `#0F7B6C` | `#5DCAA5` | Primary buttons, links, the logo, emphasis |
| `--surface` | `#FFFFFF` | `#191817` | Screen background |
| `--sunken` | `#F4F2EE` | `#232120` | Fields, quiet cards |
| `--text` | `#161514` | `#F3F1EC` | Body text |
| `--muted` | `#6B6862` | `#A29E96` | Supporting text |

## Typography

### Typeface

**Nunito** is the only typeface, for headings, body text, buttons, and the wordmark, on every platform. It is open source (SIL Open Font License), so it can ship in the iPhone app, the Android app, and the website.

Fallback order when Nunito hasn't loaded: the system rounded font on Apple devices, then the system font. Apple's SF Rounded is a fallback only; its license limits it to Apple platforms, so it can't be the brand font.

### Sizes

Seven sizes. Don't add an eighth.

| Token | Size | Use |
| --- | --- | --- |
| `--fs-display` | 40px | The wordmark on the welcome screen |
| `--fs-headline` | 28px | Banner headlines, a person's name on their photo, large numerals |
| `--fs-title` | 20px | Page headers, the "about" statement, pull quotes |
| `--fs-lead` | 17px | Section headings, prompt answers, main call-to-action buttons |
| `--fs-body` | 15px | Body text, standard buttons |
| `--fs-small` | 13px | Supporting text, tags, chips, field labels |
| `--fs-micro` | 11px | Tab bar labels, meter end labels, badges. Nothing smaller. |

Text fields are 16px, because iPhone Safari zooms the page on anything smaller.

### Weights

| Token | Weight | Use |
| --- | --- | --- |
| `--fw-regular` | 400 | Body and supporting text |
| `--fw-semi` | 600 | Buttons, labels, tags on photos, tab labels |
| `--fw-bold` | 700 | Headings, the wordmark, names, main call-to-action buttons |

### Other rules

- Headings use a line height of 1.2 and letter spacing of -0.01em. Body text uses a line height of 1.45.
- Sentence case everywhere except the lowercase page headers and wordmark above.
- Icons are not type. They use the Tabler outline set at 18 to 28px, and 40px in empty states.

## Before launch

- The prototype loads Nunito from Google Fonts. For production, host the font files with the app, for speed and so visitors aren't sent to a third party.
