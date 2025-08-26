import { isMergedIntoBranch, isUpstreamGone } from "./git.js";
export function analyzeBranches(branches, config) {
    const merged = [];
    const gone = [];
    const stale = [];
    // Filter branches based on patterns
    let candidateBranches = branches.filter((branch) => {
        // Skip current branch and protected branches for deletion analysis
        if (branch.name === config.base)
            return false;
        // Apply include pattern
        if (config.pattern) {
            const regex = new RegExp(config.pattern.replace(/\*/g, ".*"));
            if (!regex.test(branch.name))
                return false;
        }
        // Apply exclude patterns
        if (config.exclude) {
            for (const excludePattern of config.exclude) {
                const regex = new RegExp(excludePattern.replace(/\*/g, ".*"));
                if (regex.test(branch.name))
                    return false;
            }
        }
        return true;
    });
    for (const branch of candidateBranches) {
        // Check if merged
        if (config.merged && isMergedIntoBranch(branch.name, config.base)) {
            merged.push(branch);
        }
        // Check if upstream is gone
        if (config.gone && branch.upstream && isUpstreamGone(branch.name)) {
            gone.push(branch);
        }
        // Check if stale
        if (config.staleDays !== undefined) {
            const daysSinceLastCommit = Math.floor((Date.now() - branch.lastCommitDate.getTime()) / (1000 * 60 * 60 * 24));
            if (daysSinceLastCommit > config.staleDays) {
                stale.push(branch);
            }
        }
    }
    return {
        merged,
        gone,
        stale,
        all: candidateBranches,
    };
}
//# sourceMappingURL=analyze.js.map