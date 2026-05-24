export type BlogPostCardProps = {
  branch: string;
  date: string;
  title: string;
  image: string;
  excerpt: string;
};

export function BlogPostCard({ branch, date, title, image, excerpt }: BlogPostCardProps) {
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
