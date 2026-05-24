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

export async function githubPaginatedRequest<T>(
  path: string,
  { accessToken, query }: GitHubRequestOptions,
) {
  const perPage = Number(query?.get("per_page") ?? 100);
  const results: T[] = [];
  let page = 1;

  while (true) {
    const pageQuery = new URLSearchParams(query);
    pageQuery.set("per_page", String(perPage));
    pageQuery.set("page", String(page));

    const pageResults = await githubRequest<T[]>(path, {
      accessToken,
      query: pageQuery,
    });

    results.push(...pageResults);

    if (pageResults.length < perPage) {
      break;
    }

    page += 1;
  }

  return results;
}
