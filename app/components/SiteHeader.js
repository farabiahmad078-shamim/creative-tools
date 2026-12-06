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
        <nav className="nav-links" aria-label="মূল নেভিগেশন">
          <a href="/">হোম</a>
          <a href="/#plugins">প্লাগইন</a>
          <a href="/user-guide">ব্যবহারের গাইড</a>
          <a href="/install-guide">ইনস্টল</a>
          <a href="/plugins/creative-shelf#faq">জিজ্ঞাসা</a>
        </nav>
      </div>
    </header>
  );
}
