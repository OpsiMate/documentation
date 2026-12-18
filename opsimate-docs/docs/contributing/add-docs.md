---
sidebar_position: 2
description: Steps for adding a new documentation page to the OpsiMate docs repository.
---

# Add Documentation

To add a new page to the OpsiMate docs, follow these steps:

1. Identify the audience and the intended use of the content.
2. Choose the content type.
3. Decide where the page belongs, and choose a file name and front matter.
4. Write the page by following the [Style Guide](style-guide.md).
5. Add the page to the sidebar.
6. Open a pull request from your fork to the `OpsiMate/documentation` repository.
7. Follow the review process until your pull request is merged.

:::note
Looking to contribute code? See [Local Development](../development.md).
:::

## Audience and intended use

Start by knowing who reads the page and what they need to do with it. Otherwise, you cannot decide the right scope, depth, and structure.

- The reader needs to complete a task: Provide the steps.
- The reader must understand a concept first: Explain it before the task, or link to it.
- The reader needs to make a decision: Describe the options and when to choose each one.
- The reader needs to understand how parts of a feature relate: Use a diagram instead of pages of text.

## Content types

| Content type | Goal | Audience |
| -- | -- | -- |
| Concept | Explains how an OpsiMate feature or workflow works. Contains no step sequences. Links to guides for the steps. | New users, or users unfamiliar with the feature. |
| Guide | Provides the steps to complete one task, such as setting up an integration. Gives minimal background and links to related concepts. | Users who want to get something done. |
| Setup page | Covers how to install, deploy, and configure OpsiMate. | Users who want to run OpsiMate. |
| Reference | Provides detailed technical information, such as API endpoints or configuration options. | Users who need exact details. |
| FAQ | Gives short answers to common questions and links to longer content. | Users with a specific question. |
| Troubleshooting | Helps users find and fix an error. Shows the symptom, the cause, and the fix. | Users who hit a problem. |

## Where your page belongs

The sidebar groups pages by what the reader is trying to do.

| Section | What belongs there |
| -- | -- |
| Overview | What OpsiMate is and what it can do. |
| Get Started | Deploying, configuring, and system requirements. |
| Integrate | Connecting alert sources, such as Grafana or Datadog. |
| Monitor | Working with alerts, dashboards, and insights. |
| Respond | Acting on alerts, such as actions, silences, and enrichments. |
| Configure | Users, authentication, audit logs, and data retention. |
| Develop | Using the OpsiMate API. |
| Reference | Local development and the contributing guide. |

## File names and location

Docs are Markdown files in `opsimate-docs/docs/`, grouped in folders that match the sidebar areas, such as `alerts/` or `integrations/`.

The file name becomes part of the page URL, so choose it carefully:

- Use lowercase letters and separate words with hyphens, such as `silences-and-mute-policies.md`.
- Keep names short so cross-links stay readable.

## Front matter

Add front matter at the top of the file, then start the page with a single `#` heading. The heading is the page title and the sidebar label.

```md
---
sidebar_position: 3
---

# Your Page Title
```

## Add the page to the sidebar

A page appears in the sidebar only when you list it in `opsimate-docs/sidebars.js`. Add the page ID, which is the file path inside `docs/` without the extension, to the right category:

```js
{
  type: 'category',
  label: 'Respond',
  items: [
    'alerts/actions',
    'alerts/silences-and-mute-policies',
    'alerts/your-new-page',
  ],
},
```

:::tip
Run `npm run build` before you open your pull request. The build fails on broken links and on sidebar IDs that point to missing pages.
:::

## Formatting your content

OpsiMate docs use standard Markdown and the features that Docusaurus provides.

- **Admonitions** highlight important information. Use `:::note`, `:::tip`, `:::info`, `:::warning`, or `:::danger`, and close the block with `:::`.
- **Code blocks** support syntax highlighting. Add the language after the opening backticks, such as `bash` or `yaml`.
- **Tabs** show alternatives side by side. Import `Tabs` from `@theme/Tabs` and `TabItem` from `@theme/TabItem`.
- **Links** to other docs use relative paths to the file, such as `[Actions](../alerts/actions.md)`.

Look at an existing page for examples of each.

## Move or rename a page

A new file name changes the page URL. If you move or rename a page, say so in your pull request so that maintainers can handle redirects from the old URL.

## Open a pull request

OpsiMate docs follow the standard GitHub fork and pull request flow:

1. Fork the [OpsiMate/documentation](https://github.com/OpsiMate/documentation) repository.
2. Create a branch for your change, such as `docs/silences-guide`.
3. Commit your changes. Use a short, conventional message, such as `docs(alerts): add silences guide`.
4. Push the branch to your fork and open a pull request against `main`.
5. Describe what changed and why, and link the related issue if one exists.

## Review

OpsiMate documentation maintainers review your pull request for clarity, accuracy, and consistency with the [Style Guide](style-guide.md). Automated reviews can also leave comments. After approval, the maintainers merge your changes and they appear on the docs site.