# Toward

A dating app built on honesty: verified photos, unfiltered intro videos, one payment with nothing behind a paywall, and a compatibility questionnaire grounded in relationship research, especially the work of John and Julie Gottman. Toward is not affiliated with or endorsed by The Gottman Institute.

This repository holds the clickable prototype and the research behind it.

## What's here

| Path | What it is |
| --- | --- |
| `prototype.html` | Clickable prototype. All data is fake and nothing leaves the page. |
| `scoring.js` | Compatibility scoring. Implements the methodology spec and runs in the browser and in Node. |
| `tests/` | Automated tests that check `scoring.js` against the spec. |
| `docs/methodology-spec.md` | How the questionnaire and match meter work, with the research behind them. |
| `docs/mission.md` | Mission, values, and what Toward will and won't claim. |
| `.claude/agents/` | Claude Code agents: `eve` (relationship scientist) and `spec-tester`. |

## Run it

To try the prototype, open `prototype.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8123
```

Then go to http://localhost:8123/prototype.html.

To run the tests:

```bash
node --test
```
