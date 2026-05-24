import { useState } from "react";
import { ChevronDown, Search, Sparkles } from "lucide-react";
import type { CommitSummary } from "../types";

const recentCommits: CommitSummary[] = [
  {
    author: "gaearon",
    branch: "main",
    date: "2023-10-29",
    id: "fix-user-login-bug",
    selected: true,
    title: "Fix user login bug",
  },
  {
    author: "octocat",
    branch: "main",
    date: "2023-10-28",
    id: "update-readme-setup",
    selected: true,
    title: "Update README with setup instructions",
  },
  {
    author: "torvalds",
    branch: "develop",
    date: "2023-10-23",
    id: "refactor-authentication-module",
    selected: true,
    title: "Refactor authentication module",
  },
];

const branches = ["main", "develop", "feature/api-sync"];

export function BlogPostComposer() {
  const [isBranchOpen, setIsBranchOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState("");

  return (
    <section className="myblog-composer" aria-label="Create blog post">
      <div className="myblog-composer-controls">
        <label className="myblog-composer-field">
          <span>저장소 검색</span>
          <span className="myblog-composer-search">
            <Search size={30} strokeWidth={2} aria-hidden="true" />
            <input type="search" placeholder="Repository name..." />
          </span>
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
                      branch === selectedBranch
                        ? "myblog-branch-option is-selected"
                        : "myblog-branch-option"
                    }
                    type="button"
                    role="option"
                    aria-selected={branch === selectedBranch}
                    key={branch}
                    onClick={() => {
                      setSelectedBranch(branch);
                      setIsBranchOpen(false);
                    }}
                  >
                    {branch}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </label>

        <div className="myblog-commit-section">
          <h2>최근 커밋</h2>
          <div className="myblog-commit-list">
            {recentCommits.map((commit) => (
              <label className="myblog-commit-row" key={`${commit.author}-${commit.date}`}>
                <input type="checkbox" defaultChecked={commit.selected} />
                <span className="myblog-commit-card">
                  <strong>{commit.title}</strong>
                  <span>
                    {commit.author} - {commit.date}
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
