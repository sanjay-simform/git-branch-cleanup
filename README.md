# Git Branch Cleanup Wizard (gbc)

A local-only CLI tool to analyze and clean up git branches safely and efficiently.

## Features

- 🔍 **Analyze branches**: Discover merged, stale, and orphaned branches
- 🛡️ **Safe by default**: Dry-run mode and protected branch detection
- 🗑️ **Smart cleanup**: Delete branches with confirmation prompts
- 📊 **Rich output**: Beautiful tables or JSON for scripting
- 🚀 **Fast**: Uses only Node.js stdlib for minimal dependencies

## Installation

```bash
npm install -g gbc
```

Or run directly with npx:

```bash
npx gbc --help
```

## Quick Start

```bash
# Show all branch analysis
gbc

# List branches merged into main
gbc --merged

# Delete merged branches (with confirmation)
gbc --merged --delete

# List branches with gone upstream
gbc --gone

# Find stale branches older than 30 days
gbc --stale-days 30

# Output as JSON for scripting
gbc --merged --json
```

## Usage

```
gbc [OPTIONS]
```

### Options

| Option                   | Description                                        |
| ------------------------ | -------------------------------------------------- |
| `--base <branch>`        | Base branch for comparisons (default: main)        |
| `--merged`               | List branches merged into base branch              |
| `--gone`                 | List branches whose upstream is gone               |
| `--stale-days <N>`       | List branches with last commit older than N days   |
| `--pattern "<glob>"`     | Include only branches matching pattern             |
| `--exclude "<patterns>"` | Exclude branches matching comma-separated patterns |
| `--delete`               | Delete selected branches (requires confirmation)   |
| `--remote`               | Also delete remote tracking refs (with --delete)   |
| `--dry-run`              | Show what would be deleted without deleting        |
| `--json`                 | Output results in JSON format                      |
| `--force`                | Use force delete (-D) for local branches           |
| `--help`, `-h`           | Show help                                          |

### Examples

```bash
# Basic analysis - shows merged, gone, and stale branches
gbc

# List all branches merged into main
gbc --merged

# Delete merged branches locally
gbc --merged --delete

# Delete merged branches including remotes
gbc --merged --delete --remote

# Find and delete branches with gone upstream
gbc --gone --delete --remote

# Clean up feature branches older than 30 days
gbc --stale-days 30 --pattern "feature/*" --delete

# Exclude certain branches from cleanup
gbc --merged --exclude "release/*,hotfix/*" --delete

# Get machine-readable output
gbc --merged --json

# Force delete (use -D flag) - be careful!
gbc --merged --delete --force

# Dry run to see what would be deleted
gbc --merged --delete --dry-run
```

## Protected Branches

The following branches are automatically protected and will never be deleted:

- `main`, `master`, `develop`, `dev`
- `release/*`, `hotfix/*`
- `HEAD`

## Requirements

- Node.js 18+
- Git repository
- Works on macOS, Linux, and Windows

## Development

```bash
# Clone the repository
git clone <your-repo>
cd gbc

# Install dependencies
npm install

# Build TypeScript
npm run build

# Run tests
npm test

# Development with watch mode
npm run dev
```

## License

MIT - see [LICENSE](LICENSE) file for details.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Ensure all tests pass
5. Submit a pull request

## Safety Features

- **Dry-run by default**: Unless `--delete` is specified, no changes are made
- **Protected branches**: Critical branches are never deleted
- **Confirmation prompts**: Interactive confirmation before deletion
- **Force flag required**: Dangerous operations require explicit `--force`
- **Granular control**: Choose exactly which types of branches to target

## Output Formats

### Table Output (default)

```
=== Branches merged into main (3) ===
Branch         | Author    | Last Commit | Subject           | Protected
feature/login  | john      | 5 days ago  | Add login form    | No
feature/ui     | jane      | 1 week ago  | Update styles     | No
old-feature    | bob       | 2 weeks ago | Legacy feature    | No
```

### JSON Output

```json
{
  "merged": [
    {
      "name": "feature/login",
      "upstream": "origin/feature/login",
      "ahead": 0,
      "behind": 0,
      "lastCommitDate": "2024-01-15T10:30:00.000Z",
      "lastCommitAuthor": "john",
      "lastCommitSubject": "Add login form",
      "isProtected": false
    }
  ],
  "gone": [],
  "stale": []
}
```
