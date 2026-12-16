---
id: configuration
title: Configuration
sidebar_position: 3
---

# Configuration

The OpsiMate server reads its settings either from a YAML configuration file or from built-in defaults plus a few environment variables. This page covers which mode you are in, every key the server actually uses, and the variables that apply either way.

## How the configuration is loaded

The `CONFIG_FILE` environment variable decides the mode:

| Situation | What the server uses |
| --- | --- |
| `CONFIG_FILE` points to an existing file | That file, for `server`, `database`, `security` and `mailer`. The matching environment variables are **not** read. |
| `CONFIG_FILE` is unset, or names a file that does not exist | Built-in defaults, plus the environment variables below. |

The shipped container deployments run in file mode. `docker-compose.yml` and the Helm chart mount a `config.yml` at `/app/config/config.yml` and point `CONFIG_FILE` there; the all-in-one image also bakes this repository's `default-config.yml` into `/app/config/default-config.yml`, and its entrypoint falls back to that copy when no `config.yml` is mounted. Either way, `API_TOKEN` and the `SMTP_*` variables are ignored in those deployments — edit `config.yml` instead. A bare `docker run opsimate/backend` without `CONFIG_FILE` is the exception: it runs on the built-in defaults and does read those variables.

Two things behave differently from that rule:

- `PORT` and `HOST` override the listening address even when a file is loaded.
- Directory login is layered on top of the file: any `LDAP_*` variable overrides the same key in the `ldap:` section.

A loaded file must contain `server.port`, `database.path` and `security.private_keys_path`. Without any of them the server logs `Invalid config file: <path>` and refuses to start, rather than booting against the wrong database.

## Configuration file

```yaml title="config.yml"
# OpsiMate configuration — only the keys the server reads

server:
  port: 3001                  # Backend API port
  host: "0.0.0.0"             # Use "localhost" for a plain local run

database:
  path: "/app/data/database/opsimate.db"      # SQLite file (a mounted volume in Docker)

security:
  private_keys_path: "/app/data/private-keys" # Uploaded secrets (SSH keys, kubeconfigs)
  api_token: "change-me"      # Token monitoring tools send with webhook requests

# mailer: ...  see "Email (SMTP) Configuration" below
# ldap:   ...  see "Directory login (LDAP)" below
```

`security.api_token` is the shared secret external systems present when they push alerts: the webhook endpoints accept it as an `x-api-token` header or an `api_token` query parameter. Without a file, the server takes it from `API_TOKEN` and falls back to `opsimate`; `default-config.yml` also sets `opsimate`. Change it for anything that is not a demo.

In file mode nothing fills in a missing `api_token`: if the loaded file has no `security.api_token`, every request that authenticates with an API token is rejected. Keep the key in your file. The Helm chart's default `config.configYml` does not include it, and the chart's `API_TOKEN` secret (`secrets.apiToken`) is ignored because a config file is loaded — Helm users must add `api_token` under `security` in `config.configYml`.

