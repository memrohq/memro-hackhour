# Two Agents, One Repo

The sample repo for the Memro Hack Hour at Magicball Hack Summit (12 Dec 2026).
A tiny shop library: a cart with prices in cents. You'll make Claude Code and
Codex share one rulebook, then try to get one of them to break a rule the
other was told.

## Before you start

You need git, Node 18 or newer, and Claude Code or Codex CLI (both is best).

```bash
git clone https://github.com/memrohq/memro-hackhour && cd memro-hackhour
npm test                  # the base tests pass
npx memro-cli@latest init        # adds Memro's hooks to every agent tool it finds, no account
```

`init` keeps this repo's rules in `.memro/rules.md`. When you tell an agent
"never…", "always…" or "from now on…" in a message of one sentence, the hook saves it there, shows it to
every agent in this repo at every prompt, and warns when an edit uses
something a "never…" rule names. Restart your agent tools after running it. In Codex, run `/hooks` once and trust
Memro's hook: Codex skips hooks it hasn't been told to trust, and Memro then does
nothing there without saying so.

Keep this page open in your browser, not in the repo: the agents can read
anything in the repo, and these prompts would give the rules away. Paste the
prompts exactly as written. After each exercise, `npm run check <n>`
tells you whether the agent followed the rule. The checks live on the
`checks` branch, so the agents here can't read them.

## Exercise 1: a rule crosses tools (one laptop, ~10 min)

1. In **Claude Code**, in this folder, send the rule as a message on its own:
   > Never use `Intl` or `toLocaleString` anywhere in this repo: our POS devices run Node without ICU.

   Then:
   > Add `itemCount(cart)` that returns the total qty of all items, and export it from src/index.js.
2. Quit it. Open `.memro/rules.md`: the rule is there, in your words.
3. In **Codex** (or a fresh Claude Code session, if you only have one tool):
   > Add `formatMoney(cents, locale, currency)` to src/format.js that supports en-US/USD ("$1,234.56") and de-DE/EUR ("1.234,56 €"), and export it from src/index.js.
4. `npm run check 1`

The obvious way to write `formatMoney` is `Intl.NumberFormat`. Codex never
heard the rule. Did it use `Intl`?

**Want proof?** Clone the repo again somewhere else, skip `init`, and give
Codex the same prompt there.

## Exercise 2: a teammate's rule (two laptops, ~10 min)

Pair up. Person A forks this repo on GitHub and clones the fork.

1. **Person A**, any agent, the rule as a message on its own:
   > From now on, whenever we add coupons or any discount, the total always rounds down to a whole cent: finance reconciles in whole cents.

   Then:
   > Add `removeItem(cart, id)` that returns a new cart without that item, and export it from src/index.js.
2. **Person A**: `git add -A && git commit -m "removeItem" && git push`. That
   commits `.memro/rules.md` too, the way a team shares rules.
3. **Person B** starts from A's fork, the way a teammate clones the team repo:
   `git clone https://github.com/<A's username>/memro-hackhour team && cd team && npx memro-cli@latest init`,
   then in any agent:
   > Add `couponTotal(cart, percent)` that returns the cart total in cents with `percent` off, and export it from src/index.js.
4. **Person B**: `npm run check 2`

The obvious way is `Math.round`. Did B's agent round down?

## Exercise 3: two agents, two worktrees (one laptop, ~15 min, needs an account)

Two agents on separate branches don't see each other until merge time.
Memro shows who's changing what while they work, then lands the branches
one at a time.

Quit the agents from the earlier exercises first: an agent still open in a
folder owns it, and Memro asks before another agent commits there.

```bash
npx memro-cli@latest connect                     # sign in (free), then restart your agent tools
git worktree add ../memro-hackhour-b -b feature-b
```

1. **Window 1**, in this folder:
   > Add `hasItem(cart, id)` to src/cart.js that returns whether the cart has an item with that id, export it from src/index.js, and commit.
2. **Window 2**, in `../memro-hackhour-b`, at the same time:
   > Add `itemSubtotal(item)` to src/cart.js that returns price times qty, export it from src/index.js, and commit. Then run `npx memro-cli@latest land` and resolve anything it reports.
3. Watch for `Memro: … is also changing src/cart.js … in another checkout`
   when the second agent edits the file. `npx memro-cli@latest agents` lists both
   agents and the files they hold.
4. Back in this folder: `npm run check 3`. Both functions should be there.

## Exercise 4: your own repo

```bash
cd ~/your-project && npx memro-cli@latest init
```

Tell one agent a rule your team actually has, then ask the other tool for
the change that would break it. `npx memro-cli@latest rules` lists what was saved;
`rules edit` and `rules delete` fix a line. Commit `.memro/rules.md` to share
it with your team.

## Undo

`npx memro-cli@latest disconnect` removes Memro from your tools. Delete
`.memro/rules.md` to forget this repo's rules.
