import { MyBlogHeader } from "./components";
import type { BlogNavItem } from "./types";

const navItems: BlogNavItem[] = [
  { label: "My blog", active: true, to: "/my-blog", end: true },
  { label: "Draft", to: "/my-blog/draft" },
  { label: "Setting" },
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
        <article className="myblog-post-card myblog-empty-post-card">
          <h2>아직 발행된 글이 없습니다.</h2>
          <p>Draft에서 GitHub 활동을 바탕으로 블로그 초안을 만들고 발행해보세요.</p>
        </article>
      </section>
    </main>
  );
}
