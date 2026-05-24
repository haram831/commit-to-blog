import { CircleUserRound } from "lucide-react";
import raceConditionImage from "./assets/race-condition.jpg";
import codeRefactorImage from "./assets/code-refactor.jpg";

type BlogNavItem = {
  label: string;
  active?: boolean;
};

type BlogPostCard = {
  branch: string;
  date: string;
  title: string;
  image: string;
  excerpt: string;
};

const navItems: BlogNavItem[] = [
  { label: "My blog", active: true },
  { label: "Draft" },
  { label: "Setting" },
];

const posts: BlogPostCard[] = [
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

function MenuMark() {
  return (
    <span className="myblog-menu-mark" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

function MyBlogHeader() {
  return (
    <header className="myblog-header">
      <div className="myblog-brand">
        <MenuMark />
        <span className="myblog-brand-title">Smart blog</span>
      </div>

      <nav className="myblog-nav" aria-label="Blog sections">
        {navItems.map((item) => (
          <button
            className={item.active ? "myblog-nav-item is-active" : "myblog-nav-item"}
            type="button"
            key={item.label}
            aria-current={item.active ? "page" : undefined}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <button className="myblog-profile-button" type="button" aria-label="Profile">
        <CircleUserRound size={50} strokeWidth={2.5} aria-hidden="true" />
      </button>
    </header>
  );
}

function BlogPostCard({ branch, date, title, image, excerpt }: BlogPostCard) {
  return (
    <article className="myblog-post-card">
      <div className="myblog-post-meta">
        <span className="myblog-branch">{branch}</span>
        <time dateTime={date.replaceAll(".", "-")}>{date}</time>
      </div>
      <h2>{title}</h2>
      <img className="myblog-post-image" src={image} alt="" loading="lazy" />
      <p>{excerpt}</p>
    </article>
  );
}

export function MyBlogPage() {
  return (
    <main className="myblog-page">
      <MyBlogHeader />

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
