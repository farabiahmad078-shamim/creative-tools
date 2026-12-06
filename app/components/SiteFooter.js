export default function SiteFooter() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <div className="footer-brand">
          <img
            className="brand-logo-horizontal footer-logo"
            src="/creative-tools-logo-horizontal.png"
            alt="Creative Tools লোগো"
            width={1200}
            height={300}
          />
          <span>
            Developed by Shamim Ahmad. Plugins, presets &amp; tools for
            editors.
          </span>
        </div>
        <a
          className="fb-link"
          href="https://www.facebook.com/profile.php?id=100055946050027"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Shamim Ahmad on Facebook"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M13.5 21.9v-7.8h2.6l.4-3h-3V9.1c0-.9.3-1.6 1.6-1.6h1.5V4.8c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 4v2.4H7.9v3h2.6v7.8h3z" />
          </svg>
        </a>
        <div>
          <a href="/#plugins">Plugins</a>
          <a href="/plugins/creative-shelf">Creative Shelf</a>
          <a href="/install-guide">Install Guide</a>
          <a href="/user-guide">User Guide</a>
          <a href="/plugins/creative-shelf#faq">FAQ</a>
        </div>
      </div>
    </footer>
  );
}
