---
sidebar_position: 7
---

# On-Call Teams

The **On-Call** page (phone icon in the left sidebar) shows who to call when alerts fire. Each team has an ordered list of members, and the order can rotate automatically.

Any signed-in user can view the page. Only admins can create, edit or delete teams and change their members.

## Create a Team

1. Open **On-Call** from the sidebar.
2. Click **Add Team**.
3. Fill in:
   - **Team name**: required, up to 100 characters. Team names must be unique.
   - **Rotate every (days)**: how often the call order shifts, from 0 to 365. Leave it empty or set `0` for a fixed order.
4. Add members (see below) and save.

Use the **Edit team** and **Delete team** buttons on a team's row to change or remove it.

## Members and Call Order

The order of the members is the call priority. Priority 1 is the person on call now, priority 2 is called next, and so on.

- Search for users to add them to the team. A user can appear in a team only once, and a team can have up to 50 members.
- Drag members to change the order.
- Saving the member list restarts the rotation clock from today.

## Rotation

The rotation interval is stored as `rotationIntervalDays`.

- **Every N days the order shifts by one.** The person at priority 1 moves to the end of the list and everyone else moves up one place. After a full cycle the original order comes back.
- **`0` or empty keeps a fixed order.** The page shows **Fixed order** in the **Rotation** column.
- **The page shows the next rotation time** in the **Next rotation** column.

There is no background job. The current order is calculated from the rotation start date each time the teams are loaded.

## API

All endpoints are under `/api/v1/oncall` and need authentication (see [API Reference](../getting-started/api-reference.md)). Reading is open to every user. Writes are admin only.

| Endpoint | Description |
| --- | --- |
| `GET /api/v1/oncall/teams` | List all teams with their members in current call order |
| `POST /api/v1/oncall/teams` | Create a team. Body: `{ "name", "rotationIntervalDays" }` |
| `PATCH /api/v1/oncall/teams/:teamId` | Rename a team or change its rotation interval. Body: any of `name`, `rotationIntervalDays` |
| `DELETE /api/v1/oncall/teams/:teamId` | Delete a team |
| `PUT /api/v1/oncall/teams/:teamId/members` | Replace the member list. Body: `{ "userIds": [3, 1, 2] }`; the order is the call priority |

Example: create a team that rotates every week, then set its members.

```bash
curl -X POST http://localhost:3001/api/v1/oncall/teams \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{ "name": "backend", "rotationIntervalDays": 7 }'

# Use the id from the response above (data.team.id). Skip this step if the create failed.
curl -X PUT http://localhost:3001/api/v1/oncall/teams/<teamId>/members \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{ "userIds": [3, 1, 2] }'
```

Each team in the response includes `members` (sorted by `priority`) and `nextRotationAt` (`null` for a fixed order).

Errors:

- `400` for an invalid body, duplicate user ids, or user ids that don't exist
- `404` when the team doesn't exist
- `409` when a team with the same name already exists
