# Application Configuration

This document describes the environment variables used by the Products API, their purpose, and how to configure them safely.

## 1. Configuration Sources

The application uses environment variables for runtime configuration.

- `.env.example` provides a template for local development.
- `.env` contains local environment values and must not be committed.
- `config/env.js` validates application configuration using Zod.
- Docker Compose supplies container-specific connection settings and reads secrets from `.env`.

When configuration changes, check both `.env.example` and `config/env.js` to keep the template and validation rules aligned.

## 2. Environment Variables

### Application

| Variable | Required | Default / Description |
|---|---|---|
| `NODE_ENV` | No | Defaults to `development`. Supported values: `development`, `test`, `production`. |
| `PORT` | No | Defaults to `8080`. HTTP server port. |
| `ENABLE_BACKGROUND_PROCESSING` | No | Defaults to `true`. Set to `false` to disable background workers and related processing. |

### PostgreSQL

| Variable | Required | Default / Description |
|---|---|---|
| `DB_NAME` | Yes | PostgreSQL database name. |
| `DB_USER` | Yes | PostgreSQL username. |
| `DB_PASSWORD` | Yes | PostgreSQL password. |
| `DB_HOST` | No | Defaults to `localhost`. Use the Compose service name when connecting from a container. |
| `DB_PORT` | No | Defaults to `5432`. |
| `TEST_DB_NAME` | No | Database name used for testing. |

### MongoDB

| Variable | Required | Default / Description |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB connection URI. Must be a valid URL. |

### Authentication

| Variable | Required | Default / Description |
|---|---|---|
| `JWT_SECRET` | Yes | Secret used to sign and verify JWTs. Must contain at least 32 characters. |
| `JWT_EXPIRES_IN` | No | Defaults to `15m`. Token expiration duration. |

Generate a strong secret rather than using a predictable value:

```bash
openssl rand -base64 48
```

### Email / SMTP

| Variable | Required | Default / Description |
|---|---|---|
| `SMTP_HOST` | No | SMTP server hostname. |
| `SMTP_PORT` | No | SMTP server port. |
| `SMTP_SECURE` | No | Defaults to `false`. Controls secure SMTP transport. |
| `SMTP_USER` | No | SMTP authentication username. |
| `SMTP_PASSWORD` | No | SMTP authentication password. |

Configure these values when email functionality is enabled.

### Frontend

| Variable | Required | Default / Description |
|---|---|---|
| `FRONTEND_URL` | No | Frontend application URL used by CORS configuration. |

### Redis

| Variable | Required | Default / Description |
|---|---|---|
| `REDIS_HOST` | No | Defaults to `127.0.0.1`. |
| `REDIS_PORT` | No | Defaults to `6379`. |

When running inside Docker Compose, the API connects using the Redis service hostname.

### Cloudflare R2

| Variable | Required | Default / Description |
|---|---|---|
| `R2_ACCOUNT_ID` | No | Cloudflare account identifier. |
| `R2_ACCESS_KEY_ID` | No | R2 access key identifier. |
| `R2_SECRET_ACCESS_KEY` | No | R2 secret access key. |
| `R2_BUCKET_NAME` | No | Bucket used for uploaded files. |

Provide these values when using Cloudflare R2 storage.

### External Integrations

| Variable | Required | Default / Description |
|---|---|---|
| `EXTERNAL_API_KEY` | No | API key for the external product integration. |
| `WEBHOOK_SECRET` | No | Secret used to verify incoming webhook signatures. |

Although these values are optional in the environment schema, the corresponding integrations may require them to operate successfully.

### Logging

| Variable | Required | Default / Description |
|---|---|---|
| `LOG_LEVEL` | No | Example: `info`. Controls the configured logging verbosity. |

## 3. Docker Compose Configuration

Docker Compose uses service names for communication between containers.

Examples:

- PostgreSQL: `DB_HOST=postgres`
- MongoDB: `MONGODB_URI=mongodb://mongo:27017/ecommerce`
- Redis: `REDIS_HOST=redis`

These hostnames are intended for container-to-container communication. Local applications running outside Docker generally use `localhost` and the published host ports.

The PostgreSQL service publishes host port `5433` to container port `5432`. The application containers communicate with PostgreSQL on its internal port `5432`.

The Compose configuration also requires `REPLICATION_PASSWORD` for the PostgreSQL replica setup. This variable should be added to the local `.env` file when using that Compose configuration. It is not currently part of the application's Zod environment schema.

## 4. Local Setup

1. Copy the example configuration:

   ```bash
   cp .env.example .env
   ```

2. Set the required PostgreSQL, MongoDB, and JWT values.

3. Configure optional integrations when needed.

4. Generate a strong JWT secret.

5. Start the required database and Redis services.

6. Start the application:

   ```bash
   npm run dev
   ```

## 5. Security Guidelines

- Never commit `.env` or other files containing credentials.
- Do not place real secrets in `.env.example`, documentation, screenshots, or source code.
- Use strong, unique secrets for JWT signing and webhook verification.
- Use separate credentials for development, testing, and production.
- Restrict database and Redis access to trusted application environments.
- Rotate credentials when they are exposed or compromised.
- Use a secure secrets-management mechanism in production rather than relying on manually maintained environment files.

## 6. Configuration Maintenance

When introducing a new environment variable:

1. Add its example or safe placeholder to `.env.example`.
2. Add validation and defaults in `config/env.js` where appropriate.
3. Document its purpose, requirement status, and default here.
4. Update deployment configuration if the variable is needed by containers.
5. Never include actual secret values in the documentation.