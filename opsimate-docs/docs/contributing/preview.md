---
sidebar_position: 3
description: Build and preview the OpsiMate docs locally before opening a pull request.
---

# Preview Locally

OpsiMate docs are built with Docusaurus. As you write, you can preview your changes in your browser before you open a pull request.

:::note
This page covers the docs site. To run OpsiMate itself, see [Local Development](../development.md).
:::

## Before you begin

1. Install [Node.js](https://nodejs.org/) version 20 or later and [Git](https://git-scm.com/).
2. Fork the [OpsiMate/documentation](https://github.com/OpsiMate/documentation) repository, then clone your fork:

   ```bash
   git clone https://github.com/<your-username>/documentation.git
   cd documentation
   ```

## Run the site locally

1. From the repository root, install the dependencies.

   ```bash
   npm install
   ```

2. Start the development server.

   ```bash
   npm start
   ```

   The `npm run dev` command does the same thing.

3. Open [http://localhost:3000](http://localhost:3000). The page reloads when you save a change.

## Check your build

Before you open a pull request, build the site as it is published.

1. Build the site.

   ```bash
   npm run build
   ```

   The build fails if a link is broken or if the sidebar lists a page that does not exist.

2. Optional: Serve the built site to preview it.

   ```bash
   npm run serve --workspace=opsimate-docs
   ```

If the preview shows stale content, run `npm run clear --workspace=opsimate-docs` and start the server again.

## Use Docker

You can run the docs in a container instead.

1. From the repository root, build the image.

   ```bash
   docker build -t opsimate-docs .
   ```

2. Run the container.

   ```bash
   docker run -p 3000:3000 opsimate-docs
   ```

3. Open [http://localhost:3000](http://localhost:3000).

The container serves a snapshot of your files. After you change content, rebuild the image to see the change.