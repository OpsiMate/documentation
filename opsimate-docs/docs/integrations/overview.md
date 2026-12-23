---
sidebar_position: 1
tags: [Alerts]
---

# Integrations Overview

Integrations are how you **add alerts into OpsiMate**.

Every integration is a **webhook**: you point your monitoring tool at an OpsiMate URL, and the tool **pushes** its alerts to it. OpsiMate never polls a source for alerts.

Alerts that arrive through an integration are shown in the **alerts table**, together with the **icon of the source** they came from, so you always know which tool raised each one. Each source also closes its own alerts: when it sends a recovery notification — Uptime Kuma's `UP`, Zabbix's `OK`, GCP's `closed` incident state, Datadog's `recovered` transition — the alert is moved to resolved automatically.

## Available Integrations

Six sources have a card on the **Integrations** page, each with its own setup dialog and its own page in these docs:

| Source | What it sends | Webhook endpoint |
| --- | --- | --- |
| [Grafana](/docs/integrations/grafana) | Alert state changes from a **Webhook** contact point | `POST /api/v1/alerts/custom/grafana` |
| [Google Cloud Platform](/docs/integrations/gcp) | Monitoring incidents pushed by a notification channel | `POST /api/v1/alerts/custom/gcp` |
| [Datadog](/docs/integrations/datadog) | Monitor alerts pushed by a Datadog **Webhook** | `POST /api/v1/alerts/custom/datadog` |
| [Uptime Kuma](/docs/integrations/uptime-kuma) | Up/down heartbeats, through the built-in OpsiMate notification or a generic webhook | `POST /api/v1/alerts/custom/uptimekuma` |
| [Zabbix](/docs/integrations/zabbix) | Problems and recoveries pushed by a media type | `POST /api/v1/alerts/custom/zabbix` |
| [Custom Webhook](/docs/integrations/custom-alerts) | Anything that can `POST` JSON — your own scripts, or a pipeline such as [Vector](/docs/integrations/vector) | `POST /api/v1/alerts/custom` |

Every endpoint takes your API token as a query parameter (`?api_token=…`; an `x-api-token` header works too). The setup dialog shows the full URL for your installation with a **Copy** button, so you never have to assemble it by hand — but the copied URL carries the literal placeholder `{your_api_token}` in place of the token. The dialog flags it as **Important**: replace that placeholder with your server's token before you use the URL.

:::note Coming soon
**Coralogix** appears on the Integrations page with a **Coming Soon** badge. It cannot be configured yet — its card is there so you can see what is planned.
:::

If a tool you use is missing, use **Request Integration via GitHub** at the top of the Integrations page. It opens the issue tracker, where you can describe the tool and the payload it sends.

## Getting Started

The **Integrations** page is available to **Admin** and **Editor** users — it is hidden from the sidebar for **Viewer** and **Operation** users.

1. Click **Integrations** in the left sidebar.
2. Find your tool's card. You can search by name or description, or narrow the list with the category badges above it.
3. Click **Configure**. A setup dialog opens with your **webhook URL** and a **Copy** button, followed by the steps for that tool.
4. If your tool takes a webhook URL, replace the `{your_api_token}` placeholder in the copied URL with your token, then paste it in. Two setups do not: Uptime Kuma's built-in **OpsiMate** notification type and the imported Zabbix media type ask for the OpsiMate server address and the token as two separate fields. For those, follow the source's page below instead of pasting the URL.

<div class="image-container">
  <img src="/img/adding-grafana-integration.png" alt="Grafana integration setup dialog in OpsiMate" className="doc-image" />
  <p>Setting up the Grafana integration in OpsiMate</p>
</div>
