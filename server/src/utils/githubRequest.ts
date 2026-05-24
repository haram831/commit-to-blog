const githubApiBaseUrl = "https://api.github.com";

type GitHubRequestOptions = {
  accessToken: string;
  query?: URLSearchParams;
};

export async function githubRequest<T>(path: string, { accessToken, query }: GitHubRequestOptions) {
  const url = new URL(`${githubApiBaseUrl}${path}`);

  if (query) {
    query.forEach((value, key) => {
      url.searchParams.set(key, value);
    });
  }

  const response = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${accessToken}`,
      "User-Agent": "commit-to-blog",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`GitHub API request failed: ${response.status} ${body}`);
  }

  return response.json() as Promise<T>;
}
