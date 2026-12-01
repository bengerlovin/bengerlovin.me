export type GithubCommitDataResult = {
    commitCount: number;
    commitData: {
        repo: string,
        commitData: any[],
    }[]
}