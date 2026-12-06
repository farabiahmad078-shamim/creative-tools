export default function SiteFooter({ showGuides = false }) {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <div className="footer-col footer-brand">
          <img
            className="brand-logo-horizontal footer-logo"
            src="/creative-tools-logo-horizontal.png"
            alt="Creative Tools"
            width={1200}
            height={300}
          />
          <p>
            <b style={{ color: "var(--text)" }}>Creative Tools</b> —
            Developed by Shamim Ahmad. Plugins, presets &amp; tools for
            editors.
          </p>
        </div>
        <div className="footer-col">
          <h3>Explore</h3>
          <nav className="footer-nav" aria-label="Footer navigation">
            <a href="/">Home</a>
            <a href="/#plugins">Plugins</a>
            <a href="/#how">How it works</a>
            <a href="/#faq">FAQ</a>
          </nav>
          {showGuides && (
            <>
              <h3 className="footer-subhead">Creative Shelf</h3>
              <nav className="footer-nav" aria-label="Creative Shelf guides">
                <a href="/install-guide">Install Guide</a>
                <a href="/user-guide">User Guide</a>
              </nav>
            </>
          )}
        </div>
        <div className="footer-col">
          <h3>Contact</h3>
          <ul className="footer-contact">
            <li>
              <a href="mailto:shamimahmad.assdi@gmail.com">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-10 6L2 7" />
                </svg>
                shamimahmad.assdi@gmail.com
              </a>
            </li>
            <li>
              <a href="tel:+8801612574235">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                +880 1612-574235
              </a>
            </li>
            <li>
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
                Shamim Ahmad on Facebook
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
