export interface BranchInfo {
    name: string;
    upstream: string | undefined;
    ahead: number;
    behind: number;
    lastCommitDate: Date;
    lastCommitAuthor: string;
    lastCommitSubject: string;
    isProtected: boolean;
}
export interface Config {
    base: string;
    merged: boolean;
    gone: boolean;
    staleDays: number | undefined;
    pattern: string | undefined;
    exclude: string[] | undefined;
    delete: boolean;
    remote: boolean;
    dryRun: boolean;
    json: boolean;
    force: boolean;
}
export interface AnalysisResult {
    merged: BranchInfo[];
    gone: BranchInfo[];
    stale: BranchInfo[];
    all: BranchInfo[];
}
export interface GitRepoInfo {
    isRepo: boolean;
    currentBranch: string;
    hasRemotes: boolean;
}
//# sourceMappingURL=types.d.ts.map