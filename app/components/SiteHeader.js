export default function SiteHeader() {
  return (
    <header className="nav">
      <div className="wrap nav-inner">
        <a className="brand" href="/" aria-label="Creative Tools — হোম">
          <img
            className="brand-logo-horizontal"
            src="/creative-tools-logo-horizontal.png"
            alt="Creative Tools"
            width={1200}
            height={300}
          />
        </a>
        <nav className="nav-links" aria-label="Main navigation">
          <a href="/">Home</a>
          <a href="/#plugins">Plugins</a>
          <a href="/user-guide">User Guide</a>
          <a href="/install-guide">Install</a>
          <a href="/plugins/creative-shelf#faq">FAQ</a>
        </nav>
      </div>
    </header>
  );
}
