# Backend Services (`server/src/services/`)

- `promptGuard.ts` — Zero-width/HTML sanitization, deterministic pre-LLM prompt-injection scoring, per-request cryptographic nonce wrappers, email loop prevention, and post-LLM outbound secret/URL validation.
- `spamScanner.ts` — Deterministic inbound spam scoring with custom allow/block filter tracking.
- `deepseekClient.ts` — Server-side DeepSeek (`deepseek-flash`) API client with structured error handling and offline/unavailable fallback.
- `aiAgent.ts` — Human-in-the-loop inbox triage, draft reply generation, and rule execution gated behind `masterEnabled` (defaults OFF).
- `fieldVoiceService.ts` — Z.ai (`glm-asr`) speech-to-text transcription and structured field-report extraction for English & Solomon Islands Pijin.
- `mailTransport.ts` — Amazon SES transactional email sender (`us-east-2`, SPF/DKIM/DMARC verified) with safe local dry-run fallback when `SES_ENABLED=false`.
