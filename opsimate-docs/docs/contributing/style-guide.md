---
sidebar_position: 4
description: Style and formatting conventions for OpsiMate documentation contributions.
---

# Style Guide

All OpsiMate documentation follows the same standards, so the content stays clear, concise, and easy to understand.

## Language

Write all documentation in English.

## Titles and headings

Use title case for the page title, which is the `#` heading. Capitalize the first letter of each main word.

| Do ✅ | Don't ❌ |
| -- | -- |
| Alert Management | Alert management |
| Saved Dashboards | saved dashboards |

## Sentence case

Use sentence case for everything else, including section headings and body text. Capitalize the first word of a sentence and end with punctuation. Do not capitalize other words unless they are product names, acronyms, or other words that are normally capitalized.

| Do ✅ | Don't ❌ |
| -- | -- |
| Use the HTTPS protocol to send alerts. | Use the https protocol to send alerts. |
| Add a silence to mute noisy alerts. | Add A Silence To Mute Noisy Alerts. |

## Simple present tense

Use the simple present tense. Avoid the past and future tenses unless you need them to be accurate.

| Do ✅ | Don't ❌ |
| -- | -- |
| When you resolve an alert, it moves to the **Resolved** tab. | When you resolve an alert, it will move to the **Resolved** tab. |
| Verify that the alert appears. | Verify that the alert is appearing. |

## Active voice

Use the active voice, where the subject of the sentence performs the action.

| Do ✅ | Don't ❌ |
| -- | -- |
| You can mute alerts with a silence. | Alerts can be muted with a silence. |

## "I" and "we"

Avoid "I" and "we". Address the reader as "you".

| Do ✅ | Don't ❌ |
| -- | -- |
| In this topic, you connect Grafana to OpsiMate. | In this topic, we connect Grafana to OpsiMate. |

## Future statements

Do not promise or hint at future releases or features. If a feature is still in development, mark it as experimental or beta and add an admonition.

| Do ✅ | Don't ❌ |
| -- | -- |
| _Leave the information out._ | We plan to add a new integration in the next release. |

```md
:::warning
This feature is in beta and can change.
:::
```

## Formatting conventions

- Use **bold** for UI labels, such as the **Resolved** tab.
- Use `code` formatting for commands, file names, paths, and values.
- Use admonitions for notes, tips, and warnings.
- Use relative links to link to other docs pages.