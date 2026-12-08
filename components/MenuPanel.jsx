export default function MenuPanel() {
  return (
<>
<div className="menu-overlay" id="menuOverlay">
</div>
<div className="menu-panel" id="menuPanel" aria-hidden="true">
<div className="menu-panel-links">
<a href="/" className="fill-link">
<span className="fill-base">
Home
</span>
<span className="fill-top">
Home
</span>
</a>
<a href="/work" className="fill-link">
<span className="fill-base">
Work
</span>
<span className="fill-top">
Work
</span>
</a>
<a href="/case-study" className="fill-link">
<span className="fill-base">
Case study
</span>
<span className="fill-top">
Case study
</span>
</a>
<a href="/about" className="fill-link">
<span className="fill-base">
About
</span>
<span className="fill-top">
About
</span>
</a>
<a href="/contact" className="fill-link">
<span className="fill-base">
Let's Talk
</span>
<span className="fill-top">
Let's Talk
</span>
</a>
</div>
<div className="menu-panel-meta">
<div>
<p className="muted">
New projects
</p>
<a href="mailto:hello@xtreach.com">
<span className="scramble" data-text="hello@xtreach.com">
</span>
</a>
</div>
<div>
<p className="muted">
Socials (sample)
</p>
<div className="row-gap">
<a href="#">
<span className="scramble" data-text="LinkedIn">
</span>
</a>
<a href="#">
<span className="scramble" data-text="Dribbble">
</span>
</a>
<a href="#">
<span className="scramble" data-text="Instagram">
</span>
</a>
</div>
</div>
</div>
</div>
</>
  );
}
