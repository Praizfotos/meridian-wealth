import React, { useEffect, useRef, useState } from 'react';
import { ASSETS, CATALOGUE, ICONS, RANGE_GAIN, RANGE_DAYS, ASSET_COLORS, PLANS, FAQS, APP_NAV } from '../data.js';
import { pct, firstName, classTotals, netWorth, addActivity, rebalancePlan, applyRebalance, greeting } from '../lib.js';
import { useStore } from '../store.jsx';

/* ---------- Icons ---------- */
/* ICONS values are SVG inner markup strings. Parse the small fixed set of
   path, circle and rect elements into JSX without injecting raw HTML. */
const iconCache = {};
function parseIconMarkup(markup) {
  if (!markup) return null;
  if (iconCache[markup]) return iconCache[markup];
  const els = [];
  const tagRe = /<(path|circle|rect)\b([^>]*?)\/>/g;
  let m;
  while ((m = tagRe.exec(markup)) !== null) {
    const attrs = {};
    const attrRe = /([\w-]+)="([^"]*)"/g;
    let a;
    while ((a = attrRe.exec(m[2])) !== null) attrs[a[1]] = a[2];
    els.push(React.createElement(m[1], { key: els.length, ...attrs }));
  }
  iconCache[markup] = els;
  return els;
}

export function Icon({ name, size }) {
  const s = size || 22;
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {parseIconMarkup(ICONS[name] || '')}
    </svg>
  );
}

export function LogoMark({ size }) {
  const s = size || 34;
  const inner = Math.round(s * 0.62);
  return (
    <span className="logo-mark" style={{ width: s + 'px', height: s + 'px' }}>
      <svg width={inner} height={inner} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19V6l8 8 8-8v13" />
      </svg>
    </span>
  );
}

export function DebitCard({ extra, style, className }) {
  const { S } = useStore();
  const num = S.card.showNumber ? '5312  ••••  ••••  2026' : '••••  ••••  ••••  2026';
  const cardStyle = style || (extra && typeof extra === 'object' ? extra : undefined);
  return (
    <div className={'debit' + (S.card.frozen ? ' frozen' : '') + (className ? ' ' + className : '')} style={cardStyle}>
      {S.card.frozen ? <span className="frozen-tag">Frozen</span> : null}
      <div className="row"><span className="brand"><LogoMark size={28} />Meridian</span><span className="kind">Debit</span></div>
      <div className="row" style={{ alignItems: 'center' }}><span className="num">{num}</span><span className="chip-gold" aria-hidden="true"></span></div>
      <div className="meta"><span>{S.user.name.toUpperCase()}</span><span>Expires 09 / 29</span></div>
    </div>
  );
}

