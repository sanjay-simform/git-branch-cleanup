import * as readline from "readline";
import { deleteBranch, deleteRemoteBranch } from "./git.js";
export async function confirmAndDelete(branches, config) {
    const deletableBranches = branches.filter((branch) => !branch.isProtected);
    if (deletableBranches.length === 0) {
        console.log("No branches available for deletion (all are protected).");
        return;
    }
    const protectedCount = branches.length - deletableBranches.length;
    if (protectedCount > 0) {
        console.log(`Skipping ${protectedCount} protected branch(es).`);
    }
    console.log(`\nAbout to delete ${deletableBranches.length} branch(es):`);
    for (const branch of deletableBranches) {
        console.log(`  - ${branch.name}`);
    }
    if (config.remote) {
        console.log("\nRemote tracking references will also be deleted.");
    }
    if (config.force) {
        console.log("\nUsing force delete (-D flag).");
    }
    const confirmed = await promptConfirmation(`\nProceed with deletion? (y/N): `);
    if (!confirmed) {
        console.log("Deletion cancelled.");
        return;
    }
    console.log("\nDeleting branches...");
    for (const branch of deletableBranches) {
        try {
            deleteBranch(branch.name, config.force);
            console.log(`✓ Deleted local branch: ${branch.name}`);
            if (config.remote && branch.upstream) {
                try {
                    // Extract remote name from upstream (e.g., "origin/feature" -> "origin")
                    const remoteName = branch.upstream.split("/")[0];
                    deleteRemoteBranch(branch.name, remoteName);
                    console.log(`✓ Deleted remote branch: ${branch.upstream}`);
                }
                catch (error) {
                    console.log(`⚠ Failed to delete remote branch ${branch.upstream}: ${error}`);
                }
            }
        }
        catch (error) {
            console.log(`✗ Failed to delete local branch ${branch.name}: ${error}`);
        }
    }
    console.log(`\nDeleted ${deletableBranches.length} branch(es).`);
}
function promptConfirmation(message) {
    return new Promise((resolve) => {
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout,
        });
        rl.question(message, (answer) => {
            rl.close();
            resolve(answer.toLowerCase().trim() === "y" ||
                answer.toLowerCase().trim() === "yes");
        });
    });
}
//# sourceMappingURL=delete.js.map