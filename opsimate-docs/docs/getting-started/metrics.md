---
id: metrics
title: Prometheus metrics
sidebar_position: 4
---

# Prometheus metrics

The OpsiMate server exposes a Prometheus scrape endpoint at `GET /metrics`.

## Endpoint and access

- **Path:** `/metrics` on the backend server (port `3001` in the default Compose setup). It is not mounted under `/api/v1` and does not use user login or API tokens.
- **`METRICS_TOKEN` unset (or empty):** `/metrics` is open to anyone who can reach the port.
- **`METRICS_TOKEN` set:** Requests must send `Authorization: Bearer <token>`. Any missing, malformed, or mismatched token receives HTTP `401` with plain-text body `unauthorized`.
- **Worker mode:** Only the server process serves `/metrics`. A process started in worker mode runs background jobs only and does not expose `/metrics`.

## Scraping with Prometheus

If `METRICS_TOKEN` is set, configure Prometheus with a bearer token (use `credentials_file` in production to keep the token out of `prometheus.yml`):

```yaml
scrape_configs:
  - job_name: opsimate
    metrics_path: /metrics
    authorization:
      type: Bearer
      credentials_file: /etc/prometheus/opsimate_metrics_token
    static_configs:
      - targets: ['opsimate-backend:3001']
```

If `METRICS_TOKEN` is not set, omit the `authorization` block.

## OpsiMate metrics

| Metric | Type | Labels | Meaning |
| --- | --- | --- | --- |
| `opsimate_alerts` | gauge | `state` = `firing`, `silenced`, `resolved` | Current number of alerts in each state. All three are always reported, even at `0`. |
| `opsimate_alerts_by_severity` | gauge | `state`, `severity` = `critical`, `warning`, `info` (`unknown` if none is stored) | Alert counts split by severity. Only combinations that exist are reported. |
| `opsimate_firing_alerts_unassigned` | gauge | — | Firing alerts with no owner. |
| `opsimate_firing_alerts_unread` | gauge | — | Firing alerts nobody has opened yet. |
| `opsimate_oldest_firing_alert_age_seconds` | gauge | — | Age of the oldest firing alert, or `0` when nothing is firing. |
| `opsimate_resources` | gauge | `kind` = `users`, `integrations`, `dashboards`, `enrichment_rules`, `mute_policies`, `actions`, `oncall_teams` | Number of configured resources of each kind. |
| `opsimate_event_loop_utilization` | gauge | — | Share of time (`0`–`1`) the server's event loop was busy since the previous scrape. Sustained `0.7` or higher means requests are queueing. |
| `opsimate_alerts_ingested_total` | counter | `type` (`Custom`, `Grafana`, `GCP`, `Datadog`, `UptimeKuma`, `Zabbix`), `severity` | Alerts received from webhooks, both new and updated. |
| `opsimate_alerts_resolved_total` | counter | `mode` = `manual`, `auto`, `resolve_only` | Alerts resolved: `manual` by a user, `auto` by source recovery, or `resolve_only` when a source sent a resolve for an alert that was not firing. |
| `opsimate_alerts_silenced_total` | counter | — | Silences applied. |
| `opsimate_alerts_unsilenced_total` | counter | — | Silences ended (manually, by timer expiration, or by daily silence reset). |
| `opsimate_actions_run_total` | counter | `type` = `slack`, `teams`, `jira`, `http`; `outcome` = `success`, `error`, `sent` | Actions executed on alerts. `sent` is an HTTP action configured not to wait for a response. |
| `opsimate_callbacks_sent_total` | counter | `event` (e.g. `silenced`, `resolved`, `action_run`), `outcome` = `success`, `error`, `dropped` | Alert callback deliveries. `error` is counted once after retries; `dropped` means the callback queue was full. |
| `opsimate_bulk_actions_total` | counter | `action` = `silence`, `unsilence`, `resolve`, `assignOwner`, `comment` | Bulk requests, counted once per request regardless of size. |
| `opsimate_bulk_alerts_affected_total` | counter | `action` | Alerts actually changed by bulk requests. |
| `opsimate_http_request_duration_seconds` | histogram | `method`, `route`, `status_code` | Request duration. `route` is the route pattern (for example `/api/v1/alerts/:id/silence`), never the raw URL; unmatched requests use `route="unmatched"`. |
| `opsimate_ingest_batch_size` | histogram | — | Alerts written per ingest batch. Buckets: `1, 2, 5, 10, 25, 50, 100, 250, 500`. |
| `opsimate_snapshot_compute_duration_seconds` | histogram | `list` = `active`, `resolved` | Time to rebuild the full alert list the UI reads. |

> **Note — no `muted` state:** In these metrics, `firing` means "not silenced". `opsimate_alerts{state="firing"}`, `opsimate_firing_alerts_unassigned`, `opsimate_firing_alerts_unread`, and `opsimate_oldest_firing_alert_age_seconds` include alerts currently muted by a mute policy, because muting is evaluated when reading the alert list rather than stored.

## Node.js and process metrics

OpsiMate also enables `prom-client` default metrics with no prefix, exposing standard `process_*` and `nodejs_*` series (CPU, memory, open file descriptors, event-loop lag, GC, and heap). See the [prom-client default metrics documentation](https://github.com/siimon/prom-client#default-metrics) for the full list.

## Example PromQL queries

- **Current firing alerts:** `opsimate_alerts{state="firing"}`
- **Webhook ingest rate (5m):** `rate(opsimate_alerts_ingested_total[5m])`
- **95th-percentile HTTP latency by route:** `histogram_quantile(0.95, sum by (le, route) (rate(opsimate_http_request_duration_seconds_bucket[5m])))`
