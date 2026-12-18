# Tactfully — Agreement-Aware Product Blueprint

**Status:** Proposed product direction; validation required before broad implementation.  
**Working positioning:** Protect the agreement. Preserve the relationship.  
**Primary user:** Solo freelancers and independent service providers who negotiate scope, deadlines, revisions, and payment directly with clients.

## 1. Product thesis

Tactfully helps a freelancer respond when a client request may conflict with an existing agreement. It compares what was agreed with what is now being requested, identifies the concrete change and its commercial implications, and helps the freelancer choose a proportionate response.

Tactfully is not a generic AI email writer, legal adviser, CRM, or autonomous negotiator.

### Core job to be done

"When a client asks for something that may change our agreed scope, price, deadline, or payment terms, help me establish what changed, understand my options, and respond clearly without unnecessarily damaging the relationship."

## 2. Initial problem wedge

Start with three connected situations:

1. **Scope change:** additional deliverables, extra revisions, new requirements, or work outside the original brief.
2. **Payment pressure:** late payment, requests to defer payment, discount pressure, or changed payment milestones.
3. **Expectation ambiguity:** unclear ownership, vague acceptance criteria, shifting deadlines, or contradictory instructions.

Do not expand the first release into all freelancer communication. These three situations share a common need: compare a new client message against the terms and expectations already established.

## 3. Product promise and boundaries

### Promise

"Know what changed, what it means, and how to respond."

### Tactfully should

- Separate facts stated in the supplied agreement/context from interpretations of the latest message.
- Identify the exact requested change, if one exists.
- Show which agreement term may be affected: scope, fee, deadline, revisions, payment schedule, or responsibility.
- State when there is not enough information to make a reliable comparison.
- Offer proportionate response strategies, including clarification when the facts are incomplete.
- Draft editable replies that do not invent contractual terms, prices, dates, or promises.

### Tactfully must not

- Claim that a client is manipulating, exploiting, or acting in bad faith without evidence.
- Present legal conclusions or determine enforceability.
- Treat informal context as a signed contract.
- Tell users they are definitely entitled to extra payment unless the supplied terms support that conclusion.
- Send messages automatically.
- Fabricate missing agreement details or silently fill gaps.

## 4. Core user journey

1. User pastes the latest client message.
2. User adds the relevant agreement context. This can be a short brief, agreed deliverables, price, deadline, revision limit, payment milestone, or prior commitment. Keep this optional, but clearly explain that comparison quality depends on it.
3. Tactfully extracts the request and classifies the situation.
4. Tactfully compares the request with the supplied context.
5. Tactfully presents evidence, uncertainty, affected terms, and practical options.
6. User chooses a strategy and edits a draft.
7. User copies the reply or saves the analysis for later.

The first-run experience should include a realistic worked example so users understand the comparison before signing up.

## 5. Analysis output contract

Every analysis should use a consistent structure:

### A. What the client is asking
A neutral, concise restatement. Do not infer hidden motives.

### B. What was agreed
Only facts explicitly supplied by the user. If no agreement context was supplied, say "No agreement details provided."

### C. What changed
- **No clear change:** the request appears consistent with the supplied terms.
- **Possible change:** the request may exceed or conflict with the supplied terms.
- **Clear change:** the request directly differs from a supplied term.
- **Cannot determine:** the context is missing, ambiguous, or contradictory.

### D. Evidence
Quote or accurately paraphrase the relevant parts of the client message and supplied agreement context. Label each source. Do not manufacture quotations.

### E. Potential impact
Identify only relevant impacts: additional work, extra time, delayed delivery, unpaid work, changed cash flow, unclear acceptance, or relationship risk. Distinguish confirmed impact from possible impact.

### F. Missing information
Ask for the smallest useful clarification. Do not turn uncertainty into a confident recommendation.

### G. Response strategy
Recommend one primary strategy and explain why:
- Clarify before agreeing.
- Accept within the existing agreement.
- Offer a paid or rescheduled change.
- Restate the agreed boundary.
- Negotiate a revised arrangement.
- Escalate or pause pending resolution.

### H. Reply options
Provide two genuinely different, editable drafts:
- **Collaborative:** preserves goodwill while making the issue explicit.
- **Firm:** states the boundary and next step clearly.

Use a clarification-first option instead when facts are insufficient. Each draft should avoid inventing specifics.

## 6. UX and information architecture

Keep the existing dashboard and saved-conversation foundation. Refocus the primary analysis screen around a two-column comparison on desktop and a stacked flow on mobile.

### Input area
- Latest client message (required).
- Agreement / project context (optional, with examples).
- Optional known terms: deliverables, fee, deadline, revisions, payment schedule.
- Situation selector: scope, payment, expectations, or unsure.