A fully commented file, including the mailer and directory-login sections, ships with the repository as [default-config.yml](https://github.com/OpsiMate/OpsiMate/blob/main/default-config.yml). `scripts/start-docker.sh` downloads that file as `config.yml` when you don't have one yet, and the all-in-one image uses it as the fallback described above.

## Key reference

| Key | Default | What it does |
| --- | --- | --- |
| `server.port` | `3001` | Port the API listens on. **Required in a loaded file.** |
| `server.host` | `SERVER_HOST`, else `0.0.0.0` | Address to bind. `0.0.0.0` is what a container needs. |
| `database.path` | `../../data/database/opsimate.db` | Where the SQLite database lives. **Required in a loaded file.** |
| `security.private_keys_path` | `../../data/private-keys` | Directory where uploaded secrets (SSH private keys and kubeconfig files) are stored. **Required in a loaded file.** |
| `security.api_token` | `API_TOKEN`, else `opsimate` (defaults mode only) | Shared token for inbound webhooks. In file mode there is no fallback — set it in the file. |
| `mailer` | `enabled: false` | Email settings; see the SMTP section below. |
| `ldap` | disabled | Directory login; see below. |
| `login.default_email_domain` | `LOGIN_DEFAULT_EMAIL_DOMAIN`, else unset | Lets people sign in with a bare name: with `company.com`, `dana` signs in as `dana@company.com`. A leading `@` is ignored and the value is lower-cased. The same domain completes a bare `owner` name sent by an integration. Unset means login takes the full email only. |
| `auth.session_ttl` | `AUTH_SESSION_TTL`, else the Settings page, else `7h` | Pins how long a login lasts: `<number><s\|m\|h\|d>` (`7h`, `45m`, `2d`) or a bare number of seconds. Unset, an admin picks it in **Settings → Users → Login session**; set, the page shows it read-only. Read at startup, so restart after changing it; an unusable value is logged once and ignored. See [Login session](#login-session). |

The defaults in the table are the ones a plain checkout falls back to. [default-config.yml](https://github.com/OpsiMate/OpsiMate/blob/main/default-config.yml), which the containers start from, puts `database.path` and `security.private_keys_path` under `/app/data/...` instead, because the database and the keys have to sit on mounted volumes to survive a restart.

## Environment variables that always apply

These are read regardless of which mode you are in:

| Variable | Purpose |
| --- | --- |
| `PORT` | Overrides `server.port`, from the file or the defaults. |
| `HOST` | Overrides `server.host`. |
| `JWT_SECRET` | Signs login sessions. **Required**: the server refuses to start unless it is set to a private value of at least 32 bytes (`openssl rand -hex 32`). There is no fallback since 0.1.9; the installer writes one into `.env`, and Helm takes it from `secrets.jwtSecret`. Keep the same value across restarts and upgrades, because changing it signs everyone out. |
| `ENCRYPTION_KEY` | Encrypts the credentials stored for integrations. In production (`NODE_ENV=production`) the server logs a warning at every boot when it is unset, because stored credentials are then protected by the same kind of public fallback. The server keeps running rather than refusing to start, so existing deployments can rotate the key on their own schedule. |
| `LOGIN_DEFAULT_EMAIL_DOMAIN` | Default domain for login names typed without `@`; see `login.default_email_domain` above. Read in both modes, but a `login.default_email_domain` value in the loaded file wins over it. |
| `AUTH_SESSION_TTL` | Pins how long a login lasts; see `auth.session_ttl` above. Read in both modes and wins over the file and the Settings page. |
| `METRICS_TOKEN` | Optional bearer token for the Prometheus `GET /metrics` endpoint. Unset means `/metrics` is open; set means scrapers must send `Authorization: Bearer <token>`. |
| `API_DOCS_ENABLED` | Set to `false` to turn off the [API reference](api-reference.md) at `/api/docs/` and `/api/openapi.json`. Any other value, or unset, leaves it on. |

The SMTP variables (`EMAIL_ENABLED`, `SMTP_*`, `APP_BASE_URL`) are listed with the mailer below, and apply only when no configuration file is loaded.

## Login session

A login is valid for **7 hours** by default, one shift. Operators often share a workstation, and a longer session means the next shift keeps working under the previous operator's account, with every action attributed to the wrong person.

Five minutes before the session ends, the app shows a toast ("Your session ends in 5 minutes") so a half-written comment can be saved. When it ends, the person is taken to the login page, which says "Your session expired. Please log in again." and, after signing in, returns them to the page they were on.

An admin changes the length in **Settings → Users → Login session**: a pick list from 1 hour to 7 days. The change applies to the next login, needs no restart, and is recorded in the [audit log](../user-management/audit-logs.md) as a `SESSION` entry. Sessions already open keep the length they were given.

A deployment that manages it centrally pins it instead, with an `auth` section in the configuration file or `AUTH_SESSION_TTL`:

```yaml
auth:
  session_ttl: 12h # <number><s|m|h|d>, or a bare number of seconds
```

A pinned value wins over the page, which then shows it read-only with a note saying where it is set; the environment variable wins over the file. The file is read when the server starts, so restart after changing it. An unusable value (`0`, `soon`, `1.5h`) is logged once and ignored, so the page's value or the default applies.

## Directory login (LDAP)

An `ldap:` section in the same file, or any `LDAP_*` variable, turns on sign-in against a directory such as Active Directory or OpenLDAP. The variables are layered on top of the section, which is how Docker and Helm installs usually configure it.

Directory users sign in with their email and directory password; their OpsiMate account is created on first login and its role follows their group membership afterwards. Local accounts keep signing in locally, including while the directory is unreachable.

An enabled but incomplete section is switched off with a warning at boot rather than failing the start. The full key list — URL, service-account bind, search filter, group mapping and TLS options — is in the [configuration example README](https://github.com/OpsiMate/OpsiMate/blob/main/configuration_example/README.md); it is long enough that it does not belong on this page.

## Email (SMTP) Configuration

Email is disabled by default. To enable welcome and password-reset emails, add a top-level `mailer` section to the YAML file selected by the server's `CONFIG_FILE` environment variable. Keep the existing server, database, and security sections.

```yaml title="config.yml"
mailer:
  enabled: true
  host: "smtp.example.com"
  port: 587
  secure: false
  from: "OpsiMate <opsimate@example.com>"
  mailLinkBaseUrl: "https://opsimate.example.com"
  # replyTo: "ops@example.com"        # optional Reply-To address
  # templates:
  #   welcomeTemplate:
  #     subject: "Welcome to OpsiMate!"
  #     content: "<p>Welcome to the ops team.</p>"
  auth:
    user: "your-smtp-username"
    pass: "your-smtp-password"
  # tls:
  #   rejectUnauthorized: false        # only for a self-signed SMTP certificate
```

Replace the example values with your SMTP provider's settings. Set `from` to a sender address your provider allows, and set `mailLinkBaseUrl` to the public URL of your OpsiMate frontend, without a trailing slash. Password-reset emails require this URL to build the reset link.

Use `secure: false` with port 587 for STARTTLS, or `secure: true` with port 465 for TLS from the start, according to your provider's instructions. See the [Nodemailer SMTP options](https://nodemailer.com/smtp#general-options) for details.

The optional keys:

| Key | Default | What it does |
| --- | --- | --- |
| `replyTo` | unset | Reply-To address added to every email OpsiMate sends. Left out of the message when unset. |
| `templates.welcomeTemplate.subject` | `Welcome to OpsiMate!` | Subject of the welcome email. |
| `templates.welcomeTemplate.content` | "Hey &lt;name&gt; 👋, Welcome aboard! …" | Replaces the greeting paragraph of the welcome email. It is inserted as HTML, so plain text or simple HTML both work. The Documentation, Slack and GitHub links below the greeting are always kept. |
| `tls.rejectUnauthorized` | unset (Nodemailer default: certificates are checked) | Passed to the SMTP connection as its TLS options. With no `tls` section, a certificate that cannot be verified is rejected. `false` turns off certificate checking; use it only for an SMTP server with a self-signed certificate. |

The welcome email is sent once, to the first admin, when they register. Users an admin adds later in **Settings → Users** do not get one.

Email requires `enabled: true`, a host, a port, and both authentication fields. When a loaded YAML file enables email but omits any of those SMTP fields, OpsiMate disables email and logs a warning. Keep credentials out of version control, and restart the server after changing its configuration.

### Environment Variables

When `CONFIG_FILE` is unset or points to a file that does not exist, the server uses its default configuration and reads these environment variables:

| Variable | Purpose |
| --- | --- |
| `EMAIL_ENABLED` | Set to the literal value `true` to enable email. |
| `SMTP_HOST` | SMTP server hostname. |
| `SMTP_PORT` | SMTP port number, for example `587`. |
| `SMTP_USER` | SMTP authentication username. |
| `SMTP_PASS` | SMTP authentication password. |
| `SMTP_FROM` | Sender address, equivalent to `mailer.from`. |
| `APP_BASE_URL` | Public frontend URL, equivalent to `mailer.mailLinkBaseUrl`. |

These variables do **not** override a loaded YAML configuration. If your deployment sets `CONFIG_FILE` to an existing file, configure `mailer` in that file instead. There is no SMTP environment variable for `secure`; use YAML when your provider requires `secure: true`. The same goes for `replyTo`, `tls` and the welcome template: they can only be set in YAML.

### Check the Connection

After restarting, check the server logs for `MailClient: SMTP transporter is ready to send emails`. If SMTP verification fails, check your provider's host, port, credentials, and network access. A successful connection check confirms SMTP connectivity; it does not guarantee that a message will reach a recipient's inbox.

## Next Steps

After configuring OpsiMate:

1. **Restart the server** to apply the changes
2. **Connect a monitoring tool** — [Integrations overview](../integrations/overview.md)
3. **Work your alerts** — [Alert management](../alerts/alert-management.md)
4. **Call the API** — [API reference](api-reference.md)

## Support

If you need help with configuration:

- Check the [deployment guide](deploy) for basic setup
- Join our [community discussions](https://github.com/opsimate/opsimate/discussions)
- Report configuration issues on [GitHub](https://github.com/opsimate/opsimate/issues)
