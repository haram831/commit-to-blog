import type { GitHubBranch, GitHubCommit, GitHubPullRequest, GitHubRepository } from "../types";

async function getJson<T>(url: string) {
  const response = await fetch(url, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function getGitHubRepositories() {
  const data = await getJson<{ repositories: GitHubRepository[] }>("/api/github/repos");
  return data.repositories;
}

export async function getGitHubBranches(owner: string, repo: string) {
  const data = await getJson<{ branches: GitHubBranch[] }>(
    `/api/github/repos/${owner}/${repo}/branches`,
  );
  return data.branches;
}

export async function getGitHubCommits(owner: string, repo: string, branch?: string) {
  const params = new URLSearchParams();

  if (branch) {
    params.set("sha", branch);
  }

  const query = params.toString();
  const data = await getJson<{ commits: GitHubCommit[] }>(
    `/api/github/repos/${owner}/${repo}/commits${query ? `?${query}` : ""}`,
  );
  return data.commits;
}

export async function getGitHubPullRequests(owner: string, repo: string, state = "open") {
  const data = await getJson<{ pullRequests: GitHubPullRequest[] }>(
    `/api/github/repos/${owner}/${repo}/pulls?state=${encodeURIComponent(state)}`,
  );
  return data.pullRequests;
}
