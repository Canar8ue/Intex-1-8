# IS 404 — Infrastructure & Deployment (`infra/`)

Target AWS Region: `us-east-2` (Ohio)

## Planned Topology
- **Custom VPC (`10.42.0.0/16`):** Non-overlapping CIDR (avoids `10.10.0.0/16`) across two Availability Zones (`us-east-2a`, `us-east-2b`), with public ALB subnets and private app/DB subnets.
- **CloudFormation (`cloudformation/`):** Infrastructure-as-Code template (`vpc.yaml`) recreating VPC, subnets, Internet Gateway, NAT Gateway, route tables, and security groups (IS 404 Extra Credit).
- **AWS Elastic Beanstalk (`eb/`):** Multi-AZ load-balanced Node.js environment with saved configuration and HTTPS redirect behind Cloudflare DNS (`solomonriseandcare.com`).
- **PostgreSQL RDS (`us-east-2`):** Private DB subnet group with credentials stored in **AWS Secrets Manager** and automated daily backups.
- **Verification Scripts (`scripts/`):** CloudShell inspection & restore verification notes.
