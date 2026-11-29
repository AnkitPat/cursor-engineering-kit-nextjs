# Optional integrations

The kit is complete without extra products. Skip this page in the team walkthrough unless someone asks how to plug in GitHub, Sanity, or a spec kit. For adoption steps, see [adopting.md](adopting.md).

These notes cover plugging in **spec-driven planning** and **CMS/MCP tools** without putting secrets in the repo.

## MCP template

1. Copy `.cursor/mcp.json.example` to `.cursor/mcp.json` in the **target app** (not required in this kit repo).
2. Keep every secret as `${env:NAME}`. Do not paste tokens, and do not add `"envFile": ".env"` — `.env` is blocked by hooks and `.cursorignore`.
3. Export the named variables in your shell or Cursor environment, then reload Cursor and enable the server under **Settings → MCP**.

The example file includes optional `github` and `sanity` stdio servers. Delete any server you do not use. The example is the only MCP file the installer copies; it will not overwrite a real `mcp.json` unless that path exists in a profile (it does not).

## OpenSpec (optional)

[OpenSpec](https://github.com/Fission-AI/OpenSpec) (and similar spec kits) can sit **in front of** `/plan` and `task-slicer`:

- Keep human-readable specs in the app repo (`openspec/` or `docs/specs/`).
- Point `/plan` at the spec: inspect it, list exact file changes, wait for approval — the command already requires that stop.
- Use `task-slicer` to turn an approved spec into ~30-minute implementation tasks.

Nothing in cursor-engineering-kit depends on OpenSpec. Do not add always-apply rules that dump the entire spec into every chat; link the spec from `/plan` or a skill so it stays lazy.

## Sanity (optional)

If the target app uses Sanity:

- Use the `sanity` block in `mcp.json.example` with `SANITY_PROJECT_ID`, `SANITY_DATASET`, and `SANITY_API_TOKEN` as env interpolations.
- Prefer a **viewer** or narrowly scoped token. Never commit the token or a `.env` with the token.
- Schema, GROQ, and Studio work stay in the app repo. This kit only supplies the Cursor-side MCP stub.

The same pattern works for other HTTP/stdio MCP servers: add a server key, interpolate env, keep the file out of screenshots and READMEs that would leak values.

## What not to wire

- Do not install ECC, Claude Code plugins, or extra Node dependencies to use this kit.
- Do not commit `.cursor/mcp.json` with real credentials.
- Do not weaken `00-core-safety` or the blocker hook to “make MCP work.”
