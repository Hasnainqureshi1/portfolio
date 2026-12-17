# Practical AI opportunities for a Florida real estate agent

Research date: 1 November 2026. Purpose: choose a useful paid service or small product after rejecting the Facebook group lead-finding idea. Recommendations below are hypotheses to test with this specific agent, not proof of demand or promised sales results. The Facebook implementation is not the proposed next build.

## Research findings

NAR's 2025 Technology Survey reported that 46% of respondents noticed no business impact from AI. Its implication for this project is to sell a measurable workflow improvement, rather than an AI label. This is a survey result, not a causal estimate of whether AI works. [NAR report announcement](https://www.nar.realtor/press-releases/realtors-embrace-ai-digital-tools-to-enhance-client-service-nar-survey-finds).

RPR's 2026 survey of 225 U.S. REALTOR professionals reported 71% naming time savings as AI's top value, while 63% named accuracy as their leading concern. These are self-reported results from that sample, not a census of Florida agents or evidence of willingness to buy our product. [RPR survey and methodology](https://blog.narrpr.com/wp-content/uploads/2026/02/82-of-Real-Estate-Agents-Use-AI-The-Real-Gap-Is-Confidence.pdf).

NAR's 2025 buyer/seller profile summary says 88% of buyers and 91% of sellers used an agent or broker. It identifies negotiation, explanation and market understanding among the things buyers want from an agent. These figures describe agent usage, not where buyers can be scraped or how many leads a new tool will produce. [NAR profile takeaways](https://www.nar.realtor/news/economists-outlook/top-10-takeaways-from-nars-2025-profile-of-home-buyers-and-sellers).

Existing products are a substantial constraint. Follow Up Boss already promotes AI-assisted follow-up based on account communication and lead activity. Fello offers database follow-up. RPR offers AI-assisted comparative market analysis. A generic chatbot, generic follow-up tool or photo-description writer needs a specific advantage to justify another purchase. Vendor capabilities demonstrate competition, not independent evidence of sales uplift. [Follow Up Boss](https://www.followupboss.com/features/ai), [Fello](https://fello.ai/), [RPR AI CMA](https://blog.narrpr.com/tips/ai-cma-just-leveled-up/).

## Ranked opportunities

| Opportunity | Required inputs | What AI contributes | Success measure | Main dependency |
| --- | --- | --- | --- | --- |
| Existing inquiry and follow-up assistant | Agent-owned inquiries, communication history and task state | Extract preferences/commitments, summarize context and draft a relevant next action | Response delay, overdue tasks, completed follow-ups and booked viewings | Agent receives enough inquiries and has an actual workflow gap |
| Showing feedback and seller updates | Showing records, feedback, agent notes and listing facts | Group objections, track unanswered questions and draft a sourced seller update | Report preparation time, feedback coverage and next actions completed | Agent has active listings/showings |
| Buyer shortlist comparison | Buyer criteria and agent-authorized listing data | Explain matches, trade-offs, missing facts and viewing questions | Shortlist preparation time and buyer usefulness feedback | Accurate/current listing data and permission to use it |
| Document-to-action assistant | Agent-provided property documents and verified facts | Locate relevant text, produce source-linked answers and draft a checklist | Time saved and factual error rate | Human verification for consequential interpretations |
| Listing marketing package | Existing photos, approved property facts and brand style | Draft copy, organize photo presentation and create reviewed marketing variants | Turnaround time and publication-ready output rate | Crowded market; editing quality and factual accuracy |

Ranking is an engineering/business judgment conditional on the required inputs, not a market survey of these five products.

## Recommended first offer: workflow setup plus a daily follow-up brief

Offer a small paid implementation around the agent's existing tools before proposing a standalone SaaS. First inspect what their brokerage and CRM already provide. If an existing feature solves the problem, configure it, train the agent and measure usage instead of building a duplicate.

If a genuine gap remains, a focused assistant could produce a daily review queue containing:

1. New inquiries awaiting attention.
2. Previously stated buyer requirements with source messages.
3. Commitments due, such as sending a listing or confirming a viewing time.
4. A suggested next action and editable draft.
5. After agent review, a record of what was actually done and what remains due.

Example, synthetic: a buyer asked for a three-bedroom home in Tampa, stated an upper budget and requested weekend availability. The assistant extracts those explicit facts, links the original inquiry and prepares a relevant reply. It does not decide the buyer can afford a property, invent available inventory or mark a viewing booked without confirmation.

Jev can classify intent and select routing labels. Generated summaries and personalized replies require a generative model or fixed templates. A prototype can use locally imported, authorized records and keep outbound actions as drafts. There is no need for a cloud browser to demonstrate this value.

## Getting data without another scraping assumption

Use the agent's actual business inputs: an approved CRM export, selected forwarded inquiry emails, website inquiry forms or supported integrations. Do not assume a custom API can access every platform or an agent's entire inbox.

Zillow documents integrations for existing Premier Agent connections with selected CRMs. Follow Up Boss documents lead-email processing and specific lead-provider integrations; for Realtor.com, integration method depends on the lead product. This supports an inquiry-processing workflow, not access to other agents' leads, every website visitor, or a database of people browsing homes. [Zillow integration FAQ](https://www.zillow.com/premier-agent/crm-integrations-faq/), [Follow Up Boss integration guide](https://help.followupboss.com/hc/en-us/articles/4420151624343-Lead-Sources-Websites-with-API-Integrations).

For a demo, ask for a small redacted export of past inquiries or use clearly labeled synthetic examples. Website photos alone cannot establish inquiry volume, conversion problems or demand for a follow-up product.

## Alternative for a listing-focused agent

If the agent has few new inquiries but regularly manages listings and showings, test a showing-feedback/seller-update assistant instead.

Input: listing facts and agent-provided showing notes/feedback. Output: a reviewed weekly update with showing count, recurring feedback with source links, outstanding questions and proposed next tasks. Separate observed statements from AI groupings. If two comments mention a dark room, report two comments, not a conclusion about the entire market.

Do not invent traffic, viewings, offers or a recommended price reduction. If the agent wants a pricing narrative, start from their approved comps and tools. RPR already offers AI CMA, and its research identifies accuracy as a concern; duplicating that product from photos would be a weak first project. [RPR update](https://blog.narrpr.com/tips/ai-cma-just-leveled-up/).

This alternative is a product hypothesis. Validate with real reports and the agent's willingness to use/pay for it before building integrations.

## Two-week validation pilot

1. Observe the agent completing one real workflow. Ask to see their existing tools and a recent example, not only their opinion of AI.
2. Obtain an authorized/redacted sample: roughly 20–50 past inquiries, or several listing/showing reports. These are practical test sizes, not statistical validation.
3. Record a baseline: minutes per task, missing follow-ups, output error rate and current appointment stages.
4. Build one narrow local prototype: import -> source-linked analysis -> review queue -> editable output. Do not automate outbound communication initially.
5. Let the agent use it for two weeks. Track active usage, minutes saved, accepted/rejected drafts, factual corrections and completed next actions. Record appointments separately; a small pilot cannot establish causation for closed sales.
6. Agree on continuation criteria before testing, such as demonstrable weekly time savings, useful daily output and a willingness to pay. Targets must be negotiated with this agent, not presented as research-backed guarantees.
7. Continue only if the tool is used and improves the selected metric. If their CRM already handles it, provide integration/training as a service or choose another workflow.

No new subscription budget is recommended until the input data, workflow gap and installed features are known. Local prototype hosting can use the existing laptop; AI usage and any production communication/integration fees must be estimated from the actual sample.

## Agent interview: four questions that determine the product

- Where did your last ten serious inquiries come from, and which tools received them?
- Can you show one opportunity where the follow-up or next task was missed?
- Which repeated task consumes the most time: responding, listing preparation, showing feedback, buyer comparisons or transaction administration?
- Which CRM/brokerage tools do you already pay for, and which of their AI/automation features are actually enabled?

Decision: repeated inquiry gaps -> configure/extend follow-up; repetitive seller reporting -> showing-feedback assistant; repeated comparison work -> buyer shortlist tool; no input volume or repeated problem -> do not build a SaaS yet.

## What this research does not establish

It does not prove this particular agent has missed leads, owns useful data, will adopt another dashboard or will pay. It does not support a 10x sales promise, instant closed-sale attribution, unrestricted portal APIs, anonymous visitor identification or exact property reconstruction from sparse photos. The next step is a workflow/data audit with the agent, followed by one measured prototype.
