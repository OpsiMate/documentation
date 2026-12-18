---
id: deploy
title: Deploy OpsiMate
sidebar_position: 2
---

# Deploy OpsiMate

OpsiMate ships as two published images — `opsimate/backend` (the API and the worker) and `opsimate/frontend` (the web UI) — and the supported way to run them is the Docker Compose file in the main repository. This guide covers the one-line installer, the same setup done by hand, and Kubernetes with Helm or Terraform.

:::info Before You Begin
Make sure your system meets the [system requirements](system-requirements) and that Docker is installed and running.
:::

## Quick Start (Recommended)

The easiest way to get started with OpsiMate is using our one-line installation script:

```bash
curl -fsSL https://raw.githubusercontent.com/OpsiMate/OpsiMate/main/scripts/start-docker.sh | sh
```

This script will:
- Download the latest OpsiMate Docker Compose configuration
- Set up the necessary directories and permissions
- Create a `.env` file with a private `JWT_SECRET`, the secret that signs login sessions, readable only by you
- Start OpsiMate using Docker Compose
- Verify that all services are running correctly

Back up `.env` and keep it across restarts and upgrades: the backend refuses to start without `JWT_SECRET`, and changing it signs everyone out.

:::tip What happens next?
Once the script completes, OpsiMate will be running at `http://localhost:8080`. You'll be able to register your first admin user and start managing your infrastructure right away!
:::

## Docker Compose (manual)

If you'd rather see each step than pipe a script into `sh`, do what the installer does by hand.

**1. Get the two files** into the directory you want to deploy from:

```bash
curl -fsSL https://raw.githubusercontent.com/OpsiMate/OpsiMate/main/docker-compose.yml -o docker-compose.yml
curl -fsSL https://raw.githubusercontent.com/OpsiMate/OpsiMate/main/default-config.yml -o config.yml
```

`config.yml` is the repository's commented [default-config.yml](https://github.com/OpsiMate/OpsiMate/blob/main/default-config.yml); the compose file mounts it into the containers as `/app/config/config.yml`.

**2. Create the data directories** the containers mount:

```bash
mkdir -p data/database data/private-keys
```

**3. Create the session-signing secret.** The compose file reads `JWT_SECRET` from a `.env` file next to it, and the backend refuses to start without a private value of at least 32 bytes (the installer does this step for you):

```bash
touch .env && chmod 600 .env
grep -q '^JWT_SECRET=' .env || printf '\nJWT_SECRET=%s\n' "$(openssl rand -hex 32)" >> .env
```

The second line is safe to run again: it leaves an existing `JWT_SECRET` alone and only adds one when the file has none, always on its own line. Keep `.env` private and keep the same value across restarts and upgrades; changing it signs everyone out.

**4. Pull the published images, then start.** This matches what the installer does.

```bash
docker compose pull backend frontend
docker compose up -d
```

Three containers come up: `backend` (the API on port 3001), `worker` (the same image, running the queue worker) and `frontend` (the UI on port 8080).

### Volume Mounts

| Volume | Purpose |
|--------|---------|
| `./data/database` → `/app/data/database` | The SQLite database. **Every alert, user and integration lives here** — this must be on a persistent volume, or the data is gone when the container is replaced. |
| `./data/private-keys` → `/app/data/private-keys` | Where OpsiMate writes the secret files it stores for you; likewise persistent, and the path is required by the configuration. |
| `./config.yml` → `/app/config/config.yml` | Configuration. See the [configuration guide](configuration). |

### Verify Deployment

```bash
# What is running
docker compose ps

# Backend logs
docker compose logs backend

# Health check — the API answers "ok"
curl http://localhost:3001/health
```

The health endpoint belongs to the API server on port **3001**. Port 8080 is the web UI.

:::success
OpsiMate is now running at `http://localhost:8080`
Register a user for the first time - it will be the first admin user
:::

## First Login

When you first access OpsiMate at `http://localhost:8080`, you'll be prompted to create your first admin user:

<img src="/img/first-login.png" alt="First Login Screen" style={{width: '400px', maxWidth: '100%', height: 'auto', borderRadius: '8px', boxShadow: '0 4px 8px rgba(0,0,0,0.1)'}} />

Simply fill in your email, full name, and password to create the initial admin account. This user will have full administrative privileges to connect integrations and manage users, and access to all OpsiMate features.

