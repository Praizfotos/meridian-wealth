import React, { useEffect, useRef, useState } from 'react';
import { ASSETS, ALLOC_COPY, ARTICLES, CATALOGUE, FAQS, PLANS } from '../data.js';
import { classTotals, firstName, goalPots, netWorth, pct } from '../lib.js';
import { useStore } from '../store.jsx';
import {
  AllocStrips, DashboardCards, DebitCard, FaqList, Footer, Icon, LogoMark,
  Mnav, ModalHead, OvHead, OvTop, PopStars, Pricing, Ring, useReveal,
} from '../components/shared.jsx';

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Count up, as in bindCommon: 1300ms ease out cubic, static when reduced. */
function Counter({ end, prefix }) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (reducedMotion()) { setValue(end); return undefined; }
    let raf = 0;
    let t0 = null;
    const step = (ts) => {
      if (!t0) t0 = ts;
      const p = Math.min(1, (ts - t0) / 1300);
      setValue(Math.round(end * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [end]);
  return <b data-count={end} data-prefix={prefix}>{prefix}{value.toLocaleString('en-GB')}</b>;
}

/* Looping typewriter headline, timing copied from bindHome. */
const PHRASES = ['finally in one place.', 'working while you sleep.', 'explained in plain English.', 'growing toward your goals.'];
function Typewriter() {
  const [text, setText] = useState(PHRASES[0]);
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    if (reducedMotion()) return undefined;
    let timer = 0;
    let alive = true;
    let pi = 0;
    let ci = PHRASES[0].length;
    let deleting = false;
    const tick = () => {
      if (!alive) return;
      const phrase = PHRASES[pi];
      let delay;
      if (!deleting && ci === phrase.length) {
        setTyping(false); deleting = true; delay = 1800;
      } else if (deleting && ci === 0) {
        setTyping(false); deleting = false; pi = (pi + 1) % PHRASES.length; delay = 420;
      } else if (deleting) {
        setTyping(true); ci -= 1; setText(phrase.slice(0, ci)); delay = 35;
      } else {
        setTyping(true); ci += 1; setText(PHRASES[pi].slice(0, ci));
        delay = 70 + Math.random() * 40 - 15;
        if (PHRASES[pi].charAt(ci - 1) === ' ') delay += 45;
      }
      timer = setTimeout(tick, delay);
    };
    timer = setTimeout(tick, 1800);
    return () => { alive = false; clearTimeout(timer); };
  }, []);
  return (
    <>
      <span className="hp-grad" id="hpTyped">{text}</span>
      <span className={'hp-caret' + (typing ? ' is-typing' : '')} id="hpCaret"></span>
    </>
  );
}

