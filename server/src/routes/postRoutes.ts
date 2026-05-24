import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middlewares/requireAuth.js";
import { createPost, listPosts } from "../repositories/postRepository.js";

const createPostSchema = z.object({
  branch: z.string().min(1),
  commitShas: z.array(z.string()).optional(),
  content: z.string().min(1),
  excerpt: z.string().optional(),
  image: z.string().optional(),
  pullRequestNumber: z.number().int().positive().optional(),
  repoFullName: z.string().min(1),
  status: z.enum(["draft", "published"]).optional(),
  title: z.string().min(1),
});

export const postRoutes = Router();

postRoutes.use(requireAuth);

postRoutes.get("/", (request, response) => {
  const status = request.query.status === "published" ? "published" : request.query.status === "draft" ? "draft" : undefined;
  const posts = listPosts(request.session.githubUser!.id, status);

  response.json({ posts });
});

postRoutes.post("/", (request, response) => {
  const body = createPostSchema.parse(request.body);
  const post = createPost(request.session.githubUser!.id, body);

  response.status(201).json({ post });
});
