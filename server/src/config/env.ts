import "dotenv/config";

export const env = {
  clientOrigin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
  clientRedirectUrl: process.env.CLIENT_REDIRECT_URL ?? "http://localhost:5173/my-blog/draft",
  githubCallbackUrl:
    process.env.GITHUB_CALLBACK_URL ?? "http://localhost:4000/api/auth/github/callback",
  githubClientId: process.env.GITHUB_CLIENT_ID ?? "",
  githubClientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
  port: Number(process.env.PORT ?? 4000),
  sessionSecret: process.env.SESSION_SECRET ?? "dev-session-secret",
};

export function assertGithubOAuthConfig() {
  if (!env.githubClientId || !env.githubClientSecret) {
    throw new Error("GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET are required for GitHub OAuth.");
  }
}
