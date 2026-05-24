import { useState } from "react";
import raceConditionImage from "./assets/race-condition.jpg";
import codeRefactorImage from "./assets/code-refactor.jpg";
import { BlogPostCard, BlogPostComposer, MyBlogHeader } from "./components";
import type { BlogNavItem, BlogPostCardProps } from "./components";

const navItems: BlogNavItem[] = [
  { label: "My blog", to: "/my-blog", end: true },
  { label: "Draft", active: true, to: "/my-blog/draft" },
  { label: "Setting" },
];

const draftPosts: BlogPostCardProps[] = [
  {
    branch: "feature/api-sync",
    date: "2024.05.21",
    title: "Fix: API Race Conditions",
    image: raceConditionImage,
    excerpt:
      "사용자 프로필 업데이트 시 발생하던 경합 상태(Race Condition)를 해결했습니다. 낙관적 업데이트(Optimistic Updates)를 적용하여 사용자 경험을 개...",
  },
  {
    branch: "main",
    date: "2024.05.21",
    title: "Refactoring Auth Module",
    image: codeRefactorImage,
    excerpt:
      "인증 모듈의 가독성을 높이기 위해 복잡한 로직을 서비스 레이어로 분리했습니다. 이번 리팩토링을 통해 단위 테스트 작성이 용이해졌으며...",
  },
  {
    branch: "develop",
    date: "2024.05.21",
    title: "Docs: Update Architecture",
    image: codeRefactorImage,
    excerpt:
      "전체 시스템 아키텍처 다이어그램을 최신화하고 마이크로 서비스 간 통신 프로토콜에 대한 명세를 추가했습니다.",
  },
];

function DraftActions() {
  return (
    <div className="myblog-draft-actions">
      <button className="myblog-draft-action myblog-draft-action-edit" type="button">
        Edit
      </button>
      <button className="myblog-draft-action myblog-draft-action-post" type="button">
        Post
      </button>
    </div>
  );
}

export function DraftPage() {
  const [isComposerOpen, setIsComposerOpen] = useState(false);

  return (
    <main className="myblog-page myblog-draft-page">
      <MyBlogHeader navItems={navItems} />

      {isComposerOpen ? (
        <BlogPostComposer />
      ) : (
        <>
          <section className="myblog-draft-toolbar" aria-labelledby="myblog-draft-title">
            <div>
              <h1 id="myblog-draft-title">임시 저장 글</h1>
              <p>AI가 생성한 초안과 백업된 커밋 로그 목록입니다.</p>
            </div>

            <button
              className="myblog-create-button"
              type="button"
              onClick={() => setIsComposerOpen(true)}
            >
              + 블로그 생성
            </button>
          </section>

          <section className="myblog-post-grid" aria-label="Draft posts">
            {draftPosts.map((post) => (
              <BlogPostCard
                additionalElement={<DraftActions />}
                key={`${post.branch}-${post.title}`}
                {...post}
              />
            ))}
          </section>
        </>
      )}
    </main>
  );
}
