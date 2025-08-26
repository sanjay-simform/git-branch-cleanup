import { test, describe } from "node:test";
import { strict as assert } from "node:assert";
import { execSync } from "child_process";
import { mkdtempSync, rmSync } from "fs";
import { join } from "path";
import { tmpdir } from "os";
import { isProtectedBranch, discoverRepo } from "../src/git.js";
describe("Git Branch Cleanup Wizard", () => {
    test("isProtectedBranch should identify protected branches", () => {
        assert.equal(isProtectedBranch("main"), true);
        assert.equal(isProtectedBranch("master"), true);
        assert.equal(isProtectedBranch("develop"), true);
        assert.equal(isProtectedBranch("dev"), true);
        assert.equal(isProtectedBranch("release/v1.0"), true);
        assert.equal(isProtectedBranch("hotfix/urgent"), true);
        assert.equal(isProtectedBranch("feature/login"), false);
        assert.equal(isProtectedBranch("bugfix/issue-123"), false);
    });
    test("discoverRepo should detect git repository", () => {
        // Test in current directory (should be a git repo for development)
        const repoInfo = discoverRepo();
        assert.equal(typeof repoInfo.isRepo, "boolean");
        assert.equal(typeof repoInfo.currentBranch, "string");
        assert.equal(typeof repoInfo.hasRemotes, "boolean");
    });
    test("discoverRepo should handle non-git directory", () => {
        const originalCwd = process.cwd();
        let tempDir;
        try {
            // Create a temporary directory that's not a git repo
            tempDir = mkdtempSync(join(tmpdir(), "gbc-test-"));
            process.chdir(tempDir);
            const repoInfo = discoverRepo();
            assert.equal(repoInfo.isRepo, false);
            assert.equal(repoInfo.currentBranch, "");
            assert.equal(repoInfo.hasRemotes, false);
        }
        finally {
            process.chdir(originalCwd);
            if (tempDir) {
                rmSync(tempDir, { recursive: true, force: true });
            }
        }
    });
    describe("Integration tests with temporary git repo", () => {
        let tempDir;
        const originalCwd = process.cwd();
        function setupTestRepo() {
            tempDir = mkdtempSync(join(tmpdir(), "gbc-test-git-"));
            process.chdir(tempDir);
            // Initialize git repo
            execSync("git init", { stdio: "pipe" });
            execSync('git config user.name "Test User"', { stdio: "pipe" });
            execSync('git config user.email "test@example.com"', { stdio: "pipe" });
            // Create initial commit
            execSync('echo "# Test" > README.md', { stdio: "pipe" });
            execSync("git add README.md", { stdio: "pipe" });
            execSync('git commit -m "Initial commit"', { stdio: "pipe" });
            execSync("git branch -M main", { stdio: "pipe" });
        }
        function teardownTestRepo() {
            process.chdir(originalCwd);
            if (tempDir) {
                rmSync(tempDir, { recursive: true, force: true });
            }
        }
        test("should detect git repo and list branches", () => {
            setupTestRepo();
            try {
                const repoInfo = discoverRepo();
                assert.equal(repoInfo.isRepo, true);
                assert.equal(repoInfo.currentBranch, "main");
                // Create test branches
                execSync("git checkout -b feature/test", { stdio: "pipe" });
                execSync('echo "test" > test.txt && git add test.txt && git commit -m "Test feature"', { stdio: "pipe" });
                execSync("git checkout main", { stdio: "pipe" });
                execSync("git merge feature/test --no-ff", { stdio: "pipe" });
                // The feature branch should now be merged
                execSync("git merge-base --is-ancestor feature/test main", {
                    stdio: "pipe",
                });
                // If this doesn't throw, the branch is merged
            }
            finally {
                teardownTestRepo();
            }
        });
    });
});
//# sourceMappingURL=basic.test.js.map