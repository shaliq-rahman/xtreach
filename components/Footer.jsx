export default function Footer() {
  return (
<footer className="f-footer footer" id="contact">
<div className="f-glow" aria-hidden="true">
</div>
<div className="f-word footer-word" data-text="XTREACH" aria-hidden="true">
XTREACH
</div>
<div className="f-top">
<div className="f-top-l">
<span className="t-ms c-dark">
READY TO GO FURTHER?
</span>
<h2 className="t-h1 c-strong split-reveal">
Let's build
<br />
something bold.
</h2>
</div>
<div className="f-top-r reveal-up">
<a href="/contact" className="f-btn button">
<span>
START YOUR PROJECT
</span>
<span className="a">
⟶
</span>
</a>
<p className="f-mail t-bl">
<span className="c-muted">
Or email us at
</span>
{' '}
<a href="mailto:hello@xtreach.com" className="c-strong">
<span className="scramble" data-text="hello@xtreach.com">
</span>
</a>
</p>
</div>
</div>
<div className="f-bottom t-b c-dark">
<div>
<span>
© 
<span id="year">
2026
</span>
 xtreach
</span>
<a href="#">
Privacy policy
</a>
</div>
<div>
<a href="#">
<span className="scramble" data-text="Dribbble.">
</span>
</a>
<a href="#">
<span className="scramble" data-text="LinkedIn.">
</span>
</a>
<a href="#">
<span className="scramble" data-text="Instagram.">
</span>
</a>
</div>
</div>
</footer>
  );
}
