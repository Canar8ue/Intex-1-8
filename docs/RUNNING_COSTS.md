# Monthly Running Costs & Assumptions

All cloud accounts, DNS zones, email identities, and API keys are owned directly by **Solomon Rise & Care Association (SRCA)**. Estimated costs reflect the deployed **AWS `us-east-2` (Ohio)** production architecture under realistic nonprofit traffic (`<= 25,000` monthly pageviews, `<= 5,000` transactional emails/month, `<= 150` active field workers).

| Service | Production Configuration & Assumptions | Estimated Monthly Cost (USD) |
|---|---|---:|
| **Cloudflare DNS, Registrar & Edge TLS** | `solomonriseandcare.com` renewal (`~$12/yr`) + Free plan DNS, Full (Strict) TLS, and DDoS protection | `~$1.00 / mo` |
| **AWS Elastic Beanstalk (EC2 + Multi-AZ ALB)** | Application Load Balancer (`~$16–$22/mo` base + low LCU) + 1–2 `t3.micro` / `t4g.small` instances (`~$8–$18/mo`; min capacity `1`, scales across 2 AZs) | `$25.00 – $40.00 / mo` |
| **AWS RDS PostgreSQL 16** | `db.t4g.micro` Single-AZ in private VPC subnets (`10.42.11.0/24`, `10.42.12.0/24`) with 20 GB gp3 storage + 7-day automated daily snapshots | `$14.00 – $18.00 / mo` |
| **AWS Secrets Manager & S3 Artifacts** | 1 secret (`srca/prod/db`, `$0.40/mo`) + `< 5 GB` deployment archives & compressed WebP media (`~$0.15/mo`) | `$1.00 – $2.00 / mo` |
| **Amazon SES (`us-east-2`)** | `< 5,000` auto-replies, notifications, and staff replies (`$0.10 / 1,000 emails`) | `< $1.00 / mo` |
| **DeepSeek API (`deepseek-flash`)** | Inquiry triage, human-reviewed draft replies, and monthly donor updates (`< 1M` tokens/month; defaults OFF when unused) | `$1.00 – $3.00 / mo` |
| **Z.ai Speech API (`glm-asr`)** | Field staff English/Pijin voice memo transcriptions (`~200–500` short clips/month) | `$1.00 – $3.00 / mo` |
| **Total Production Stack (`srca-prod`)** | **Full custom web, Admin CRM/CMS, Field PWA, email, and AI suite** | **`$43.00 – $68.00 / mo`** |

## Cost Control Notes
- **Staging / Dev Environment:** Keeping an optional second EB environment (`srca-dev`) adds `~$25–$35/mo` while active; terminate `srca-dev` once dev-to-prod promotion is complete to hold steady-state costs inside the `$43–$68/mo` range.
- **No Per-Seat SaaS Creep:** Unlimited field staff and board viewers are supported without per-user license charges.
- **Bandwidth Efficiency:** Compressing field photos client-side to `<= 150 KB` WebP and isolating `/field` PWA precaching saves both AWS egress cost and Solomon Islands 3G worker prepaid data credit.
