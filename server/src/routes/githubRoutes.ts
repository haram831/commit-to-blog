import { Router } from "express";
import { requireAuth } from "../middlewares/requireAuth.js";
import type {
  GitHubBranchResponse,
  GitHubCommitResponse,
  GitHubPullRequestFileResponse,
  GitHubPullRequestResponse,
  GitHubRepositoryResponse,
} from "../types/github.js";
import { githubPaginatedRequest, githubRequest } from "../utils/githubRequest.js";

export const githubRoutes = Router();

githubRoutes.use(requireAuth);

githubRoutes.get("/repos", async (request, response, next) => {
  try {
    const repos = await githubPaginatedRequest<GitHubRepositoryResponse>("/user/repos", {
      accessToken: request.session.githubAccessToken!,
      query: new URLSearchParams({
        affiliation: "owner",
        per_page: "100",
        sort: "updated",
        visibility: "all",
      }),
    });

    response.json({
      repositories: repos.map((repo) => ({
        defaultBranch: repo.default_branch,
        fullName: repo.full_name,
        htmlUrl: repo.html_url,
        id: repo.id,
        name: repo.name,
        owner: repo.owner.login,
        private: repo.private,
        updatedAt: repo.updated_at,
      })),
    });
  } catch (error) {
    next(error);
  }
});

githubRoutes.get("/repos/:owner/:repo/branches", async (request, response, next) => {
  try {
    const branches = await githubPaginatedRequest<GitHubBranchResponse>(
      `/repos/${request.params.owner}/${request.params.repo}/branches`,
      {
        accessToken: request.session.githubAccessToken!,
        query: new URLSearchParams({ per_page: "100" }),
      },
    );

    response.json({
      branches: branches.map((branch) => ({
        commitSha: branch.commit.sha,
        name: branch.name,
      })),
    });
  } catch (error) {
    next(error);
  }
});

githubRoutes.get("/repos/:owner/:repo/commits", async (request, response, next) => {
  try {
    const query = new URLSearchParams({ per_page: "30" });
    const branchName = String(request.query.sha ?? "");

    if (branchName) {
      query.set("sha", branchName);
    }

    const commits = await githubRequest<GitHubCommitResponse[]>(
      `/repos/${request.params.owner}/${request.params.repo}/commits`,
      {
        accessToken: request.session.githubAccessToken!,
        query,
      },
    );

    response.json({
      commits: commits.map((commit) => ({
        author: commit.commit.author?.name ?? "unknown",
        date: commit.commit.author?.date ?? "",
        htmlUrl: commit.html_url,
        message: commit.commit.message,
        sha: commit.sha,
        title: commit.commit.message.split("\n")[0] ?? commit.sha,
      })),
    });
  } catch (error) {
    next(error);
  }
});

githubRoutes.get("/repos/:owner/:repo/pulls", async (request, response, next) => {
  try {
    const state = String(request.query.state ?? "open");
    const pulls = await githubPaginatedRequest<GitHubPullRequestResponse>(
      `/repos/${request.params.owner}/${request.params.repo}/pulls`,
      {
        accessToken: request.session.githubAccessToken!,
        query: new URLSearchParams({ per_page: "100", state }),
      },
    );

    response.json({
      pullRequests: pulls.map((pull) => ({
        author: pull.user?.login ?? "unknown",
        baseBranch: pull.base.ref,
        body: pull.body ?? "",
        headBranch: pull.head.ref,
        htmlUrl: pull.html_url,
        number: pull.number,
        state: pull.state,
        title: pull.title,
        updatedAt: pull.updated_at,
      })),
    });
  } catch (error) {
    next(error);
  }
});

githubRoutes.get("/repos/:owner/:repo/pulls/:pullNumber", async (request, response, next) => {
  try {
    const [pull, files] = await Promise.all([
      githubRequest<GitHubPullRequestResponse>(
        `/repos/${request.params.owner}/${request.params.repo}/pulls/${request.params.pullNumber}`,
        { accessToken: request.session.githubAccessToken! },
      ),
      githubRequest<GitHubPullRequestFileResponse[]>(
        `/repos/${request.params.owner}/${request.params.repo}/pulls/${request.params.pullNumber}/files`,
        {
          accessToken: request.session.githubAccessToken!,
          query: new URLSearchParams({ per_page: "100" }),
        },
      ),
    ]);

    response.json({
      pullRequest: {
        author: pull.user?.login ?? "unknown",
        baseBranch: pull.base.ref,
        body: pull.body ?? "",
        files: files.map((file) => ({
          additions: file.additions,
          changes: file.changes,
          deletions: file.deletions,
          filename: file.filename,
          patch: file.patch,
          status: file.status,
        })),
        headBranch: pull.head.ref,
        htmlUrl: pull.html_url,
        number: pull.number,
        state: pull.state,
        title: pull.title,
        updatedAt: pull.updated_at,
      },
    });
  } catch (error) {
    next(error);
  }
});
