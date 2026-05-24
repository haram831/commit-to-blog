import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Search, Sparkles } from "lucide-react";
import { getGitHubBranches, getGitHubCommits, getGitHubRepositories } from "../api/githubApi";
import type { GitHubBranch, GitHubCommit, GitHubRepository } from "../types";

const fallbackCommits: GitHubCommit[] = [
  {
    author: "gaearon",
    date: "2023-10-29",
    htmlUrl: "",
    message: "Fix user login bug",
    sha: "fix-user-login-bug",
    title: "Fix user login bug",
  },
  {
    author: "octocat",
    date: "2023-10-28",
    htmlUrl: "",
    message: "Update README with setup instructions",
    sha: "update-readme-setup",
    title: "Update README with setup instructions",
  },
  {
    author: "torvalds",
    date: "2023-10-23",
    htmlUrl: "",
    message: "Refactor authentication module",
    sha: "refactor-authentication-module",
    title: "Refactor authentication module",
  },
];

const fallbackBranches: GitHubBranch[] = [
  { commitSha: "", name: "main" },
  { commitSha: "", name: "develop" },
  { commitSha: "", name: "feature/api-sync" },
];

export function BlogPostComposer() {
  const [branches, setBranches] = useState<GitHubBranch[]>(fallbackBranches);
  const [commits, setCommits] = useState<GitHubCommit[]>(fallbackCommits);
  const [isBranchOpen, setIsBranchOpen] = useState(false);
  const [isRepoOpen, setIsRepoOpen] = useState(false);
  const [repositories, setRepositories] = useState<GitHubRepository[]>([]);
  const [repositoryQuery, setRepositoryQuery] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedRepository, setSelectedRepository] = useState<GitHubRepository | null>(null);
  const [statusMessage, setStatusMessage] = useState("");

  const filteredRepositories = useMemo(() => {
    const query = repositoryQuery.trim().toLowerCase();

    if (!query) {
      return repositories.slice(0, 8);
    }

    return repositories
      .filter((repository) => repository.fullName.toLowerCase().includes(query))
      .slice(0, 8);
  }, [repositories, repositoryQuery]);

  useEffect(() => {
    let isMounted = true;

    getGitHubRepositories()
      .then((nextRepositories) => {
        if (!isMounted) {
          return;
        }

        setRepositories(nextRepositories);
        setStatusMessage("");
      })
      .catch(() => {
        if (isMounted) {
          setStatusMessage("GitHub 로그인 후 저장소 목록을 불러올 수 있습니다.");
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedRepository) {
      return;
    }

    let isMounted = true;

    getGitHubBranches(selectedRepository.owner, selectedRepository.name)
      .then((nextBranches) => {
        if (!isMounted) {
          return;
        }

        setBranches(nextBranches.length > 0 ? nextBranches : fallbackBranches);
        setSelectedBranch(selectedRepository.defaultBranch);
      })
      .catch(() => {
        if (isMounted) {
          setBranches(fallbackBranches);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [selectedRepository]);

  useEffect(() => {
    if (!selectedRepository || !selectedBranch) {
      return;
    }

    let isMounted = true;

    getGitHubCommits(selectedRepository.owner, selectedRepository.name, selectedBranch)
      .then((nextCommits) => {
        if (isMounted) {
          setCommits(nextCommits.length > 0 ? nextCommits : fallbackCommits);
        }
      })
      .catch(() => {
        if (isMounted) {
          setCommits(fallbackCommits);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [selectedBranch, selectedRepository]);

  return (
    <section className="myblog-composer" aria-label="Create blog post">
      <div className="myblog-composer-controls">
        <label className="myblog-composer-field">
          <span>저장소 검색</span>
          <div className="myblog-repo-search">
            <span className="myblog-composer-search">
              <Search size={30} strokeWidth={2} aria-hidden="true" />
              <input
                type="search"
                placeholder="Repository name..."
                value={repositoryQuery}
                onChange={(event) => {
                  setRepositoryQuery(event.target.value);
                  setIsRepoOpen(true);
                }}
                onFocus={() => setIsRepoOpen(true)}
              />
            </span>

            {isRepoOpen && filteredRepositories.length > 0 ? (
              <div className="myblog-repo-options" role="listbox" aria-label="Repositories">
                {filteredRepositories.map((repository) => (
                  <button
                    className="myblog-repo-option"
                    type="button"
                    role="option"
                    aria-selected={repository.fullName === selectedRepository?.fullName}
                    key={repository.id}
                    onClick={() => {
                      setSelectedRepository(repository);
                      setRepositoryQuery(repository.fullName);
                      setIsRepoOpen(false);
                    }}
                  >
                    <strong>{repository.fullName}</strong>
                    <span>{repository.private ? "Private" : "Public"}</span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          {statusMessage ? <span className="myblog-composer-status">{statusMessage}</span> : null}
        </label>

        <label className="myblog-composer-field">
          <span>브랜치 선택</span>
          <div className="myblog-branch-select">
            <button
              className={
                selectedBranch
                  ? "myblog-branch-select-trigger has-value"
                  : "myblog-branch-select-trigger"
              }
              type="button"
              aria-expanded={isBranchOpen}
              aria-haspopup="listbox"
              onClick={() => setIsBranchOpen((current) => !current)}
            >
              <span>{selectedBranch || "Branch name..."}</span>
              <ChevronDown size={30} strokeWidth={1.8} aria-hidden="true" />
            </button>

            {isBranchOpen ? (
              <div className="myblog-branch-options" role="listbox" aria-label="Branch">
                {branches.map((branch) => (
                  <button
                    className={
                      branch.name === selectedBranch
                        ? "myblog-branch-option is-selected"
                        : "myblog-branch-option"
                    }
                    type="button"
                    role="option"
                    aria-selected={branch.name === selectedBranch}
                    key={branch.name}
                    onClick={() => {
                      setSelectedBranch(branch.name);
                      setIsBranchOpen(false);
                    }}
                  >
                    {branch.name}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </label>

        <div className="myblog-commit-section">
          <h2>최근 커밋</h2>
          <div className="myblog-commit-list">
            {commits.map((commit, index) => (
              <label className="myblog-commit-row" key={commit.sha}>
                <input type="checkbox" defaultChecked={index === 0} />
                <span className="myblog-commit-card">
                  <strong>{commit.title}</strong>
                  <span>
                    {commit.author} - {commit.date.slice(0, 10)}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="myblog-composer-preview">
        <button className="myblog-summary-button" type="button">
          <Sparkles size={25} strokeWidth={2.2} aria-hidden="true" />
          요약 생성
        </button>

        <textarea
          className="myblog-summary-panel"
          aria-label="Blog post content"
          defaultValue={`이 업데이트는 사용자 로그인에 영향을 미치는 세션 타임아웃 문제를 서버 사이드 세션 관리 로직을 조정하여 해결합니다.

주요 변경 사항:
- 세션 만료 시간을 30분에서 2시간으로 연장
- Redis 세션 스토어의 연결 안정성 개선
- 비정상 종료 시 세션 데이터 무결성 체크 추가`}
        />
      </div>
    </section>
  );
}
