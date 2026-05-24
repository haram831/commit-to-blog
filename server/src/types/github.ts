export type GitHubUserResponse = {
  avatar_url: string | null;
  html_url: string;
  id: number;
  login: string;
};

export type GitHubRepositoryResponse = {
  default_branch: string;
  full_name: string;
  html_url: string;
  id: number;
  name: string;
  owner: {
    login: string;
  };
  private: boolean;
  updated_at: string;
};

export type GitHubBranchResponse = {
  name: string;
  commit: {
    sha: string;
  };
};

export type GitHubCommitResponse = {
  html_url: string;
  sha: string;
  commit: {
    author: {
      date: string;
      name: string;
    } | null;
    message: string;
  };
};

export type GitHubPullRequestResponse = {
  base: {
    ref: string;
  };
  body: string | null;
  head: {
    ref: string;
  };
  html_url: string;
  number: number;
  state: string;
  title: string;
  updated_at: string;
  user: {
    login: string;
  } | null;
};

export type GitHubPullRequestFileResponse = {
  additions: number;
  changes: number;
  deletions: number;
  filename: string;
  patch?: string;
  status: string;
};
