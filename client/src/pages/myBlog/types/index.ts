import type { ReactNode } from "react";

export type BlogPostStatus = "published" | "draft";

export type BlogPost = {
  id: string;
  branch: string;
  date: string;
  title: string;
  image: string;
  excerpt: string;
  content?: string;
  status: BlogPostStatus;
};

export type BlogPostCardProps = Pick<
  BlogPost,
  "branch" | "date" | "title" | "image" | "excerpt"
> & {
  additionalElement?: ReactNode;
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
