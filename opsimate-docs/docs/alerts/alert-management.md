---
sidebar_position: 2
---

# Alert Management

The Alerts page is the working queue for everything OpsiMate receives: one table of alerts from all your integrations, with the filters, grouping and bulk actions you need to get through it.

<div style={{textAlign: 'center', margin: '30px 0'}}>
  <img src="/img/alertpage.png" alt="OpsiMate Alerts Page" style={{width: '700px', maxWidth: '100%', height: 'auto', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)'}} />
  <p style={{fontSize: '14px', color: '#666', marginTop: '10px', fontStyle: 'italic'}}>OpsiMate alerts dashboard showing real-time notifications and alert management</p>
</div>

## The three views

At the top of the page you pick what the table shows, and each option carries a count:

- **Active** — alerts that are still open. This is the working view, and the only one with row checkboxes.
- **Resolved** — alerts that have been closed out. See [Resolved Alerts](./archived-alerts.md).
- **All** — both at once.

An alert's own status is shown in its row: **Firing**, **Silenced until …**, or **Muted**.

## Finding alerts

**Search.** The search box matches alert name, status, summary, tags, the latest comment, and the integration the alert came from. It runs on the server as you type.

**AI search.** When an admin has enabled AI, a sparkle button appears next to the search box. Switch to it, describe what you want in plain language ("critical CPU alerts from the last two hours owned by nobody"), and press **Apply** — OpsiMate turns that into real filters, search text, a time range and, when the request needs it, an [advanced filter](#advanced-filter), and replaces your current view with them. The button only appears when AI is enabled with an API key and model ID configured; otherwise use search and filters. **Filters applied** confirms what happened.

**Filter panel.** **Filters** opens a panel with a section per field: **Status**, **Severity**, **Type**, **Alert Name**, **Owner**, and one section for each tag key. Each value shows how many alerts match it. Pick values to include them (**Filter**) or exclude them (**Filter out**, shown as `≠` on the active chip), load more values with **Load 5 more...**, and clear everything with **Reset all filters**.

**Time filter.** The time button (default **All time**) narrows the list to a window: a **Quick** preset from "Last 1 minute" up to "Last 7 days", or a **Custom** From/To range.

The filters you set are also what a [saved dashboard](../dashboards/saved-dashboards.md) stores, and what bulk **select all matching** acts on.

### Advanced filter

The filter panel combines its values in one fixed way: values of the same field are ORed, fields are ANDed. When you need something else — an OR across different fields, "contains" on the alert name, or a condition that only holds together with another — use the **Advanced filter** row at the top of the panel. It opens a dialog with two views of one expression:

- **Builder.** Groups of conditions. Each group matches **all** (AND) or **any** (OR) of its items; an item is a condition (field, operator, value) or another group. **NOT** on a condition or a group negates it. **Reads as** shows the resulting expression as you build it.
- **Text.** The same expression as text, for those who prefer typing or want to paste one. It is checked as you type; an expression that does not parse says where it broke and cannot be applied. **Format** rewrites it in the canonical form.

Switching tabs converts between the two. **Apply** sets the filter; **Clear filter** removes it.

The expression grammar:

| Part | Written as |
| --- | --- |
| Condition | `field = "value"`, `field != "value"`, `field contains "text"`, `field not contains "text"`, `field starts with "text"`, `field exists`, `field not exists` |
| Fields | `alertName`, `summary`, `status`, `severity`, `type`, `owner`, `lastComment`, or any tag key written bare (`site`) or as `tag.site`. Built-in names win: a tag that happens to be called `status` or `type` is written `tag.status` or quoted, `"status"`. A quoted name is always the tag with exactly that key |
| Combining | `AND`, `OR`, `NOT`, and parentheses; `&&`, `\|\|` and `!` work too |
| Values | Quote them when they contain spaces or punctuation; a bare word is fine otherwise. Matching is case-insensitive |
| Size | Up to 5,000 characters, 200 conditions and 12 KB once URL-encoded (symbols and non-ASCII characters cost more bytes); the Text tab says which limit an expression hit |

For example, alerts from the `shark` application in Japan but not Israel, whose name mentions either of two tickets:

```text
(application = "shark" AND site = "japan" AND NOT site = "israel")
  AND (alertName contains "1234" OR alertName contains "213")
```

:::note Behind a reverse proxy
The expression travels in the URL of every alert query. The OpsiMate server accepts request headers up to 32 KB, but a proxy in front may not: ingress-nginx and nginx default to an 8 KB request line. For long filters set `large-client-header-buffers: "4 16k"` in the ingress-nginx controller ConfigMap (Helm: `controller.config`), or `large_client_header_buffers 4 16k;` in a standalone nginx.
:::

While an advanced filter is set it counts as one filter in the panel, with its own clear button, and a strip above the table shows it (**Clear advanced filter** removes it). It applies on top of the panel filters, the search and the time window; the panel's value counts reflect it. It saves with the dashboard like the other filters, **select all matching** respects it, and **Reset all filters** clears it with the rest. AI search can also produce one when the request cannot be said with plain filters.

## The toolbar

One row above the table, in two halves. On the left, what you are looking at: the view (**Active**, **Resolved** or **All**, each with its count) with **Silenced** beside it, which shows or hides silenced alerts and carries their count; then the search box and the time filter. On the right, how it is shown: the **Display** menu holds **Split by owner** (Active view only), **Severity colors** and **Expand rows** — the menu stays open while you set several, and the button shows how many are on. Next to it are three icons: **Fit columns to content**, **Export CSV** and **Full screen**.

**Export CSV** writes the table as you see it: the columns you have visible, in their order, with the same header labels and the same words in each cell — badge labels for type, severity, fix and status, the owner's name, and a tag shown as its own column as its own column. Dates are the one exception: they are written as ISO timestamps (`2026-12-01T10:00:00.000Z`) rather than the screen's local format, so the file reads the same on any machine and sorts correctly in a spreadsheet. Hidden columns stay out of the file. It exports the selected rows when some are ticked, otherwise the rows loaded in the current view.

## Full screen

For a NOC wallboard, or when the table needs every pixel: the expand icon at the right end of the toolbar (or the **F** key, when you are not typing in a field) hides everything but the toolbar and the table — the navigation sidebar, the dashboard header and the filter panel go away. Filters you set stay applied; only the panel is hidden. Clicking a row still opens the details panel.

The page also asks the browser for its own full screen, so the browser's toolbars go too. To leave: the same icon (now a collapse glyph), **F**, or **Esc** with nothing open — if the browser is still in its full screen, the first Esc leaves that and the next one leaves the mode. Closing a dialog or a menu with Esc never leaves it. The choice is remembered per browser, so a wallboard that reloads comes back in full screen.

## Emergency alerts and the red state

Severity has four levels: **emergency**, **critical**, **warning** and **info**. Critical is where every integration's top level lands (Zabbix *Disaster*, a *P1*, Datadog *error*), so it cannot mean "the service is down" without false alarms. **Emergency** can: only the explicit words `emergency`, `fatal`, `p0` and `sev0` reach it, from an integration's payload, a [custom webhook](../integrations/custom-alerts.md), or an [enrichment rule](./enrichments.md) that promotes a pattern you choose.

While any emergency alert is **firing and not silenced** (and not muted by a policy), OpsiMate is in the **red state**, on every page and in full screen:

- a red band across the top: how many are firing, for how long, their names, and **Open the alerts**, which lands on the Alerts page with the advanced filter `severity = "emergency"` applied;
- a red frame around the whole window and a red ring on the OpsiMate logo, readable from across a room;
- the browser tab: the title starts with 🔴 EMERGENCY and the favicon turns red, so the state is seen from another tab.

It cannot be dismissed. It ends when the alert resolves or someone **silences** it — silencing is the deliberate escape hatch. The band can be **collapsed** to a thin strip for 30 minutes per browser (the chevron at its right end); the strip still shows the count and the Open button, and the band comes back on its own.

In the table, emergency alerts carry a siren icon and, with **Severity colors** on, a deeper red tint than critical. They sort first by severity, count first in the facets, and roll up as the worst severity of an incident.

## Grouping

**Group by** organises the table into expandable groups. You group by the **columns shown in the table** — status, severity, source integration, alert name, owner, or any tag column — not by arbitrary fields inside the alert payload. Add a column to the table first if it isn't there.

- Choose several columns to nest groups inside groups; drag them to change which one splits first.
- Expand or collapse a single group with its chevron, or use **Expand all** / **Collapse all**.
- The grouping is part of your dashboard state, so it is remembered — and saved with a dashboard when you save one.

## Unread alerts

Alerts nobody has opened yet are drawn in **bold**. Opening an alert marks it as read, and it goes back to normal weight. Read state is shared, not per user: once anyone opens an alert, it is read for everyone. When the source sends the alert again, it becomes unread and bold again. There is no bulk mark-as-read; reading is what happens when you look.

## The details panel

Click a row to open the panel on the right. It has two tabs, **Details** and **Comments**, and the details tab shows, in order (apart from the identity block and **Labels**, a section only appears when it has something to show):

| Section | What's in it |
| --- | --- |
| Identity block | The source integration's avatar, the alert name and the **Owner** picker, with icon-only badges for severity, fix, status and enrichment (hover for the label). |
| **Summary** | The alert's own summary text. |
| **Team** | The team behind the alert and **who is on call right now**, with a phone link. If no on-call schedule matches, it says so. |
| **Root cause** | A root-cause analysis pushed for this alert by an external tool through the API, labelled "via API". |
| **Latest comment** | The most recent note, with a jump to the full thread. |
| **History** | The timeline of everything that happened to this alert. |
| **Labels** | The labels OpsiMate received with the alert. |
| **Links** | The link to the alert in the source monitoring tool, and the runbook link if one is set. |

Custom actions defined for the alert appear here too. **Expand all sections** / **Collapse all sections** controls the whole panel at once, and **Silence**, **Unsilence** and **Resolve** stay pinned in the footer.

## Ownership

Assign an owner from the **Owner** picker in the details panel or from the Owner column, and filter by owner in the panel. Silencing or resolving an alert makes you its owner automatically, so the person who acted is the person accountable.

Ownership changes are recorded in the alert's history. OpsiMate has no escalation rules and no handover workflow — an owner is an assignment, not a schedule.

## Comments

The **Comments** tab is a thread per alert: add a comment, and edit or delete your own. Silence and Resolve both accept an optional note (**Silence comment**, **Resolve comment**), which is saved as a comment on the alert — which is why a reason for closing something shows up in the thread and in the history.

## History

**History** is the timeline of the alert: automatic status changes and everything people did — owner assigned or unassigned, silenced and unsilenced, resolved and unresolved, actions run, comments added. The graph is filterable by **All**, **Status** and **Activity**, and **Export history** downloads it as **Export as CSV** or **Export as JSON**.

## Bulk actions

On the **Active** view, tick rows to select them. Once every visible row is selected and more alerts match your filters, the bar offers **Select all N matching**, which extends the selection to **every alert that matches the current filters** — not just the page you can see.

The selection bar then offers: **Assign Owner**, **Silence all**, **Unsilence all**, **Resolve**, and **Comment**. There is no bulk **Delete**: permanently deleting alerts is an admin-only API operation, see [Resolved Alerts](./archived-alerts.md#permanently-delete-a-resolved-alert). **Silence all** appears only when none of the selected alerts is silenced, and **Unsilence all** only when all of them are; a mixed selection gets neither. **Clear selection** puts the table back to normal.

## Silencing and Resolving Alerts

Use **Silence** to pause an alert for a chosen duration, and **Unsilence** to end
the silence early. The alert remains available; dashboard status filters control
whether it is shown. See [Silences and Mute Policies](./silences-and-mute-policies.md)
for durations, status indicators, and rules that match multiple alerts.

Use **Resolve** when the incident is finished. To restore a resolved alert, open
the **Resolved** tab on the Alerts page, select the alert, and choose **Unresolve**
in its details panel. This returns it to the active list with **Firing** status.
See [Resolved Alerts](./archived-alerts.md) for more about reviewing resolved alerts.

## Next steps

- [Adding Alerts](./adding-alerts.md) — how alerts get into OpsiMate
- [Silences and Mute Policies](./silences-and-mute-policies.md) — pausing noise on purpose
- [Actions](./actions.md) — what OpsiMate can do about an alert
- [Resolved Alerts](./archived-alerts.md) — reviewing what was resolved