### Result area
1. Client request
2. Agreement comparison
3. What changed (status + evidence)
4. Potential impact and missing information
5. Recommended next move
6. Two editable reply drafts

Use plain language and explicit uncertainty labels. Avoid alarmist risk badges or pseudo-legal scoring.

### Saved conversation
Persist the original message, supplied context, structured comparison, selected strategy, and edited reply. Keep existing owner-scoped access controls and delete capability.

## 7. Differentiation hypothesis

A general AI assistant can draft a polite reply. Tactfully must be measurably better at preserving continuity between an agreement and later client requests.

The proposed differentiator is **agreement-aware comparison**, not tone generation.

Potential durable advantages, only if validated:
- Reusable project terms that reduce repeated context entry.
- A clear history of what was requested and how the agreement evolved.
- Reliable evidence-linked comparisons that make uncertainty visible.
- Response guidance grounded in the user's own commercial terms.

Do not build integrations, team inboxes, autonomous sending, contract generation, or a full CRM to simulate differentiation.

## 8. Validation plan before major feature expansion

### Interviews
Interview 10 active freelancers or independent service providers. Ask about their last real scope, deadline, revision, or payment disagreement. Avoid asking whether they "like the idea."

Capture:
- Frequency of the problem.
- Financial or time cost.
- Existing workaround.
- Whether they retain written agreement details.
- What makes a response difficult.
- Whether they would pay to avoid the problem, and what they currently pay for alternatives.

### Observed usability
Run 5 sessions using anonymized or synthetic client conversations and their associated agreement context.

Measure:
- Whether users understand the comparison without explanation.
- Whether the system correctly distinguishes fact from inference.
- Time to a reply the user would actually send.
- Percentage of recommendations accepted, edited, or rejected.
- Whether the output changes the user's decision, not merely the wording.

### Initial success thresholds
Treat these as decision gates, not claims:
- At least 4 of 5 test users correctly identify the changed term from the output.
- At least 4 of 5 say the recommended next step is usable after editing.
- At least 3 of 10 interviewees agree to a paid pilot or concrete paid follow-up.
- No critical fabricated agreement terms in the test set.

If these thresholds fail, revise the workflow or narrow the problem before adding features.

## 9. MVP implementation sequence

### Phase 0 — verify current foundation
- Confirm the deployed commit and branch.
- Apply and verify required Supabase migrations in a controlled environment.
- Test authentication, private saved records, usage metering, and AI error handling.
- Run typecheck, lint, build, and end-to-end acceptance checks.
- Do not promote to production during this phase.

### Phase 1 — product contract and analysis quality
- Define a typed analysis schema for request, supplied terms, changed terms, evidence, uncertainty, impact, and strategy.
- Update the analysis prompt and server-side validation.
- Add adversarial tests for missing context, contradictory terms, ambiguous requests, prompt injection inside quoted client text, and invented details.
- Preserve existing reply editing, history, deletion, and usage controls.

### Phase 2 — focused experience
- Update labels and onboarding to focus on agreement comparison.
- Add structured optional agreement fields only where they reduce friction.
- Render the comparison before the reply drafts.
- Add a representative worked example.

### Phase 3 — validation and commercial readiness
- Run the interviews and observed sessions.
- Fix failure patterns before adding more functionality.
- Keep paid checkout disabled until recurring billing, cancellation, renewal, webhook handling, and entitlement reconciliation are implemented and tested.

## 10. Release gates

A green build is necessary but not sufficient. Do not call the product launch-ready until:
- The database migrations are applied and verified.
- Two-user data-isolation tests pass.
- Analysis output is schema-validated.
- The system does not invent agreement terms in the test suite.
- Authentication and saved-history flows pass end-to-end.
- Privacy and terms accurately describe AI-provider data handling.
- Preview QA is completed.
- User validation supports the revised proposition.

## 11. Product decisions

| Decision | Current direction |
|---|---|
| Initial audience | Solo freelancers and independent service providers |
| Initial wedge | Scope changes, payment pressure, unclear expectations |
| Core differentiator | Agreement-aware comparison |
| Primary output | Evidence-based change analysis + recommended next step |
| Reply generation | Supporting feature, not the product's whole value |
| Integrations | Out of scope until validation |
| Autonomous sending | Out of scope |
| Legal advice | Explicitly out of scope |
| Billing | Disabled until recurring lifecycle is real and tested |
| Production deployment | Requires separate approval |

## 12. The central test

After using Tactfully, can a freelancer answer these four questions more confidently than before?

1. What exactly is the client asking for?
2. How does that compare with what we agreed?
3. What is the practical consequence of accepting it?
4. What is the clearest next response?

If Tactfully cannot reliably answer those questions using the information the user provides, more features will not fix the product.
