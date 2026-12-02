/**
 * Standard 404 page for unknown routes, including the retired `/pricing` URL.
 * The root layout still supplies the shared navbar and footer.
 *
 * @returns The not-found page.
 */
export default function NotFound() {
  return (
    <section className="vy-section">
      <div className="vy-container">
        <p className="vy-eyebrow">404</p>
        <h1 className="vy-h1">Page not found</h1>
        <p className="vy-lede">
          This page does not exist. It may have been moved or removed. Use the links below to find
          your way back.
        </p>
        <div className="vy-button-group">
          <a className="vy-button vy-button-primary" href="/">
            Go home
          </a>
          <a className="vy-button vy-button-secondary" href="/docs">
            Read the docs
          </a>
        </div>
      </div>
    </section>
  );
}
