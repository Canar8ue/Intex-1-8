# IS 404 — Infrastructure & Deployment (`infra/`)

Target AWS Region: **`us-east-2` (Ohio)**

## Deployed & IaC Topology
- **Custom Multi-AZ VPC (`10.42.0.0/16`):** Non-overlapping CIDR (strictly excludes `10.10.0.0/16`) across `us-east-2a` and `us-east-2b` with two public ALB/app subnets (`10.42.1.0/24`, `10.42.2.0/24`) and two private RDS DB subnets (`10.42.11.0/24`, `10.42.12.0/24`).
- **CloudFormation Template (`cloudformation/vpc.yaml`):** Parameterized IaC template recreating the custom VPC, Internet Gateway, public/private subnets, route tables, least-privilege security groups (`AlbSecurityGroup` → `AppSecurityGroup` → `DbSecurityGroup`), and `DbSubnetGroup` (IS 404 Extra Credit).
- **AWS Elastic Beanstalk (`eb/srca-prod-saved-config.json`):** Multi-AZ load-balanced Node.js 24 (Amazon Linux 2023) environment with HTTP-to-HTTPS redirection behind Cloudflare Full (Strict) DNS (`solomonriseandcare.com` + `dev.solomonriseandcare.com`).
- **PostgreSQL RDS (`us-east-2`):** Private DB instance (`srca-prod-pg`, database `srca_db`) with credentials managed in AWS Secrets Manager and automated daily backups.
- **Packaging Script (`scripts/package-eb.ps1`):** Runs `npm run typecheck`, builds `server/` and `client/`, bundles production assets cleanly into a deployable Elastic Beanstalk `.zip` archive without dev dependencies or `.env` files.
