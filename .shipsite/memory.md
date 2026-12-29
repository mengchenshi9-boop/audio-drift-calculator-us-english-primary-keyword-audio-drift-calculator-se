# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
- 2026-12-29 · 本轮原增长页仅规划内容，冻结清单将 Audacity 换算指向现有 FFmpeg 指南，发布前核对原编辑地址，不另开副本。 — why: 独立编辑输入未找到，专用 Audacity 地址在后续清单，站长要求不扩功能或重试数据库。 (from run_03a6b2f4-970-design)
- 2026-12-28 · 24转23.976仅规划首页原表旁说明，不新增指南或重做工具。 — why: 尚未证明独立需求、低搜索重合和不同答案；保时长且同步不应拉伸。 (from run_2cbcf5c9-c02-design)

## Open issues
- 2026-12-25 · Audio Drift Calculator events: no D1 available (owner quota 10/10, verified 2026-12-25); /api/_site/events correctly returns 503 {"error":"storage_unavailable"} and wrangler.toml carries commented-out DB binding + setup  — why: Event delivery repair blocked on owner dependency; re-created attempts fail with quota error each run. (from run_26b08a0b-68a)
- 2026-12-25 · Release QA keeps failing the launch because clicking Calculate with empty inputs surfaces data-state="error" on the calculator wrapper, which QA reads as "observed error state". Ready-to-apply fix (not yet applied, repai — why: The exact fix is prepared; next owner message can start a new repair round and this avoids re-diagnosing from scratch. (from dijiang:turn_697227b0b2e046c3b16c)
- 2026-12-25 · Audio Drift Calculator: render_draft blocked by owner Cloudflare browser daily allowance; home first-screen draft exists only as unrendered draft validated by self_check_draft — a later run should render / once before tr — why: owner_browser_unavailable:daily_allowance_spent twice on 2026-12-25 turn 2; the draft passed static checks only. (from run_45f3c25e-6ab-design)

## Lessons
_(none yet)_
