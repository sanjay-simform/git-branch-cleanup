import { execSync } from "child_process";
const PROTECTED_BRANCHES = ["main", "master", "develop", "dev", "HEAD"];
const PROTECTED_PATTERNS = [/^release\//, /^hotfix\//];
export function isProtectedBranch(branchName) {
    if (PROTECTED_BRANCHES.includes(branchName)) {
        return true;
    }
    return PROTECTED_PATTERNS.some((pattern) => pattern.test(branchName));
}
export function discoverRepo() {
    try {
        // Check if we're in a git repo
        execSync("git rev-parse --git-dir", { stdio: "pipe" });
        // Get current branch
        const currentBranch = execSync("git branch --show-current", {
            encoding: "utf8",
            stdio: "pipe",
        }).trim();
        // Check if repo has remotes
        let hasRemotes = false;
        try {
            const remotes = execSync("git remote", {
                encoding: "utf8",
                stdio: "pipe",
            }).trim();
            hasRemotes = remotes.length > 0;
        }
        catch {
            hasRemotes = false;
        }
        return {
            isRepo: true,
            currentBranch,
            hasRemotes,
        };
    }
    catch {
        return {
            isRepo: false,
            currentBranch: "",
            hasRemotes: false,
        };
    }
}
export function listBranches() {
    try {
        // Get all local branches with their info
        const branchOutput = execSync('git for-each-ref --format="%(refname:short)|%(upstream:short)|%(committerdate:iso8601)|%(authorname)|%(subject)" refs/heads/', { encoding: "utf8", stdio: "pipe" }).trim();
        if (!branchOutput) {
            return [];
        }
        const branches = [];
        const lines = branchOutput.split("\n");
        for (const line of lines) {
            if (!line.trim())
                continue;
            const parts = line.split("|");
            if (parts.length < 5)
                continue;
            const [name, upstream, dateStr, author, subject] = parts;
            // Calculate ahead-behind for branches with upstream
            let ahead = 0;
            let behind = 0;
            if (upstream && upstream.trim()) {
                try {
                    const aheadBehindOutput = execSync(`git rev-list --left-right --count ${name}...${upstream}`, { encoding: "utf8", stdio: "pipe" }).trim();
                    if (aheadBehindOutput) {
                        const [aheadStr, behindStr] = aheadBehindOutput.split("\t");
                        ahead = parseInt(aheadStr) || 0;
                        behind = parseInt(behindStr) || 0;
                    }
                }
                catch {
                    // If upstream doesn't exist, it's considered "gone"
                    ahead = 0;
                    behind = 0;
                }
            }
            branches.push({
                name,
                upstream: upstream || undefined,
                ahead,
                behind,
                lastCommitDate: new Date(dateStr),
                lastCommitAuthor: author,
                lastCommitSubject: subject,
                isProtected: isProtectedBranch(name),
            });
        }
        return branches;
    }
    catch (error) {
        throw new Error(`Failed to list branches: ${error}`);
    }
}
export function isUpstreamGone(branchName) {
    try {
        // Check if the upstream exists
        const upstream = execSync(`git rev-parse --abbrev-ref ${branchName}@{upstream}`, { encoding: "utf8", stdio: "pipe" }).trim();
        if (!upstream)
            return true;
        // Check if upstream commit exists
        execSync(`git rev-parse ${upstream}`, { stdio: "pipe" });
        return false;
    }
    catch {
        return true;
    }
}
export function isMergedIntoBranch(branchName, baseBranch) {
    try {
        execSync(`git merge-base --is-ancestor ${branchName} ${baseBranch}`, {
            stdio: "pipe",
        });
        return true;
    }
    catch {
        return false;
    }
}
export function deleteBranch(branchName, force = false) {
    const deleteFlag = force ? "-D" : "-d";
    execSync(`git branch ${deleteFlag} ${branchName}`, { stdio: "pipe" });
}
export function deleteRemoteBranch(branchName, remoteName = "origin") {
    execSync(`git push ${remoteName} --delete ${branchName}`, { stdio: "pipe" });
}
//# sourceMappingURL=git.js.map