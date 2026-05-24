import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Search, Sparkles } from "lucide-react";
import {
  getGitHubBranches,
  getGitHubCommits,
  getGitHubPullRequests,
  getGitHubRepositories,
} from "../api/githubApi";
import { createPost } from "../api/postApi";
import type { GitHubBranch, GitHubCommit, GitHubPullRequest, GitHubRepository } from "../types";

type BlogPostComposerProps = {
  onSaved?: () => void;
};

function getDraftTitle(content: string, selectedRepository: GitHubRepository | null) {
  const heading = content
    .split("\n")
    .map((line) => line.trim())
    .find((line) => line.startsWith("# "));

  return heading?.replace(/^#\s+/, "") || `${selectedRepository?.name ?? "GitHub"} 변경 사항 정리`;
}

function getDraftExcerpt(content: string) {
  return content
    .replace(/^#+\s+/gm, "")
    .replace(/[-*]\s+/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 140);
}

export function BlogPostComposer({ onSaved }: BlogPostComposerProps) {
  const [branches, setBranches] = useState<GitHubBranch[]>([]);
  const [commits, setCommits] = useState<GitHubCommit[]>([]);
  const [draftContent, setDraftContent] = useState("");
  const [isBranchOpen, setIsBranchOpen] = useState(false);
  const [isRepoOpen, setIsRepoOpen] = useState(false);
  const [pullRequests, setPullRequests] = useState<GitHubPullRequest[]>([]);
  const [repositories, setRepositories] = useState<GitHubRepository[]>([]);
  const [repositoryQuery, setRepositoryQuery] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedCommitShas, setSelectedCommitShas] = useState<string[]>([]);
  const [selectedPullNumber, setSelectedPullNumber] = useState<number | null>(null);
  const [selectedRepository, setSelectedRepository] = useState<GitHubRepository | null>(null);
  const [isSaving, setIsSaving] = useState(false);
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

  const selectedCommits = useMemo(
    () => commits.filter((commit) => selectedCommitShas.includes(commit.sha)),
    [commits, selectedCommitShas],
  );

  const selectedPullRequest = useMemo(
    () => pullRequests.find((pullRequest) => pullRequest.number === selectedPullNumber) ?? null,
    [pullRequests, selectedPullNumber],
  );

  const blogDraft = useMemo(() => {
    if (!selectedRepository) {
      return "저장소를 선택하면 GitHub의 PR 내용과 커밋 내용을 바탕으로 초안 정보가 표시됩니다.";
    }

    const lines = [
      `# ${selectedRepository.name} 변경 사항 정리`,
      "",
      `저장소: ${selectedRepository.fullName}`,
      `브랜치: ${selectedBranch || selectedRepository.defaultBranch}`,
      "",
    ];

    if (selectedPullRequest) {
      lines.push(
        "## 선택한 PR",
        `#${selectedPullRequest.number} ${selectedPullRequest.title}`,
        `작성자: ${selectedPullRequest.author}`,
        `브랜치: ${selectedPullRequest.headBranch} -> ${selectedPullRequest.baseBranch}`,
      );

      if (selectedPullRequest.body.trim()) {
        lines.push("", selectedPullRequest.body.trim());
      }

      lines.push("");
    } else if (pullRequests.length > 0) {
      lines.push(
        "## 최근 PR",
        ...pullRequests
          .slice(0, 3)
          .map((pullRequest) => `- #${pullRequest.number} ${pullRequest.title} (${pullRequest.author})`),
        "",
      );
    }

    if (selectedCommits.length > 0) {
      lines.push(
        "## 선택한 커밋",
        ...selectedCommits.map(
          (commit) =>
            `- ${commit.title} (${commit.author}, ${commit.date.slice(0, 10)}, ${commit.sha.slice(0, 7)})`,
        ),
        "",
      );
    } else if (commits.length > 0) {
      lines.push(
        "## 최근 커밋",
        ...commits
          .slice(0, 5)
          .map(
            (commit) =>
              `- ${commit.title} (${commit.author}, ${commit.date.slice(0, 10)}, ${commit.sha.slice(0, 7)})`,
          ),
        "",
      );
    }

    lines.push("## 블로그 초안", "위 GitHub 활동을 바탕으로 변경 배경, 구현 내용, 영향 범위를 정리하세요.");

    return lines.join("\n");
  }, [commits, pullRequests, selectedBranch, selectedCommits, selectedPullRequest, selectedRepository]);

  useEffect(() => {
    setDraftContent(blogDraft);
  }, [blogDraft]);

  useEffect(() => {
    let isMounted = true;

    getGitHubRepositories()
      .then((nextRepositories) => {
        if (!isMounted) {
          return;
        }

        setRepositories(nextRepositories);
        setStatusMessage(nextRepositories.length > 0 ? "" : "가져올 수 있는 저장소가 없습니다.");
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

    setBranches([]);
    setCommits([]);
    setPullRequests([]);
    setSelectedBranch("");
    setSelectedCommitShas([]);
    setSelectedPullNumber(null);

    Promise.all([
      getGitHubBranches(selectedRepository.owner, selectedRepository.name),
      getGitHubPullRequests(selectedRepository.owner, selectedRepository.name, "all"),
    ])
      .then(([nextBranches, nextPullRequests]) => {
        if (!isMounted) {
          return;
        }

        setBranches(nextBranches);
        setPullRequests(nextPullRequests);
        setSelectedBranch(selectedRepository.defaultBranch || nextBranches[0]?.name || "");
        setSelectedPullNumber(nextPullRequests[0]?.number ?? null);
      })
      .catch(() => {
        if (isMounted) {
          setStatusMessage("브랜치 또는 PR 목록을 불러오지 못했습니다.");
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

    setCommits([]);
    setSelectedCommitShas([]);

    getGitHubCommits(selectedRepository.owner, selectedRepository.name, selectedBranch)
      .then((nextCommits) => {
        if (isMounted) {
          setCommits(nextCommits);
          setSelectedCommitShas(nextCommits[0] ? [nextCommits[0].sha] : []);
        }
      })
      .catch(() => {
        if (isMounted) {
          setStatusMessage("커밋 목록을 불러오지 못했습니다.");
        }
      });

    return () => {
      isMounted = false;
    };
  }, [selectedBranch, selectedRepository]);

  const handleSaveDraft = async () => {
    if (!selectedRepository) {
      setStatusMessage("저장할 저장소를 먼저 선택하세요.");
      return;
    }

    setIsSaving(true);
    setStatusMessage("");

    try {
      await createPost({
        branch: selectedBranch || selectedRepository.defaultBranch,
        commitShas: selectedCommitShas,
        content: draftContent,
        excerpt: getDraftExcerpt(draftContent),
        pullRequestNumber: selectedPullNumber ?? undefined,
        repoFullName: selectedRepository.fullName,
        status: "draft",
        title: getDraftTitle(draftContent, selectedRepository),
      });
      setStatusMessage("블로그 초안을 저장했습니다.");
      onSaved?.();
    } catch {
      setStatusMessage("블로그 초안을 저장하지 못했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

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
                {branches.length > 0 ? (
                  branches.map((branch) => (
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
                  ))
                ) : (
                  <span className="myblog-empty-state">저장소를 먼저 선택하세요.</span>
                )}
              </div>
            ) : null}
          </div>
        </label>

        <div className="myblog-pr-section">
          <h2>최근 PR</h2>
          <div className="myblog-pr-list">
            {pullRequests.length > 0 ? (
              pullRequests.slice(0, 5).map((pullRequest) => (
                <button
                  className={
                    pullRequest.number === selectedPullNumber
                      ? "myblog-pr-card is-selected"
                      : "myblog-pr-card"
                  }
                  type="button"
                  key={pullRequest.number}
                  onClick={() => setSelectedPullNumber(pullRequest.number)}
                >
                  <strong>
                    #{pullRequest.number} {pullRequest.title}
                  </strong>
                  <span>
                    {pullRequest.author} - {pullRequest.updatedAt.slice(0, 10)}
                  </span>
                </button>
              ))
            ) : (
              <p className="myblog-empty-state">선택한 저장소의 PR이 없습니다.</p>
            )}
          </div>
        </div>

        <div className="myblog-commit-section">
          <h2>최근 커밋</h2>
          <div className="myblog-commit-list">
            {commits.length > 0 ? (
              commits.map((commit) => (
                <label className="myblog-commit-row" key={commit.sha}>
                  <input
                    type="checkbox"
                    checked={selectedCommitShas.includes(commit.sha)}
                    onChange={(event) => {
                      setSelectedCommitShas((current) =>
                        event.target.checked
                          ? [...current, commit.sha]
                          : current.filter((sha) => sha !== commit.sha),
                      );
                    }}
                  />
                  <span className="myblog-commit-card">
                    <strong>{commit.title}</strong>
                    <span>
                      {commit.author} - {commit.date.slice(0, 10)}
                    </span>
                  </span>
                </label>
              ))
            ) : (
              <p className="myblog-empty-state">선택한 브랜치의 커밋이 없습니다.</p>
            )}
          </div>
        </div>
      </div>

      <div className="myblog-composer-preview">
        <div className="myblog-composer-actions">
          <button className="myblog-summary-button" type="button">
            <Sparkles size={25} strokeWidth={2.2} aria-hidden="true" />
            요약 생성
          </button>
          <button
            className="myblog-save-button"
            type="button"
            disabled={isSaving}
            onClick={handleSaveDraft}
          >
            {isSaving ? "저장 중" : "저장하기"}
          </button>
        </div>

        <textarea
          className="myblog-summary-panel"
          aria-label="Blog post content"
          value={draftContent}
          onChange={(event) => setDraftContent(event.target.value)}
        />
      </div>
    </section>
  );
}
