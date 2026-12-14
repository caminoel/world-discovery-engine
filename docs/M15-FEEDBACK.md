# M15 · Feedback from the private reader

Open **อ่านอะไรต่อดี?** at `/#feedback` from Today, My World or a story. The default is the catalog. With recommendations off, use **โลกของฉัน → แนะนำในเว็บ** to opt in. The separate morning option keeps its existing consent. Use **ไม่ใช้ความเห็น** to compare the same catalog without using reactions. That button changes the preview only. Use **ปิด** in My World to disable personalization everywhere.

## Reader walkthrough

1. Choose **อยากรู้ต่อ** on a story. Look for a new story connected to it and follow the reason back to the original. **อยากไปสัมผัส** also favors a related place with a recorded observation.
2. Compare the two sets. Check whether the personal set offers a better next question and whether a different theme brings a surprise. The count of different titles only describes the change. It cannot measure enjoyment.
3. Choose **ลดเรื่องแนวนี้**, then **เลิกทำ**. Expand **ดูและแก้ความเห็นของฉัน** to inspect current choices or remove one. Reopen the page to check persistence. Reset in My World removes only recommendation responses.

## Boundaries and selection

The browser uses the existing owner-scoped paths response. It ignores held titles, absent topics and unknown responses. It counts one current choice per eligible story. No reading telemetry, time measurements, private notes, calendar edits, social metrics, new model calls or additional schedules. The web-only option does not change the morning brief. The existing opt-in morning setting can still share one top positive theme as explained in [reading paths](M13-READING-PATHS.md). The Planner remains separate.

[Selection](../scripts/personal/feedback.mjs) uses catalog order for ties. The comparison takes the first three eligible distinct themes. With responses enabled, omit rated topics. Positive votes add one and “less” subtracts two in the current theme. Omit negative totals from this shelf. Add up to three points for a positive theme, five for a direct link in either direction to a positive choice and one for an observation tied to a visit choice. Use the most recent matching linked response before a same-theme response for the explanation. Take up to three distinct themes and reserve the final slot for a theme without votes if available. Today's continuation shelf also excludes the displayed issue. The five-story edition and the monthly Studio plan are unchanged.

These weights are reversible product assumptions. The same theme can contain quite different stories. Originality and usefulness still need reader judgment. No silent tracking or automatic adjustment of weights.

## Checks and rollback

Run `npm test`, then `node scripts/personal/build.mjs` and `node scripts/personal/check-build.mjs`. The [feedback tests](../tests/feedback.test.mjs) exercise cold start, opt-out, comparisons, diversity, intent, held material, removal, undo and failed writes. Reverting the client assets restores the prior shelf. No migration or data rollback is needed.
