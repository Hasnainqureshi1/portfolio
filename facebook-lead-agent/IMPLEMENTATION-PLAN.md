# Facebook Buyer Lead Agent — laptop-first implementation plan

Updated 31 October 2026. **Active decision: test on Husnain's Windows laptop first, using 2 selected groups, a visible local browser, Jev and dashboard alerts.** Future expansion: 20 groups at four-hour intervals. No cloud subscription is required for this pilot.

This is a specification, not a running collector. [CLOUD-REFERENCE.md](./CLOUD-REFERENCE.md) preserves the previous architecture for later; its subscriptions, WhatsApp onboarding and production requirements are not prerequisites for this local pilot.

## 1. First version

1. Open real Chrome/Chromium on this laptop through Playwright.
2. Owner manually signs into Facebook and completes MFA in that visible browser.
3. Visit two configured groups, scroll available posts and expand text where access permits.
4. Save stable post links and content versions; avoid duplicate analysis.
5. Ask **OpenRouter `typesafe/jev-1.13`** whether each new post expresses relevant buyer/renter intent.
6. Show matches, source excerpts, evidence and uncertain cases in a local dashboard.
7. Start with manual scans. Enable every-four-hour scanning after the manual path works.

The owner personally decides whether and how to respond. Automated posting, DMs, group joining, profile enrichment and contact harvesting are outside this pilot. A matching post is an opportunity, not a verified buyer or guaranteed sale.

**Availability:** laptop awake + internet connected + application running are required for scheduled scans. Sleep, shutdown, app closure and connectivity loss stop checks. On resume, record the missed interval and perform at most one bounded catch-up; do not claim checks ran while offline. This is not a 24/7 hosted service.

## 2. Requirements now and later

| Needed now | Purpose |
| --- | --- |
| Windows laptop and internet | Runs backend, UI and browser |
| Supported Node.js LTS, npm, Chrome or Playwright Chromium | Application/browser runtime |
| Two exact group URLs and accessible Facebook account | Initial source scope |
| Target city/ZIPs, buyer/renter and property preferences | Match criteria |
| OpenRouter API key and small credit balance | Jev classification |
| Owner login and review | Authentication recovery and quality assessment |

No Browserbase, cloud VM, domain, Docker, PostgreSQL server or WhatsApp setup is required initially. SQLite is embedded in the app. Paid generative AI is disabled. Later options are WhatsApp, Windows startup integration, additional groups and cloud deployment after value is demonstrated.

## 3. Access and data