export function AllocBars({ height }) {
  const { S } = useStore();
  const t = classTotals(S);
  const nw = netWorth(S);
  const max = Math.max(t.stocks, t.crypto, t.etfs, t.cash);
  return (
    <div className="alloc-bars" style={{ height: (height || 118) + 'px' }}>
      {Object.keys(ASSETS).map((k) => {
        const p = t[k] / nw * 100;
        const h = Math.max(10, t[k] / max * (height ? height - 44 : 74));
        return (
          <div className="alloc-col" key={k}>
            <b>{pct(p, 0)}</b>
            <div className="alloc-bar" style={{ height: h + 'px', background: 'repeating-linear-gradient(180deg,' + ASSETS[k].color + ' 0 7px,rgba(255,255,255,.35) 7px 9px)' }}></div>
            <span>{ASSETS[k].label}</span>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Chart helpers (series, labels, tooltip meta) ---------- */
function seriesFor(S, range) {
  const end = netWorth(S);
  const n = range === '1W' ? 35 : range === '1M' ? 44 : range === '3M' ? 60 : range === '1Y' ? 84 : 96;
  const startFrac = range === '1W' ? 0.992 : range === '1M' ? 0.981 : range === '3M' ? 0.956 : range === '1Y' ? 0.876 : 0.722;
  const pts = [];
  let seed = 7;
  for (let i = 0; i < n; i++) {
    seed = (seed * 9301 + 49297) % 233280;
    const r = seed / 233280;
    const f = i / (n - 1);
    const base = startFrac + (1 - startFrac) * Math.pow(f, 1.15);
    const wiggle = Math.sin(i * 0.9) * 0.008 + (r - 0.5) * 0.014;
    pts.push(end * (base + wiggle * (1 - f * 0.7)));
  }
  pts[n - 1] = end;
  return pts;
}

function chartLabels(range) {
  const now = new Date();
  const out = [];
  let i, d;
  if (range === '1W') {
    for (i = 6; i >= 0; i--) { d = new Date(now); d.setDate(d.getDate() - i); out.push(d.toLocaleDateString('en-GB', { weekday: 'short' })); }
    return out;
  }
  if (range === '1M') return ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Today'];
  if (range === '3M') {
    for (i = 3; i >= 0; i--) { d = new Date(now.getFullYear(), now.getMonth() - i, 1); out.push(d.toLocaleDateString('en-GB', { month: 'short' })); }
    return out;
  }
  if (range === 'All') {
    for (i = 3; i >= 0; i--) out.push(String(now.getFullYear() - i));
    return out;
  }
  for (i = 11; i >= 0; i--) { d = new Date(now.getFullYear(), now.getMonth() - i, 1); out.push(d.toLocaleDateString('en-GB', { month: 'short' })); }
  return out;
}

function chartPointMeta(range, pts, i) {
  const d = new Date();
  d.setDate(d.getDate() - Math.round((1 - i / (pts.length - 1)) * RANGE_DAYS[range]));
  const chg = (pts[i] / pts[0] - 1) * 100;
  return {
    value: pts[i],
    chg: (chg >= 0 ? '+' : '') + chg.toFixed(1) + '%',
    date: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + ' vs start'
  };
}

export function BarChart({ range, mini, preview }) {
  const { S, gbp } = useStore();
  const isMini = preview != null ? preview : mini;
  const rng = range || '1Y';
  const [hover, setHover] = useState(null);
  const [prevRange, setPrevRange] = useState(rng);
  if (rng !== prevRange) {
    /* Original rerender rebuilt the chart with the default tooltip. */
    setPrevRange(rng);
    setHover(null);
  }
  const pts = seriesFor(S, rng);
  const w = 720;
  const h = isMini ? 190 : 220;
  const min = Math.min.apply(null, pts) * 0.995;
  const max = Math.max.apply(null, pts) * 1.004;
  const bw = w / pts.length;
  const defI = Math.round((pts.length - 1) * 0.62);
  const activeI = hover == null ? defI : hover;
  const meta = chartPointMeta(rng, pts, activeI);
  const tipTop = isMini ? 34 : 52;
  const tipLeft = hover == null
    ? (defI / (pts.length - 1) * 100).toFixed(1) + '%'
    : Math.max(13, Math.min(87, hover / (pts.length - 1) * 100)) + '%';

  function move(e) {
    const box = e.currentTarget;
    const r = box.getBoundingClientRect();
    const cx = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
    let i = Math.round(cx / r.width * (pts.length - 1));
    i = Math.max(0, Math.min(pts.length - 1, i));
    setHover(i);
  }

  return (
    <React.Fragment>
      <div
        className="ov-chart"
        id={isMini ? undefined : 'chartBox'}
        onMouseMove={isMini ? undefined : move}
        onTouchMove={isMini ? undefined : move}
      >
        <svg viewBox={'0 0 ' + w + ' ' + h} width="100%" height={isMini ? 168 : 178} preserveAspectRatio="none" role="img" aria-label={'Net worth bar chart, ' + rng + ' range'}>
          {pts.map((v, i) => {
            const bh = Math.max(6, (v - min) / (max - min) * (h - 46));
            const x = i * bw + bw * 0.22;
            const y = h - 8 - bh;
            const hot = Math.abs(i - activeI) <= 1;
            return (
              <rect
                key={i}
                className="ov-bar"
                data-i={i}
                x={x.toFixed(1)}
                y={y.toFixed(1)}
                width={(bw * 0.56).toFixed(1)}
                height={bh.toFixed(1)}
                rx="2"
                fill={hot ? '#2b2622' : '#ddd5cc'}
              />
            );
          })}
        </svg>
        <div className="ov-tip" id={isMini ? undefined : 'chartTip'} style={{ left: tipLeft, top: tipTop + 'px' }}>
          <b>{gbp(meta.value)}</b><span className="tp">{meta.chg}</span><small>{meta.date}</small>
        </div>
      </div>
      <div className="ov-months">
        {chartLabels(rng).map((l, i) => <span key={i}>{l}</span>)}
      </div>
    </React.Fragment>
  );
}

export function Ring({ goal, g, size }) {
  const { S } = useStore();
  const goalObj = goal || g || S.goals[0];
  const s = size || 96;
  const p = Math.min(100, goalObj.saved / goalObj.target * 100);
  const r = (s / 2) - 9;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: s + 'px', height: s + 'px' }}>
      <svg viewBox={'0 0 ' + s + ' ' + s} width={s} height={s} aria-hidden="true">
        <circle cx={s / 2} cy={s / 2} r={r} fill="none" stroke="#eae2d8" strokeWidth="11" />
        <circle cx={s / 2} cy={s / 2} r={r} fill="none" stroke={goalObj.color} strokeWidth="11" strokeLinecap="round" strokeDasharray={c.toFixed(1)} strokeDashoffset={(c * (1 - p / 100)).toFixed(1)} />
      </svg>
      <span className="val">{pct(p, 0)}</span>
    </div>
  );
}

export function NwFigure() {
  const { S } = useStore();
  if (S.hideBalances) return <span className="ov-figure">£••••</span>;
  const nw = netWorth(S);
  let whole = Math.floor(nw);
  let pence = Math.round((nw - whole) * 100);
  if (pence === 100) { whole += 1; pence = 0; }
  return (
    <span className="ov-figure">
      {'£' + whole.toLocaleString('en-GB')}
      <span className="pence">{'.' + (pence < 10 ? '0' : '') + pence}</span>
    </span>
  );
}

export function AllocStrips() {
  const { S } = useStore();
  const t = classTotals(S);
  const nw = netWorth(S);
  return (
    <div className="ov-alloc">
      {Object.keys(ASSETS).map((k, ki) => {
        const p = t[k] / nw * 100;
        let seed = 11 + ki * 37;
        const bars = [];
        for (let i = 0; i < 13; i++) {
          seed = (seed * 9301 + 49297) % 233280;
          const f = 0.34 + (seed / 233280) * 0.66;
          bars.push(
            <i key={i} style={{ height: Math.round(f * 100) + '%', background: ASSETS[k].color, opacity: (0.55 + f * 0.45).toFixed(2) }}></i>
          );
        }
        return (
          <div className="ov-alloc-col" key={k}>
            <div className="apct">{pct(p, 0)}</div>
            <div className="ov-strips">{bars}</div>
            <div className="ov-legend"><span className="swatch" style={{ background: ASSETS[k].color }}></span>{ASSETS[k].label}</div>
          </div>
        );
      })}
    </div>
  );
}

export function AiBanner({ mini, preview }) {
  const { S, update, toast, openModal, gbp } = useStore();
  const isMini = preview != null ? preview : mini;
  const t = classTotals(S);
  const nw = netWorth(S);
  const cryptoPct = t.crypto / nw * 100;
  const trim = Math.max(0, t.crypto - nw * ASSETS.crypto.target / 100);
  if (S.aiDismissed) {
    return (
      <div className="ov-ai" style={{ background: 'var(--wash)', color: 'var(--ink)' }}>
        <div className="ai-body">
          <p style={{ color: 'var(--ink-2)' }}><b style={{ color: 'var(--ink)' }}>Suggestion dismissed.</b> Meridian will flag drift again if crypto moves another two points.</p>
          <div className="ai-actions">
            <button className="btn btn-outline btn-sm" id="aiUndo" onClick={() => update((d) => { d.aiDismissed = false; })}>Undo</button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="ov-ai">
      <div className="ai-body">
        <span className="ai-tag"><Icon name="spark" size={14} />AI Suggestion</span>
        <p>{isMini
          ? 'Crypto is ' + pct(cryptoPct, 0) + ', ' + Math.max(0, Math.round(cryptoPct - 15)) + ' points over your 15% target. Trim ' + gbp(trim) + ' to restore your shape.'
          : 'Crypto is ' + pct(cryptoPct, 0) + ' of your wealth, ' + Math.max(0, Math.round(cryptoPct - 15)) + ' points over your 15% target after this week move. Trimming ' + gbp(trim) + ' restores your shape.'}</p>
        <div className="ai-actions">
          <button className="btn btn-white btn-sm" data-ai-review onClick={() => openModal(<RebalanceModal />)}>Review plan <Icon name="arrow" size={15} /></button>
          <button
            className="dismiss"
            id="aiDismiss"
            onClick={() => { update((d) => { d.aiDismissed = true; }); toast('Suggestion dismissed. You can undo it on the overview.'); }}
          >Dismiss</button>
        </div>
      </div>
      <div className="coin-stack" aria-hidden="true"><span className="coin small">£</span><span className="coin big">₿</span></div>
    </div>
  );
}

export function OvWatchRows({ limit }) {
  const { S, update, toast, gbp2 } = useStore();
  if (!S.watchlist.length) {
    return <div className="empty"><b>Watchlist is empty</b>Add a stock, fund or crypto to track it here.</div>;
  }
  return (
    <React.Fragment>
      {S.watchlist.slice(0, limit || 4).map((sym) => {
        const c = CATALOGUE.filter((x) => x.sym === sym)[0];
        if (!c) return null;
        return (
          <div className="ov-row" key={sym}>
            <span className="ov-asset" style={{ background: ASSET_COLORS[c.sym] || '#5f4a54' }}>{c.sym.slice(0, 2)}</span>
            <div className="grow"><b>{c.name}</b><span>{c.sym}</span></div>
            <div className="right">
              <b>{gbp2(c.price)}</b>
              <span className={c.change >= 0 ? 'up' : 'down'}>{(c.change >= 0 ? '+' : '') + c.change.toFixed(1) + '%'}</span>
            </div>
            <button
              className="mini-x"
              data-unwatch={c.sym}
              aria-label={'Remove ' + c.sym + ' from watchlist'}
              onClick={() => { update((d) => { d.watchlist = d.watchlist.filter((x) => x !== c.sym); }); toast(c.sym + ' removed from watchlist.'); }}
            ><Icon name="x" size={15} /></button>
          </div>
        );
      })}
    </React.Fragment>
  );
}

export function OvActivityRows({ list, items, rows }) {
  const { S, signed } = useStore();
  const icons = { deposit: 'download', withdraw: 'upload', trade: 'repeat', dividend: 'wallet', goal: 'target', card: 'card' };
  const data = list || items || rows || S.activity.slice(0, 4);
  return (
    <React.Fragment>
      {data.map((a) => (
        <div className="ov-row" key={a.id}>
          <span className="ov-act-ic"><Icon name={icons[a.type] || 'list'} size={17} /></span>
          <div className="grow"><b>{a.title}</b><span>{a.detail}</span></div>
          <div className="right">
            <b className={a.amount > 0 ? 'up' : ''}>{a.amount === 0 ? 'No cash move' : signed(a.amount)}</b>
            <span className="muted" style={{ fontWeight: 600 }}>{a.date}</span>
          </div>
        </div>
      ))}
    </React.Fragment>
  );
}

export function AskBar({ mini, preview }) {
  const { toast, askMeridian } = useStore();
  const isMini = preview != null ? preview : mini;
  const [value, setValue] = useState('');
  const inputRef = useRef(null);
  const chips = isMini
    ? ['Crypto over target?', 'House goal pace?']
    : ['Crypto over target?', 'How did I do today?', 'House goal on track?'];

  function onMic() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      toast('Voice input is not available in this browser. Type your question instead.');
      if (inputRef.current) inputRef.current.focus();
      return;
    }
    const rec = new SR();
    rec.lang = 'en-GB';
    rec.interimResults = false;
    rec.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setValue(text);
      askMeridian(text);
    };
    rec.onerror = () => {
      toast('Voice input did not catch that. Type your question instead.');
      if (inputRef.current) inputRef.current.focus();
    };
    toast('Listening. Ask Meridian a question.');
    try {
      rec.start();
    } catch (err) {
      toast('Voice input did not catch that. Type your question instead.');
      if (inputRef.current) inputRef.current.focus();
    }
  }

  return (
    <div className="ask-bar">
      <div className="ask-chips">
        {chips.map((q) => (
          <button type="button" key={q} data-ask-q={q} onClick={() => askMeridian(q)}>{q}</button>
        ))}
      </div>
      <form
        className="ask-form"
        onSubmit={(e) => {
          e.preventDefault();
          const v = value.trim();
          if (v) askMeridian(v);
          else toast('Type a question for Meridian first.');
        }}
      >
        <span className="ask-spark"><Icon name="spark" size={19} /></span>
        <input
          ref={inputRef}
          className="ask-input"
          placeholder={isMini ? 'Ask Meridian' : 'Ask Meridian anything or search...'}
          autoComplete="off"
          aria-label="Ask Meridian anything or search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <button type="button" className="ask-mic" data-mic aria-label="Ask by voice" onClick={onMic}><Icon name="mic" size={19} /></button>
        <button type="submit" className="ask-send" aria-label="Send question"><Icon name="send" size={17} /></button>
      </form>
    </div>
  );
}

/* Original goalCardHTML(mini) shows the Emergency fund goal (falling back to
   the first goal) plus the ask bar. A goal object may be passed to override
   which goal is shown; mini or preview selects the compact preview layout. */
export function GoalCard({ goal, mini, preview }) {
  const { S, gbp } = useStore();
  const isMini = preview != null ? preview : (typeof goal === 'boolean' ? goal : mini);
  const g = (goal && typeof goal === 'object' ? goal : null)
    || S.goals.filter((x) => x.name === 'Emergency fund')[0]
    || S.goals[0];
  const months = g.monthly > 0 ? Math.ceil(Math.max(0, g.target - g.saved) / g.monthly) : 0;
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  const when = g.saved >= g.target
    ? 'Goal reached'
    : 'On track · ' + d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
  const house = S.goals.filter((x) => x.name === 'House deposit')[0] || g;
  const hp = Math.min(100, Math.round(house.saved / house.target * 100));
  return (
    <section className="ov-card ov-goal">
      <div className="ov-card-head">
        <h3>Savings Goals</h3>
        <a className="ov-plus" href="#/app/goals" aria-label="Add to a savings goal"><Icon name="plus" size={18} /></a>
      </div>
      <div className="ov-goal-main">
        <Ring goal={g} size={isMini ? 84 : 96} />
        <div>
          <b>{g.name}</b>
          <div className="muted">{gbp(g.saved) + ' of ' + gbp(g.target)}</div>
          <div className="ov-ontrack"><Icon name="check" size={15} />{when}</div>
        </div>
      </div>
      {isMini ? (
        <div className="goal-extra">
          <div className="ge-row"><span>{gbp(g.monthly) + ' a month'}</span><b>{gbp(Math.max(0, g.target - g.saved)) + ' to go'}</b></div>
          <div className="ge-row"><b>{house.name}</b><span>{gbp(house.saved) + ' of ' + gbp(house.target) + ' · ' + hp + '%'}</span></div>
          <div className="goal-bar" aria-hidden="true"><i style={{ width: hp + '%' }}></i></div>
        </div>
      ) : null}
      <AskBar mini={isMini} />
    </section>
  );
}

/* Original kept the chart range in a module level ui object, so it
   survived route changes. Mirror that here. */
let savedRange = '1Y';

export function DashboardCards({ preview, mini }) {
  const { S, update, toast, gbp2 } = useStore();
  const isMini = preview != null ? preview : mini;
  const [range, setRangeState] = useState(savedRange);
  const setRange = (r) => { savedRange = r; setRangeState(r); };
  const [watchOpen, setWatchOpen] = useState(false);
  const [watchQuery, setWatchQuery] = useState('');
  const watchInputRef = useRef(null);
  const activeRange = isMini ? '1Y' : range;

  const q = watchQuery.trim().toLowerCase();
  const hits = q ? CATALOGUE.filter((c) => (c.sym + ' ' + c.name).toLowerCase().indexOf(q) > -1) : [];

  function addWatch(sym) {
    update((d) => { d.watchlist.push(sym); });
    setWatchOpen(false);
    setWatchQuery('');
    toast(sym + ' added to your watchlist.');
  }

  return (
    <React.Fragment>
      <div className="ov-grid">
        <section className="ov-card">
          <div className="ov-card-head" style={{ alignItems: 'flex-start' }}>
            <div>
              <div className="ov-nw-label">
                Total Net Worth
                {isMini ? null : (
                  <button
                    className="ov-eye"
                    id="eyeBtn"
                    aria-label={S.hideBalances ? 'Show balances' : 'Hide balances'}
                    onClick={() => update((d) => { d.hideBalances = !d.hideBalances; })}
                  ><Icon name={S.hideBalances ? 'eyeOff' : 'eye'} size={17} /></button>
                )}
              </div>
              <NwFigure />
              <div><span className="ov-chip"><Icon name="chart" size={14} />{RANGE_GAIN[activeRange]}</span></div>
            </div>
            <div className="ov-range" role="group" aria-label="Chart range">
              {['1W', '1M', '3M', '1Y', 'All'].map((r) => (
                isMini
                  ? <span key={r} className={r === activeRange ? 'on' : ''}>{r}</span>
                  : <button key={r} data-range={r} className={activeRange === r ? 'on' : ''} onClick={() => setRange(r)}>{r}</button>
              ))}
            </div>
          </div>
          <BarChart range={activeRange} mini={isMini} />
        </section>
        <section className="ov-card">
          <div className="ov-card-head">
            <h3>Allocation</h3>
            {isMini ? null : <a className="link" href="#/app/portfolio" aria-label="Allocation details"><Icon name="menu" size={18} /></a>}
          </div>
          <AllocStrips />
          <AiBanner mini={isMini} />
        </section>
      </div>
      <div className="ov-bottom">
        <section className="ov-card">
          <div className="ov-card-head">
            <h3>Watchlist</h3>
            {isMini
              ? <a className="ov-add" href="#/app/overview"><Icon name="plus" size={14} />Add</a>
              : (
                <button
                  className="ov-add"
                  id="watchToggle"
                  aria-expanded={watchOpen}
                  onClick={() => {
                    const open = !watchOpen;
                    setWatchOpen(open);
                    if (open) setTimeout(() => { if (watchInputRef.current) watchInputRef.current.focus(); }, 0);
                  }}
                ><Icon name="plus" size={14} />Add</button>
              )}
          </div>
          <div id={isMini ? undefined : 'watchRows'}>
            <OvWatchRows limit={4} />
          </div>
          {isMini ? null : (
            <div id="watchSearchWrap" hidden={!watchOpen}>
              <form
                id="watchForm"
                style={{ display: 'flex', gap: '10px', marginTop: '14px' }}
                onSubmit={(e) => {
                  e.preventDefault();
                  const first = hits.filter((c) => S.watchlist.indexOf(c.sym) === -1)[0];
                  if (first) addWatch(first.sym);
                  else if (watchQuery.trim()) toast('Pick a result below to add it to the watchlist.');
                  else toast('Type a company or ticker to search.');
                }}
              >
                <label className="tiny" htmlFor="watchSearch" style={{ position: 'absolute', left: '-9999px' }}>Search to add to watchlist</label>
                <input
                  ref={watchInputRef}
                  className="input"
                  id="watchSearch"
                  placeholder="Search NVIDIA, Lloyds, Solana..."
                  autoComplete="off"
                  style={{ borderRadius: '999px', paddingLeft: '20px', flex: 1, minWidth: 0 }}
                  value={watchQuery}
                  onChange={(e) => setWatchQuery(e.target.value)}
                />
                <button className="btn btn-dark btn-sm" type="submit" style={{ minHeight: '50px' }}>Add</button>
              </form>
              <div id="watchResults" style={{ marginTop: '8px' }}>
                {q ? (
                  hits.length ? hits.map((c) => {
                    const has = S.watchlist.indexOf(c.sym) > -1;
                    return (
                      <div className="list-row" key={c.sym}>
                        <span className="ticker-badge" style={{ background: c.change >= 0 ? '#2c7355' : '#bc443d' }}>{c.sym.slice(0, 4)}</span>
                        <div className="grow"><b>{c.name}</b><span>{c.sym + ' · ' + gbp2(c.price)}</span></div>
                        {has
                          ? <span className="pill burg">Watching</span>
                          : <button type="button" className="btn btn-dark btn-sm" data-addwatch={c.sym} onClick={() => addWatch(c.sym)}>Add</button>}
                      </div>
                    );
                  }) : <p className="small muted" style={{ padding: '10px 2px' }}>No matches in the sample catalogue. Try NVIDIA, Lloyds or Solana.</p>
                ) : null}
              </div>
            </div>
          )}
        </section>
        <GoalCard mini={isMini} />
        <section className="ov-card ov-activity">
          <div className="ov-card-head">
            <h3>Recent Activity</h3>
            <a className="link" href="#/app/activity">View all <Icon name="arrow" size={14} /></a>
          </div>
          <OvActivityRows list={S.activity.slice(0, 4)} />
        </section>
      </div>
    </React.Fragment>
  );
}

export function OvTop({ preview, mini }) {
  const { S, update, toast } = useStore();
  const isMini = preview != null ? preview : mini;
  const [notifOpen, setNotifOpen] = useState(false);
  const unread = S.notifs.filter((n) => !n.read).length;
  const initials = S.user.name.trim().split(/\s+/).map((x) => x[0]).slice(0, 2).join('').toUpperCase();
  return (
    <div className="ov-top">
      <a className="ov-logo" href="#/" aria-label="Meridian Wealth home"><LogoMark size={isMini ? 30 : 34} />Meridian</a>
      <nav className="ov-nav" aria-label="App">
        <a className="ov-pill" href="#/app/overview"><Icon name="grid" size={16} />Overview</a>
        {APP_NAV.slice(1).map((n) => (
          <a className="ov-ic" key={n[0]} href={'#/app/' + n[0]} aria-label={n[1]} title={n[1]}><Icon name={n[2]} size={19} /></a>
        ))}
      </nav>
      <div className="ov-user">
        <div style={{ position: 'relative' }}>
          {isMini ? (
            <a className="ov-bell" href="#/app/overview" aria-label="Open notifications in the demo">
              <Icon name="bell" size={20} />{unread ? <span className="dot"></span> : null}
            </a>
          ) : (
            <button className="ov-bell" id="bellBtn" aria-label="Notifications" onClick={() => setNotifOpen(!notifOpen)}>
              <Icon name="bell" size={20} />{unread ? <span className="dot"></span> : null}
            </button>
          )}
          {isMini ? null : (
            <div id="notifSlot">
              {notifOpen ? (
                <div className="card notif-panel">
                  <div className="panel-head" style={{ marginBottom: '6px' }}>
                    <h3 style={{ fontSize: '1rem' }}>Notifications</h3>
                    <button
                      className="link"
                      id="markRead"
                      style={{ background: 'none', border: 'none', fontWeight: 700, color: 'var(--burg-700)', minHeight: '40px' }}
                      onClick={() => {
                        update((d) => { d.notifs.forEach((n) => { n.read = true; }); });
                        setNotifOpen(false);
                        toast('Notifications marked as read.');
                      }}
                    >Mark all read</button>
                  </div>
                  {S.notifs.map((n) => (
                    <div className="list-row" key={n.id}>
                      <span className="swatch" style={{ background: n.read ? '#d6cec6' : 'var(--orange)', borderRadius: '50%' }}></span>
                      <div className="grow"><span style={{ color: 'var(--ink)', fontSize: '.92rem' }}>{n.text}</span></div>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          )}
        </div>
        <a className="ov-profile" href="#/app/settings">
          <span className="avatar">{initials}</span>
          <span className="ov-profile-txt"><b>{S.user.name}</b><span>{S.user.plan + ' plan'}</span></span>
        </a>
      </div>
    </div>
  );
}

export function OvHead() {
  const { S, openModal } = useStore();
  return (
    <div className="ov-head">
      <div>
        <div className="ov-eyebrow">Your wealth, investments and goals</div>
        <h1 className="ov-greet">{greeting() + ', ' + firstName(S) + '.'}</h1>
      </div>
      <div className="ov-money">
        <button className="btn btn-white" data-money="deposit" onClick={() => openModal(<MoneyModal kind="deposit" />)}><Icon name="download" size={17} />Deposit</button>
        <button className="btn btn-white" data-money="withdraw" onClick={() => openModal(<MoneyModal kind="withdraw" />)}><Icon name="upload" size={17} />Withdraw</button>
      </div>
    </div>
  );
}

/* ---------- Marketing chrome ---------- */
export function Mnav({ active }) {
  const [open, setOpen] = useState(false);
  const links = [['#/features', 'Features'], ['#/pricing', 'Pricing'], ['#/about', 'About'], ['#/insights', 'Insights'], ['#/faq', 'FAQ'], ['#/contact', 'Contact']];
  return (
    <header className="mnav">
      <div className="wrap mnav-in">
        <a className="logo" href="#/" aria-label="Meridian Wealth home"><LogoMark size={34} /><span>Meridian<small>Wealth</small></span></a>
        <nav className="mnav-links" aria-label="Main">
          {links.map((l) => <a key={l[0]} href={l[0]} className={active === l[1] ? 'on' : ''}>{l[1]}</a>)}
        </nav>
        <div className="mnav-cta">
          <a className="btn btn-ghost btn-sm" href="#/login">Log in</a>
          <a className="btn btn-primary btn-sm" href="#/signup">Start free</a>
          <button className="burger" id="burger" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name="menu" size={22} /></button>
        </div>
      </div>
      <div className={'mobile-menu' + (open ? ' open' : '')} id="mobileMenu">
        <div className="wrap">
          {links.map((l) => <a key={l[0]} href={l[0]}>{l[1]}</a>)}
          <div className="row">
            <a className="btn btn-ghost" href="#/login">Log in</a>
            <a className="btn btn-primary" href="#/signup">Start free</a>
          </div>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <a className="logo" href="#/" style={{ color: '#fff' }}><LogoMark size={34} /><span>Meridian<small>Wealth</small></span></a>
            <p style={{ marginTop: '18px', maxWidth: '34ch' }}>Your investments, cash, goals and card in one calm dashboard, with AI guidance that explains every move.</p>
            <p style={{ marginTop: '16px' }}><span className="chip" style={{ background: 'rgba(255,255,255,.08)', color: '#dcb493', borderColor: 'rgba(192,138,99,.4)' }}>Concept demo. Sample data in GBP.</span></p>
          </div>
          <div>
            <h4>Product</h4>
            <ul>
              <li><a href="#/features">Features</a></li>
              <li><a href="#/pricing">Pricing</a></li>
              <li><a href="#/app/overview">Live demo</a></li>
              <li><a href="#/app/cards">Meridian card</a></li>
              <li><a href="#/app/auto-invest">Auto-invest</a></li>
            </ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li><a href="#/about">About us</a></li>
              <li><a href="#/insights">Insights</a></li>
              <li><a href="#/contact">Contact</a></li>
              <li><a href="#/faq">FAQ</a></li>
            </ul>
          </div>
          <div>
            <h4>Legal</h4>
            <ul>
              <li><a href="#/legal/risk">Risk warning</a></li>
              <li><a href="#/legal/privacy">Privacy</a></li>
              <li><a href="#/legal/terms">Terms</a></li>
              <li><a href="#/signup">Open an account</a></li>
            </ul>
          </div>
        </div>
        <div className="foot-word" aria-hidden="true">MERIDIAN <span>WEALTH</span></div>
        <div className="legal">
          <p>Capital at risk. The value of investments can fall as well as rise and you may get back less than you invest. Past performance is not a reliable indicator of future results. Cryptoassets are volatile and are not covered by the Financial Services Compensation Scheme.</p>
          <p>Meridian Wealth is a concept product created for demonstration. It is not authorised or regulated by the Financial Conduct Authority, does not hold client money, and nothing on this site is personal financial advice. Figures shown are illustrative sample data.</p>
          <p>© 2026 Meridian Wealth concept. London, United Kingdom.</p>
        </div>
      </div>
    </footer>
  );
}

export function PopStars() {
  const star = (i) => (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" key={i}>
      <path d="m12 2.6 2.9 5.9 6.5.95-4.7 4.58 1.1 6.47L12 17.45l-5.8 3.05 1.1-6.47L2.6 9.45l6.5-.95Z" />
    </svg>
  );
  return <span className="pop-stars" role="img" aria-label="Five stars">{[0, 1, 2, 3, 4].map(star)}</span>;
}

export function FaqList({ items, pop }) {
  const data = items || FAQS;
  const [openSet, setOpenSet] = useState(() => new Set([0]));
  function toggle(i) {
    setOpenSet((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }
  if (pop) {
    return (
      <div className="pop-faq-list">
        {data.map((f, i) => (
          <div className={'pop-faq-item faq-item' + (openSet.has(i) ? ' open' : '')} key={i}>
            <button className="pop-faq-q" data-faq aria-expanded={openSet.has(i)} onClick={() => toggle(i)}>
              <span className="qtxt">{f[0]}</span>
              <span className="pop-plus" aria-hidden="true"><Icon name="plus" size={19} /></span>
            </button>
            <div className="pop-faq-a"><div className="pop-faq-a-in"><p>{f[1]}</p></div></div>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="faq">
      {data.map((f, i) => (
        <div className={'faq-item' + (openSet.has(i) ? ' open' : '')} key={i}>
          <button className="faq-q" data-faq aria-expanded={openSet.has(i)} onClick={() => toggle(i)}>{f[0]}<Icon name="chev" size={20} /></button>
          <div className="faq-a"><p>{f[1]}</p></div>
        </div>
      ))}
    </div>
  );
}

/* Counting price, as in bindHome: 560ms ease out cubic from the old value. */
function PopPrice({ price }) {
  const [shown, setShown] = useState(price);
  const prevRef = useRef(price);
  useEffect(() => {
    const from = prevRef.current;
    prevRef.current = price;
    if (from === price || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(price);
      return undefined;
    }
    let raf = 0;
    let t0 = null;
    const step = (ts) => {
      if (!t0) t0 = ts;
      const p = Math.min(1, (ts - t0) / 560);
      setShown(from + (price - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
      else setShown(price);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [price]);
  return <span className="pop-price-num" data-price={price}>{shown === 0 ? '£0' : '£' + shown.toFixed(2)}</span>;
}

export function Pricing({ compact, pop }) {
  const { S, update } = useStore();
  const yearly = S.billing === 'yearly';
  if (pop) {
    return (
      <React.Fragment>
        <div className="pop-billing pop-rv" style={{ '--d': 1 }}>
          <div className={'pop-seg' + (yearly ? ' yearly' : '')} role="group" aria-label="Billing period">
            <span className="pop-seg-ind" aria-hidden="true"></span>
            <button type="button" data-billing="monthly" aria-pressed={!yearly} className={!yearly ? 'on' : ''}
              onClick={() => { if (S.billing !== 'monthly') update((d) => { d.billing = 'monthly'; }); }}>Monthly</button>
            <button type="button" data-billing="yearly" aria-pressed={yearly} className={yearly ? 'on' : ''}
              onClick={() => { if (S.billing !== 'yearly') update((d) => { d.billing = 'yearly'; }); }}>Yearly <span className="save-tag">Save 20%</span></button>
          </div>
        </div>
        <div className="pop-plans">
          {PLANS.map((p, i) => {
            const price = yearly ? p.yearly : p.monthly;
            const isPop = p.name === 'Plus';
            return (
              <article className={'pop-plan pop-rv' + (isPop ? ' pop-plan-pop' : '')} style={{ '--d': i }} key={p.name}>
                {isPop ? <span className="pop-pop-badge">Most popular</span> : null}
                <div className="pname">{p.name}</div>
                <div className="pop-price-row"><PopPrice price={price} />
                  <span className="per">{price === 0 ? 'free forever' : 'per month' + (yearly ? ', billed yearly' : '')}</span></div>
                <p className="blurb">{p.blurb}</p>
                <ul>
                  {p.features.map((f) => <li key={f}><span className="pop-check"><Icon name="check" size={14} /></span><span>{f}</span></li>)}
                </ul>
                <button
                  className={'btn ' + (isPop ? 'btn-primary' : 'btn-outline')}
                  data-plan={p.name}
                  onClick={() => { update((d) => { d.selectedPlan = p.name; }); location.hash = '#/signup'; }}
                >{'Start with ' + p.name}</button>
              </article>
            );
          })}
        </div>
      </React.Fragment>
    );
  }
  return (
    <React.Fragment>
      <div className="toggle-row">
        <span style={!yearly ? undefined : { color: 'var(--muted)' }}>Monthly</span>
        <button
          className="switch"
          id="billingToggle"
          role="switch"
          aria-checked={yearly}
          aria-label="Toggle yearly billing"
          onClick={() => update((d) => { d.billing = d.billing === 'yearly' ? 'monthly' : 'yearly'; })}
        ></button>
        <span style={yearly ? undefined : { color: 'var(--muted)' }}>Yearly</span>
        <span className="save-tag">Save 20%</span>
      </div>
      <div className="plans">
        {PLANS.map((p) => {
          const price = yearly ? p.yearly : p.monthly;
          const pop = p.name === 'Plus';
          return (
            <article className={'card plan' + (pop ? ' pop' : '')} key={p.name}>
              {pop ? <span className="pop-tag">Most popular</span> : null}
              <div className="pname">{p.name}</div>
              <div className="price">{price === 0 ? '£0' : '£' + price.toFixed(2)}</div>
              <div className="per">{price === 0 ? 'free forever' : 'per month' + (yearly ? ', billed yearly' : '')}</div>
              <p style={{ marginTop: '14px' }} className={pop ? '' : 'muted'}>{p.blurb}</p>
              <ul>
                {p.features.map((f) => <li key={f}><Icon name="check" size={18} /><span>{f}</span></li>)}
              </ul>
              <button
                className={'btn ' + (pop ? 'btn-primary' : 'btn-outline')}
                data-plan={p.name}
                onClick={() => { update((d) => { d.selectedPlan = p.name; }); location.hash = '#/signup'; }}
              >{'Start with ' + p.name}</button>
            </article>
          );
        })}
      </div>
      {compact ? null : <p className="small muted" style={{ textAlign: 'center', marginTop: '22px' }}>Prices include VAT where applicable. Cancel any time. Investing involves risk.</p>}
    </React.Fragment>
  );
}

/* ---------- Modals ---------- */
export function ModalHead({ title, sub }) {
  const { closeModal } = useStore();
  return (
    <div className="modal-head">
      <div>
        <h3>{title}</h3>
        {sub ? <p className="muted small" style={{ marginTop: '4px' }}>{sub}</p> : null}
      </div>
      <button className="icon-btn" data-close aria-label="Close" autoFocus onClick={closeModal}><Icon name="x" size={20} /></button>
    </div>
  );
}

export function MoneyModal({ kind }) {
  const { S, update, toast, closeModal, gbp } = useStore();
  const dep = kind !== 'withdraw';
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  function onSubmit(e) {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) { setError('Enter an amount above £0.'); return; }
    if (!dep && amt > S.cashAvailable) {
      setError('That is more than your available cash of ' + gbp(S.cashAvailable) + '. Goal pots are protected.');
      return;
    }
    const newNetWorth = netWorth(S) + (dep ? amt : -amt);
    update((d) => {
      if (dep) {
        d.cashAvailable += amt;
        addActivity(d, 'deposit', 'Deposit from Monzo', 'Faster Payments', amt);
      } else {
        d.cashAvailable -= amt;
        addActivity(d, 'withdraw', 'Withdrawal to Monzo', 'Faster Payments', -amt);
      }
    });
    closeModal();
    toast((dep ? 'Deposited ' : 'Withdrew ') + gbp(amt) + '. Net worth is now ' + gbp(newNetWorth) + '.');
  }

  return (
    <React.Fragment>
      <ModalHead
        title={dep ? 'Deposit money' : 'Withdraw money'}
        sub={dep ? 'From your linked Monzo account, arrives instantly in the demo.' : 'To your linked Monzo account. Available cash is ' + gbp(S.cashAvailable) + '.'}
      />
      <form id="moneyForm" onSubmit={onSubmit}>
        <div className="field">
          <label htmlFor="moneyAmt">Amount in pounds</label>
          <input
            ref={inputRef}
            className={'input' + (error ? ' err' : '')}
            id="moneyAmt"
            type="number"
            min="1"
            step="1"
            placeholder="500"
            style={{ fontSize: '1.3rem', fontWeight: 800 }}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <div className={'err-msg' + (error ? ' show' : '')} id="moneyErr">{error}</div>
        </div>
        <div className="amount-chips">
          {[100, 250, 500, 1000].map((a) => (
            <button
              type="button"
              className="chip"
              key={a}
              data-chip={a}
              data-target="moneyAmt"
              onClick={() => { setAmount(String(a)); if (inputRef.current) inputRef.current.focus(); }}
            >{'£' + a.toLocaleString('en-GB')}</button>
          ))}
        </div>
        <div className="kv" style={{ marginTop: '14px' }}><span>Available cash now</span><b>{gbp(S.cashAvailable)}</b></div>
        <div className="kv"><span>Net worth now</span><b>{gbp(netWorth(S))}</b></div>
        <button className="btn btn-primary" type="submit" style={{ width: '100%', marginTop: '18px' }}>{dep ? 'Deposit now' : 'Withdraw now'}</button>
      </form>
    </React.Fragment>
  );
}

export function RebalanceModal() {
  const { S, update, toast, closeModal, gbp } = useStore();
  const plan = rebalancePlan(S);
  const nw = netWorth(S);
  return (
    <React.Fragment>
      <ModalHead title="Rebalance plan" sub="Moves every class to your target weights. Goal pots stay untouched inside cash." />
      {plan.map((p) => (
        <div className="kv" key={p.k}>
          <span>
            <i className="swatch" style={{ background: ASSETS[p.k].color, display: 'inline-block', marginRight: '8px' }}></i>
            <b>{ASSETS[p.k].label}</b>{' '}
            <span className="muted small">{pct(p.now / nw * 100) + ' now, target ' + ASSETS[p.k].target + '%'}</span>
          </span>
          <b className={Math.abs(p.move) < 1 ? 'muted' : p.move > 0 ? 'up' : 'down'}>
            {Math.abs(p.move) < 1 ? 'No move' : (p.move > 0 ? 'Add ' : 'Trim ') + gbp(Math.abs(p.move))}
          </b>
        </div>
      ))}
      <p className="small muted" style={{ margin: '16px 0' }}>{'Net worth stays ' + gbp(nw) + '. Holdings inside each class scale proportionally. This is a demo, so no real trades are placed and no tax is triggered.'}</p>
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <button
          className="btn btn-primary"
          id="applyRebalance"
          style={{ flex: 1 }}
          onClick={() => {
            update((d) => applyRebalance(d));
            closeModal();
            toast('Rebalance applied. Allocation now matches your targets.');
          }}
        >Apply rebalance</button>
        <button className="btn btn-outline" data-close onClick={closeModal}>Not now</button>
      </div>
    </React.Fragment>
  );
}

export function GoalModal() {
  const { S, update, toast, closeModal, gbp } = useStore();
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [monthly, setMonthly] = useState('150');
  const [nameErr, setNameErr] = useState(false);
  const [targetErr, setTargetErr] = useState(false);

  function onSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    const targetNum = parseFloat(target);
    const monthlyNum = parseFloat(monthly) || 0;
    const badName = !trimmed;
    const badTarget = !targetNum || targetNum < 50;
    setNameErr(badName);
    setTargetErr(badTarget);
    if (badName || badTarget) return;
    const colors = ['#7d5a4c', '#96604a', '#2c7355', '#46699c'];
    const color = colors[S.goals.length % colors.length];
    update((d) => {
      d.goals.push({ id: Date.now(), name: trimmed, target: targetNum, saved: 0, monthly: monthlyNum, color });
    });
    closeModal();
    toast('Goal created: ' + trimmed + ', target ' + gbp(targetNum) + '.');
  }

  return (
    <React.Fragment>
      <ModalHead title="Create a savings goal" sub="Give it a name and a target. Contribute from available cash whenever you like." />
      <form id="goalForm" onSubmit={onSubmit}>
        <div className="field">
          <label htmlFor="gName">Goal name</label>
          <input className="input" id="gName" placeholder="New kitchen" value={name} onChange={(e) => setName(e.target.value)} />
          <div className={'err-msg' + (nameErr ? ' show' : '')} id="gNameErr">Please name your goal.</div>
        </div>
        <div className="field">
          <label htmlFor="gTarget">Target in pounds</label>
          <input className="input" id="gTarget" type="number" min="50" step="50" placeholder="5000" value={target} onChange={(e) => setTarget(e.target.value)} />
          <div className={'err-msg' + (targetErr ? ' show' : '')} id="gTargetErr">Target needs to be at least £50.</div>
        </div>
        <div className="field">
          <label htmlFor="gMonthly">Monthly contribution</label>
          <input className="input" id="gMonthly" type="number" min="0" step="10" value={monthly} onChange={(e) => setMonthly(e.target.value)} />
        </div>
        <button className="btn btn-primary" type="submit" style={{ width: '100%' }}>Create goal</button>
      </form>
    </React.Fragment>
  );
}

export function MoreSheet() {
  const { closeModal } = useStore();
  return (
    <React.Fragment>
      <ModalHead title="More" sub="Everything in your Meridian demo." />
      <div style={{ display: 'grid', gap: '6px' }}>
        {APP_NAV.map((n) => (
          <a className="btn btn-outline" style={{ justifyContent: 'flex-start' }} href={'#/app/' + n[0]} data-close-link key={n[0]} onClick={closeModal}>
            <Icon name={n[2]} size={20} />{n[1]}
          </a>
        ))}
        <a className="btn btn-dark" style={{ justifyContent: 'flex-start' }} href="#/" data-close-link onClick={closeModal}>
          <Icon name="arrow" size={20} />Back to website
        </a>
      </div>
    </React.Fragment>
  );
}

/* ---------- Reveal and count up (bindCommon behaviour) ---------- */
function animateCount(el) {
  const end = parseFloat(el.getAttribute('data-count'));
  const pre = el.getAttribute('data-prefix') || '';
  const suf = el.getAttribute('data-suffix') || '';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    el.textContent = pre + end.toLocaleString('en-GB') + suf;
    return;
  }
  let t0 = null;
  function step(ts) {
    if (!t0) t0 = ts;
    const p = Math.min(1, (ts - t0) / 1300);
    el.textContent = pre + Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString('en-GB') + suf;
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

export function CountUp({ end, value, prefix, suffix, className }) {
  const ref = useRef(null);
  const target = end != null ? end : value;
  const pre = prefix || '';
  const suf = suffix || '';
  useEffect(() => {
    const el = ref.current;
    if (el && !el.dataset.counted) {
      el.dataset.counted = '1';
      animateCount(el);
    }
  }, []);
  return (
    <span ref={ref} className={className} data-count={target} data-prefix={pre || undefined} data-suffix={suf || undefined}>
      {pre + '0' + suf}
    </span>
  );
}

export function useReveal(deps) {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let io = null;
    let timer = null;
    const revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    if ('IntersectionObserver' in window && !reduced) {
      io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.04, rootMargin: '0px 0px 45% 0px' });
      revealEls.forEach((el) => { if (!el.classList.contains('in')) io.observe(el); });
      timer = setTimeout(() => {
        Array.prototype.slice.call(document.querySelectorAll('.reveal')).forEach((el) => el.classList.add('in'));
      }, 1800);
    } else {
      revealEls.forEach((el) => el.classList.add('in'));
    }
    Array.prototype.slice.call(document.querySelectorAll('[data-count]')).forEach((el) => {
      if (!el.dataset.counted) {
        el.dataset.counted = '1';
        animateCount(el);
      }
    });
    return () => {
      if (io) io.disconnect();
      if (timer) clearTimeout(timer);
    };
    /* Without a deps argument this runs after every render of the caller,
       matching bindCommon running on each route render. Already revealed
       and already counted elements are skipped. */
  }, deps);
}
