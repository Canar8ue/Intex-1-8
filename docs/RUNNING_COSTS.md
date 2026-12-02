# Estimated Monthly Running Costs (Draft)

All accounts, domains, and billing belong directly to **Solomon Rise & Care Association (SRCA)**.

| Service | Configuration / Usage Assumption | Estimated Monthly Cost (USD) |
|---|---|---|
| Domain & DNS (`solomonriseandcare.com`) | Cloudflare Registrar / DNS + TLS | ~$1.00 / mo (annualized ~$12/yr) |
| AWS Elastic Beanstalk (EC2 + ALB) | Multi-AZ ALB + `t3.micro` / `t4g.small` (min capacity 1) | ~$25–$40 / mo |
| AWS RDS PostgreSQL | `db.t4g.micro` Single-AZ with automated daily backups | ~$14–$18 / mo |
| AWS Secrets Manager & S3 | 1 DB secret + <10 GB compressed WebP field photos | ~$1–$2 / mo |
| Amazon SES | <5,000 transactional auto-replies & notifications | <$1 / mo |
| DeepSeek API (`deepseek-flash`) | Inquiry triage, draft replies, monthly donor updates | ~$1–$3 / mo |
| Z.ai Voice ASR (`glm-asr`) | Field visit voice memo transcriptions | ~$1–$3 / mo |
| **Estimated Total** | **Full production stack in `us-east-2`** | **~$43–$68 / mo** |
