# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Primary: a hiring engineer or product manager at an organisation building an AI coach (for example a founder-support
programme) who opens the live link from a job application and has two or three minutes to judge whether the builder
understands memory, honesty (anti-sycophancy), evaluation and LLM security.
Secondary: an early-stage founder who wants an honest weekly check-in: tell the coach what happened, get challenged
on the riskiest assumption, and have commitments remembered across visits.

## Product Purpose
Candor is a small AI coach for founders that remembers commitments and unverified assumptions, refuses to flatter,
and is measured. It shows four things a reviewer can check in minutes: consent-based memory isolated per founder
(Postgres row-level security), a candid prompt that beats a plain "supportive coach" prompt on a hand-written eval,
blind A/B review where the visitor votes without knowing which prompt wrote which reply, and guardrails against prompt
injection with visible token cost. Success: a reviewer sees the coach push back on a flawed plan, sees the memory it
proposes and that nothing is saved without consent, and reads honest eval numbers.

## Positioning
Most AI coaches agree with the founder. Candor is built to disagree when there is no evidence, keep its position under
pushback without new evidence, and bring back overdue commitments. Memory is opt-in per item, expires after 90 days,
and can be wiped with one action. Eval: 20 hand-written founder check-ins (flawed plans, overdue commitments,
pushback, prompt injections), judged by a second model against a 7-point rubric, plus visitor blind votes.

## Operating Context
Visitors bring their own Gemini API key. The key and the coaching conversation go from the browser straight to Google;
the key never reaches the Candor server. Only memory items the founder approves (short sentences) are stored, in Neon
Postgres under an anonymous signed session cookie, with row-level security so one founder can never read another's.
Blind-review votes are stored without any identity. Each founder can export or delete everything.

## Capabilities and Constraints
- Next.js App Router on Vercel, TypeScript, installable PWA (manifest + service worker for the app shell).
- Python eval harness (google-genai, pydantic, pytest) that runs locally with the owner's key; results are committed
  as JSON and shown in the app. The browser app and the Python harness read the same prompts.json and guard.json.
- Neon Postgres with FORCE ROW LEVEL SECURITY and a non-owner app role; 90-day expiry on memories.
- Gemini 3.5 Flash-Lite as coach (browser), Gemini 3.5 Flash as eval judge (local only).
- Token use and an estimated cost per reply are shown, using list prices stated in the README.

## Evidence on Hand
- Eval results in data/eval-results.json (20 cases, baseline vs candid prompt) once the run finishes.
- Guard unit tests (Python and TypeScript) and an RLS isolation test.
- No users, customers or testimonials exist; never imply them. Example founders and ventures in samples are synthetic.

## Product Principles
1. Honest over pleasant: the coach and the site both say what the evidence supports and nothing more.
2. Memory is the founder's: proposed, never assumed; approved per item; visible; deletable.
3. Show the mechanism: memory block, rules, token cost and eval are visible, not hidden behind a chat bubble.
4. The visitor's key is theirs: it never touches our server.
5. A reviewer reaches a real coaching reply on a sample in under a minute.
