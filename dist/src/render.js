export function renderResults(result, config) {
    if (config.json) {
        renderJson(result);
        return;
    }
    renderTable(result, config);
}
function renderJson(result) {
    const output = {
        merged: result.merged.map(formatBranchForJson),
        gone: result.gone.map(formatBranchForJson),
        stale: result.stale.map(formatBranchForJson),
    };
    console.log(JSON.stringify(output, null, 2));
}
function formatBranchForJson(branch) {
    return {
        name: branch.name,
        upstream: branch.upstream,
        ahead: branch.ahead,
        behind: branch.behind,
        lastCommitDate: branch.lastCommitDate.toISOString(),
        lastCommitAuthor: branch.lastCommitAuthor,
        lastCommitSubject: branch.lastCommitSubject,
        isProtected: branch.isProtected,
    };
}
function renderTable(result, config) {
    let branches = [];
    let title = "";
    if (config.merged) {
        branches = result.merged;
        title = `Branches merged into ${config.base}`;
    }
    else if (config.gone) {
        branches = result.gone;
        title = "Branches with gone upstream";
    }
    else if (config.staleDays !== undefined) {
        branches = result.stale;
        title = `Branches stale for more than ${config.staleDays} days`;
    }
    else {
        // Show all categories
        console.log(formatTitle("Analysis Results"));
        if (result.merged.length > 0) {
            console.log(formatTitle(`Merged into ${config.base} (${result.merged.length})`));
            renderBranchTable(result.merged);
            console.log();
        }
        if (result.gone.length > 0) {
            console.log(formatTitle(`Gone upstream (${result.gone.length})`));
            renderBranchTable(result.gone);
            console.log();
        }
        if (result.stale.length > 0) {
            console.log(formatTitle(`Stale branches (${result.stale.length})`));
            renderBranchTable(result.stale);
            console.log();
        }
        if (result.merged.length === 0 &&
            result.gone.length === 0 &&
            result.stale.length === 0) {
            console.log("No branches found matching criteria.");
        }
        return;
    }
    if (branches.length === 0) {
        console.log(`No branches found: ${title.toLowerCase()}`);
        return;
    }
    console.log(formatTitle(`${title} (${branches.length})`));
    renderBranchTable(branches);
}
function renderBranchTable(branches) {
    if (branches.length === 0)
        return;
    // Calculate column widths
    const nameWidth = Math.max(6, Math.max(...branches.map((b) => b.name.length)));
    const authorWidth = Math.max(8, Math.max(...branches.map((b) => b.lastCommitAuthor.length)));
    const subjectWidth = Math.max(12, Math.max(...branches.map((b) => truncateString(b.lastCommitSubject, 50).length)));
    // Header
    console.log(padRight("Branch", nameWidth) +
        " | " +
        padRight("Author", authorWidth) +
        " | " +
        padRight("Last Commit", 12) +
        " | " +
        padRight("Subject", subjectWidth) +
        " | " +
        "Protected");
    console.log("-".repeat(nameWidth + authorWidth + subjectWidth + 12 + 15));
    // Rows
    for (const branch of branches) {
        const dateStr = formatDate(branch.lastCommitDate);
        const subject = truncateString(branch.lastCommitSubject, 50);
        const protectedStr = branch.isProtected ? "Yes" : "No";
        console.log(padRight(branch.name, nameWidth) +
            " | " +
            padRight(branch.lastCommitAuthor, authorWidth) +
            " | " +
            padRight(dateStr, 12) +
            " | " +
            padRight(subject, subjectWidth) +
            " | " +
            protectedStr);
    }
}
function formatTitle(title) {
    return `\n=== ${title} ===`;
}
function formatDate(date) {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0)
        return "today";
    if (diffDays === 1)
        return "1 day ago";
    if (diffDays < 30)
        return `${diffDays} days ago`;
    if (diffDays < 365)
        return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
}
function padRight(str, width) {
    return str + " ".repeat(Math.max(0, width - str.length));
}
function truncateString(str, maxLength) {
    if (str.length <= maxLength)
        return str;
    return str.substring(0, maxLength - 3) + "...";
}
//# sourceMappingURL=render.js.map