# Two Agents, One Repo

The sample repo for the Memro Hack Hour at Magicball Hack Summit (12 Dec 2026).
A tiny shop library: a cart with prices in cents.

**The exercises are here:
[EXERCISES.md on the `checks` branch](https://github.com/memrohq/memro-hackhour/blob/checks/EXERCISES.md).**
Keep that page open in your browser. They aren't in this branch because your
agents read the repo, and the exercises would give the game away.

## Before you start

You need git, Node 18 or newer, and Claude Code or Codex CLI (both is best).

```bash
git clone https://github.com/memrohq/memro-hackhour && cd memro-hackhour
npm test                       # the base tests pass
npx memro-cli@latest init      # adds Memro's hooks to every agent tool it finds, no account
```

Restart your agent tools after `init`. In Codex, run `/hooks` once and trust
Memro's hook.

After each exercise, `npm run check <n>` says how it went.
