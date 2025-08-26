import { BranchInfo, GitRepoInfo } from "./types.js";
export declare function isProtectedBranch(branchName: string): boolean;
export declare function discoverRepo(): GitRepoInfo;
export declare function listBranches(): BranchInfo[];
export declare function isUpstreamGone(branchName: string): boolean;
export declare function isMergedIntoBranch(branchName: string, baseBranch: string): boolean;
export declare function deleteBranch(branchName: string, force?: boolean): void;
export declare function deleteRemoteBranch(branchName: string, remoteName?: string): void;
//# sourceMappingURL=git.d.ts.map