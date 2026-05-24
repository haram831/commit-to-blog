import raceConditionImage from "./assets/race-condition.jpg";
import codeRefactorImage from "./assets/code-refactor.jpg";
import { BlogPostCard, MyBlogHeader } from "./components";
import type { BlogNavItem, BlogPostCardProps } from "./components";

const navItems: BlogNavItem[] = [
  { label: "My blog", active: true, to: "/my-blog", end: true },
  { label: "Draft", to: "/my-blog/draft" },
  { label: "Setting" },
];

const posts: BlogPostCardProps[] = [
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

export function MyBlogPage() {
  return (
    <main className="myblog-page">
      <MyBlogHeader navItems={navItems} />

      <section className="myblog-intro" aria-labelledby="myblog-title">
        <h1 id="myblog-title">인삿말</h1>
        <p>부가 설명</p>
      </section>

      <section className="myblog-post-grid" aria-label="Published posts">
        {posts.map((post) => (
          <BlogPostCard key={`${post.branch}-${post.title}`} {...post} />
        ))}
      </section>
    </main>
  );
}
