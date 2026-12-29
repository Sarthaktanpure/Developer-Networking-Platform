export default function NotFoundPage() {
  return (
    <section className="not-found">
      <p className="eyebrow">404 · Page not found</p>
      <h1>That page isn’t here.</h1>
      <p className="muted">
        The link may be out of date, or the page may have moved.
      </p>
      <a className="button button-primary" href="/">
        Go to home
      </a>
    </section>
  );
}