:::warning Before going to production
The defaults are chosen to make a first run easy, not to be left in place:

- **`JWT_SECRET`** is required: the backend refuses to start without a private value of at least 32 bytes. The installer generates one into `.env`; Compose by hand and Helm need it set as shown on this page. Back it up: changing it signs everyone out.
- Set **`ENCRYPTION_KEY`** in the backend's environment. It falls back to a placeholder value published in this repository if you don't set it, which means anyone with the repository can read stored integration credentials.
- Change **`security.api_token`** in `config.yml` from `opsimate` — it is the shared token every monitoring tool sends with its webhook. On Helm, set `api_token` under `security` in `config.configYml`; `secrets.apiToken` is ignored because the chart loads a config file.
- The API also exposes `GET /metrics`; set **`METRICS_TOKEN`** if that endpoint should not be open. See [Prometheus metrics](metrics.md).

Details in the [configuration guide](configuration).
:::

## Kubernetes

### Helm chart

The chart lives in [`infrastructure/helm`](https://github.com/OpsiMate/OpsiMate/tree/main/infrastructure/helm) in the main repository. It needs Kubernetes 1.23+, Helm 3+, and a persistent volume provisioner.

For local testing (Docker Desktop, Minikube) both services are exposed so the browser can reach the API directly:

```bash
cd infrastructure/helm
# The secret that signs login sessions: required, and every upgrade needs the same value
export OPSIMATE_JWT_SECRET=$(openssl rand -hex 32)
helm lint . --set secrets.jwtSecret="$OPSIMATE_JWT_SECRET"
helm install opsimate . -n opsimate --create-namespace \
  --set secrets.jwtSecret="$OPSIMATE_JWT_SECRET" \
  --set service.frontend.type=LoadBalancer \
  --set service.backend.type=LoadBalancer
```

The chart refuses to render without `secrets.jwtSecret` (or `secrets.existingSecret` naming a Secret that holds `JWT_SECRET` and `API_TOKEN`). A release installed before the secret existed has no value to reuse, so the first upgrade must supply one; after that, `--reuse-values` carries it over:

```bash
# First upgrade from a release without the secret (skip --set if existingSecret already holds JWT_SECRET)
helm upgrade opsimate . -n opsimate --reuse-values --set secrets.jwtSecret="$OPSIMATE_JWT_SECRET"
# Every later upgrade
helm upgrade opsimate . -n opsimate --reuse-values
```

Then open `http://localhost:8080`; the frontend calls the backend on `localhost:3001`.

For production you keep both services `ClusterIP` and put an **Ingress** in front, routing `/api` to the backend and everything else to the frontend. The backend then never has to be reachable from outside the cluster.

The chart README has the full values table, the production and EKS examples, and the reasoning behind the two shapes — it is the place to read before you change a value:
[infrastructure/helm/README.md](https://github.com/OpsiMate/OpsiMate/blob/main/infrastructure/helm/README.md)

### Terraform (AWS EKS)

[`infrastructure/terraform`](https://github.com/OpsiMate/OpsiMate/tree/main/infrastructure/terraform) provisions the AWS side of a cluster: a VPC with public and private subnets across the availability zones in `var.availability_zones` (two in the example `terraform.tfvars`) and a NAT gateway, an EKS cluster with a managed node group, the IAM roles the cluster and nodes need, an EBS CSI driver role so persistent volumes work, and the security groups. The variables have no defaults, so first create a `terraform.tfvars` in that directory — the README has an example to copy — and run `terraform init && terraform plan && terraform apply`. Then point `kubectl` at the cluster with `aws eks update-kubeconfig` and install the Helm chart above into it.

Full details, variables and outputs:
[infrastructure/terraform/README.md](https://github.com/OpsiMate/OpsiMate/blob/main/infrastructure/terraform/README.md)

## Next Steps

After deployment:

1. **Access OpsiMate** at `http://localhost:8080`
2. **Configure your settings** - [See configuration guide](configuration)
3. **Connect a monitoring tool** - [Integrations overview](../integrations/overview.md)
4. **Check system requirements** - [System requirements](system-requirements)

## Support

If you encounter issues during deployment:

- Check the [configuration guide](configuration)
- Join our [community discussions](https://github.com/opsimate/opsimate/discussions)
- Report bugs on [GitHub Issues](https://github.com/opsimate/opsimate/issues)
