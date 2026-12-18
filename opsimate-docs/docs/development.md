---
sidebar_position: 10
---

# Local Development

Learn how to set up and run the OpsiMate project locally for development.

## Prerequisites

- **Node.js** 26 (the version OpsiMate's CI and Docker images use)
- **pnpm** 9 (run `corepack enable` to get the version pinned in `package.json`)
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

### 4. Start client and server

```bash
pnpm run dev
```

The Client will be available at `http://localhost:8080`
The Server will be available at `http://localhost:3001`. Its API reference is at `http://localhost:3001/api/docs/`; see [API reference](getting-started/api-reference.md).

## Development Commands

- `pnpm run test` - Run test suite
- `pnpm run lint` - Check code quality
