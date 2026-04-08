# Deployment Configuration

## Production Topology

- `EC2`: runs Docker Compose with the API container, Nginx, and Redis.
- `RDS PostgreSQL`: primary transactional database.
- `S3`: print document storage.
- `Firebase Cloud Messaging`: push notifications.
- `Razorpay`: payment order creation.

## Container Layout

- `web`: Expo web export served from Nginx
- `api`: NestJS backend built from [backend/Dockerfile](../backend/Dockerfile)
- `nginx`: reverse proxy, gzip, request buffering, health routing
- `redis`: cache and delivery assignment state

## Environment Variables

Use [backend/.env.example](../backend/.env.example) as the production starting point. Required values include:

- PostgreSQL host, username, password, database
- Redis host and password
- JWT access and refresh secrets
- Razorpay API keys
- AWS access keys and S3 bucket
- Firebase service account fields

## Release Flow

1. Build and push the backend image.
2. Build and push the web image.
3. SSH into the EC2 host or use SSM.
4. Pull the latest images.
5. Run `docker compose -f infra/docker-compose.prod.yml up -d --remove-orphans`.
6. Run migrations or apply `schema/campushub.sql` against RDS, then run `npm run seed` in the API container or deploy pipeline.

## Operational Guardrails

- Terminate TLS at Nginx or an upstream load balancer.
- Store secrets in AWS Systems Manager Parameter Store or AWS Secrets Manager.
- Back up RDS with point-in-time recovery.
- Put CloudWatch alarms on CPU, memory, 5xx error rate, and RDS connections.
- Keep Redis on a private subnet or security-group-restricted internal network.
