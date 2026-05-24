export type PostStatus = "draft" | "published";

export type Post = {
  id: string;
  branch: string;
  commitShas: string[];
  content: string;
  createdAt: string;
  excerpt: string;
  image: string;
  pullRequestNumber?: number;
  repoFullName: string;
  status: PostStatus;
  title: string;
  updatedAt: string;
  userId: number;
};

export type CreatePostRequestBody = {
  branch: string;
  commitShas?: string[];
  content: string;
  excerpt?: string;
  image?: string;
  pullRequestNumber?: number;
  repoFullName: string;
  status?: PostStatus;
  title: string;
};
