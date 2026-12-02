import React, { useEffect, useRef, useState } from 'react';
import { animate, stagger } from 'animejs';
import { ArrowDownRight, ArrowUpRight, CheckCircle2, Send } from 'lucide-react';
import {
  ABOUT_PILLARS,
  PROCESS_STEPS,
  PROJECT_SCOPES,
  WHY_US_STRENGTHS,
  WHY_WEBSITE_CARDS,
} from '../data/storyData';

function useAtelierReveal(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nodes = el.querySelectorAll('[data-reveal]');
    if (!nodes.length) return;

    if (prefersReduced) {
      nodes.forEach((n) => {
        n.style.opacity = '1';
      });
      return;
    }

    nodes.forEach((n) => {
      n.style.opacity = '0';
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animate(nodes, {
              opacity: [0, 1],
              translateY: [28, 0],
              duration: 760,
              delay: stagger(80),
              ease: 'outExpo',
            });
            observer.disconnect();
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
}

export function HeroChapter({ onDiscover, onSkipToContact }) {
  const heroRef = useRef(null);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const targets = el.querySelectorAll('[data-hero-anim]');
    animate(targets, {
      opacity: [0, 1],
      translateY: [26, 0],
      duration: 880,
      delay: stagger(95, { start: 100 }),
      ease: 'outExpo',
    });
  }, []);

  return (
    <section id="chapter-01" ref={heroRef} className="chapter-section hero-section">
      <div className="chapter-inner hero-grid">
        <div>
          <div className="editorial-tag interactive-panel" data-hero-anim>
            <span className="editorial-tag-dot" aria-hidden="true" />
            <span>Chapter 01 · Digital Ownership</span>
          </div>

          <h1 className="hero-headline" data-hero-anim>
            Your Business
            <br />
            Outgrew <span className="prism-accent">rented</span>
            <br />
            Social Feeds.
          </h1>

          <div className="hero-rule" data-hero-anim />

          <p className="hero-subcopy" data-hero-anim>
            A website is not an expense line on a spreadsheet — it is your flagship architecture,
            working silently to command trust and convert ambition into revenue.
          </p>

          <div className="hero-cta-row" data-hero-anim>
            <button type="button" className="primary-action-btn" onClick={onDiscover}>
              <span>Experience the Story</span>
              <span className="action-icon-circle" aria-hidden="true">
                <ArrowDownRight size={15} strokeWidth={2.2} />
              </span>
            </button>

            <button type="button" className="secondary-ghost-btn" onClick={onSkipToContact}>
              <span>Start a Brief</span>
              <ArrowUpRight size={14} />
            </button>
          </div>
        </div>

        <div aria-hidden="true" />
      </div>
    </section>
  );
}

