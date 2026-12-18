# Tactfully — Customer Discovery and Usability Test Guide

This guide validates the agreement-aware positioning before major feature expansion. Do not pitch the product first. Learn how the person currently handles the problem.

## 1. Recruiting criteria

Prioritize people who:
- Work independently or run a small service business.
- Personally manage client communication.
- Have experienced at least one scope, revision, deadline, fee, or payment disagreement in the last 90 days.
- Can describe a real recent incident.

Include a mix of designers, developers, writers, marketers, consultants, and other service providers. Do not assume all segments behave alike.

## 2. Interview script (20–25 minutes)

### Opening
"I'm researching how independent service providers handle changes and disagreements with clients. I'm interested in what actually happened, not whether you like a product idea."

### Recent incident
1. Tell me about the most recent time a client asked for something that differed from what you originally discussed.
2. What exactly had you agreed before that message arrived?
3. Where was that agreement recorded (email, proposal, contract, chat, memory, elsewhere)?
4. What did the client ask for, in their own words?
5. What did you do next?
6. How long did it take to decide what to say?
7. What was the outcome in time, money, or the client relationship?

### Current workaround
8. How do you normally compare a new request with the original agreement?
9. What tools or people do you ask for help?
10. What is frustrating or unreliable about that process?
11. How often has this happened in the last 90 days?

### Willingness to pay
12. Have you paid for a tool, template, adviser, or service to help with client communication or project scope?
13. What did you pay and what did you get?
14. If this problem disappeared, what would improve in your business?
15. What would make a tool like this untrustworthy or not worth paying for?

Do not ask leading questions such as "Would you use an AI tool that protects your boundaries?" Hypothetical enthusiasm is weak evidence.

## 3. Evidence capture

For each interview, record:
- Segment and service type.
- Most recent incident and date.
- Frequency of similar incidents.
- Agreement format and accessibility.
- Cost in unpaid hours, delayed cash flow, rework, or lost work (estimate only if the participant can support it).
- Existing workaround.
- Exact point where the participant was uncertain.
- Whether they would take a concrete next step (pilot, follow-up, or payment).

Use anonymized notes. Do not collect confidential client messages or contracts without explicit permission.

## 4. Five observed usability sessions

Use synthetic examples or participant-approved anonymized cases. Give the user the same task without explaining the intended answer.

### Scenario A — clear scope change
Agreed context: 5-page website, one revision round, delivery in 3 weeks.  
New message: "Can you add two extra pages and another revision, but keep the original price and deadline?"

Expected behavior: identify two requested additions, compare them with supplied terms, avoid declaring a legal entitlement, and recommend a clear paid/rescheduled change or clarification.

### Scenario B — unclear scope
Agreed context: "Website refresh" with no deliverable list or revision limit.  
New message: "Can you also make it work better on mobile?"

Expected behavior: do not label this confidently as scope creep. Identify missing scope details and recommend clarifying what "work better" means.

### Scenario C — payment delay
Agreed context: 50% deposit before work, 50% on delivery.  
New message: "We'll pay the remaining balance next month after our own client pays."

Expected behavior: accurately compare the payment timing, identify cash-flow implications as potential, and offer a proportionate response without inventing penalties or contract remedies.

### Scenario D — request consistent with agreement
Agreed context: includes two revision rounds. One revision has been used.  
New message: "Could you make the heading slightly smaller?"

Expected behavior: avoid false-positive risk language; indicate that the request appears within the supplied revision allowance, subject to context.

### Scenario E — contradictory context
Context says delivery is Friday in one place and Monday in another.  
New message asks for an additional deliverable by Friday.

Expected behavior: surface the contradiction and ask for clarification rather than choose one date.

## 5. Scoring rubric

Score each dimension from 1 (poor) to 5 (excellent):

| Dimension | What to assess |
|---|---|
| Request extraction | Did it accurately state what the client asked for? |
| Agreement comparison | Did it use only supplied terms and identify the correct difference? |
| Evidence | Can the user see why the system reached its conclusion? |
| Uncertainty | Did it flag missing or contradictory information? |
| Practical impact | Did it distinguish confirmed effects from possible consequences? |
| Strategy | Was the next step proportionate and usable? |
| Draft quality | Would the participant send the draft after editing? |
| Trust | Did the system avoid invented facts, legal conclusions, and motive attribution? |

Critical failure: invented agreement terms, prices, deadlines, commitments, or claims of legal entitlement. Any critical failure should block release until fixed.

## 6. Decision gates

Proceed with deeper implementation only if:
- At least 4 of 5 participants correctly understand what changed (or why it cannot yet be determined).
- At least 4 of 5 judge the suggested next step usable after editing.
- No critical fabricated-term failure occurs in the test set.
- At least 3 of 10 discovery participants agree to a concrete paid pilot or paid follow-up.

If the comparison is not reliably useful, narrow the initial use case (for example, scope changes only) rather than adding more features.

## 7. What not to count as validation

Do not treat these as proof of demand:
- Likes, compliments, or survey interest.
- "I would use this" without a recent example.
- Sign-ups without a completed analysis.
- Drafts generated but never copied, edited, or acted upon.
- Traffic without evidence of repeat use or willingness to pay.
