---
sidebar_position: 10
---

# Local Development

Learn how to set up and run the OpsiMate project locally for development.

## Prerequisites

- **Node.js** v22 or higher (the pre-commit hook needs 22.22.1+; CI runs 24, the Docker images 26)
- **pnpm** (the repo is a pnpm workspace; run `corepack enable` to get the version pinned in `package.json`)
- **Git**

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/OpsiMate/OpsiMate.git
cd OpsiMate
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Build the Project

```bash
pnpm run build
```

### 4. Start the client, server and worker

```bash
pnpm run dev
```

`pnpm run dev` starts three things: the client, the server and the background worker.

The Client will be available at `http://localhost:8080`
The Server will be available at `http://localhost:3001`. Its API reference is at `http://localhost:3001/api/docs/`; see [API reference](getting-started/api-reference.md).

## Development Commands

- `pnpm run test` - Run test suite
- `pnpm run lint` - Check code quality
- `pnpm run check` - Run the same format and lint checks as CI
- `pnpm run fix` - Fix formatting and auto-fixable lint issues
