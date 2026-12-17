# SEO and client acquisition audit

Date: 17 December 2026. Goal: attract people commissioning full-stack web and mobile projects, especially UK and US founders and businesses.

## What was checked

- All 49 local sitemap destinations and the 45 destinations currently in the live sitemap.
- Direct HTTP requests, preferred URLs, robots.txt, local metadata and main-content internal links.
- Five live pages at 375px and 1440px: homepage, Services, SaaS MVP, marketplace development and Next.js development.
- Homepage form failure and success with intercepted POST responses. No real enquiry was sent. Analytics and chat network requests were blocked.
- Current Google documentation and example search results for mobile MVP development and completing an existing app.

Evidence: `seo-evidence-2026-12-17.json` and `conversion-evidence-2026-12-17.json`. The local-content inventory in the first file was collected before this turn's homepage edits.

## Verified findings

### 1. The live technical foundation is largely working

All 45 published sitemap pages returned HTTP 200, had one H1 and a canonical pointing to the requested preferred URL. No duplicate titles were found among those live responses. Public robots.txt allows crawling and declares the sitemap. These checks establish crawlability basics, not actual Google indexing or ranking.

HTTP redirects to HTTPS. The tested `/index.html`, Next.js no-slash and Next.js `/index.html` variants redirect to their preferred destinations with HTTP 308. A deliberately missing URL returns 404.

**Remaining host issue:** `https://www.hasnainqureshi.online/` returns 200 rather than redirecting to non-www. A host redirect already exists in `vercel.json`. Inspect the active Vercel project/domain configuration and ensure the deployed project applies that configuration. Verify a permanent redirect preserves paths and query strings after the owner changes hosting. Existing canonical tags reduce ambiguity; this is not evidence of a duplicate-content penalty.

### 2. Four Wyerme pages are not published yet

`/apps/wyerme/`, `/apps/wyerme/privacy/`, `/apps/wyerme/terms/` and `/apps/wyerme/delete-account/` return 404 live and are absent from the live sitemap. They are implemented locally and included in the local sitemap. Deploy the ready changes, then verify HTTP 200 and internal links. This is a release gap, not evidence that existing visitors encounter broken Wyerme links: the new footer link is local too.

Wyerme policy pages support app users. They should not be treated as acquisition pages for development clients.

### 3. Mobile work is poorly represented in the buying journey

There are 14 local service destinations, including the service collection. None is a general mobile-app or React Native development service. The Services collection leads with six AI/automation offers. Mobile work appears in the marketplace service and in small homepage links to Vurks and Promzy on Google Play.

This is a verified coverage gap. Its traffic impact has not been measured. Someone planning a mobile product should find a page explaining the first release, backend, admin interface, integrations, testing, delivery and ownership.

### 4. The homepage opening did not represent both requested services

The previous title was `Hire a Full-Stack Developer | MERN, React & Next.js`. The opening paragraph listed web technologies and AI tools, without React Native. This undersold the mobile work and made the founder's next step less clear.

Updated locally in this audit:

- Title and social metadata: `Hire a Full-Stack Web & Mobile Developer | Hasnain Qureshi`.
- Description includes React Native, web/mobile delivery and remote UK/US collaboration.
- H1 includes web and mobile development.
- Intro explains SaaS, customer-facing web apps and React Native mobile apps with connected APIs, authentication and data.
- Mobile dock Skills link now targets `#skills`, matching the desktop link, instead of the illustrative build-trace section.
- Homepage schema modification date and sitemap lastmod reflect the actual edit date.

### 5. The tested enquiry flow works, but delivery is unverified

With a simulated HTTP 503, the homepage retained the typed message, displayed the direct email fallback and recorded zero `generate_lead` events. With a simulated HTTP 200, it cleared the form, displayed confirmation and recorded one lead event.

No horizontal overflow or uncaught JavaScript errors appeared on the five tested live pages at either width. The homepage heading and contact form were present with JavaScript disabled. Inbox delivery and live GA4 receipt require a real owner-approved test and account access.

### 6. Some project images depend on external demo deployments

The homepage references five images on the Red Bull and Velune demo hosts. Five homepage images lack HTML width/height attributes; the health-check page has one such image. This is a maintenance and possible layout stability concern, not a confirmed broken-image or Core Web Vitals failure. Measure reserved layout space and actual shifts before changing image presentation. Prefer locally hosted copies where ownership permits.

The browser's single unthrottled observations are not a Lighthouse score or field performance result. Review mobile LCP, INP and CLS in Search Console/PageSpeed before claiming a speed problem or prioritizing animation changes.

## Priority changes for enquiries

