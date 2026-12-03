# AI Disclosure Statement & Production AI Governance

This statement discloses both **(1) how Team 1-08 used AI during development** and **(2) how production AI services operate inside the SRCA application**, including data boundaries, cost estimates, fallback behavior, and accuracy testing.

---

## 1. Development & Design AI Disclosure (Team Ownership)

### What AI Assisted With
- **Antigravity / Gemini & Coding Assistants:** Accelerated TypeScript/React component scaffolding, Tailwind v4 styling, SQL migration boilerplate, automated test authoring, accessibility/security code audits, and initial documentation drafting.
- **Image Generation (Non-Person Object Stills Only):** Generated 10 documentary still-life supply images (`client/public/images/donate/*.webp`, e.g., notebooks, Chromebook, rainwater tank, tools, garden beds) so every stop on the `/donate` slider shows the physical item funded—strictly excluding human faces or synthetic beneficiaries. All people and community photographs across SRCA are real client-provided photos.
- **IS 401 Comparative Prototypes:** Assisted in generating three distinct UI option explorations under `/prototypes` for Tuesday evaluation.

### What Team 1-08 Owned & Verified
- **Tanner Abbott (Product Owner & Dev), Austin Pence (Scrum Master & Dev), and Jarin Canar (Dev)** drove all client discovery, sprint planning, database normalization/ERD design, AWS VPC/Elastic Beanstalk/RDS/Secrets Manager/SES/Cloudflare provisioning, security reviews, supporter feedback triage (accepting real accessibility/UX fixes while rejecting fabricated metrics or bloat), and live testing.
- Every route, SQL query, security middleware, and UI calculation was audited, typechecked (`npm run typecheck`), and verified by **40 automated tests** (`npm run test`).

---

## 2. Production In-App AI Services & Guardrails

| Service | Model | Feature | Data Sent to Provider | Est. Monthly Cost | Fallback Behavior When Unavailable |
|---|---|---|---|---:|---|
| **DeepSeek API** (`server/src/services/deepseekClient.ts`) | `deepseek-flash` | 1. Inquiry triage & spam classification<br>2. Draft replies for staff review<br>3. Period donor updates linked to source `field_entry` IDs | Sanitized public inquiry text (wrapped in per-request cryptographic nonces) or **anonymized aggregate counts** (`entryId`, province, counts, public note) | `~$1–$3 / mo` | Seamlessly falls back to deterministic rule-based inquiry triage (`classifyInquiryDeterministic`), deterministic source-cited donor update builder, and manual staff drafting in `/admin/mail`. |
| **Z.ai Speech API** (`server/src/services/fieldVoiceService.ts`) | `glm-asr` | English & Solomon Islands Pijin voice-to-field-entry transcription on `/field/new` | Worker-recorded field visit audio clip (queued locally in IndexedDB while offline) | `~$1–$3 / mo` | When offline or unconfigured, voice clips queue safely on-device and workers can submit via tap-to-report cards or written notes without blocking sync. |

### Mandatory Privacy & Human-in-the-Loop Controls
1. **Human Approval Gate:** All AI-drafted replies (`replySentByHuman`), donor updates (`status: "draft"` → `"approved"`), and email automations (`masterEnabled: false` by default) require human staff review before external delivery.
2. **Zero Beneficiary PII / Unconsented Photos:** `generateDonorUpdateDraft()` strictly filters to `reviewStatus === "approved" && !consentWithdrawn` and strips `consentPersonName`, `guardianName`, and media blobs before constructing any prompt. No photos are ever sent to an external AI API.
3. **Prompt-Injection Defense (`server/src/services/promptGuard.ts`):** Inbound emails pass through zero-width Unicode/HTML stripping, deterministic injection scoring (`scanPromptInjection`—high-risk inputs bypass AI and route directly to Human Review), per-request nonce boundary tags (`<UNTRUSTED_EMAIL_DATA_{nonce}>`), and post-LLM outbound validation blocking secrets, prompt delimiters, dangerous URI schemes, and unauthorized external URLs.
4. **Override Logging:** Staff overrides to AI triage classifications record `staffOverrideReason` in `crm_inquiries` and append an audit entry (`entity: "ai_triage_logs"`).

---

## 3. 30-Inquiry Triage Accuracy Benchmark

Implemented in [`server/src/db/platformStore.ts`](../server/src/db/platformStore.ts) (`runInquiryTriageBenchmark()`), exposed to staff via `GET /api/crm/triage-benchmark`, and enforced continuously in [`server/src/platform.test.ts`](../server/src/platform.test.ts) across **30 realistic SRCA donor, funder, university, business, volunteer, and spam inquiries (`BM-01`–`BM-30`)**:

| Metric | Measured Score | Cases Passed |
|---|---:|---:|
| **Inquiry Type Classification** | **`100.0%`** | `30 / 30` |
| **Program Pillar Classification** | **`96.7%`** | `29 / 30` |
| **Spam Detection Accuracy** | **`100.0%`** | `30 / 30` |
| **Overall Exact-Match Pass Rate** | **`96.7%`** | `29 / 30` |
