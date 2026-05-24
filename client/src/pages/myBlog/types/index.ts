import type { ReactNode } from "react";

export type BlogPostStatus = "published" | "draft";

export type BlogPost = {
  id: string;
  branch: string;
  commitShas?: string[];
  content?: string;
  createdAt?: string;
  date?: string;
  title: string;
  image?: string;
  excerpt: string;
  pullRequestNumber?: number;
  repoFullName?: string;
  status: BlogPostStatus;
  updatedAt?: string;
};

export type BlogPostCardProps = {
  additionalElement?: ReactNode;
  branch: string;
  date: string;
  excerpt: string;
  image: string;
  title: string;
};

export type CommitSummary = {
  id: string;
  title: string;
  author: string;
  date: string;
  branch: string;
  selected?: boolean;
};

export type DraftPost = BlogPost & {
  status: "draft";
  sourceCommits?: CommitSummary[];
};

export type RepositoryBranch = {
  name: string;
  repositoryName: string;
};

export type BlogPostComposerState = {
  repositoryName: string;
  selectedBranch: string;
  selectedCommitIds: string[];
  content: string;
};

export type BlogNavItem = {
  label: string;
  active?: boolean;
  to?: string;
  end?: boolean;
};

export type GitHubRepository = {
  defaultBranch: string;
  fullName: string;
  htmlUrl: string;
  id: number;
  name: string;
  owner: string;
  private: boolean;
  updatedAt: string;
};

export type GitHubBranch = {
  commitSha: string;
  name: string;
};

export type GitHubCommit = {
  author: string;
  date: string;
  htmlUrl: string;
  message: string;
  sha: string;
  title: string;
};

export type GitHubPullRequest = {
  author: string;
  baseBranch: string;
  body: string;
  headBranch: string;
  htmlUrl: string;
  number: number;
  state: string;
  title: string;
  updatedAt: string;
};