export function WhyWebsiteChapter() {
  const sectionRef = useRef(null);
  useAtelierReveal(sectionRef);

  return (
    <section id="chapter-02" ref={sectionRef} className="chapter-section">
      <div className="chapter-inner split-right-only">
        <div aria-hidden="true" />

        <div>
          <div className="chapter-meta" data-reveal>
            <span className="chapter-code">CHAPTER 02</span>
            <span className="editorial-tag">
              <span className="editorial-tag-dot" aria-hidden="true" />
              <span>Why Does Your Business Need a Website?</span>
            </span>
          </div>

          <h2 className="section-heading" data-reveal>
            Four pillars of <span className="prism-accent">lasting</span> authority.
          </h2>

          <p className="section-lead" data-reveal>
            Notice the sculpture split into four orbiting clusters — each pillar represents a
            structural advantage social media alone can never deliver.
          </p>

          <div className="pillars-grid">
            {WHY_WEBSITE_CARDS.map((card) => (
              <article key={card.num} className="atelier-card interactive-panel" data-reveal>
                <div className="card-top-row">
                  <span>{card.num}</span>
                  <span className="card-stat-chip">{card.stat}</span>
                </div>
                <h3 className="card-title">{card.title}</h3>
                <p className="card-desc">{card.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function WhyUsChapter() {
  const sectionRef = useRef(null);
  useAtelierReveal(sectionRef);

  return (
    <section id="chapter-03" ref={sectionRef} className="chapter-section">
      <div className="chapter-inner split-layout">
        <div>
          <div className="chapter-meta" data-reveal>
            <span className="chapter-code">CHAPTER 03</span>
            <span className="editorial-tag">
              <span className="editorial-tag-dot" aria-hidden="true" />
              <span>Why Otto Labs</span>
            </span>
          </div>

          <h2 className="section-heading" data-reveal>
            From glacial clarity to <span className="prism-accent">abyssal</span> precision.
          </h2>

          <p className="section-lead" data-reveal>
            As the atmosphere shifts into deep optical mode, our dichroic blades align like
            machined telemetry columns — built for speed, craft, and unmistakable edge.
          </p>

          <div className="strengths-stack">
            {WHY_US_STRENGTHS.map((item) => (
              <div key={item.idx} className="strength-item interactive-panel" data-reveal>
                <span className="strength-num">{item.idx}</span>
                <div>
                  <h3 className="strength-title">{item.title}</h3>
                  <p className="strength-desc">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div aria-hidden="true" />
      </div>
    </section>
  );
}

export function AboutUsChapter() {
  const sectionRef = useRef(null);
  useAtelierReveal(sectionRef);

  return (
    <section id="chapter-04" ref={sectionRef} className="chapter-section">
      <div className="chapter-inner">
        <div className="manifesto-card interactive-panel">
          <div className="chapter-meta" data-reveal>
            <span className="chapter-code">CHAPTER 04</span>
            <span className="editorial-tag">
              <span className="editorial-tag-dot" aria-hidden="true" />
              <span>What About Us</span>
            </span>
          </div>

          <h2 className="section-heading" data-reveal>
            An atelier built for brands that refuse to look{' '}
            <span className="prism-accent">ordinary.</span>
          </h2>

          <p className="section-lead" data-reveal>
            The optical iris opens wide to reveal the liquid-mercury core inside. That core is
            our philosophy: when craft and clarity meet, visitors don&apos;t need convincing — they
            feel it.
          </p>

          <div className="manifesto-pillars">
            {ABOUT_PILLARS.map((pillar) => (
              <div key={pillar.label} className="manifesto-box" data-reveal>
                <div className="manifesto-label">{pillar.label}</div>
                <p className="manifesto-text">{pillar.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function HowWeDoItChapter({ activeStep, onSelectStep }) {
  const sectionRef = useRef(null);
  useAtelierReveal(sectionRef);

  return (
    <section id="chapter-05" ref={sectionRef} className="chapter-section">
      <div className="chapter-inner split-right-only">
        <div aria-hidden="true" />

        <div>
          <div className="chapter-meta" data-reveal>
            <span className="chapter-code">CHAPTER 05</span>
            <span className="editorial-tag">
              <span className="editorial-tag-dot" aria-hidden="true" />
              <span>How We Do It</span>
            </span>
          </div>

          <h2 className="section-heading" data-reveal>
            Five kinetic phases from <span className="prism-accent">spark</span> to launch.
          </h2>

          <p className="section-lead" data-reveal>
            Click or hover any stage — watch the 32 architectural blades reconfigure in real time
            to match each phase of production.
          </p>

          <div className="blueprint-list">
            {PROCESS_STEPS.map((item, idx) => {
              const isActive = activeStep === idx;
              return (
                <button
                  key={item.step}
                  type="button"
                  data-reveal
                  className={`blueprint-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => onSelectStep(idx)}
                  onMouseEnter={() => onSelectStep(idx)}
                >
                  <span className="blueprint-step-badge">{item.step}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <h3 className="strength-title" style={{ margin: 0 }}>
                        {item.title}
                      </h3>
                      <span className="blueprint-formation-tag">{item.formation}</span>
                    </div>
                    <p className="strength-desc" style={{ marginTop: 4 }}>
                      {item.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ContactChapter() {
  const sectionRef = useRef(null);
  useAtelierReveal(sectionRef);

  const [form, setForm] = useState({
    name: '',
    email: '',
    businessName: '',
    requirement: PROJECT_SCOPES[0],
    message: '',
  });
  const [status, setStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!form.name.trim() || !form.email.trim() || !form.businessName.trim()) {
      setStatus('error');
      setErrorMsg('Please enter your name, email address, and business name.');
      return;
    }

    setStatus('submitting');
    const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT;

    try {
      if (endpoint) {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            ...form,
            source: 'Otto Labs Kinetic Digital Atelier',
            submittedAt: new Date().toISOString(),
          }),
        });
        if (!res.ok) throw new Error('Submission failed');
      } else {
        const existing = JSON.parse(localStorage.getItem('otto_labs_inquiries') || '[]');
        existing.push({ ...form, submittedAt: new Date().toISOString() });
        localStorage.setItem('otto_labs_inquiries', JSON.stringify(existing));
        await new Promise((resolve) => setTimeout(resolve, 600));
      }
      setStatus('success');
    } catch {
      setStatus('error');
      setErrorMsg('Could not deliver brief right now. Please retry.');
    }
  };

  return (
    <section id="chapter-06" ref={sectionRef} className="chapter-section">
      <div className="chapter-inner split-right-only">
        <div aria-hidden="true" />

        <div className="inquiry-card interactive-panel" data-reveal>
          <div className="chapter-meta">
            <span className="chapter-code">CHAPTER 06</span>
            <span className="editorial-tag">
              <span className="editorial-tag-dot" aria-hidden="true" />
              <span>Let&apos;s Build Something Together</span>
            </span>
          </div>

          <h2 className="section-heading" style={{ fontSize: 'clamp(1.85rem, 3.1vw, 2.65rem)' }}>
            Your Next Big Move <span className="prism-accent">Starts Here.</span>
          </h2>

          <p className="section-lead" style={{ marginTop: 10, marginBottom: 18 }}>
            Select your project direction and tell us what we&apos;re building together.
          </p>

          {status === 'success' ? (
            <div className="form-success-box">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <CheckCircle2 size={20} color="#19f0c3" />
                <strong style={{ fontSize: '1.05rem' }}>Commission Brief Logged</strong>
              </div>
              <p className="card-desc" style={{ marginBottom: 18 }}>
                Thank you, <strong>{form.name}</strong>. Your inquiry for{' '}
                <strong>{form.businessName}</strong> ({form.requirement}) is registered. Otto Labs
                will respond to <strong>{form.email}</strong> within 24 hours.
              </p>
              <button
                type="button"
                className="secondary-ghost-btn"
                onClick={() => {
                  setForm({
                    name: '',
                    email: '',
                    businessName: '',
                    requirement: PROJECT_SCOPES[0],
                    message: '',
                  });
                  setStatus('idle');
                }}
              >
                <span>Submit Another Brief</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <div className="scope-pills" role="group" aria-label="Website Requirements">
                {PROJECT_SCOPES.map((scope) => (
                  <button
                    key={scope}
                    type="button"
                    className={`scope-pill-btn ${form.requirement === scope ? 'is-selected' : ''}`}
                    onClick={() => setForm((prev) => ({ ...prev, requirement: scope }))}
                  >
                    {scope}
                  </button>
                ))}
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label" htmlFor="name">
                    Your Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    className="form-input"
                    placeholder="e.g. Aarav Mehta"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="email">
                    Email Address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className="form-input"
                    placeholder="you@company.com"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-field full-span">
                  <label className="form-label" htmlFor="businessName">
                    Business Name
                  </label>
                  <input
                    id="businessName"
                    name="businessName"
                    type="text"
                    className="form-input"
                    placeholder="e.g. Nova Atelier"
                    value={form.businessName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-field full-span">
                  <label className="form-label" htmlFor="message">
                    Project Vision / Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    className="form-textarea"
                    placeholder="Tell us about your audience, launch timeline, or goals..."
                    value={form.message}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {status === 'error' && <p className="form-error">{errorMsg}</p>}

              <div className="form-footer-row">
                <span className="form-note">Scope: {form.requirement}</span>
                <button
                  type="submit"
                  className="primary-action-btn"
                  disabled={status === 'submitting'}
                >
                  <span>{status === 'submitting' ? 'Transmitting...' : 'Send Project Brief'}</span>
                  <span className="action-icon-circle" aria-hidden="true">
                    <Send size={14} strokeWidth={2.2} />
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
