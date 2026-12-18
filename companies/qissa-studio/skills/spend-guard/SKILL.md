---
name: spend-guard
description: Check and record outside spend (images, video, voice) against Qissa Studio's monthly cap before any paid API call. Use before every paid generation call and when planning how many episodes fit the budget.
---

# Spend guard

Paperclip tracks Claude usage, but not money spent on outside services such as fal.ai. This skill
keeps a simple ledger so the studio never passes its monthly cap.

- Cap: `QISSA_MONTHLY_CAP_USD` (default `20`).
- Ledger: `$QISSA_DATA_DIR/spend-ledger.jsonl` (default `~/qissa-data`), one JSON line per charge. Every agent must point at the same folder.
- Months follow the Asia/Riyadh calendar.

## Commands

`<skill-dir>` is the folder this SKILL.md was loaded from. The script needs only Node 20 or newer.

```bash
node <skill-dir>/scripts/spend.mjs status                    # spent, cap, remaining this month
node <skill-dir>/scripts/spend.mjs check 0.75                # exit 0 if 0.75 USD fits, exit 2 if not
node <skill-dir>/scripts/spend.mjs record 0.75 "ep3 shot5 video" --task QIS-12
```

## Rules

1. Before a paid call, run `check` with your best cost estimate. Exit code 2 means stop: do not
   make the call. Set the task to `blocked`, tell the Showrunner the cap is reached, and stop.
2. After the call, `record` the actual cost (or the estimate when the provider does not report one).
3. The `motion-comic` scripts call the guard themselves. Only call it by hand for other paid calls.
4. Never edit or delete ledger lines. Corrections are new lines with a negative amount and a note.
