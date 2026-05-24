import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import session from "express-session";
import { env } from "./config/env.js";
import { authRoutes } from "./routes/authRoutes.js";
import { githubRoutes } from "./routes/githubRoutes.js";
import { postRoutes } from "./routes/postRoutes.js";

const app = express();

app.use(
  cors({
    credentials: true,
    origin: env.clientOrigin,
  }),
);
app.use(express.json());
app.use(
  session({
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
    },
    name: "commit_to_blog.sid",
    resave: false,
    saveUninitialized: false,
    secret: env.sessionSecret,
  }),
);

app.get("/api/health", (_request, response) => {
  response.json({ ok: true });
});

app.use("/api/auth", authRoutes);
app.use("/api/github", githubRoutes);
app.use("/api/posts", postRoutes);

const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({ message: "Internal server error." });
};

app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`Server listening on http://localhost:${env.port}`);
});
