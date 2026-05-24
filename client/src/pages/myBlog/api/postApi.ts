import type { BlogPost } from "../types";

export type CreatePostInput = {
  branch: string;
  commitShas: string[];
  content: string;
  excerpt: string;
  image?: string;
  pullRequestNumber?: number;
  repoFullName: string;
  status: "draft" | "published";
  title: string;
};

async function requestJson<T>(url: string, init?: RequestInit) {
  const response = await fetch(url, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
    ...init,
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function createPost(input: CreatePostInput) {
  const data = await requestJson<{ post: BlogPost }>("/api/posts", {
    body: JSON.stringify(input),
    method: "POST",
  });

  return data.post;
}

export async function getPosts(status?: "draft" | "published") {
  const query = status ? `?status=${status}` : "";
  const data = await requestJson<{ posts: BlogPost[] }>(`/api/posts${query}`);

  return data.posts;
}
