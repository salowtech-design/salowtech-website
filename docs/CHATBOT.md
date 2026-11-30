# Website chatbot

The production API is cloudflare/worker.mjs. tools/chat-service.mjs validates AI questions and calls Groq's configured chat-completions endpoint. tools/chat-rules.mjs contains the website's response rules; tools/chat-knowledge.mjs contains its curated company information. These are website application files.

## Configuration

- GROQ_API_KEY is server-only. Never put its value in a PUBLIC_ variable or source control.
- CHAT_ENABLED=true enables AI questions. Missing provider configuration gives an unavailable response.
- CHAT_ALLOWED_ORIGINS is an exact list of allowed HTTPS origins. Review origins need separate configuration.
- Lead storage and Cloudflare Turnstile use the existing server-only bindings described in DEPLOYMENT.md. AI availability does not grant database access.

## Reviewed enquiry card

The widget's Save an enquiry button opens a card handled by src/scripts/chat-enquiry.mjs. It collects a name, a phone number or email, project details and explicit unchecked consent. Relevant enquiry/contact prompts also direct the visitor to this card. The visitor reviews and submits the fields; the AI does not silently save a conversation.

The card sends only reviewed fields to /api/leads with sourcePage=website-chat. It does not send them to /api/chat. It uses the existing security session and real Turnstile flow. The backend validates consent and project length before storage. No new table, database schema or outbound notification is added.

A success receipt requires HTTP201, success=true, database.synced=true and a returned LEAD reference. A failed or uncertain save keeps the draft and warns about duplicate retries. Confirmed cards disable resubmission. No contact fields or chat history are persisted in browser storage.

The complete live chat save was verified on November22 after a visitor-side submission at14:50 IST. A current backend read confirmed the website-chat source, Website chat enquiry service and successful server security verification. The submitted row remains stored. Earlier automated test-browser challenge timeouts did not weaken protection or establish a successful save; the later durable record is the live evidence. Personal submitted fields are excluded from this documentation. See the release checklist for scope and limits.

## AI questions and visitor data

The widget labels AI responses and has an expandable privacy notice. Questions send the current text only, not previous turns, enquiry-card fields or image files. Images stay local. Common contact details in typed questions are directed to the reviewed card before a provider call. Common secret markers are rejected. These checks are not perfect personal-data detection; visitors should not submit private records.

Requests are bounded in length and total JSON size. The UI escapes model text before limited formatting. Raw model HTML is not inserted. Questions are not a persistent support inbox, and AI text is not evidence of a saved enquiry.

## Behavior and limits

Responses follow the visitor's language and explicit script requests, including Roman Hinglish. They should be short and truthful, without invented guarantees or commercial terms. Company knowledge is curated, not fine-tuning or a live crawl.

Input/output checks, exact origins, timeouts and rate limits reduce abuse. Native Cloudflare limits are approximate per location. Provider quotas can change. Failures return an honest unavailable response, with no paid fallback. Origin checks are not authentication and cannot prevent every quota-exhaustion attempt. AI answers can be wrong.

## References

- https://console.groq.com/docs/your-data
- https://console.groq.com/docs/rate-limits
- https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/
