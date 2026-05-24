import type { CreatePostRequestBody, Post, PostStatus } from "../types/post.js";

const posts = new Map<string, Post>();

export function createPost(userId: number, body: CreatePostRequestBody) {
  const now = new Date().toISOString();
  const post: Post = {
    branch: body.branch,
    commitShas: body.commitShas ?? [],
    content: body.content,
    createdAt: now,
    excerpt: body.excerpt ?? body.content.slice(0, 140),
    id: crypto.randomUUID(),
    image: body.image ?? "",
    pullRequestNumber: body.pullRequestNumber,
    repoFullName: body.repoFullName,
    status: body.status ?? "draft",
    title: body.title,
    updatedAt: now,
    userId,
  };

  posts.set(post.id, post);

  return post;
}

export function listPosts(userId: number, status?: PostStatus) {
  return [...posts.values()]
    .filter((post) => post.userId === userId)
    .filter((post) => (status ? post.status === status : true))
    .sort((first, second) => Date.parse(second.updatedAt) - Date.parse(first.updatedAt));
}
