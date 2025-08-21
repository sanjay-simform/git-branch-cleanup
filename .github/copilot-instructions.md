local-only CLI called "gbc" (Git Branch Cleanup Wizard).

Goals:

- Analyze local git branches and suggest cleanups.
- No external APIs or cloud calls.
- Safe by default: dry-run first; never delete protected branches.
- Works on macOS/Linux/Windows with Node 18+.
- Minimal deps (stdlib only). Optional: chalk for color.

Core features:

- Discover local branches and metadata (upstream, ahead/behind, last commit date, author, subject).
- Flags:
  --base <branch> (default: main)
  --merged (list branches merged into base)
  --gone (list branches whose upstream is gone)
  --stale-days <N> (list branches with last commit older than N days)
  --pattern "<glob>" (include only)
  --exclude "<glob1,glob2>" (exclude)
  --delete (after confirmation, delete selected)
  --remote (also delete remote tracking refs; explicit opt-in)
  --dry-run (default true unless --delete is provided)
  --json (machine-readable output)
  --force (use -D for local delete; dangerous!)
- Protected branches (never delete): main, master, develop, dev, release/_, hotfix/_, HEAD.

Constraints:

- Use child_process to run git commands.
- No git state mutation unless --delete.
- Clear, colored table output; graceful on small terminals.
- 100% handles repos with/without remotes.

Deliverables:

- /src/cli.ts (arg parsing, orchestration)
- /src/git.ts (git wrappers)
- /src/analyze.ts (classification: merged/gone/stale)
- /src/render.ts (table + JSON)
- /src/delete.ts (deletion with safety checks)
- /src/types.ts (types)
- /tests/\*.test.ts (unit tests with a temp repo)
- package.json with bin: "gbc"
- README.md with examples
- MIT LICENSE

Acceptance tests (must pass):

1. In a temp repo with branches feature/a, feature/b merged into main, `gbc --merged` lists them; `gbc --merged --delete --dry-run` shows deletion plan; without --dry-run it deletes locally; remote only with --remote.
2. A branch with no upstream or upstream gone appears under --gone.
3. A branch older than --stale-days N is flagged.
4. Protected branches are never deleted, even with --force.
5. `--json` returns parseable JSON with the same data.