export function HomePage() {
  useReveal();
  const { S, gbp, gbp2, openModal, closeModal } = useStore();
  const [alloc, setAlloc] = useState('stocks');
  const rootRef = useRef(null);
  const t = classTotals(S);
  const nw = netWorth(S);
  const words = ['Net worth', 'Allocation', 'Ask Meridian', 'Insights', 'Crypto', 'ETFs', 'Cash', 'Dividends', 'Watchlist', 'Savings goals', 'Auto-invest', 'Rebalance'];

  /* Magnetic CTAs, parallax glass chips, scroll progress and preview tilt. */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const cleanups = [];
    /* Lower homepage reveals, as in bindHome. */
    const popEls = Array.prototype.slice.call(root.querySelectorAll('.pop-rv'));
    if (reducedMotion() || !('IntersectionObserver' in window)) {
      popEls.forEach((el) => el.classList.add('in'));
    } else {
      const pio = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('pop-pre');
            entry.target.classList.add('in');
            pio.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
      popEls.forEach((el) => {
        if (el.getBoundingClientRect().top > window.innerHeight * 0.92) {
          el.classList.add('pop-pre');
          pio.observe(el);
        } else el.classList.add('in');
      });
      const popTimer = setTimeout(() => {
        popEls.forEach((el) => { el.classList.remove('pop-pre'); el.classList.add('in'); });
      }, 1500);
      cleanups.push(() => { pio.disconnect(); clearTimeout(popTimer); });
    }
    if (reducedMotion()) return () => cleanups.forEach((fn) => fn());
    if (window.matchMedia('(hover: hover)').matches) {
      root.querySelectorAll('.magnetic').forEach((el) => {
        const move = (e) => {
          const r = el.getBoundingClientRect();
          el.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.14).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.22).toFixed(1) + 'px)';
        };
        const leave = () => { el.style.transform = ''; };
        el.addEventListener('mousemove', move);
        el.addEventListener('mouseleave', leave);
        cleanups.push(() => { el.removeEventListener('mousemove', move); el.removeEventListener('mouseleave', leave); });
      });
      const stage = root.querySelector('#hpStage');
      if (stage) {
        const move = (e) => {
          const r = stage.getBoundingClientRect();
          const dx = (e.clientX - r.left) / r.width - 0.5;
          const dy = (e.clientY - r.top) / r.height - 0.5;
          stage.querySelectorAll('[data-parallax]').forEach((chip) => {
            const f = parseFloat(chip.getAttribute('data-parallax'));
            chip.style.transform = 'translate(' + (dx * f).toFixed(1) + 'px,' + (dy * f).toFixed(1) + 'px)';
          });
        };
        stage.addEventListener('mousemove', move);
        cleanups.push(() => stage.removeEventListener('mousemove', move));
      }
    }
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const bar = root.querySelector('#scrollProgress');
        const tilt = root.querySelector('#hpTilt');
        const stage = root.querySelector('#hpStage');
        if (!bar && !tilt) return;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')';
        const stepsEl = root.querySelector('#popSteps');
        if (stepsEl) {
          const sr = stepsEl.getBoundingClientRect();
          const sp = Math.max(0, Math.min(1, (window.innerHeight * 0.82 - sr.top) / (sr.height * 0.72)));
          stepsEl.style.setProperty('--fill', sp.toFixed(3));
        }
        if (tilt && stage && window.innerWidth > 620) {
          const r = stage.getBoundingClientRect();
          const p = Math.max(0, Math.min(1, (window.innerHeight - r.top) / (window.innerHeight * 0.85)));
          tilt.style.transform = 'rotateX(' + ((1 - p) * 2.5).toFixed(2) + 'deg) translateY(' + ((1 - p) * 8).toFixed(1) + 'px)';
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    cleanups.push(() => window.removeEventListener('scroll', onScroll));
    return () => cleanups.forEach((fn) => fn());
  }, []);

  const watchDemo = () => {
    openModal(
      <>
        <ModalHead title="Meridian in 60 seconds" sub="A guided look at the demo. Sample figures in GBP, capital at risk." />
        <div className="demo-steps">
          <div className="demo-step"><span className="n">1</span><div><b>See the whole picture</b><p>Net worth {gbp(nw)} across stocks, crypto, ETFs and cash, with the bar chart history and allocation strips on one screen.</p></div></div>
          <div className="demo-step"><span className="n">2</span><div><b>Approve the AI plan</b><p>Crypto sits over target. Review the exact trim, apply it, and watch every figure reconcile.</p></div></div>
          <div className="demo-step"><span className="n">3</span><div><b>Fund a goal, ask anything</b><p>Contribute to the emergency fund ring, then ask Meridian about allocation, goals or your ISA.</p></div></div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <a className="btn btn-primary" href="#/app/overview" data-close-link style={{ flex: 1 }} onClick={closeModal}>Open the live demo <Icon name="arrow" size={17} /></a>
          <button className="btn btn-outline" data-close onClick={closeModal}>Keep browsing</button>
        </div>
      </>
    );
  };

  return (
    <div className="hp" ref={rootRef}>
      <div className="scroll-progress" id="scrollProgress" aria-hidden="true"></div>
      <Mnav active="Home" />
      <section className="hp-hero">
        <div className="wrap hp-hero-in">
          <a className="hp-badge" href="#/app/insights"><span className="new">New</span>Ask Meridian by voice <Icon name="arrow" size={15} /></a>
          <h1 className="hp-title" aria-label="Your wealth, finally in one place. Working while you sleep. Explained in plain English. Growing toward your goals.">
            <span aria-hidden="true"><span className="hp-line1">Your wealth,</span><span className="hp-type-line"><Typewriter /></span></span>
          </h1>
          <p className="hp-sub">Stocks, crypto, ETFs, cash, goals and your everyday card, gathered into one calm dashboard. Meridian AI watches the shape of your portfolio and explains every suggested move before you approve it.</p>
          <div className="hp-ctas">
            <a className="hp-btn hp-btn-black magnetic" href="#/signup">Start free <Icon name="arrow" size={18} /></a>
            <button className="hp-btn hp-btn-white magnetic" id="watchDemo" onClick={watchDemo}><Icon name="play" size={17} />Watch demo</button>
          </div>
          <p className="hp-note">No card needed. Concept demo with sample figures in GBP.</p>
          <div className="hp-proof">
            <div className="avatar-stack">
              {[['PS', '#7d5a4c'], ['DO', '#96604a'], ['EH', '#57504a'], ['AK', '#8a6d42']].map((a) => (
                <span className="avatar" style={{ background: a[1] }} key={a[0]}>{a[0]}</span>
              ))}
            </div>
            <div><div className="stars" aria-label="Rated 4.9 out of 5">★★★★★</div><div className="proof-txt">4.9 from 12,540+ early members</div></div>
            <div className="proof-txt" style={{ borderLeft: '1px solid var(--line)', paddingLeft: 16 }}>
              <Counter end={160330} prefix="£" /> sample net worth tracked<br />
              <span style={{ color: 'var(--muted)' }}>4 asset classes, one view</span>
            </div>
          </div>
        </div>
        <div className="hp-stage" id="hpStage">
          <div className="hp-tilt" id="hpTilt">
            <div className="preview ov-preview" aria-label="Dashboard preview">
              <OvTop preview />
              <OvHead />
              <DashboardCards preview />
            </div>
          </div>
          <div className="glass-chip gc-1" data-parallax="14"><span className="gc-ic" style={{ background: '#96604a' }}><Icon name="chart" size={20} /></span><div><b>{gbp(nw)}</b><span>Total net worth · +14.2% past year</span></div></div>
          <div className="glass-chip gc-2" data-parallax="-18"><span className="gc-ic" style={{ background: '#57504a' }}><Icon name="pie" size={20} /></span><div><b>41 / 20 / 24 / 15</b><span>Stocks · Crypto · ETFs · Cash</span></div></div>
          <div className="glass-chip gc-3" data-parallax="10"><span className="gc-ic" style={{ background: '#6b4f5e' }}><Icon name="spark" size={20} /></span><div><b>AI suggestion ready</b><span>Trim crypto by {gbp(Math.max(0, t.crypto - nw * 0.15))}</span></div></div>
        </div>
        <div className="hp-hero-fade"></div>
      </section>
      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[0, 1].map((copy) => CATALOGUE.map((c) => (
            <span key={copy + '-' + c.sym}><b>{c.sym}</b>{gbp2(c.price)} <span className={c.change >= 0 ? 'up' : 'down'}>{(c.change >= 0 ? '+' : '') + c.change.toFixed(1)}%</span></span>
          )))}
        </div>
      </div>
      <section className="logo-strip wrap reveal">
        <p>Tracks holdings and accounts across</p>
        <div className="logo-row">
          {['HSBC', 'Vanguard', 'iShares', 'Monzo', 'Barclays', 'Lloyds', 'AstraZeneca', 'Shell'].map((n) => <span key={n}>{n}</span>)}
        </div>
      </section>
      <section className="hp-section">
        <div className="wrap about-grid">
          <div className="reveal">
            <span className="hp-eyebrow">About Meridian</span>
            <h2 className="hp-h2" style={{ margin: '20px 0 0' }}>Smart money,<br />designed to <span className="tone">grow your<br />future.</span></h2>
            <div className="about-quote"><span className="avatar">AO</span><p>Everything you need to manage and grow your wealth in one place, explained in plain English before anything moves.</p></div>
          </div>
          <div>
            <p className="hp-lede reveal" style={{ '--d': 1 }}>We bring scattered accounts, wrappers and goals into a single honest number, then guard the shape of the portfolio with guidance you can interrogate, not a black box.</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 28 }} id="allocTabs" className="reveal">
              {Object.keys(ASSETS).map((k) => (
                <button className={'chip' + (alloc === k ? ' on' : '')} data-alloc={k} key={k} onClick={() => setAlloc(k)}>{ASSETS[k].label}</button>
              ))}
            </div>
            <div id="allocDetail" style={{ marginTop: 20 }} className="reveal">
              <div className="card panel" style={{ padding: 22 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
                  <span className="swatch" style={{ background: ASSETS[alloc].color }}></span>
                  <b style={{ fontSize: '1.1rem' }}>{ASSETS[alloc].label}</b>
                  <span className="pill burg">{pct(t[alloc] / nw * 100)} of sample wealth</span>
                </div>
                <p className="muted">{ALLOC_COPY[alloc]}</p>
                <p style={{ marginTop: 12 }}><b>{gbp(t[alloc])}</b> <span className="muted">held · target {ASSETS[alloc].target}%</span></p>
              </div>
            </div>
            <div className="card panel reveal" style={{ marginTop: 20, '--d': 2 }}>
              <div className="panel-head"><h3>Sample allocation</h3><span className="pill burg">{gbp(nw)} total</span></div>
              <AllocStrips />
              <div className="legend">
                {Object.keys(ASSETS).map((k) => (
                  <div className="row" key={k}><span className="swatch" style={{ background: ASSETS[k].color }}></span>{ASSETS[k].label}<span className="amt">{gbp(t[k])}</span><span className="pct">{pct(t[k] / nw * 100)}</span></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="hp-section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="tools-head">
            <div className="reveal"><span className="hp-eyebrow">Featured tools</span>
              <h2 className="hp-h2" style={{ marginTop: 20 }}>Powerful tools<br />built for <span className="tone">your wealth</span></h2></div>
            <div className="reveal" style={{ '--d': 1 }}>
              <p className="hp-lede">Explore the suite designed to simplify decisions, keep risk in shape and help every goal arrive on time.</p>
              <p style={{ marginTop: 22 }}><a className="hp-btn hp-btn-black magnetic" style={{ minHeight: 50, padding: '.7rem 1.6rem' }} href="#/features">View all tools</a></p>
            </div>
          </div>
          <div className="tool-grid">
            <div className="reveal"><a className="tool-link" href="#/app/portfolio"><article className="tool-card tool-1"><div className="tool-visual"><div className="cols3d"><i style={{ height: 78 }}></i><i style={{ height: 122 }}></i><i style={{ height: 168 }}></i></div></div><div className="tool-name"><Icon name="pie" size={24} />Allocation</div></article></a><div className="tool-meta"><span className="num">01</span><span className="dash"></span><span className="lbl">Shape and drift, always visible</span></div></div>
            <div className="reveal" style={{ '--d': 1 }}><a className="tool-link" href="#/app/insights"><article className="tool-card tool-2"><div className="tool-visual"><div className="orb"><Icon name="spark" size={54} /></div></div><div className="tool-name"><Icon name="spark" size={24} />Insights</div></article></a><div className="tool-meta"><span className="num">02</span><span className="dash"></span><span className="lbl">AI guidance with receipts</span></div></div>
            <div className="reveal" style={{ '--d': 2 }}><a className="tool-link" href="#/app/goals"><article className="tool-card tool-3"><div className="tool-visual"><div className="goal-visual"><Ring goal={S.goals[0]} size={176} /></div></div><div className="tool-name"><Icon name="target" size={24} />Goals</div></article></a><div className="tool-meta"><span className="num">03</span><span className="dash"></span><span className="lbl">Pots, rings and pace</span></div></div>
          </div>
        </div>
      </section>
      <section className="wordlist">
        <div className="wrap">
          <div className="words">
            {words.map((w) => <div className={w === 'Ask Meridian' ? 'hot' : ''} key={w}>{w}</div>)}
          </div>
          <div className="float-card"><DebitCard /></div>
        </div>
        <p className="wrap" style={{ position: 'relative', textAlign: 'center', marginTop: 44, color: 'rgba(255,255,255,.75)', fontWeight: 600 }}>One card for spending, one dashboard for everything behind it. <a href="#/app/cards" style={{ color: '#dcb493', textDecoration: 'underline' }}>See the card in the demo</a></p>
      </section>
      <section className="hp-section pop-sec pop-dots pop-glow-clay">
        <span className="pop-ghost" aria-hidden="true" style={{ right: -30, top: 26, fontSize: 'clamp(5rem,13vw,11rem)' }}>RECEIPTS</span>
        <div className="wrap">
          <div className="pop-rv" style={{ maxWidth: 860 }}>
            <span className="pop-eyebrow">Why Meridian</span>
            <h2 className="pop-h2" style={{ margin: '24px 0 20px' }}>Guidance you can interrogate, <span className="tone">not a black box.</span></h2>
            <p className="hp-lede" style={{ maxWidth: '58ch' }}>Most apps show you numbers. Meridian shows you the reasoning, the maths and the trade off, then waits for your decision.</p>
          </div>
          <div className="pop-bento">
            <article className="pop-card pop-rv pop-span7" style={{ '--d': 0, '--accent': '#96604a', '--accent2': '#7d4f3c', '--tint': 'rgba(238,201,168,.4)' }}>
              <div className="pop-card-head"><span className="pop-ic"><Icon name="chart" size={26} /></span><span className="pop-tag">Live total</span></div>
              <h3>One net worth, honestly totalled</h3><p>Every account and asset class in a single figure, updated as markets move, with the history to prove it.</p>
              <div className="pop-visual">
                <div className="pop-nw-row"><div><div className="pop-nw-lab">Total net worth</div><div className="pop-nw-fig">{gbp(nw)}</div></div>
                <span className="pop-chip-up"><Icon name="chart" size={15} />+14.2% past year</span></div>
                <div className="pop-bars" aria-hidden="true">
                  {[34, 38, 36, 42, 45, 43, 49, 52, 50, 56, 59, 57, 63, 66, 64, 70, 68, 74, 72, 78, 76, 82, 80, 86, 84, 90, 94, 100].map((h, i) => (
                    <i className={'pop-bar' + (i >= 25 ? ' hot' : '')} style={{ height: h + '%', '--i': i }} key={i}></i>
                  ))}
                </div>
                <div className="pop-months" aria-hidden="true"><span>Jan</span><span>Mar</span><span>May</span><span>Jul</span><span>Sep</span><span>Nov</span><span>Dec</span></div>
              </div>
              <a className="pop-explore" href="#/app/overview">Explore <Icon name="arrow" size={16} /></a>
            </article>
            <article className="pop-card pop-card-dark pop-rv pop-span5" style={{ '--d': 1, '--accent': '#a9715f', '--accent2': '#85523e' }}>
              <div className="pop-card-head"><span className="pop-ic"><Icon name="spark" size={26} /></span><span className="pop-tag">AI suggestion</span></div>
              <h3>AI suggestions with receipts</h3><p>Drift alerts, rebalance plans and goal check ins, each with the numbers behind the recommendation.</p>
              <div className="pop-visual">
                <p style={{ fontWeight: 650, lineHeight: 1.55 }}>Crypto is {pct(t.crypto / nw * 100, 0)} against your 15% target after this week move.</p>
                <div style={{ marginTop: 8 }}>
                  <div className="pop-ai-line"><span>Trim crypto</span><b>-{gbp(Math.max(0, t.crypto - nw * 0.15))}</b></div>
                  <div className="pop-ai-line"><span>Add to stocks</span><b>+{gbp(Math.max(0, nw * 0.45 - t.stocks))}</b></div>
                  <div className="pop-ai-line"><span>Add to ETFs and cash</span><b>+{gbp(Math.max(0, (nw * 0.25 - t.etfs) + (nw * 0.15 - t.cash)))}</b></div>
                  <div className="pop-ai-line" style={{ borderBottom: 'none' }}><span>Net worth after</span><b>{gbp(nw)}</b></div>
                </div>
                <div className="pop-ai-actions"><a className="pop-approve" href="#/app/insights">Approve <Icon name="arrow" size={16} /></a><a className="pop-review" href="#/app/insights">Review first</a></div>
              </div>
              <a className="pop-explore" href="#/app/insights">Explore <Icon name="arrow" size={16} /></a>
            </article>
            <article className="pop-card pop-rv pop-span5" style={{ '--d': 0, '--accent': '#76765c', '--accent2': '#56563f', '--tint': 'rgba(199,205,182,.42)' }}>
              <div className="pop-card-head"><span className="pop-ic"><Icon name="target" size={26} /></span><span className="pop-tag">On pace</span></div>
              <h3>Goals with pots and rings</h3><p>House deposit, emergency fund, the big trip. Earmark cash, watch the ring fill, stay on pace.</p>
              <div className="pop-visual">
                <div className="pop-goal-flex"><Ring goal={S.goals[2]} size={112} />
                  <div className="pop-goal-meta"><b>Emergency fund</b><span>{gbp(S.goals[2].saved)} of {gbp(S.goals[2].target)}</span><br /><span>{gbp(S.goals[2].monthly)} a month, protected in its pot</span></div>
                </div>
                <div className="pop-pot-row">
                  {S.goals.map((g) => <span className="pop-pot" key={g.id}><i style={{ background: g.color }}></i>{g.name} <b>{pct(g.saved / g.target * 100, 0)}</b></span>)}
                </div>
              </div>
              <a className="pop-explore" href="#/app/goals">Explore <Icon name="arrow" size={16} /></a>
            </article>
            <article className="pop-card pop-rv pop-span7" style={{ '--d': 1, '--accent': '#6b4f5e', '--accent2': '#4e3a46', '--tint': 'rgba(216,199,214,.42)' }}>
              <div className="pop-card-head"><span className="pop-ic"><Icon name="repeat" size={26} /></span><span className="pop-tag">Runs itself</span></div>
              <h3>Auto-invest that runs itself</h3><p>Weekly or monthly rules into ETFs, crypto or goals. Pause, edit or stop in two taps.</p>
              <div className="pop-visual">
                {S.rules.map((r) => (
                  <div className="pop-rule" key={r.id}><div className="grow"><b>{r.asset}</b><span>{r.freq} · {r.day}{r.on ? ' · next run scheduled' : ' · paused'}</span></div><span className="amt">{gbp(r.amount)}</span><span className={'pop-toggle' + (r.on ? ' on' : '')} aria-hidden="true"></span></div>
                ))}
              </div>
              <a className="pop-explore" href="#/app/auto-invest">Explore <Icon name="arrow" size={16} /></a>
            </article>
            <article className="pop-card pop-rv pop-span7" style={{ '--d': 0, '--accent': '#57504a', '--accent2': '#332d29', '--tint': 'rgba(220,211,199,.5)' }}>
              <div className="pop-card-head"><span className="pop-ic"><Icon name="card" size={26} /></span><span className="pop-tag">Protected pots</span></div>
              <h3>A debit card tied to the plan</h3><p>Spend from available cash while goal pots stay protected. Freeze instantly from the app.</p>
              <div className="pop-visual" style={{ background: 'transparent', border: 'none', boxShadow: 'none', padding: '6px 2px 2px' }}>
                <div className="pop-mini-card">
                  <div className="pop-mini-top"><span className="pop-mini-brand"><LogoMark size={27} />Meridian</span><span className="pop-mini-kind">Debit</span></div>
                  <div className="pop-mini-num"><span>•••• &nbsp;•••• &nbsp;•••• &nbsp;2026</span><span className="chip-gold" aria-hidden="true"></span></div>
                  <div className="pop-mini-meta"><span>Available cash <b>{gbp(S.cashAvailable)}</b></span><span>Goal pots protected <b>{gbp(goalPots(S))}</b></span></div>
                </div>
              </div>
              <a className="pop-explore" href="#/app/cards">Explore <Icon name="arrow" size={16} /></a>
            </article>
            <article className="pop-card pop-rv pop-span5" style={{ '--d': 1, '--accent': '#46699c', '--accent2': '#355276', '--tint': 'rgba(196,210,226,.45)' }}>
              <div className="pop-card-head"><span className="pop-ic"><Icon name="shield" size={26} /></span><span className="pop-tag">Resets 5 April</span></div>
              <h3>Wrappers kept in view</h3><p>ISA and pension allowances tracked alongside taxable accounts, so April never surprises you.</p>
              <div className="pop-visual"><div className="pop-allow">
                <div className="pop-allow-row"><div className="top"><b>Stocks and shares ISA</b><span>£14,250 of £20,000</span></div><div className="pop-track"><div className="pop-fill" style={{ '--w': '71%', background: 'linear-gradient(90deg,#46699c,#6d8db4)' }}></div></div></div>
                <div className="pop-allow-row"><div className="top"><b>Pension annual allowance</b><span>£18,600 of £60,000</span></div><div className="pop-track"><div className="pop-fill" style={{ '--w': '31%', background: 'linear-gradient(90deg,#76765c,#9a9a7d)' }}></div></div></div>
              </div></div>
              <a className="pop-explore" href="#/features">Explore <Icon name="arrow" size={16} /></a>
            </article>
          </div>
          <div className="pop-steps-panel pop-rv">
            <div style={{ maxWidth: 720 }}><span className="pop-eyebrow">Getting started</span>
              <h3 className="pop-h2" style={{ fontSize: 'clamp(2rem,4vw,3.1rem)', marginTop: 20 }}>Three steps to <span className="tone">calm money.</span></h3></div>
            <div className="pop-steps" id="popSteps"><span className="pop-steps-fill" aria-hidden="true"></span>
              <article className="pop-step pop-rv" style={{ '--d': 0 }}><span className="pop-step-dot">01</span><h3>Connect</h3><p>Link bank and investment accounts securely, or start with the demo figures and explore first.</p>
                <div className="pop-step-visual">
                  {S.settings.linked.map((a) => (
                    <div className="pop-acct" key={a.name}><span className="grow"><b>{a.name}</b><span>{a.detail}</span></span><span className="ok"><Icon name="check" size={14} /></span></div>
                  ))}
                </div></article>
              <article className="pop-step pop-rv" style={{ '--d': 1 }}><span className="pop-step-dot">02</span><h3>Set your shape</h3><p>Choose target weights for stocks, crypto, ETFs and cash that match your goals and your sleep.</p>
                <div className="pop-step-visual">
                  <div className="pop-stack" aria-hidden="true"><i style={{ width: '45%', background: '#2c7355' }}></i><i style={{ width: '15%', background: '#bc443d' }}></i><i style={{ width: '25%', background: '#46699c' }}></i><i style={{ width: '15%', background: '#b98a3e' }}></i></div>
                  <div className="pop-stack-legend"><span><i style={{ background: '#2c7355' }}></i>Stocks<b>45%</b></span><span><i style={{ background: '#bc443d' }}></i>Crypto<b>15%</b></span><span><i style={{ background: '#46699c' }}></i>ETFs<b>25%</b></span><span><i style={{ background: '#b98a3e' }}></i>Cash<b>15%</b></span></div>
                </div></article>
              <article className="pop-step pop-rv" style={{ '--d': 2 }}><span className="pop-step-dot">03</span><h3>Approve, then relax</h3><p>Meridian flags drift and proposes moves with the maths shown. Nothing happens without your tap.</p>
                <div className="pop-step-visual"><div className="pop-approve-row"><div className="grow"><b>Trim crypto by {gbp(Math.max(0, t.crypto - nw * 0.15))}</b><span>Back to your 15% target</span></div><a className="pop-approve-pill" href="#/app/insights"><Icon name="check" size={15} />Approve</a></div></div></article>
            </div>
          </div>
        </div>
      </section>
      <section className="hp-section pop-sec pop-stone">
        <span className="pop-ghost" aria-hidden="true" style={{ right: '2%', top: 8, fontSize: 'clamp(7rem,16vw,14rem)' }}>£</span>
        <div className="wrap">
          <div className="pop-rv" style={{ textAlign: 'center', maxWidth: 780, marginInline: 'auto' }}>
            <span className="pop-eyebrow">Pricing</span>
            <h2 className="pop-h2" style={{ margin: '24px 0 18px' }}>Free to look.<br /><span className="tone">Fair to grow with.</span></h2>
            <p className="hp-lede">Start on Starter, upgrade when the guidance earns its keep.</p>
          </div>
          <div id="homePricing"><Pricing compact pop /></div>
          <p className="pop-rv" style={{ textAlign: 'center', marginTop: 38 }}><a className="btn btn-outline" href="#/pricing">Compare plans in full</a></p>
        </div>
      </section>
      <section className="hp-section pop-sec pop-dark-sec">
        <span className="pop-ghost pop-ghost-light" aria-hidden="true" style={{ right: -20, top: 22, fontSize: 'clamp(5rem,13vw,11rem)' }}>CALM</span>
        <div className="wrap">
          <div className="pop-rv" style={{ maxWidth: 820 }}><span className="pop-eyebrow on-dark">Loved by early testers</span>
            <h2 className="pop-h2" style={{ marginTop: 24 }}>Calm money,<br /><span className="tone-light">in their words.</span></h2></div>
          <div className="pop-quotes">
            {[
              ['Priya Shah', 'Product manager, Manchester', 'I finally know my actual net worth without a spreadsheet Sunday. The rebalance explanation alone is worth the Plus fee.', '#96604a'],
              ['Daniel Okafor', 'Freelance designer, London', 'Crypto had quietly become a third of everything I own. Meridian flagged it, showed the trim, and I approved in one tap.', '#6b4f5e'],
              ['Eleanor Hughes', 'GP, Edinburgh', 'The goal rings keep our house deposit honest. Cash for the deposit stays protected while the card handles everyday spending.', '#76765c'],
            ].map((q, i) => (
              <article className="pop-quote pop-rv" style={{ '--d': i }} key={q[0]}>
                <span className="pop-quote-mark" aria-hidden="true"><svg width="38" height="30" viewBox="0 0 38 30" fill="currentColor"><path d="M0 30V17.6C0 7.9 5.6 1.7 15.4 0l1.5 4.6C11.6 6 8.8 9 8.5 13H15v17H0Zm23 0V17.6C23 7.9 28.6 1.7 38.4 0l1.5 4.6C34.6 6 31.8 9 31.5 13H38v17H23Z" transform="scale(.95)" /></svg></span>
                <PopStars />
                <p>“{q[2]}”</p>
                <div className="who"><span className="avatar" style={{ background: q[3] }}>{q[0].split(' ').map((x) => x[0]).join('')}</span><div><b>{q[0]}</b><span>{q[1]}</span></div></div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="hp-section pop-sec pop-grid-tex" style={{ background: '#faf8f4' }}>
        <div className="wrap pop-faq-grid">
          <div className="pop-faq-sticky pop-rv">
            <span className="pop-eyebrow">Questions</span>
            <h2 className="pop-h2" style={{ margin: '24px 0 18px' }}>Before<br /><span className="tone">you ask.</span></h2>
            <p className="hp-lede" style={{ maxWidth: '42ch' }}>Straight answers on cost, risk and what the AI can and cannot do.</p>
            <p style={{ marginTop: 30 }}><a className="hp-btn hp-btn-black magnetic" style={{ minHeight: 52 }} href="#/faq">Read all FAQs <Icon name="arrow" size={17} /></a></p>
          </div>
          <div className="pop-rv" style={{ '--d': 1 }}><FaqList items={FAQS.slice(0, 4)} pop /></div>
        </div>
      </section>
      <section className="hp-section" style={{ paddingTop: 0, background: '#faf8f4' }}>
        <div className="wrap">
          <div className="pop-cta pop-rv">
            <span className="hp-badge"><span className="new">Demo</span>Sample figures, every control works</span>
            <h2 className="pop-h2" style={{ color: '#fff' }}>See your whole financial life on one screen.</h2>
            <p className="lede">Open the demo, move money around, apply a rebalance and chat with the AI. No sign up needed to look.</p>
            <div className="pop-cta-chips">
              <div className="pop-cta-chip"><span className="gc-ic" style={{ background: '#96604a' }}><Icon name="chart" size={19} /></span><div><b>{gbp(nw)}</b><span>Total net worth, one figure</span></div></div>
              <div className="pop-cta-chip"><span className="gc-ic" style={{ background: '#76765c' }}><Icon name="target" size={19} /></span><div><b>Emergency fund {pct(S.goals[2].saved / S.goals[2].target * 100, 0)}</b><span>{gbp(S.goals[2].saved)} of {gbp(S.goals[2].target)} saved</span></div></div>
              <div className="pop-cta-chip"><span className="gc-ic" style={{ background: '#6b4f5e' }}><Icon name="spark" size={19} /></span><div><b>AI suggestion ready</b><span>Trim crypto by {gbp(Math.max(0, t.crypto - nw * 0.15))}</span></div></div>
            </div>
            <div className="hp-ctas">
              <a className="hp-btn hp-btn-white magnetic" href="#/app/overview">Open the live demo <Icon name="arrow" size={18} /></a>
              <a className="hp-btn pop-btn-ghost-light magnetic" href="#/signup">Start free</a>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}

export function FeaturesPage() {
  useReveal();
  const rows = [
    ['chart', 'Net worth, one honest number', 'Connect accounts and Meridian totals everything: shares, funds, crypto, cash and goal pots. Hide balances with one tap when you are on the train.', '#/app/overview', 'See the overview'],
    ['spark', 'An AI that shows its working', 'Ask why crypto is overweight, what a rebalance would move, or whether a goal is on pace. Answers use your live figures, not generic scripts.', '#/app/insights', 'Chat with the AI'],
    ['scale', 'Rebalancing with approval', 'Set target weights once. When drift passes five points, Meridian drafts the exact moves and waits. Apply, edit or dismiss.', '#/app/portfolio', 'View the portfolio'],
    ['target', 'Goals that protect themselves', 'Contributions move from available cash into labelled pots. The card cannot spend pot money, so the house deposit survives payday.', '#/app/goals', 'Open goals'],
    ['repeat', 'Auto-invest rules', 'Weekly crypto, monthly ETFs, payday goal top ups. Rules show their next run date and can pause instantly.', '#/app/auto-invest', 'Manage rules'],
    ['card', 'The Meridian debit card', 'Charcoal finish, gold chip, instant freeze, spending limits you control, and every payment logged beside your investments.', '#/app/cards', 'See the card'],
  ];
  return (
    <>
      <Mnav active="Features" />
      <section className="silk" style={{ padding: 'clamp(52px,8vw,92px) 0' }}>
        <div className="wrap" style={{ position: 'relative', zIndex: 1 }}>
          <span className="eyebrow">Features</span>
          <h1 className="h-display" style={{ margin: '16px 0', maxWidth: '16ch' }}>Everything your money does, in one place.</h1>
          <p className="lede">Six tools that share one set of numbers, so a deposit, a dividend and a goal contribution all agree with each other.</p>
          <div className="hero-ctas"><a className="btn btn-primary" href="#/app/overview">Try the live demo</a><a className="btn btn-ghost" href="#/pricing">See pricing</a></div>
        </div>
      </section>
      <section className="section">
        <div className="wrap"><div className="grid-2">
          {rows.map((r) => (
            <article className="card feature reveal" key={r[1]}>
              <div className="ic"><Icon name={r[0]} size={26} /></div><h3>{r[1]}</h3><p>{r[2]}</p>
              <a className="more" href={r[3]}>{r[4]} <Icon name="arrow" size={16} /></a>
            </article>
          ))}
        </div></div>
      </section>
      <section className="section" style={{ background: 'var(--wash)', borderBlock: '1px solid var(--line)' }}>
        <div className="wrap split">
          <div className="reveal">
            <span className="eyebrow dark">Security and control</span>
            <h2 className="h2" style={{ margin: '14px 0' }}>Your approval is the product.</h2>
            <p className="lede">Meridian proposes, you dispose. Connections are read only until you authorise a move, card controls are instant, and every action lands in your activity log with a plain English description.</p>
            <ul style={{ listStyle: 'none', display: 'grid', gap: 12, marginTop: 24 }}>
              {['No trades without your explicit approval', 'Instant card freeze and spending limits', 'Full activity history, exportable any time', 'Hide balances with one tap'].map((x) => (
                <li style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontWeight: 600 }} key={x}><Icon name="check" size={20} />{x}</li>
              ))}
            </ul>
          </div>
          <div className="reveal" style={{ maxWidth: 440, justifySelf: 'center', width: '100%' }}>
            <div style={{ aspectRatio: '1.586' }}><DebitCard /></div>
            <p className="small muted" style={{ textAlign: 'center', marginTop: 16 }}>The Meridian debit card. Freeze it from the demo, right now.</p>
            <p style={{ textAlign: 'center', marginTop: 14 }}><a className="btn btn-dark" href="#/app/cards">Open card controls</a></p>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="silk cta-band reveal">
            <h2 className="h2">Start free, upgrade when it earns it.</h2>
            <p className="lede" style={{ color: 'rgba(250,246,240,.88)' }}>Starter costs nothing and includes the dashboard, watchlist and card.</p>
            <a className="btn btn-primary" href="#/signup">Create your account</a>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}

export function PricingPage() {
  useReveal();
  const cmp = [['Net worth dashboard', 'Yes', 'Yes', 'Yes'], ['Linked accounts', '1', 'Unlimited', 'Unlimited'], ['AI drift alerts', 'Monthly summary', 'Real time', 'Real time'], ['Rebalance plans', 'View only', 'Apply in app', 'Adviser reviewed'], ['Auto-invest rules', '1 rule', 'Unlimited', 'Unlimited'], ['Savings goal pots', '2 goals', 'Unlimited', 'Unlimited'], ['Named UK adviser', 'No', 'No', 'Quarterly reviews'], ['Family accounts', 'No', 'No', 'Up to 4 people'], ['Support', 'Email', 'Priority', 'Same day, 7 days']];
  return (
    <>
      <Mnav active="Pricing" />
      <section className="silk" style={{ padding: 'clamp(52px,8vw,92px) 0' }}>
        <div className="wrap" style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <span className="eyebrow">Pricing</span>
          <h1 className="h-display" style={{ margin: '16px auto', maxWidth: '18ch' }}>Fair pricing, in pounds, with no dealing fees.</h1>
          <p className="lede" style={{ marginInline: 'auto' }}>Toggle yearly billing to save 20%. Every plan starts in the demo, so you can feel the product before paying a penny.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div id="pricingMain"><Pricing /></div>
          <div className="section-head reveal" style={{ marginTop: 70 }}>
            <span className="eyebrow dark">Compare</span>
            <h2 className="h3" style={{ fontSize: '2rem' }}>Plan by plan, line by line.</h2>
          </div>
          <div className="table-scroll reveal">
            <table className="compare">
              <thead><tr><th>Feature</th><th>Starter</th><th>Plus</th><th>Private</th></tr></thead>
              <tbody>
                {cmp.map((r) => (
                  <tr key={r[0]}>
                    <td><b>{r[0]}</b></td>
                    {r.slice(1).map((c, i) => (
                      <td key={i}>{c === 'Yes' ? <span className="up" style={{ fontWeight: 800 }}>Included</span> : c === 'No' ? <span className="muted">Not included</span> : c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="split" style={{ marginTop: 70, alignItems: 'start' }}>
            <div className="reveal">
              <span className="eyebrow dark">Pricing questions</span>
              <h2 className="h3" style={{ fontSize: '2rem', margin: '12px 0' }}>The small print, in large type.</h2>
              <p className="lede">No exit fees, no dealing commissions in demo pricing, and your data export is always free.</p>
            </div>
            <div className="reveal"><FaqList items={[FAQS[3], FAQS[6], FAQS[5]]} /></div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}

export function AboutPage() {
  useReveal();
  const team = [
    ['Amara Osei', 'Founder, product', 'Former private banking product lead who got tired of telling clients to check four apps and a spreadsheet.'],
    ['Tomás Ribeiro', 'Head of AI guidance', 'Builds models that must explain themselves in plain English before they are allowed near a portfolio.'],
    ['Grace Whitfield', 'Head of advice', 'Chartered financial planner, fifteen years with UK families, guardian of the Private plan reviews.'],
    ['Yusuf Adeyemi', 'Engineering lead', 'Open Banking specialist. Believes a balance that does not reconcile is a bug, not a rounding choice.'],
  ];
  return (
    <>
      <Mnav active="About" />
      <section className="silk" style={{ padding: 'clamp(52px,8vw,92px) 0' }}>
        <div className="wrap" style={{ position: 'relative', zIndex: 1 }}>
          <span className="eyebrow">About Meridian</span>
          <h1 className="h-display" style={{ margin: '16px 0', maxWidth: '17ch' }}>Wealth tools used to be for the already wealthy.</h1>
          <p className="lede">Meridian exists to give everyday UK investors the clarity private banking clients take for granted: one number, one plan, and guidance that explains itself.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="stat-grid">
            {[['2026', 'concept launched'], ['4', 'asset classes unified'], ['20%', 'yearly billing saving'], ['£0', 'to start on Starter']].map((s) => (
              <div className="card stat reveal" key={s[1]}><b>{s[0]}</b><span>{s[1]}</span></div>
            ))}
          </div>
          <div className="split" style={{ marginTop: 64 }}>
            <div className="reveal">
              <span className="eyebrow dark">Our principles</span>
              <h2 className="h2" style={{ margin: '14px 0' }}>Calm is a feature.</h2>
              <p className="lede">Markets shout. Your dashboard should not. We design for the monthly check in, not the minute by minute stare, and we would rather explain one good decision than gamify a hundred small ones.</p>
            </div>
            <div style={{ display: 'grid', gap: 14 }}>
              {[['Explain, then act', 'Every suggestion carries its reasoning and its maths.'], ['Approval always', 'No silent trades, no dark patterns, no surprise fees.'], ['One set of numbers', 'Deposits, dividends and goals reconcile across every screen.'], ['Honest about risk', 'Capital at risk, stated plainly, wherever returns are mentioned.']].map((p) => (
                <div className="card panel reveal" style={{ padding: '20px 24px' }} key={p[0]}>
                  <h3 style={{ fontSize: '1.05rem', marginBottom: 5 }}>{p[0]}</h3><p className="muted">{p[1]}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="section-head reveal" style={{ marginTop: 76 }}>
            <span className="eyebrow dark">The team</span>
            <h2 className="h2">Small team, serious standards.</h2>
          </div>
          <div className="grid-2">
            {team.map((m) => (
              <article className="card team-card reveal" key={m[0]}>
                <span className="avatar">{m[0].split(' ').map((x) => x[0]).join('')}</span>
                <h3>{m[0]}</h3><div className="role">{m[1]}</div><p>{m[2]}</p>
              </article>
            ))}
          </div>
          <div className="silk cta-band reveal" style={{ marginTop: 70 }}>
            <h2 className="h2">See what calm looks like.</h2>
            <p className="lede" style={{ color: 'rgba(250,246,240,.88)' }}>The demo runs on sample figures and every control works.</p>
            <a className="btn btn-primary" href="#/app/overview">Open the live demo</a>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}

export function InsightsPage() {
  useReveal();
  const { toast } = useStore();
  const [email, setEmail] = useState('');
  const [emailErr, setEmailErr] = useState(false);
  const [subscribed, setSubscribed] = useState('');
  const hues = ['linear-gradient(150deg,#b98a6b,#7d4f3c)', 'linear-gradient(150deg,#8a6d7b,#4e3a46)', 'linear-gradient(150deg,#9a9a7d,#56563f)', 'linear-gradient(150deg,#7d8a99,#46586b)', 'linear-gradient(150deg,#a98a6b,#6e5638)', 'linear-gradient(150deg,#57504a,#2b2622)'];
  const subscribe = (e) => {
    e.preventDefault();
    const v = email.trim();
    if (!EMAIL_RE.test(v)) { setEmailErr(true); toast('Please enter a valid email to subscribe.'); return; }
    setSubscribed(v);
    toast('Subscribed to the Meridian monthly.');
  };
  return (
    <>
      <Mnav active="Insights" />
      <section className="silk" style={{ padding: 'clamp(52px,8vw,92px) 0' }}>
        <div className="wrap" style={{ position: 'relative', zIndex: 1 }}>
          <span className="eyebrow">Insights</span>
          <h1 className="h-display" style={{ margin: '16px 0', maxWidth: '16ch' }}>Plain English, UK specific, no hype.</h1>
          <p className="lede">Short reads on wrappers, rebalancing, crypto sizing and the habits that quietly build wealth.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="grid-3">
            {ARTICLES.map((a, i) => (
              <article className="card article-card reveal" key={a.slug}>
                <div className="article-art" style={{ background: hues[i % hues.length] }}><span className="tag">{a.tag}</span></div>
                <div className="article-body">
                  <div className="article-meta">{a.mins} minute read</div>
                  <h3>{a.title}</h3><p>{a.stand}</p>
                  <a className="more" style={{ fontWeight: 700, color: 'var(--burg-700)', display: 'inline-flex', gap: 6, alignItems: 'center', minHeight: 40 }} href={'#/insights/' + a.slug}>Read article <Icon name="arrow" size={16} /></a>
                </div>
              </article>
            ))}
          </div>
          <div className="card panel reveal" style={{ marginTop: 48, display: 'flex', gap: 22, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 260 }}>
              <h3 style={{ fontSize: '1.35rem', marginBottom: 6 }}>The Meridian monthly</h3>
              <p className="muted">One email a month: allowance reminders, drift explained, one idea worth your time.</p>
            </div>
            <form id="newsletterForm" style={{ display: 'flex', gap: 10, flex: 1, minWidth: 280 }} onSubmit={subscribe}>
              {subscribed ? (
                <p style={{ fontWeight: 800, color: 'var(--green)' }}>Subscribed. The next Meridian monthly lands in {subscribed}.</p>
              ) : (
                <>
                  <label className="tiny" htmlFor="nlEmail" style={{ position: 'absolute', left: -9999 }}>Email address</label>
                  <input className={'input' + (emailErr ? ' err' : '')} id="nlEmail" type="email" placeholder="you@example.co.uk" style={{ borderRadius: 999 }} value={email} onChange={(e) => setEmail(e.target.value)} />
                  <button className="btn btn-primary" type="submit">Subscribe</button>
                </>
              )}
            </form>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}

export function ArticlePage({ slug }) {
  useReveal();
  const a = ARTICLES.find((x) => x.slug === slug);
  if (!a) return <InsightsPage />;
  const others = ARTICLES.filter((x) => x.slug !== slug).slice(0, 3);
  return (
    <>
      <Mnav active="Insights" />
      <section className="silk" style={{ padding: 'clamp(48px,7vw,80px) 0' }}>
        <div className="wrap" style={{ position: 'relative', zIndex: 1 }}>
          <a href="#/insights" style={{ fontWeight: 700, color: '#dcb493', display: 'inline-flex', minHeight: 40, alignItems: 'center' }}>← All insights</a>
          <div style={{ marginTop: 14 }}><span className="chip" style={{ background: 'rgba(255,255,255,.1)', color: '#fff', borderColor: 'rgba(255,255,255,.3)' }}>{a.tag} · {a.mins} minute read</span></div>
          <h1 className="h2" style={{ margin: '18px 0', maxWidth: '24ch' }}>{a.title}</h1>
          <p className="lede">{a.stand}</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <article className="prose">
            {a.body.map((p, i) => <p key={i}>{p}</p>)}
            <div className="card panel" style={{ marginTop: 34 }}>
              <h3 style={{ marginBottom: 8 }}>Try it in the demo</h3>
              <p className="muted" style={{ marginBottom: 16 }}>The sample portfolio is live. Apply a rebalance, fund a goal, or ask the AI to explain your allocation.</p>
              <a className="btn btn-dark" href="#/app/overview">Open the dashboard</a>
            </div>
            <p className="small muted" style={{ marginTop: 26 }}>General information only, not personal financial advice. Capital at risk.</p>
          </article>
          <div className="section-head" style={{ marginTop: 64 }}>
            <span className="eyebrow dark">Keep reading</span>
            <h2 className="h3" style={{ fontSize: '2rem' }}>More from Insights</h2>
          </div>
          <div className="grid-3">
            {others.map((o) => (
              <article className="card feature" key={o.slug}>
                <span className="chip">{o.tag}</span>
                <h3 style={{ marginTop: 16 }}>{o.title}</h3><p>{o.stand}</p>
                <a className="more" href={'#/insights/' + o.slug}>Read article <Icon name="arrow" size={16} /></a>
              </article>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}

export function ContactPage() {
  useReveal();
  const { toast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Plans and pricing');
  const [msg, setMsg] = useState('');
  const [errs, setErrs] = useState({});
  const [done, setDone] = useState(null);
  const submit = (e) => {
    e.preventDefault();
    const next = {
      name: !(name.trim().length > 1),
      email: !EMAIL_RE.test(email.trim()),
      msg: !(msg.trim().length > 4),
    };
    setErrs(next);
    if (next.name || next.email || next.msg) return;
    const first = name.trim().split(/\s+/)[0];
    setDone({ name: first, topic });
    toast('Message sent in the demo. Thanks, ' + first + '.');
  };
  return (
    <>
      <Mnav active="Contact" />
      <section className="silk" style={{ padding: 'clamp(52px,8vw,92px) 0' }}>
        <div className="wrap" style={{ position: 'relative', zIndex: 1 }}>
          <span className="eyebrow">Contact</span>
          <h1 className="h-display" style={{ margin: '16px 0', maxWidth: '15ch' }}>Talk to a human.</h1>
          <p className="lede">Questions about plans, the demo, or whether Meridian fits your situation. We reply within one working day.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div className="card panel reveal">
            <h2 className="h3" style={{ marginBottom: 20 }}>Send a message</h2>
            <form id="contactForm" noValidate onSubmit={submit} style={done ? { display: 'none' } : undefined}>
              <div className="field">
                <label htmlFor="cName">Your name</label>
                <input className={'input' + (errs.name ? ' err' : '')} id="cName" autoComplete="name" placeholder="Alex Morgan" value={name} onChange={(e) => setName(e.target.value)} />
                <div className={'err-msg' + (errs.name ? ' show' : '')} id="cNameErr">Please tell us your name.</div>
              </div>
              <div className="field">
                <label htmlFor="cEmail">Email</label>
                <input className={'input' + (errs.email ? ' err' : '')} id="cEmail" type="email" autoComplete="email" placeholder="you@example.co.uk" value={email} onChange={(e) => setEmail(e.target.value)} />
                <div className={'err-msg' + (errs.email ? ' show' : '')} id="cEmailErr">Please enter a valid email address.</div>
              </div>
              <div className="field">
                <label htmlFor="cTopic">Topic</label>
                <select className="input" id="cTopic" value={topic} onChange={(e) => setTopic(e.target.value)}>
                  <option>Plans and pricing</option><option>The live demo</option><option>Cards and payments</option><option>Something else</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="cMsg">Message</label>
                <textarea className={'input' + (errs.msg ? ' err' : '')} id="cMsg" rows="5" placeholder="How can we help?" value={msg} onChange={(e) => setMsg(e.target.value)}></textarea>
                <div className={'err-msg' + (errs.msg ? ' show' : '')} id="cMsgErr">Please write a few words so we can help.</div>
              </div>
              <button className="btn btn-primary" type="submit" style={{ width: '100%' }}>Send message</button>
              <p className="small muted" style={{ marginTop: 12 }}>Demo form: your message is confirmed on screen and not sent anywhere.</p>
            </form>
            <div id="contactDone">
              {done && (
                <div style={{ textAlign: 'center', padding: '18px 0' }}>
                  <span className="avatar" style={{ width: 64, height: 64, margin: '0 auto 16px' }}><Icon name="check" size={30} /></span>
                  <h3 style={{ marginBottom: 8 }}>Thanks, {done.name}. Message received.</h3>
                  <p className="muted">Topic: {done.topic}. In a live service we would reply within one working day. This demo keeps your message on this page only.</p>
                  <p style={{ marginTop: 18 }}><a className="btn btn-dark" href="#/app/overview">Open the live demo meanwhile</a></p>
                </div>
              )}
            </div>
          </div>
          <div style={{ display: 'grid', gap: 16 }}>
            {[
              ['mail', 'Email us', 'hello@meridianwealth.example', 'Replies within one working day, Monday to Friday.'],
              ['pin', 'Visit', '14 Finsbury Square, London EC2A', 'Concept office address for this demonstration.'],
              ['cal', 'Book a call', 'Private plan reviews', 'Quarterly video reviews with a named UK adviser on the Private plan.'],
            ].map((c) => (
              <div className="card panel reveal" style={{ display: 'flex', gap: 16 }} key={c[1]}>
                <div className="ic" style={{ width: 50, height: 50, borderRadius: 15, background: 'var(--wash)', border: '1px solid var(--line)', display: 'grid', placeItems: 'center', color: 'var(--burg-700)', flex: 'none' }}><Icon name={c[0]} size={24} /></div>
                <div><h3 style={{ fontSize: '1.08rem' }}>{c[1]}</h3><p style={{ fontWeight: 700, color: 'var(--burg-800)' }}>{c[2]}</p><p className="muted small">{c[3]}</p></div>
              </div>
            ))}
            <div className="card panel reveal">
              <h3 style={{ marginBottom: 8 }}>Prefer to explore first?</h3>
              <p className="muted" style={{ marginBottom: 16 }}>The demo dashboard answers most questions faster than we can.</p>
              <a className="btn btn-dark" href="#/app/overview">Open the live demo</a>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}

export function FaqPage() {
  useReveal();
  return (
    <>
      <Mnav active="FAQ" />
      <section className="silk" style={{ padding: 'clamp(52px,8vw,92px) 0' }}>
        <div className="wrap" style={{ position: 'relative', zIndex: 1 }}>
          <span className="eyebrow">FAQ</span>
          <h1 className="h-display" style={{ margin: '16px 0' }}>Questions, answered straight.</h1>
          <p className="lede">Cost, risk, the AI, and what this concept demo is and is not.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap" style={{ maxWidth: 860 }}>
          <FaqList items={FAQS} />
          <div className="card panel" style={{ marginTop: 36, textAlign: 'center' }}>
            <h3 style={{ marginBottom: 8 }}>Still curious?</h3>
            <p className="muted" style={{ marginBottom: 18 }}>Message the team or open the demo and poke every control. They all work.</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <a className="btn btn-dark" href="#/contact">Contact us</a>
              <a className="btn btn-outline" href="#/app/overview">Open the demo</a>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}

export function LegalPage({ kind }) {
  useReveal();
  const docs = {
    risk: ['Risk warning', ['Capital at risk. The value of investments can fall as well as rise, and you may get back less than you put in. Past performance is not a reliable indicator of future results.', 'Cryptoassets are volatile, can lose all value, and are not covered by the Financial Services Compensation Scheme. Only invest money you can afford to leave invested, and consider regulated advice for decisions that matter.', 'Meridian Wealth is a concept demonstration. It is not authorised or regulated by the Financial Conduct Authority, does not hold client money, and nothing on this site is personal financial advice.']],
    privacy: ['Privacy notice', ['This concept demo runs entirely in your browser. The sample figures, demo account and anything you type into forms stay on this page and are not sent to a server or stored after you leave.', 'A live Meridian service would explain, in this notice, what personal data it collects, the lawful basis for each use, retention periods, and your rights under UK GDPR, including access, correction and deletion.', 'Questions about this demo can be sent through the contact page.']],
    terms: ['Terms of use', ['This site is a concept demonstration provided for illustration. Sample figures are fictional, plans and prices are illustrative, and no contract for financial services is formed by using the demo.', 'You may explore the demo freely. Do not rely on anything here as financial advice, an offer, or a recommendation to buy or sell any investment.', 'If a live service launches, full terms covering accounts, fees, execution, complaints and compensation would replace this summary.']],
  };
  const d = docs[kind] || docs.risk;
  return (
    <>
      <Mnav active="" />
      <section className="silk" style={{ padding: 'clamp(48px,7vw,76px) 0' }}>
        <div className="wrap" style={{ position: 'relative', zIndex: 1 }}>
          <span className="eyebrow">Legal</span>
          <h1 className="h-display" style={{ marginTop: 14 }}>{d[0]}</h1>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <article className="prose">
            {d[1].map((p, i) => <p key={i}>{p}</p>)}
            <p><a className="btn btn-dark" href="#/">Back to home</a></p>
          </article>
        </div>
      </section>
      <Footer />
    </>
  );
}

export function AuthPage({ mode }) {
  useReveal();
  const { S, update, toast } = useStore();
  const signup = mode === 'signup';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [terms, setTerms] = useState(false);
  const [errs, setErrs] = useState({});
  const submit = (e) => {
    e.preventDefault();
    const next = {
      name: signup ? !(name.trim().length > 1) : false,
      email: !EMAIL_RE.test(email.trim()),
      pass: !(pass.length >= 8),
      terms: signup ? !terms : false,
    };
    setErrs(next);
    if (next.name || next.email || next.pass || next.terms) return;
    const plan = S.selectedPlan;
    const first = signup ? (name.trim().split(/\s+/)[0] || 'there') : firstName(S);
    update((d) => {
      if (signup) { d.user.name = name.trim(); d.user.plan = d.selectedPlan; }
      d.user.email = email.trim();
    });
    location.hash = '#/app/overview';
    toast(signup ? 'Account created on the ' + plan + ' plan. Welcome, ' + first + '.' : 'Welcome back, ' + first + '.');
  };
  const demoLogin = () => {
    location.hash = '#/app/overview';
    toast('Welcome back, ' + firstName(S) + '. Demo account loaded.');
  };
  return (
    <>
      <Mnav active="" />
      <section className="silk auth-shell">
        <div className="card auth-card">
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <LogoMark size={46} />
            <h1 className="h3" style={{ marginTop: 14 }}>{signup ? 'Create your account' : 'Welcome back'}</h1>
            <p className="muted small" style={{ marginTop: 6 }}>{signup ? 'Free Starter plan. Demo figures included so you can explore instantly.' : 'Log in to the demo account, or use any email and password.'}</p>
          </div>
          <form id="authForm" noValidate onSubmit={submit}>
            {signup && (
              <div className="field">
                <label htmlFor="aName">Full name</label>
                <input className={'input' + (errs.name ? ' err' : '')} id="aName" autoComplete="name" placeholder="Alex Morgan" value={name} onChange={(e) => setName(e.target.value)} />
                <div className={'err-msg' + (errs.name ? ' show' : '')} id="aNameErr">Please enter your name.</div>
              </div>
            )}
            <div className="field">
              <label htmlFor="aEmail">Email</label>
              <input className={'input' + (errs.email ? ' err' : '')} id="aEmail" type="email" autoComplete="email" placeholder="you@example.co.uk" value={email} onChange={(e) => setEmail(e.target.value)} />
              <div className={'err-msg' + (errs.email ? ' show' : '')} id="aEmailErr">Please enter a valid email address.</div>
            </div>
            <div className="field">
              <label htmlFor="aPass">Password</label>
              <input className={'input' + (errs.pass ? ' err' : '')} id="aPass" type="password" autoComplete={signup ? 'new-password' : 'current-password'} placeholder="At least 8 characters" value={pass} onChange={(e) => setPass(e.target.value)} />
              <div className={'err-msg' + (errs.pass ? ' show' : '')} id="aPassErr">Password needs at least 8 characters.</div>
            </div>
            {signup && (
              <>
                <div className="field">
                  <label>Choose your plan</label>
                  <div className="plan-pick" id="planPick">
                    {PLANS.map((p) => (
                      <button type="button" data-pick={p.name} className={S.selectedPlan === p.name ? 'on' : ''} key={p.name} onClick={() => update((d) => { d.selectedPlan = p.name; })}>
                        {p.name}<small>{p.monthly === 0 ? 'Free' : '£' + (S.billing === 'yearly' ? p.yearly : p.monthly).toFixed(2) + ' / mo'}</small>
                      </button>
                    ))}
                  </div>
                </div>
                <label className="check-row" style={{ marginBottom: 18 }}>
                  <input type="checkbox" id="aTerms" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
                  <span>I understand this is a concept demo with sample data, that capital is at risk when investing, and I agree to the <a href="#/legal/terms" style={{ textDecoration: 'underline', fontWeight: 700 }}>terms</a>.</span>
                </label>
                <div className={'err-msg' + (errs.terms ? ' show' : '')} id="aTermsErr" style={{ margin: '-10px 0 14px' }}>Please tick to continue.</div>
              </>
            )}
            <button className="btn btn-primary" type="submit" style={{ width: '100%' }}>{signup ? 'Create account and open demo' : 'Log in to demo'}</button>
          </form>
          <button className="btn btn-outline" id="demoLogin" style={{ width: '100%', marginTop: 12 }} onClick={demoLogin}>Continue as {firstName(S)}, demo account</button>
          <p className="small muted" style={{ textAlign: 'center', marginTop: 18 }}>
            {signup ? (
              <>Already have an account? <a href="#/login" style={{ fontWeight: 800, color: 'var(--burg-700)' }}>Log in</a></>
            ) : (
              <>New to Meridian? <a href="#/signup" style={{ fontWeight: 800, color: 'var(--burg-700)' }}>Start free</a></>
            )}
          </p>
        </div>
      </section>
      <Footer />
    </>
  );
}
