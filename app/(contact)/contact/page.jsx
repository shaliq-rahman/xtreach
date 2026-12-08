export const metadata = {
  title: 'Contact — xtreach (sample site)',
  description: "Tell us what you're building. Sample contact page.",
};

export default function ContactPage() {
  return (
<>
<section className="f-sec f-dark ct">
<div className="f-glowtop" aria-hidden="true">
</div>
<div className="f-navspace">
</div>
<div className="row">
<div className="copy">
<span className="t-ms c-muted reveal-immediate" data-delay="1.1">
START A PROJECT
</span>
<h1 className="t-h1 c-strong reveal-immediate" data-delay="1.2">
Let's map out
<br />
the details.
</h1>
<p className="lede t-bl c-dark reveal-immediate" data-delay="1.45">
Whether it's a first app, a new website or a rebuild of a product that's outgrown itself, we'll give you an honest view on scope, timeline and cost. No sales pitch.
</p>
<div className="direct reveal-immediate" data-delay="1.6">
<a href="mailto:hello@xtreach.com" className="t-h4 c-strong">
<span className="scramble" data-text="hello@xtreach.com">
</span>
</a>
<p className="t-b c-muted">
+00 000 000 0000 · City, Country (sample)
</p>
</div>
</div>
<form className="cform reveal-up" id="contactForm" noValidate>
<div className="cf-fields">
<label className="cf">
<input name="name" type="text" autoComplete="name" placeholder=" " required />
<span>
Full name
</span>
<i className="cf-err">
Please tell us your name.
</i>
</label>
<label className="cf">
<input name="email" type="email" autoComplete="email" placeholder=" " required />
<span>
Email address
</span>
<i className="cf-err">
Please enter a valid email address.
</i>
</label>
<label className="cf">
<input name="company" type="text" autoComplete="organization" placeholder=" " />
<span>
Company
</span>
</label>
<div className="cf-row">
<label className="cf cf-select">
<select defaultValue="" name="need" required>
<option value="" disabled hidden>
</option>
<option>
Mobile app
</option>
<option>
Website
</option>
<option>
Web app
</option>
<option>
UI/UX design
</option>
<option>
App care 
&amp;
 support
</option>
<option>
Something else
</option>
</select>
<span>
What do you need?
</span>
<b className="chev">
⌄
</b>
<i className="cf-err">
Pick the closest option.
</i>
</label>
<label className="cf cf-select">
<select defaultValue="" name="budget">
<option value="" disabled hidden>
</option>
<option>
Under $10k
</option>
<option>
$10k – $25k
</option>
<option>
$25k – $50k
</option>
<option>
$50k – $100k
</option>
<option>
$100k+
</option>
<option>
Not sure yet
</option>
</select>
<span>
Estimated budget
</span>
<b className="chev">
⌄
</b>
</label>
</div>
<label className="cf cf-area">
<textarea name="message" rows="4" placeholder=" " required minlength="20">
</textarea>
<span>
What are you building?
</span>
<i className="cf-err">
A sentence or two (20+ characters) helps us reply properly.
</i>
</label>
<label className="cf-hp" aria-hidden="true">
Leave this empty
<input name="website" tabIndex="-1" autoComplete="off" />
</label>
</div>
<div className="cf-foot">
<button type="submit" className="cf-send cf-submit f-cta">
<span className="cf-label">
START A PROJECT
</span>
<span className="a">
⟶
</span>
</button>
<p className="t-b c-muted">
No spam. No hot air. We'll reply within 24 hours.
</p>
</div>
<p className="cf-privacy">
We use your details to reply and keep spam out. See our 
<a href="#">
privacy policy
</a>
.
</p>
<div className="cf-success" aria-live="polite" hidden>
<svg className="cf-check" viewBox="0 0 52 52">
<circle cx="26" cy="26" r="24" />
<path d="M15 27l7 7 15-16" />
</svg>
<h3 className="t-h3 c-strong">
Thanks, 
<span id="cfName">
there
</span>
. Message received.
</h3>
<p className="t-b c-dark">
We'll get back to you within 24 hours with next steps.
</p>
<p className="t-s c-muted">
Demo: this form isn't connected to an inbox yet, so nothing was actually sent.
</p>
<button type="button" className="f-cta cf-again">
<span>
SEND ANOTHER
</span>
</button>
</div>
</form>
</div>
</section>
<section className="f-sec f-dark ct-reach" id="ctReach">
<div className="ct-pin">
<p className="t-ms c-muted ct-reach-l">
Or reach us directly
</p>
<div className="ct-cardwrap">
<article className="ct-c ct-email">
<div>
<h3 className="t-h2">
Email us
</h3>
<p className="t-bl sub">
Say hello!
</p>
</div>
<a href="mailto:hello@xtreach.com" className="mail t-h4">
<span className="scramble" data-text="hello@xtreach.com">
</span>
</a>
</article>
<article className="ct-c ct-team">
<div className="ppl">
<div className="pp">
<div className="pph" aria-hidden="true">
</div>
<h3 className="t-h4">
Founder Name
</h3>
<p className="t-b r">
Co-Founder, Design 
&amp;
 Strategy (sample)
</p>
<a href="mailto:name@xtreach.com" className="t-b">
<span className="scramble" data-text="name@xtreach.com">
</span>
</a>
</div>
<div className="pp">
<div className="pph" aria-hidden="true">
</div>
<h3 className="t-h4">
Founder Name
</h3>
<p className="t-b r">
Co-Founder, Engineering (sample)
</p>
<a href="mailto:name@xtreach.com" className="t-b">
<span className="scramble" data-text="name@xtreach.com">
</span>
</a>
</div>
</div>
</article>
</div>
</div>
</section>
<section className="f-sec f-paper ct-where">
<div className="hd">
<span className="t-ms c-ink reveal-up">
WHERE WE ARE
</span>
<h2 className="t-h2 c-ink split-reveal">
Two time zones.
<br />
One standard.
</h2>
</div>
<div className="offices">
<div className="of reveal-up">
<div className="im">
<img src="/assets/img/studio-interior.jpg" alt="Head office (sample photo)" style={{ objectPosition: "50% 50%" }} loading="lazy" />
</div>
<div className="cd">
<h3 className="t-h4">
Head office
</h3>
<p className="t-b">
City, Country (sample)
</p>
</div>
</div>
<div className="of reveal-up">
<div className="im">
<img src="/assets/img/tablet-stand.jpg" alt={"Studio & support (sample photo)"} style={{ objectPosition: "50% 40%" }} loading="lazy" />
</div>
<div className="cd">
<h3 className="t-h4">
Studio 
&amp;
 support
</h3>
<p className="t-b">
City, Country (sample)
</p>
</div>
</div>
</div>
</section>
<section className="f-sec f-paper ct-faq">
<div className="hd">
<span className="t-ms c-ink reveal-up">
COMMON QUESTIONS
</span>
<h2 className="t-h2 c-ink split-reveal">
Things people ask
<br />
before they reach out
</h2>
</div>
<div className="faq">
<div className="fq open">
<button className="fq-b" type="button" aria-expanded="true">
<span className="t-h4">
How quickly can you start?
</span>
<i className="tg" aria-hidden="true">
</i>
</button>
<div className="fq-a">
<div>
<p className="t-b">
Usually within one to two weeks of agreeing the scope and signing. We don't keep a long waiting list, and if we take on your project it gets our full attention.
</p>
</div>
</div>
</div>
<div className="fq">
<button className="fq-b" type="button" aria-expanded="false">
<span className="t-h4">
Do you build both iOS and Android apps?
</span>
<i className="tg" aria-hidden="true">
</i>
</button>
<div className="fq-a">
<div>
<p className="t-b">
Yes. We build native apps in Swift and Kotlin, or one shared codebase in Flutter or React Native. We'll recommend what fits your product and budget.
</p>
</div>
</div>
</div>
<div className="fq">
<button className="fq-b" type="button" aria-expanded="false">
<span className="t-h4">
Do you take on small projects?
</span>
<i className="tg" aria-hidden="true">
</i>
</button>
<div className="fq-a">
<div>
<p className="t-b">
Yes. A first app or a focused website is a great place to start. We'll tell you honestly if a smaller scope will get you to market faster.
</p>
</div>
</div>
</div>
<div className="fq">
<button className="fq-b" type="button" aria-expanded="false">
<span className="t-h4">
What does a typical project look like?
</span>
<i className="tg" aria-hidden="true">
</i>
</button>
<div className="fq-a">
<div>
<p className="t-b">
A short discovery phase, then design and development in two-week sprints with a demo at the end of each, followed by testing and a planned launch.
</p>
</div>
</div>
</div>
<div className="fq">
<button className="fq-b" type="button" aria-expanded="false">
<span className="t-h4">
Can you work with our existing team or product?
</span>
<i className="tg" aria-hidden="true">
</i>
</button>
<div className="fq-a">
<div>
<p className="t-b">
Yes. We're happy to join an existing codebase to fix, refactor or add features, or to work alongside your in-house designers and engineers.
</p>
</div>
</div>
</div>
<div className="fq">
<button className="fq-b" type="button" aria-expanded="false">
<span className="t-h4">
Do you sign NDAs?
</span>
<i className="tg" aria-hidden="true">
</i>
</button>
<div className="fq-a">
<div>
<p className="t-b">
Of course. We're happy to sign one before we talk through any details.
</p>
</div>
</div>
</div>
<div className="fq">
<button className="fq-b" type="button" aria-expanded="false">
<span className="t-h4">
Who owns the code and designs?
</span>
<i className="tg" aria-hidden="true">
</i>
</button>
<div className="fq-a">
<div>
<p className="t-b">
You do. Everything we build for you is yours once it's paid for, and we hand over the source, design files and documentation.
</p>
</div>
</div>
</div>
<div className="fq">
<button className="fq-b" type="button" aria-expanded="false">
<span className="t-h4">
What happens after launch?
</span>
<i className="tg" aria-hidden="true">
</i>
</button>
<div className="fq-a">
<div>
<p className="t-b">
We offer care plans for updates, monitoring and steady improvements, so your app or site keeps getting better after release.
</p>
</div>
</div>
</div>
</div>
</section>
</>
  );
}
