# repo-context-pack

Generate a concise `LLM_CONTEXT.md` for a local repository so coding agents and LLM chats can start with the right project map.

## Why

AI coding tools work better when they know the repository shape, useful commands, important files, and local guardrails. This CLI creates a small context pack without copying secrets, dependencies, build output, or large files.

## Install

```bash
npm install
npm run build
```

After publishing to npm, the intended usage is:

```bash
npx repo-context-pack --root .
```

## Usage

Generate `LLM_CONTEXT.md` in the current repository:

```bash
node dist/cli.js
```

Scan another repository:

```bash
node dist/cli.js --root /path/to/repo
```

Print to stdout instead of writing a file:

```bash
node dist/cli.js --stdout
```

Choose a different output filename:

```bash
node dist/cli.js --output AGENT_CONTEXT.md
```

## What It Detects

- Package manager: `pnpm`, `yarn`, or `npm`
- Languages: TypeScript/JavaScript, Java, Python, Go, Rust
- Useful commands from `package.json`, `Makefile`, `pom.xml`, `pyproject.toml`, `go.mod`, and `Cargo.toml`
- Key files such as `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, and common project manifests
- Repository file tree with file sizes

## Safety Defaults

The scanner skips:

- `.env` files
- private key files
- `.git`
- `node_modules`
- build output such as `dist`, `build`, `target`, `.next`
- coverage output
- files larger than 200 KB by default

## Development

```bash
npm test
npm run build
node dist/cli.js --help
node dist/cli.js --root . --stdout
```

## License

Apache-2.0
