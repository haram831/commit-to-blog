import { randomBytes } from "node:crypto";
import { Router } from "express";
import { assertGithubOAuthConfig, env } from "../config/env.js";
import type { GitHubUserResponse } from "../types/github.js";
import { githubRequest } from "../utils/githubRequest.js";

type GitHubTokenResponse = {
  access_token?: string;
  error?: string;
  error_description?: string;
};

export const authRoutes = Router();

authRoutes.get("/github", (request, response, next) => {
  try {
    assertGithubOAuthConfig();

    const state = randomBytes(24).toString("hex");
    request.session.githubOAuthState = state;

    const authorizeUrl = new URL("https://github.com/login/oauth/authorize");
    authorizeUrl.searchParams.set("client_id", env.githubClientId);
    authorizeUrl.searchParams.set("redirect_uri", env.githubCallbackUrl);
    authorizeUrl.searchParams.set("scope", "read:user user:email repo");
    authorizeUrl.searchParams.set("state", state);

    response.redirect(authorizeUrl.toString());
  } catch (error) {
    next(error);
  }
});

authRoutes.get("/github/callback", async (request, response, next) => {
  try {
    assertGithubOAuthConfig();

    const code = String(request.query.code ?? "");
    const state = String(request.query.state ?? "");

    if (!code || !state || state !== request.session.githubOAuthState) {
      response.status(400).json({ message: "Invalid GitHub OAuth callback." });
      return;
    }

    const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: env.githubClientId,
        client_secret: env.githubClientSecret,
        code,
        redirect_uri: env.githubCallbackUrl,
      }),
    });

    const tokenBody = (await tokenResponse.json()) as GitHubTokenResponse;

    if (!tokenResponse.ok || !tokenBody.access_token) {
      response.status(502).json({
        message: tokenBody.error_description ?? tokenBody.error ?? "GitHub token exchange failed.",
      });
      return;
    }

    const githubUser = await githubRequest<GitHubUserResponse>("/user", {
      accessToken: tokenBody.access_token,
    });

    request.session.githubAccessToken = tokenBody.access_token;
    request.session.githubOAuthState = undefined;
    request.session.githubUser = {
      avatarUrl: githubUser.avatar_url,
      githubProfileUrl: githubUser.html_url,
      id: githubUser.id,
      username: githubUser.login,
    };

    response.redirect(env.clientRedirectUrl);
  } catch (error) {
    next(error);
  }
});

authRoutes.get("/me", (request, response) => {
  response.json({ user: request.session.githubUser ?? null });
});

authRoutes.post("/logout", (request, response, next) => {
  request.session.destroy((error) => {
    if (error) {
      next(error);
      return;
    }

    response.clearCookie("connect.sid");
    response.status(204).send();
  });
});
