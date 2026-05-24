import "express-session";

declare module "express-session" {
  interface SessionData {
    githubAccessToken?: string;
    githubOAuthState?: string;
    githubUser?: {
      avatarUrl: string | null;
      githubProfileUrl: string;
      id: number;
      username: string;
    };
  }
}
