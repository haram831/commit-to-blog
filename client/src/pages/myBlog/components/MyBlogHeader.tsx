import { CircleUserRound } from "lucide-react";

export type BlogNavItem = {
  label: string;
  active?: boolean;
};

type MyBlogHeaderProps = {
  navItems: BlogNavItem[];
};

function MenuMark() {
  return (
    <span className="myblog-menu-mark" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

export function MyBlogHeader({ navItems }: MyBlogHeaderProps) {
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