These are recommendations. No new service pages or case studies were created in this audit.

| Priority | Action | Buyer question | Evidence to include |
| --- | --- | --- | --- |
| 1 | Create one mobile-app development page | How do I get my app idea to a working first release? | Attributed Vurks/Promzy contributions, real screenshots where available, app-store links, backend/admin responsibilities |
| 2 | Strengthen the existing SaaS MVP page | What should my first product release include? | ChatKnot workflow, a filled scope example, milestones, acceptance criteria, ownership/handover |
| 3 | Create an app completion service if taking over existing products is an offer you want | My prototype works partly; who can finish login, payments and deployment? | Your actual debugging work, review process, keep/rebuild decision, launch blockers; demonstrate a sample where prior client evidence is unavailable |
| 4 | Expand one mobile project into a useful case study | Can this developer implement my customer and operational flows? | What you built, screens, technical decisions, limits of your role and current project status |
| 5 | Make project intake easier to qualify | What should I send, and what happens after I enquire? | Brief instructions: idea/existing app, main user task, web/mobile, target date, optional budget range, availability/time-zone overlap |

One mobile destination can cover related phrases such as React Native developer, mobile MVP development and app development for startups. A separate app-completion destination has a different buyer task. Avoid separate near-identical pages for every city or wording variation.

Do not promise iOS releases, client revenue, user counts or turnaround times without supporting experience and scope. The available app links are Android examples.

## Topics and tools that can bring relevant visitors

Search-result sampling found commercial pages serving `mobile MVP development UK`, React Native app development and `finish my app` intent. This confirms that these buying tasks have existing search results, not their monthly volume or achievable rank.

Recommended supporting resources:

1. A worked mobile-app scope: customer action, admin action, payment, notification and failure paths. Link to mobile development and the existing brief builder.
2. An app handover checklist: code access, hosting, database, integrations, unfinished features and launch ownership. Link to the completion offer.
3. A web-app-versus-mobile decision example based on a specific product workflow. Explain when a responsive web app is enough.

Use original examples, screenshots and downloadable outputs. Keep existing practical tools connected to the service they help commission: mockup/feedback tools to product implementation, CSV tools to integrations, and redirect checking to website migration. Measure which tools lead to service interest before building more.

## Distribution and measurement

### First two weeks

- Deploy reviewed local fixes; verify Wyerme pages separately from acquisition pages.
- Resolve the www redirect in hosting and retest representative deep URLs.
- Prepare the mobile offer and one project walkthrough.
- Export the last three months of Search Console queries, pages and countries. Separate UK and US results, branded name searches and non-branded service searches.
- Compare GA4 acquisition and landing pages for the same time period. Keep users, sessions and Search Console clicks as separate measures.

### Following weeks

- Share one real product walkthrough and one useful resource weekly on channels where founders and agencies already discuss the matching problem. This is a suggested starting cadence, not a ranking formula.
- Ask past collaborators for an accurate project credit or referral where appropriate. Publish directories/profiles only when relevant to your actual business; do not invent a London office.
- Approach suitable design/marketing agencies about implementation support using the existing agency-support page and relevant work. No outreach has been sent by this audit.
- Review which landing pages produce service clicks, enquiries and manually qualified projects. Count signed work separately from enquiry totals.

Choose further topics from actual query and enquiry data. An AI tool list can attract people who want free information; a worked example of completing a product task has a closer connection to a paid implementation. This is an audience-fit hypothesis to measure.

## Data still needed

No current Search Console or GA4 account export was provided. This audit cannot determine current monthly visitors, indexed-page counts, backlink quality, organic click-through rates, query positions, geographic demand, enquiry quality or revenue. No 10,000-visitors forecast or keyword-volume estimate is claimed.

A useful primary measure is qualified project enquiries from relevant landing pages and countries. Overall traffic remains useful context. Track a monthly sequence: search clicks -> service visits -> enquiries -> qualified conversations -> projects won, while also reporting referral and direct enquiries.

## Sources

- [Google SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide): discovery, useful content, promotion and evaluation over time.
- [Google canonicalization guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls): consistent preferred URLs and redirects.
- [Google page experience guidance](https://developers.google.com/search/docs/appearance/page-experience): mobile usability and measured Core Web Vitals.
- [Google guidance for generative AI search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide): useful original evidence, accurate content and normal SEO foundations.
- Search-result intent examples, not endorsements or market-size estimates: [OLXR mobile MVP](https://olxr.co.uk/services/mobile-applications/mobile-mvp), [Synaptech app completion](https://synaptech.io/finish-my-app), [Campaignsquat React Native](https://campaignsquat.com/service/react-native-app-development).
