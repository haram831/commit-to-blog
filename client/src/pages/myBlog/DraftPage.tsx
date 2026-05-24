import { useState } from "react";
import { BlogPostComposer, MyBlogHeader } from "./components";
import type { BlogNavItem } from "./types";

const navItems: BlogNavItem[] = [
  { label: "My blog", to: "/my-blog", end: true },
  { label: "Draft", active: true, to: "/my-blog/draft" },
  { label: "Setting" },
];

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
            <article className="myblog-post-card myblog-empty-post-card">
              <h2>아직 임시 저장된 글이 없습니다.</h2>
              <p>GitHub 저장소, PR, 커밋을 선택해서 첫 블로그 초안을 생성해보세요.</p>
            </article>
          </section>
        </>
      )}
    </main>
  );
}
