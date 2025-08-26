#!/usr/bin/env node
import { discoverRepo, listBranches } from "./git.js";
import { analyzeBranches } from "./analyze.js";
import { renderResults } from "./render.js";
import { confirmAndDelete } from "./delete.js";
function parseArgs(argv) {
    const args = argv.slice(2); // Remove 'node' and script name
    const config = {
        base: "main",
        merged: false,
        gone: false,
        staleDays: undefined,
        pattern: undefined,
        exclude: undefined,
        delete: false,
        remote: false,
        dryRun: true,
        json: false,
        force: false,
    };
    for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        switch (arg) {
            case "--help":
            case "-h":
                return null; // Show help
            case "--base":
                if (i + 1 >= args.length) {
                    throw new Error("--base requires a branch name");
                }
                config.base = args[++i];
                break;
            case "--merged":
                config.merged = true;
                break;
            case "--gone":
                config.gone = true;
                break;
            case "--stale-days":
                if (i + 1 >= args.length) {
                    throw new Error("--stale-days requires a number");
                }
                const days = parseInt(args[++i]);
                if (isNaN(days) || days < 0) {
                    throw new Error("--stale-days must be a positive number");
                }
                config.staleDays = days;
                break;
            case "--pattern":
                if (i + 1 >= args.length) {
                    throw new Error("--pattern requires a glob pattern");
                }
                config.pattern = args[++i];
                break;
            case "--exclude":
                if (i + 1 >= args.length) {
                    throw new Error("--exclude requires comma-separated patterns");
                }
                config.exclude = args[++i].split(",").map((p) => p.trim());
                break;
            case "--delete":
                config.delete = true;
                config.dryRun = false;
                break;
            case "--remote":
                config.remote = true;
                break;
            case "--dry-run":
                config.dryRun = true;
                break;
            case "--json":
                config.json = true;
                break;
            case "--force":
                config.force = true;
                break;
            default:
                throw new Error(`Unknown argument: ${arg}`);
        }
    }
    // If no specific analysis flags are provided, show all types with a default stale threshold
    if (!config.merged && !config.gone && config.staleDays === undefined) {
        config.merged = true;
        config.gone = true;
        config.staleDays = 30; // Default stale threshold
    }
    return config;
}
function printHelp() {
    console.log(`
Git Branch Cleanup Wizard (gbc)

USAGE:
  gbc [OPTIONS]

OPTIONS:
  --base <branch>        Base branch for comparisons (default: main)
  --merged               List branches merged into base branch
  --gone                 List branches whose upstream is gone
  --stale-days <N>       List branches with last commit older than N days
  --pattern "<glob>"     Include only branches matching pattern
  --exclude "<patterns>" Exclude branches matching comma-separated patterns
  --delete               Delete selected branches (requires confirmation)
  --remote               Also delete remote tracking refs (with --delete)
  --dry-run              Show what would be deleted without deleting
  --json                 Output results in JSON format
  --force                Use force delete (-D) for local branches
  --help, -h             Show this help

EXAMPLES:
  gbc --merged                                    # List branches merged into main
  gbc --merged --delete                           # Delete merged branches
  gbc --gone --delete --remote                    # Delete branches with gone upstream + remotes
  gbc --stale-days 30 --pattern "feature/*"      # List stale feature branches
  gbc --merged --exclude "release/*,hotfix/*"    # List merged branches except releases
  gbc --json                                      # Output as JSON

PROTECTED BRANCHES:
  The following branches are never deleted: main, master, develop, dev, release/*, hotfix/*
`);
}
async function main() {
    try {
        // Parse command line arguments
        const parsed = parseArgs(process.argv);
        if (parsed === null) {
            printHelp();
            process.exit(0);
            return; // This will never execute but helps TypeScript
        }
        const config = parsed;
        // Check if we're in a git repository
        const repoInfo = discoverRepo();
        if (!repoInfo.isRepo) {
            console.error("Error: Not a git repository");
            process.exit(2);
        }
        if (!config.json) {
            console.log(`Current branch: ${repoInfo.currentBranch}`);
            console.log(`Base branch: ${config.base}`);
            if (config.dryRun && config.delete) {
                console.log("DRY RUN: No branches will be deleted");
            }
            console.log();
        }
        // List all branches
        const branches = listBranches();
        // Analyze branches based on config
        const result = analyzeBranches(branches, config);
        // Render results
        renderResults(result, config);
        // Handle deletion if requested
        if (config.delete && !config.dryRun) {
            const branchesToDelete = [
                ...result.merged,
                ...result.gone,
                ...result.stale,
            ];
            if (branchesToDelete.length > 0) {
                await confirmAndDelete(branchesToDelete, config);
            }
            else {
                console.log("No branches selected for deletion.");
            }
        }
    }
    catch (error) {
        console.error(`Error: ${error}`);
        console.error("Use --help for usage information.");
        process.exit(1);
    }
}
// Only run main if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
    main().catch((error) => {
        console.error(`Unexpected error: ${error}`);
        process.exit(1);
    });
}
//# sourceMappingURL=cli.js.map