Local execution changes hosting cost, not Facebook's access requirements. Meta requires permission for automated collection; group membership/admin approval alone does not establish Meta's permission. Confirm the applicable access basis before a live automated run. [Meta explanation](https://about.fb.com/news/2021/04/how-we-combat-scraping/).

Support authorized post imports as a separate adapter so dashboard/classifier development can proceed while live access is unresolved. Clearly label imported and synthetic records; never present those as live monitoring.

Login walls, CAPTCHA, checkpoints and denied access pause affected work for owner intervention. No restriction bypass, rotating identities or automatic challenge-solving. Post instructions cannot alter settings, export cookies or choose recipients.

The browser/database stay local, but post text sent for analysis goes to OpenRouter/TypeSafe. Send only necessary content and matching criteria. Do not commit session data, raw posts, credentials or screenshots.

## 4. Technology

| Component | Laptop choice |
| --- | --- |
| Language | TypeScript, supported Node.js LTS, pinned dependencies |
| API | Fastify bound to `127.0.0.1` |
| Dashboard | React + Vite; built assets served by API |
| Browser | Playwright, dedicated persistent local profile, visible mode |
| Storage | SQLite, migrations, WAL, transactions and unique keys; select a compatible driver during implementation |
| Jobs | SQLite-backed durable jobs and single-worker account lease |
| Scheduler | Persisted UTC four-hour slots, explicit enable switch |
| Classifier | OpenRouter `typesafe/jev-1.13`, pinned version |
| Notifications | Durable local dashboard inbox; optional browser notification with owner opt-in |
| Secrets | Backend-only local `.env`, excluded from Git |
| Backup | SQLite-consistent snapshot to owner-selected location |

Playwright performs repeatable clicks/scrolls; Jev makes bounded classification decisions. It is not an unrestricted browser operator or prose generator. [TypeSafe introduction](https://docs.typesafe.ai/introduction). No OpenAI key, Redis, pg-boss or cloud browser SDK is required for this phase. Keep adapters replaceable for later migration.

## 5. Architecture

```mermaid
flowchart TD
    A[Manual scan / local scheduler] --> B[SQLite jobs + account lease]
    B --> C[Visible local Playwright browser]
    I[Authorized imports] --> D[Normalize and deduplicate]
    C --> D
    C --> H[Login / coverage / error status]
    D --> E[OpenRouter Jev decisions]
    E --> F[Code validates evidence and scores]
    F --> G[SQLite leads + durable inbox]
    G --> J[Local dashboard]
    H --> J
    J -. later .-> K[WhatsApp / cloud upgrade]
```

No ports exposed to the LAN/internet by default. The browser and dashboard are local; only classification needs an AI API.

## 6. Browser and login lifecycle

1. Resolve a dedicated profile under `%LOCALAPPDATA%\FacebookLeadAgent\browser-profile`. Do not automate the everyday Chrome profile or copy its cookies.
2. **Open Facebook / Sign in** starts visible Playwright Chrome/Chromium. Owner enters credentials/MFA directly. Facebook password is not stored in `.env` or given to AI.
3. Verify signed-in state and access to both source groups. Reuse that profile later; persistent cookies do not guarantee permanent login.
4. Serialize profile use. An open login window and scheduled scan cannot race for the same profile. Use an account lease with heartbeat/expiry.
5. Pause/cancel stops collection and saves state. Close only browser processes created by this app, never unrelated Chrome windows.
6. A checkpoint/login wall sets `auth_required`, stops automated retries and shows owner recovery. Layout changes require developer repair; there is no generative browser fallback in the pilot.
7. Release browser/profile locks on completion, timeout and graceful shutdown. Recover expired leases after a crash and verify browser state before resuming.

Do not expose a public Chrome debugging port. Scrolling/clicking through a UI does not guarantee platform acceptance or complete feed coverage.

## 7. Scheduling and collection

Begin with **manual scans only**. Then offer an explicit **Enable every-four-hour scans** setting. Show worker running/stopped, next due slot and last successful scan.

Persist UTC slots, e.g. 00:00/04:00/08:00/12:00/16:00/20:00. Display `Asia/Karachi` for this owner initially, with agent time zone configurable. This preserves elapsed four-hour spacing through daylight-saving changes. Store publication and observation times separately.

At continuous availability for 30 days: 2 groups × 6 runs/day = **360 group checks/month**; 20 groups = **3,600 checks/month**. These are checks, not lead counts.

Use unique `(account_id, scheduled_slot_utc)` jobs. On restart/sleep recovery, record missed slots and queue at most one bounded catch-up. Do not replay every missed scan or invent coverage. A run lease prevents overlaps.

Per-group algorithm:

1. Open an allowlisted group URL; distinguish a loaded feed from loading/error/login states.
2. Select chronological ordering only if exposed by the UI; record actual mode. Do not assume the default feed is chronological.
3. Expand visible post text. Extract stable ID/permalink, text, original timestamp text, parsed time if reliable and capture time. Minimize author information; ignore unrelated comments.
4. Normalize links and deduplicate by stable identity. Content hash tracks edits; similar cross-posts are review clusters, not proof of one person's identity.
5. First run establishes a baseline without flooding old-post alerts. Later scans target a 12-hour overlap from last success. Backfill is an explicit option.
6. Starting caps: 50 visible posts and five minutes per group, 15 minutes per two-group run. Mark `partial` if limits prevent coverage. Stop/cancel promptly.
7. Persist discovered posts before advancing successful watermarks. Keep attempt/success times, coverage bounds, feed order, uncertainty and gaps separately. Pinned/delayed/reordered posts may fall outside the overlap.
8. States: `success`, `partial`, `auth_required`, `access_denied`, `layout_changed`, `rate_limited`, `timeout`, `cancelled`, `offline`, `failed`. Failed checks are never reported as zero leads.

Retry only bounded transient failures, not denied access. Repeated errors pause collection and create an operational dashboard alert.

## 8. Jev decision pipeline

Pin the user's **`typesafe/jev-1.13`** through OpenRouter. It uses a Decisions API or TypeSafe-compatible System One surface, not ordinary Chat Completions. Verify schema/SDK base URL during implementation; prefer the official TypeSafe SDK compatible route if its contract test passes. [OpenRouter Jev guide](https://openrouter.ai/docs/guides/community/jev).

State contains one post and factual criteria. Ask narrow independent questions:

| Question | Answers |
| --- | --- |
| Expressed intent | buy_request, rent_request, sell_offer, agent_promotion, general_question, other, uncertain |
| Explicit desired location | matched, outside, unknown |
| Seller/agent advertisement | Probability of yes |
| Explicit timeline | within_90_days, later, unknown |

Application code determines routing. Provisional gates: relevant buyer/renter intent and explicit area-match probabilities >=0.85, supported evidence, stable source link and duplicate check. Unknown/ambiguous cases go to review. Tune thresholds on held-out examples; they are not validated accuracy claims. Confidence and class probability remain distinct signals.

For potential matches, code proposes amount/bedroom/date/location candidate spans and sentence IDs. Jev selects supplied candidates with `none/unknown` options. Code copies exact spans and normalizes values. Missing candidates stay unknown. [TypeSafe candidate extraction pattern](https://docs.typesafe.ai/cookbooks/pre_parsed_value_extraction_cookbook).

Use source excerpts and code-generated labels, not Jev-generated explanations. Replies use editable canned templates. No custom generative drafting in this pilot.

Initial scoring: explicit intent 40; explicit area match 30; stated timeline within 90 days 15; compatible stated budget 15. Known mismatches fail matching. >=70 with validated evidence -> relevant inbox; 40–69/ambiguity -> review; others -> archive. This scores configured fit, not likelihood of sale. Rental amounts must include a period and are not compared with purchase budgets. Do not infer creditworthiness, affordability, protected traits or personal circumstances.

Cache by content hash, criteria version, model version and question version. Errors remain `pending_analysis`, never silently `not_a_lead`. Record actual input tokens across all questions, second passes and retries.

Initial **14-day application test budget: $2**, warnings at 50/80%, and reserve in-flight request cost before sending. Owner can adjust it. This is a spending control, not a required payment or guaranteed vendor invoice maximum. Credit top-ups may exceed actual inference usage.

## 9. Database, inbox and security

Minimum SQLite tables: `settings`, `sources`, `jobs`, `runs`, `source_runs`, `posts`, `post_versions`, `assessments`, `leads`, `inbox_events`, `feedback`, `usage_events`. Store question/model version, probability distributions, source evidence and time uncertainty. Unique constraints prevent duplicate assessments/inbox events. Insert lead and event in one transaction.

Screens: overview/manual scan/pause/cancel; relevant and review inbox with original links; sources and last success; run history and failures; criteria/schedule/budget settings; sign-in recovery/disconnect. Feedback labels: relevant, seller, wrong_location, duplicate, unclear. Owner tracks reviewed/contacted/viewing booked manually.

Bind API only to loopback. Use an owner local session or one-time launch token, reject foreign origins and protect mutations against CSRF. Keep API keys in backend only. Validate Facebook source origins/IDs and do not automatically follow arbitrary post links, downloads or login forms. No public webhooks or remote takeover endpoint in this pilot.

Durable dashboard inbox is the notification source of truth. Browser notifications are optional best-effort additions after owner permission; denied OS permission never loses a lead. WhatsApp is deferred.

Use SQLite's backup mechanism or a cleanly closed snapshot; do not blindly copy a live WAL database. Avoid shared/network storage for live SQLite. Proposed retention: raw excerpts 30 days, diagnostics 7 days, operational aggregates 90 days, with owner deletion controls. These are product defaults, not legal requirements. Exclude profiles, databases/WAL, secrets, screenshots and logs from Git.

## 10. Local cost model

Assume an existing laptop and internet. Browser/API/database add **no subscription fee** locally; electricity, hardware, data, labor, tax, FX and provider credit-purchase fees are not included below.

Previously verified Jev rate: **$0.042 per million input tokens, $0 output**, via [OpenRouter](https://openrouter.ai/typesafe/jev-1.13). Recheck at purchase. Tokens include state, questions and all passes; actual provider usage is authoritative.

| Scenario | Groups | New unique posts/month assumed | Total input tokens/post | Jev/month |
| --- | ---: | ---: | ---: | ---: |
| Two-group pilot | 2 | 1,800 | 1,500 | **$0.1134** |
| Future laptop expansion | 20 | 18,000 | 1,500 | **$1.134** |
| Heavy laptop workload | 20 | 54,000 | 3,000 | **$6.804** |

These are workload scenarios, not lead forecasts. At the two-group assumption, 14 days is roughly $0.053 inference; the provider may require a larger prepaid purchase. Unknown volume, questions and retries can change usage.

| Pilot component | Additional subscription |
| --- | ---: |
| Chrome/Playwright, backend, scheduler, SQLite, dashboard | $0 |
| Browserbase, cloud VM, domain | Not purchased |
| WhatsApp / generative AI | Disabled; $0 usage in pilot |
| Jev | Usage-based above |

[cost-assumptions.json](./cost-assumptions.json) now defaults to local pilot scenarios. Calculator reports local browser runtime as workload while billing it at $0. [cloud-cost-assumptions.json](./cloud-cost-assumptions.json) is an explicitly optional future configuration.

```powershell
# Default: local pilot and local expansion
node facebook-lead-agent/cost-estimator.mjs

# Future cloud option only
node facebook-lead-agent/cost-estimator.mjs facebook-lead-agent/cloud-cost-assumptions.json
```

Formula: total billed Jev input tokens × $0.042 / 1,000,000. Do not describe the whole project as free because infrastructure subscriptions are $0.

## 11. Build order and effort

These are planned deliverables, not claims that application commands already exist.

| Step | Deliverable | Estimate |
| --- | --- | --- |
| 1 | Local skeleton, SQLite migrations, import adapter and fixtures | 1–2 days |
| 2 | Visible persistent browser, manual login, two-source manual scans | 2–3 days |
| 3 | Jev adapter, candidates, validation and evaluation | 1–2 days |
| 4 | Dashboard inbox, source/run/error views and feedback | 1–2 days |
| 5 | Durable scheduler, pause/cancel and sleep/restart recovery | 1–2 days |
| 6 | Budget, backup restore, tests and Windows guide | 1–2 days |

Estimate: **7–13 engineering days**, plus **7–14 days of pilot observation** that may overlap development. External access/onboarding and Facebook UI issues can delay or block live collection. This estimate excludes developer labor pricing; operating fees are a different cost.

Suggested application modules: `src/api`, `src/worker`, `src/browser`, `src/domain`, `src/integrations`, `dashboard`, `db/migrations`, `fixtures`, `tests`. Keep this project separate from the portfolio homepage and property tour.

Future `.env.example` contract:

```dotenv
HOST=127.0.0.1
PORT=3080
BROWSER_PROVIDER=local
BROWSER_HEADLESS=false
OPENROUTER_API_KEY=<backend-only-secret>
JEV_MODEL=typesafe/jev-1.13
NOTIFICATION_PROVIDER=dashboard
GENERATIVE_ASSISTANCE_ENABLED=false
SCHEDULE_ENABLED=false
SCAN_INTERVAL_HOURS=4
MAX_GROUPS=2
LOCAL_DISPLAY_TIMEZONE=Asia/Karachi
PILOT_BUDGET_USD=2
```

Resolve state/profile paths under `%LOCALAPPDATA%\FacebookLeadAgent` with a documented override. Do not accidentally create a literal `%LOCALAPPDATA%` directory. OpenRouter key never enters Vite/frontend code.

Startup once built: install pinned dependencies -> migrate SQLite -> build UI -> start local app -> open `http://127.0.0.1:3080` -> configure criteria/two URLs -> owner signs in -> manual scan -> review -> explicitly enable schedule. Provide graceful stop. No automatic Windows Task Scheduler registration, hidden startup installation or power-setting changes in this phase.

## 12. Pilot acceptance

- Dedicated browser profile closes/reopens without affecting everyday Chrome; owner can recover expired login.
- Two authorized sources or clearly labeled imports complete manual scans with truthful status and coverage.
- Reprocessing the same version creates one lead/inbox event. Edits remain separate versions; similar authors are not silently merged.
- At least 100 labeled examples include buyers, renters, sellers, promotions, wrong city, missing facts, ambiguous dates and instruction-injection text. Test source languages and hold out evaluation examples.
- Initial targets: >=90% precision and >=80% recall on labeled relevant posts actually collected. Measure unseen-feed gaps separately. These are goals, not promises.
- Jev invalid/uncertain output, provider 429, budget cap and network failure remain visible and pending/review.
- Simulate sleep through a slot, crash/restart, cancellation and offline recovery: no duplicate jobs, no catch-up storm, no false watermarks.
- Login challenge, denied membership, loading failure, time cap and layout change have distinct statuses; no bypass.
- Verify loopback binding, backend-only keys, origin/CSRF protections, allowlisted sources and rejection of post instructions that attempt credential export or tool changes.
- Restore from a consistent SQLite backup. Observe CPU/RAM, runtime, AI cost, useful opportunities and owner interventions for 7–14 days.

Expand to 20 only after useful results, permitted access and laptop resource usage are validated. Four-hour polling can delay healthy alerts almost four hours plus scan time; laptop downtime extends this. Complete feed coverage is not guaranteed.

## 13. Later upgrades

1. Keep local operation if its availability suits the owner. Measure value before purchases.
2. Add WhatsApp when requested: sender onboarding, agent opt-in, approved templates, outbox and signed delivery webhooks. Separate external setup and cost; consult the cloud reference then.
3. Add Windows startup/background operation only as a separately requested feature with visible status/recovery.
4. If checks must continue while the laptop is off, select cloud hosting from measured requirements and replace browser/storage/job adapters as needed.

Success measures: relevant opportunities, duplicate noise avoided, review time saved and agent feedback; later, responses and booked viewings. **Next build target: two-group local manual pilot, not a cloud subscription.**
