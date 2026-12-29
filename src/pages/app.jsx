import React, { useEffect, useRef, useState } from 'react';
import { ASSETS, APP_NAV, seedState } from '../data.js';
import { pct, firstName, goalPots, classTotals, netWorth, addActivity } from '../lib.js';
import { useStore } from '../store.jsx';
import {
  Icon, LogoMark, DebitCard, AllocBars, Ring,
  OvTop, OvHead, DashboardCards,
  ModalHead, MoneyModal, RebalanceModal, GoalModal, MoreSheet,
} from '../components/shared.jsx';

/* Module level UI state, mirroring the original global `ui` object so sort,
   search and filter survive navigating between app pages. */
const ui = { activityFilter: 'all', sortKey: 'value', sortDir: -1, holdingQuery: '' };
function useUiState(key) {
  const [value, setValue] = useState(ui[key]);
  const set = (v) => { ui[key] = typeof v === 'function' ? v(ui[key]) : v; setValue(ui[key]); };
  return [value, set];
}

const BOTTOM_NAV = [
  ['overview', 'Overview', 'home'],
  ['portfolio', 'Portfolio', 'pie'],
  ['goals', 'Goals', 'target'],
  ['cards', 'Cards', 'card'],
];

function BottomNav({ active }) {
  const { openModal } = useStore();
  return (
    <nav className="bottom-nav" aria-label="App">
      {BOTTOM_NAV.map((n) => (
        <a key={n[0]} href={'#/app/' + n[0]} className={active === n[0] ? 'on' : ''}>
          <Icon name={n[2]} size={22} />{n[1]}
        </a>
      ))}
      <button id="moreBtn" onClick={() => openModal(<MoreSheet />)}>
        <Icon name="menu" size={22} />More
      </button>
    </nav>
  );
}

function NotifPanel({ onClose }) {
  const { S, update, toast } = useStore();
  const markRead = () => {
    update((d) => { d.notifs.forEach((n) => { n.read = true; }); });
    onClose();
    toast('Notifications marked as read.');
  };
  return (
    <div className="card notif-panel">
      <div className="panel-head" style={{ marginBottom: 6 }}>
        <h3 style={{ fontSize: '1rem' }}>Notifications</h3>
        <button
          className="link" id="markRead" onClick={markRead}
          style={{ background: 'none', border: 'none', fontWeight: 700, color: 'var(--burg-700)', minHeight: 40 }}
        >Mark all read</button>
      </div>
      {S.notifs.map((n) => (
        <div className="list-row" key={n.id}>
          <span className="swatch" style={{ background: n.read ? '#d6cec6' : 'var(--orange)', borderRadius: '50%' }}></span>
          <div className="grow"><span style={{ color: 'var(--ink)', fontSize: '.92rem' }}>{n.text}</span></div>
        </div>
      ))}
    </div>
  );
}

export function AppShell({ active, title, sub, children }) {
  const { S, update, openModal } = useStore();
  const [notifOpen, setNotifOpen] = useState(false);
  const unread = S.notifs.filter((n) => !n.read).length;
  return (
    <div className="app">
      <aside className="side">
        <a className="logo" href="#/" aria-label="Meridian Wealth home">
          <LogoMark size={34} /><span>Meridian<small>Wealth</small></span>
        </a>
        {APP_NAV.map((n) => (
          <a key={n[0]} className={'navlink' + (active === n[0] ? ' on' : '')} href={'#/app/' + n[0]}>
            <Icon name={n[2]} size={21} />{n[1]}
          </a>
        ))}
        <div className="spacer"></div>
        <div className="demo-note"><b>Demo account.</b> Sample figures in GBP. Every control works, no real money moves.</div>
        <a className="navlink" href="#/" style={{ marginTop: 10 }}><Icon name="arrow" size={20} />Back to website</a>
      </aside>
      <main className="main">
        <div className="topbar">
          <div><h1>{title}</h1><div className="sub">{sub}</div></div>
          <div className="actions">
            <button
              className="icon-btn" id="eyeBtn"
              aria-label={S.hideBalances ? 'Show balances' : 'Hide balances'}
              onClick={() => { setNotifOpen(false); update((d) => { d.hideBalances = !d.hideBalances; }); }}
            ><Icon name={S.hideBalances ? 'eyeOff' : 'eye'} size={21} /></button>
            <div style={{ position: 'relative' }}>
              <button className="icon-btn" id="bellBtn" aria-label="Notifications" onClick={() => setNotifOpen((o) => !o)}>
                <Icon name="bell" size={21} />{unread ? <span className="dot"></span> : null}
              </button>
              <div id="notifSlot">{notifOpen ? <NotifPanel onClose={() => setNotifOpen(false)} /> : null}</div>
            </div>
            <button
              className="btn btn-outline btn-sm" data-money="withdraw"
              onClick={() => { setNotifOpen(false); openModal(<MoneyModal kind="withdraw" />); }}
            ><span>Withdraw</span></button>
            <button
              className="btn btn-primary btn-sm" data-money="deposit"
              onClick={() => { setNotifOpen(false); openModal(<MoneyModal kind="deposit" />); }}
            ><Icon name="plus" size={16} /><span>Deposit</span></button>
          </div>
        </div>
        {children}
      </main>
      <BottomNav active={active} />
    </div>
  );
}

export function OverviewPage() {
  return (
    <div className="silk ov-shell">
      <OvTop />
      <OvHead />
      <DashboardCards />
      <div className="ov-foot">
        <span>Concept demo. Sample figures in GBP. Capital at risk.</span>
        <span><a href="#/app/portfolio">View portfolio</a> · <a href="#/">Back to website</a></span>
      </div>
      <BottomNav active="overview" />
    </div>
  );
}

function ActivityRows({ list }) {
  const { signed } = useStore();
  if (!list.length) {
    return <div className="empty"><b>Nothing here yet</b>Transactions of this type will appear here.</div>;
  }
  const icons = { deposit: 'plus', withdraw: 'arrow', trade: 'repeat', dividend: 'wallet', goal: 'target', card: 'card' };
  return (
    <>
      {list.map((a) => (
        <div className="list-row" key={a.id}>
          <span className="ticker-badge" style={{ background: 'linear-gradient(135deg,var(--burg-600),var(--orange-2))' }}>
            <Icon name={icons[a.type] || 'list'} size={19} />
          </span>
          <div className="grow"><b>{a.title}</b><span>{a.detail} · {a.date}</span></div>
          <div className="right">
            <b className={a.amount > 0 ? 'up' : a.amount < 0 ? '' : 'muted'}>
              {a.amount === 0 ? 'No cash move' : signed(a.amount)}
            </b>
            <span className="tiny muted" style={{ textTransform: 'capitalize' }}>{a.type}</span>
          </div>
        </div>
      ))}
    </>
  );
}

export function PortfolioPage() {
  const { S, gbp, gbp2, openModal } = useStore();
  const [sortKey, setSortKey] = useUiState('sortKey');
  const [sortDir, setSortDir] = useUiState('sortDir');
  const [holdingQuery, setHoldingQuery] = useUiState('holdingQuery');
  const t = classTotals(S);
  const nw = netWorth(S);

  let rows = S.holdings.slice();
  if (holdingQuery) {
    const q = holdingQuery.toLowerCase();
    rows = rows.filter((h) => (h.sym + ' ' + h.name).toLowerCase().indexOf(q) > -1);
  }
  rows.sort((a, b) => {
    const v = a[sortKey] > b[sortKey] ? 1 : a[sortKey] < b[sortKey] ? -1 : 0;
    return v * sortDir;
  });

  const onSort = (k) => {
    if (sortKey === k) setSortDir(sortDir * -1);
    else { setSortKey(k); setSortDir(k === 'name' || k === 'cls' ? 1 : -1); }
  };

  return (
    <AppShell active="portfolio" title="Portfolio" sub="Holdings, weights and drift against your targets.">
      <div className="stat-grid" style={{ marginBottom: 18 }}>
        {Object.keys(ASSETS).map((k) => (
          <div className="card stat" key={k}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <i className="swatch" style={{ background: ASSETS[k].color }}></i>{ASSETS[k].label}
            </span>
            <b>{gbp(t[k])}</b>
            <span>{pct(t[k] / nw * 100)} of net worth · target {ASSETS[k].target}%</span>
          </div>
        ))}
      </div>
      <div className="dash-grid">
        <section className="card panel">
          <div className="panel-head">
            <h3>Holdings</h3>
            <div style={{ position: 'relative' }}>
              <label className="tiny" htmlFor="holdingSearch" style={{ position: 'absolute', left: -9999 }}>Search holdings</label>
              <input
                className="input" id="holdingSearch" placeholder="Search holdings" value={holdingQuery}
                onChange={(e) => setHoldingQuery(e.target.value)}
                style={{ minHeight: 44, borderRadius: 999, width: 210 }}
              />
            </div>
          </div>
          <div className="table-scroll">
            <table className="data">
              <thead>
                <tr>
                  {[['name', 'Holding'], ['cls', 'Class'], ['price', 'Price'], ['change', 'Day'], ['value', 'Value']].map((c) => (
                    <th key={c[0]}>
                      <button data-sort={c[0]} onClick={() => onSort(c[0])}>
                        {c[1]}{sortKey === c[0] ? (sortDir === 1 ? ' ↑' : ' ↓') : ''}
                      </button>
                    </th>
                  ))}
                  <th>Weight</th>
                </tr>
              </thead>
              <tbody>
                {rows.length ? rows.map((h) => (
                  <tr key={h.sym}>
                    <td><b>{h.sym}</b><div className="small muted">{h.name}</div></td>
                    <td><span className={'pill ' + (h.cls === 'stocks' ? 'green' : h.cls === 'crypto' ? 'red' : 'blue')}>{ASSETS[h.cls].label}</span></td>
                    <td>{gbp2(h.price)}</td>
                    <td className={h.change >= 0 ? 'up' : 'down'} style={{ fontWeight: 700 }}>
                      {(h.change >= 0 ? '+' : '') + h.change.toFixed(1)}%
                    </td>
                    <td><b>{gbp(h.value)}</b></td>
                    <td>{pct(h.value / nw * 100)}</td>
                  </tr>
                )) : (
                  <tr><td colSpan="6"><div className="empty"><b>No holdings match</b>Try a different search.</div></td></tr>
                )}
                <tr>
                  <td><b>Cash</b><div className="small muted">Available {gbp(S.cashAvailable)} · goal pots {gbp(goalPots(S))}</div></td>
                  <td><span className="pill amber">Cash</span></td>
                  <td className="muted">n/a</td>
                  <td className="muted">0.0%</td>
                  <td><b>{gbp(t.cash)}</b></td>
                  <td>{pct(t.cash / nw * 100)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="small muted" style={{ marginTop: 14 }}>Tap a column heading to sort. Sample prices in GBP, capital at risk.</p>
        </section>
        <div className="dash-col">
          <section className="card panel">
            <div className="panel-head"><h3>Allocation vs target</h3></div>
            <AllocBars height={168} />
            <div className="legend">
              {Object.keys(ASSETS).map((k) => {
                const p = t[k] / nw * 100;
                return (
                  <React.Fragment key={k}>
                    <div className="row">
                      <span className="swatch" style={{ background: ASSETS[k].color }}></span>{ASSETS[k].label}
                      <span className="amt">{pct(p)}</span><span className="pct">of {ASSETS[k].target}%</span>
                    </div>
                    <div className="progress" style={{ margin: '2px 0 8px' }}>
                      <i style={{ width: Math.min(100, p / ASSETS[k].target * 100) + '%', background: ASSETS[k].color }}></i>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
            <button
              className="btn btn-primary" id="aiReview2" style={{ width: '100%', marginTop: 8 }}
              onClick={() => openModal(<RebalanceModal />)}
            >Review rebalance plan</button>
          </section>
          <section className="card panel">
            <div className="panel-head"><h3>Performance</h3><span className="pill green">Sample</span></div>
            {[['1 month', '+1.9%'], ['6 months', '+6.8%'], ['1 year', '+14.2%'], ['Since joining', '+38.5%']].map((r) => (
              <div className="kv" key={r[0]}><span>{r[0]}</span><b className="up">{r[1]}</b></div>
            ))}
            <p className="small muted" style={{ marginTop: 12 }}>Past performance is not a guide to future returns. Figures are illustrative.</p>
          </section>
        </div>
      </div>
    </AppShell>
  );
}

export function GoalsPage() {
  const { S, update, toast, openModal, gbp } = useStore();
  const [amounts, setAmounts] = useState({});
  const inputRefs = useRef({});

  const contribute = (e, g) => {
    e.preventDefault();
    let amt = parseFloat(amounts[g.id]);
    if (!amt || amt <= 0) return toast('Enter a contribution amount above £0.');
    if (amt > S.cashAvailable) return toast('Available cash is ' + gbp(S.cashAvailable) + '. Deposit first, or contribute less.');
    if (g.saved + amt > g.target) amt = g.target - g.saved;
    if (amt <= 0) return toast(g.name + ' is already fully funded.');
    const moved = amt;
    update((d) => {
      const goal = d.goals.filter((x) => x.id === g.id)[0];
      if (!goal) return;
      d.cashAvailable -= moved;
      goal.saved += moved;
      addActivity(d, 'goal', goal.name + ' contribution', 'Moved from available cash', -moved);
    });
    setAmounts((a) => ({ ...a, [g.id]: '' }));
    toast(gbp(moved) + ' moved into ' + g.name + '. Ring is now ' + pct((g.saved + moved) / g.target * 100, 0) + '.');
  };

  const potWithdraw = () => {
    const g = S.goals[0];
    if (!g || g.saved < 100) return toast('First goal pot holds less than £100.');
    update((d) => {
      const goal = d.goals[0];
      goal.saved -= 100;
      d.cashAvailable += 100;
      addActivity(d, 'goal', goal.name + ' withdrawal', 'Returned to available cash', 100);
    });
    toast('£100 returned to available cash from ' + g.name + '.');
  };

  return (
    <AppShell active="goals" title="Savings goals" sub="Pots that protect what matters from everyday spending.">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap', marginBottom: 18 }}>
        <p className="muted" style={{ fontWeight: 600 }}>
          Available cash <b style={{ color: 'var(--ink)' }}>{gbp(S.cashAvailable)}</b> · in goal pots{' '}
          <b style={{ color: 'var(--ink)' }}>{gbp(goalPots(S))}</b>
        </p>
        <button className="btn btn-primary btn-sm" id="newGoalBtn" onClick={() => openModal(<GoalModal />)}>
          <Icon name="plus" size={16} />New goal
        </button>
      </div>
      <div className="grid-3">
        {S.goals.map((g) => {
          const p = g.saved / g.target * 100;
          const months = g.monthly > 0 ? Math.ceil(Math.max(0, g.target - g.saved) / g.monthly) : 0;
          return (
            <article className="card panel" key={g.id}>
              <div className="ring-wrap" style={{ marginBottom: 16 }}>
                <Ring goal={g} size={104} />
                <div>
                  <h3 style={{ fontSize: '1.2rem' }}>{g.name}</h3>
                  <div className="muted small">{gbp(g.saved)} of {gbp(g.target)}</div>
                  <div className="small" style={{ fontWeight: 700, color: g.color }}>
                    {p >= 100 ? 'Goal reached' : months + ' months at ' + gbp(g.monthly) + ' a month'}
                  </div>
                </div>
              </div>
              <div className="progress" style={{ marginBottom: 18 }}>
                <i style={{ width: Math.min(100, p) + '%', background: g.color }}></i>
              </div>
              <form className="contribute-form" data-goal={g.id} style={{ display: 'flex', gap: 10 }} onSubmit={(e) => contribute(e, g)}>
                <label className="tiny" htmlFor={'amt-' + g.id} style={{ position: 'absolute', left: -9999 }}>
                  Contribution amount for {g.name}
                </label>
                <input
                  className="input" id={'amt-' + g.id} type="number" min="1" step="1" placeholder="£ Amount"
                  style={{ borderRadius: 999 }}
                  ref={(el) => { inputRefs.current[g.id] = el; }}
                  value={amounts[g.id] == null ? '' : amounts[g.id]}
                  onChange={(e) => setAmounts((a) => ({ ...a, [g.id]: e.target.value }))}
                />
                <button className="btn btn-dark btn-sm" type="submit" style={{ minHeight: 50, flex: 'none' }}>Contribute</button>
              </form>
              <div className="amount-chips">
                {[50, 100, 250].map((a) => (
                  <button
                    className="chip" key={a} data-chip={a} data-target={'amt-' + g.id}
                    onClick={() => {
                      setAmounts((prev) => ({ ...prev, [g.id]: String(a) }));
                      if (inputRefs.current[g.id]) inputRefs.current[g.id].focus();
                    }}
                  >£{a}</button>
                ))}
              </div>
            </article>
          );
        })}
      </div>
      <section className="card panel" style={{ marginTop: 18 }}>
        <div className="panel-head"><h3>How goal pots work</h3></div>
        <p className="muted">Contributions move from available cash into a labelled pot. The money still counts in your net worth and cash allocation, but your debit card cannot spend it. Withdraw from a pot any time by contributing a negative amount is not allowed, so use the button below for a pot withdrawal demo.</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
          <button className="btn btn-outline btn-sm" id="potWithdrawBtn" onClick={potWithdraw}>Withdraw £100 from first goal</button>
          <a className="btn btn-outline btn-sm" href="#/app/auto-invest">Automate contributions</a>
        </div>
      </section>
    </AppShell>
  );
}

export function ActivityPage() {
  const { S } = useStore();
  const [filter, setFilter] = useUiState('activityFilter');
  const filters = [
    ['all', 'All'], ['deposit', 'Deposits'], ['withdraw', 'Withdrawals'], ['trade', 'Trades'],
    ['dividend', 'Dividends'], ['goal', 'Goals'], ['card', 'Card'],
  ];
  const list = S.activity.filter((a) => filter === 'all' || a.type === filter);
  const heading = filter === 'all' ? 'All activity' : filters.filter((f) => f[0] === filter)[0][1];
  return (
    <AppShell active="activity" title="Activity" sub="Every move, explained in plain English.">
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
        {filters.map((f) => (
          <button
            key={f[0]} className={'chip' + (filter === f[0] ? ' on' : '')} data-filter={f[0]}
            onClick={() => setFilter(f[0])}
          >{f[1]}</button>
        ))}
      </div>
      <section className="card panel">
        <div className="panel-head">
          <h3>{heading}</h3><span className="small muted">{list.length} entries</span>
        </div>
        <ActivityRows list={list} />
        <p className="small muted" style={{ marginTop: 14 }}>New deposits, withdrawals, goal moves and rebalances appear here instantly.</p>
      </section>
    </AppShell>
  );
}

export function AppInsightsPage() {
  const { S, gbp, openModal, askMeridian } = useStore();
  const [draft, setDraft] = useState('');
  const logRef = useRef(null);
  const t = classTotals(S);
  const nw = netWorth(S);
  const emergency = S.goals[2] || S.goals[0];

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [S.chat]);

  const suggestions = [
    ['target', 'Top up the emergency fund',
      'You are ' + gbp(emergency ? Math.max(0, emergency.target - emergency.saved) : 0) + ' from a full six month buffer. Available cash covers it today.',
      '#/app/goals', 'Open goals'],
    ['cal', 'ISA allowance check',
      'A monthly auto-invest keeps April calm. Review your rules before the tax year ends.',
      '#/app/auto-invest', 'Review rules'],
    ['wallet', 'Dividends landed',
      'HSBA and SHEL paid ' + gbp(346.78, 2) + ' recently into available cash. Reinvest or earmark for a goal.',
      '#/app/activity', 'See activity'],
  ];

  return (
    <AppShell active="insights" title="Ask Meridian" sub="Guidance grounded in your numbers, not generic scripts.">
      <div className="dash-grid">
        <section className="card panel">
          <div className="panel-head"><h3>Ask Meridian</h3><span className="pill burg">Uses your live demo figures</span></div>
          <div className="chat-log" id="chatLog" ref={logRef}>
            {S.chat.map((m, i) => <div className={'msg ' + m.from} key={i}>{m.text}</div>)}
          </div>
          <div className="suggest-chips">
            {['How is my allocation?', 'Should I rebalance?', 'Am I on track for my house deposit?', 'What about my ISA?', 'How much crypto do I hold?'].map((q) => (
              <button className="chip" key={q} data-ask={q} onClick={() => askMeridian(q)}>{q}</button>
            ))}
          </div>
          <form
            className="chat-form" id="chatForm"
            onSubmit={(e) => { e.preventDefault(); if (draft.trim()) { askMeridian(draft); setDraft(''); } }}
          >
            <label className="tiny" htmlFor="chatInput" style={{ position: 'absolute', left: -9999 }}>Ask Meridian a question</label>
            <input
              className="input" id="chatInput" placeholder="Ask about allocation, goals, fees..." autoComplete="off"
              value={draft} onChange={(e) => setDraft(e.target.value)}
            />
            <button className="btn btn-primary" type="submit" style={{ flex: 'none' }}>
              <Icon name="send" size={18} /><span>Ask</span>
            </button>
          </form>
        </section>
        <div className="dash-col">
          <section className="card panel">
            <div className="panel-head"><h3>Suggestions for you</h3></div>
            <div className="ai-banner" style={{ margin: '0 0 14px' }}>
              <Icon name="spark" size={24} />
              <div style={{ flex: 1 }}>
                <p><b>Rebalance crypto.</b> {pct(t.crypto / nw * 100)} held against a 15% target. Trim {gbp(Math.max(0, t.crypto - nw * 0.15))} to restore your shape.</p>
                <button
                  className="btn btn-white btn-sm" id="aiReview3" style={{ marginTop: 12 }}
                  onClick={() => openModal(<RebalanceModal />)}
                >Review plan</button>
              </div>
            </div>
            {suggestions.map((c) => (
              <div className="list-row" key={c[1]}>
                <span className="ticker-badge" style={{ background: 'var(--wash)', color: 'var(--burg-700)', border: '1px solid var(--line)' }}>
                  <Icon name={c[0]} size={20} />
                </span>
                <div className="grow"><b>{c[1]}</b><span>{c[2]}</span></div>
                <a className="btn btn-outline btn-sm" href={c[3]}>{c[4]}</a>
              </div>
            ))}
          </section>
          <section className="card panel">
            <div className="panel-head"><h3>What the AI cannot do</h3></div>
            <p className="muted">It cannot predict markets, guarantee returns, or give personal regulated advice. It explains your position against your own targets and drafts moves for your approval.</p>
          </section>
        </div>
      </div>
    </AppShell>
  );
}

function PinModal() {
  const { closeModal } = useStore();
  return (
    <>
      <ModalHead title="PIN reminder" sub="Demo only. A live app would verify your identity first." />
      <p style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '.3em', textAlign: 'center', padding: '16px 0' }}>4 8 2 6</p>
      <button className="btn btn-dark" data-close style={{ width: '100%' }} onClick={closeModal}>Done</button>
    </>
  );
}

export function CardsPage() {
  const { S, update, toast, openModal, gbp } = useStore();
  const [controls, setControls] = useState({ 'Online payments': true, 'Contactless': true, 'ATM withdrawals': false });
  const limitToasted = useRef(S.card.limit);
  const left = Math.max(0, S.card.limit - S.card.spent);
  const cardRows = S.activity.filter((a) => a.type === 'card').concat([
    { id: 99, type: 'card', title: 'Card payment, TfL', detail: 'Meridian debit card', amount: -12.4, date: '2 Dec 2026' },
    { id: 100, type: 'card', title: 'Card payment, Pret', detail: 'Meridian debit card', amount: -9.85, date: '1 Dec 2026' },
  ]);

  const freeze = () => {
    const next = !S.card.frozen;
    update((d) => {
      d.card.frozen = next;
      addActivity(d, 'card', next ? 'Card frozen' : 'Card unfrozen', 'Meridian debit card', 0);
    });
    toast(next
      ? 'Card frozen. Payments will be declined until you unfreeze.'
      : 'Card active again. Happy spending, within the plan.');
  };

  const limitDone = () => {
    if (limitToasted.current !== S.card.limit) {
      limitToasted.current = S.card.limit;
      toast('Monthly card limit set to ' + gbp(S.card.limit) + '.');
    }
  };

  return (
    <AppShell active="cards" title="Cards" sub="Spend from available cash while goals stay protected.">
      <div className="dash-grid">
        <div className="dash-col">
          <section className="card panel">
            <div className="panel-head">
              <h3>Meridian debit card</h3>
              <span className={'pill ' + (S.card.frozen ? 'red' : 'green')}>{S.card.frozen ? 'Frozen' : 'Active'}</span>
            </div>
            <div style={{ aspectRatio: '1.586', maxWidth: 520 }}><DebitCard /></div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 20 }}>
              <button className={'btn ' + (S.card.frozen ? 'btn-primary' : 'btn-dark')} id="freezeBtn" onClick={freeze}>
                <Icon name="snow" size={18} />{S.card.frozen ? 'Unfreeze card' : 'Freeze card'}
              </button>
              <button
                className="btn btn-outline" id="showNumBtn"
                onClick={() => update((d) => { d.card.showNumber = !d.card.showNumber; })}
              >
                <Icon name={S.card.showNumber ? 'eyeOff' : 'eye'} size={18} />{S.card.showNumber ? 'Hide number' : 'Show number'}
              </button>
              <button className="btn btn-outline" id="pinBtn" onClick={() => openModal(<PinModal />)}>
                <Icon name="lock" size={18} />PIN reminder
              </button>
            </div>
            <p className="small muted" style={{ marginTop: 16 }}>
              Spending comes from available cash ({gbp(S.cashAvailable)}). Goal pots ({gbp(goalPots(S))}) are protected and cannot be spent by card.
            </p>
          </section>
          <section className="card panel">
            <div className="panel-head"><h3>Recent card payments</h3><a className="link" href="#/app/activity">All activity</a></div>
            <ActivityRows list={cardRows} />
          </section>
        </div>
        <div className="dash-col">
          <section className="card panel">
            <div className="panel-head">
              <h3>Monthly spending limit</h3><span className="pill burg" id="limitVal">{gbp(S.card.limit)}</span>
            </div>
            <label className="small muted" htmlFor="limitRange" style={{ fontWeight: 700 }}>Drag to set your limit, £250 to £5,000</label>
            <input
              type="range" id="limitRange" min="250" max="5000" step="50" value={S.card.limit}
              onChange={(e) => update((d) => { d.card.limit = parseInt(e.target.value, 10); })}
              onPointerUp={limitDone} onKeyUp={limitDone} onBlur={limitDone}
            />
            <div className="kv"><span>Spent this month</span><b>{gbp(S.card.spent)}</b></div>
            <div className="kv"><span>Remaining</span><b id="limitLeft">{gbp(left)}</b></div>
            <div className="progress" style={{ marginTop: 14 }}>
              <i id="limitBar" style={{ width: Math.min(100, S.card.spent / S.card.limit * 100) + '%' }}></i>
            </div>
          </section>
          <section className="card panel">
            <div className="panel-head"><h3>Card controls</h3></div>
            {Object.keys(controls).map((name) => (
              <div className="kv" key={name}>
                <span><b>{name}</b></span>
                <button
                  className={'switch small' + (controls[name] ? '' : ' off')} role="switch"
                  aria-checked={controls[name]} data-cardctl={name} aria-label={'Toggle ' + name}
                  onClick={() => {
                    const on = !controls[name];
                    setControls((c) => ({ ...c, [name]: on }));
                    toast(name + ' turned ' + (on ? 'on' : 'off') + '.');
                  }}
                ></button>
              </div>
            ))}
            <p className="small muted" style={{ marginTop: 12 }}>Controls apply instantly in the demo and would apply instantly on a live card.</p>
          </section>
        </div>
      </div>
    </AppShell>
  );
}

function nextRun(rule) {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (rule.freq === 'Weekly') {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    let target = days.indexOf(rule.day);
    if (target < 0) target = 1;
    const add = (target - d.getDay() + 7) % 7 || 7;
    d.setDate(d.getDate() + add);
  } else {
    const day = parseInt(rule.day, 10) || 1;
    d.setDate(day);
    if (d <= now) d.setMonth(d.getMonth() + 1);
  }
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function AutoPage() {
  const { S, update, toast, gbp } = useStore();
  const [edits, setEdits] = useState({});
  const [newAsset, setNewAsset] = useState('VWRL, FTSE All-World ETF');
  const [newAmt, setNewAmt] = useState('150');
  const [newFreq, setNewFreq] = useState('Monthly');
  const monthly = S.rules.filter((r) => r.on)
    .reduce((a, r) => a + (r.freq === 'Weekly' ? r.amount * 52 / 12 : r.amount), 0);

  const toggleRule = (r) => {
    const next = { ...r, on: !r.on };
    update((d) => {
      const rule = d.rules.filter((x) => x.id === r.id)[0];
      if (rule) rule.on = next.on;
    });
    toast(r.asset + ' rule ' + (next.on ? 'resumed. Next run ' + nextRun(next) + '.' : 'paused.'));
  };

  const saveRule = (r) => {
    const amt = parseFloat(edits[r.id] && edits[r.id].amount != null ? edits[r.id].amount : r.amount);
    const freq = edits[r.id] && edits[r.id].freq != null ? edits[r.id].freq : r.freq;
    if (!amt || amt < 10) return toast('Rule amount needs to be at least £10.');
    update((d) => {
      const rule = d.rules.filter((x) => x.id === r.id)[0];
      if (!rule) return;
      rule.amount = amt;
      rule.freq = freq;
      rule.day = freq === 'Weekly' ? 'Monday' : '1st';
    });
    toast('Rule updated: ' + gbp(amt) + ' ' + freq.toLowerCase() + ' into ' + r.asset + '.');
  };

  const createRule = (e) => {
    e.preventDefault();
    const amt = parseFloat(newAmt);
    if (!amt || amt < 10) return toast('Rule amount needs to be at least £10.');
    const asset = newAsset;
    const freq = newFreq;
    update((d) => {
      d.rules.push({ id: Date.now(), asset, amount: amt, freq, day: freq === 'Weekly' ? 'Monday' : '1st', on: true });
    });
    setNewAsset('VWRL, FTSE All-World ETF');
    setNewAmt('150');
    setNewFreq('Monthly');
    toast('Auto-invest rule created: ' + gbp(amt) + ' ' + freq.toLowerCase() + ' into ' + asset + '.');
  };

  return (
    <AppShell active="auto-invest" title="Auto-invest" sub="Small, regular, boring in the best way.">
      <div className="stat-grid" style={{ marginBottom: 18 }}>
        <div className="card stat"><span>Active rules</span><b>{S.rules.filter((r) => r.on).length}</b><span>of {S.rules.length} total</span></div>
        <div className="card stat"><span>Investing pace</span><b>{gbp(monthly)}</b><span>per month equivalent</span></div>
        <div className="card stat"><span>Available cash</span><b>{gbp(S.cashAvailable)}</b><span>funds the next runs</span></div>
        <div className="card stat"><span>Net worth</span><b>{gbp(netWorth(S))}</b><span>all asset classes</span></div>
      </div>
      <div className="dash-grid">
        <section className="card panel">
          <div className="panel-head"><h3>Your rules</h3></div>
          {S.rules.map((r) => (
            <div className="list-row" style={{ alignItems: 'flex-start' }} key={r.id}>
              <span className="ticker-badge" style={{ background: r.on ? '#7d5a4c' : '#d6cec6' }}>
                <Icon name="repeat" size={19} />
              </span>
              <div className="grow">
                <b>{r.asset}</b>
                <span>
                  {gbp(r.amount)} · {r.freq.toLowerCase()} · {r.freq === 'Weekly' ? 'every ' + r.day : 'on the ' + r.day}
                  {r.on ? ' · next ' + nextRun(r) : ' · paused'}
                </span>
                <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                  <label className="tiny" htmlFor={'ruleAmt-' + r.id} style={{ position: 'absolute', left: -9999 }}>Amount</label>
                  <input
                    className="input" id={'ruleAmt-' + r.id} type="number" min="10" step="10"
                    value={edits[r.id] && edits[r.id].amount != null ? edits[r.id].amount : r.amount}
                    onChange={(e) => setEdits((prev) => ({ ...prev, [r.id]: { ...prev[r.id], amount: e.target.value } }))}
                    style={{ width: 120, minHeight: 44, borderRadius: 999 }}
                  />
                  <label className="tiny" htmlFor={'ruleFreq-' + r.id} style={{ position: 'absolute', left: -9999 }}>Frequency</label>
                  <select
                    className="input" id={'ruleFreq-' + r.id}
                    value={edits[r.id] && edits[r.id].freq != null ? edits[r.id].freq : r.freq}
                    onChange={(e) => setEdits((prev) => ({ ...prev, [r.id]: { ...prev[r.id], freq: e.target.value } }))}
                    style={{ width: 140, minHeight: 44, borderRadius: 999 }}
                  >
                    <option>Weekly</option>
                    <option>Monthly</option>
                  </select>
                  <button
                    className="btn btn-outline btn-sm" data-rule-save={r.id} style={{ minHeight: 44 }}
                    onClick={() => saveRule(r)}
                  >Save</button>
                </div>
              </div>
              <button
                className={'switch small' + (r.on ? '' : ' off')} role="switch" aria-checked={r.on}
                data-rule-toggle={r.id} aria-label={'Toggle rule for ' + r.asset}
                onClick={() => toggleRule(r)}
              ></button>
            </div>
          ))}
        </section>
        <section className="card panel">
          <div className="panel-head"><h3>Add a rule</h3></div>
          <form id="ruleForm" onSubmit={createRule}>
            <div className="field">
              <label htmlFor="newAsset">Invest into</label>
              <select className="input" id="newAsset" value={newAsset} onChange={(e) => setNewAsset(e.target.value)}>
                <option>VWRL, FTSE All-World ETF</option>
                <option>VUAG, S and P 500 ETF</option>
                <option>BTC, Bitcoin</option>
                <option>ETH, Ethereum</option>
                <option>House deposit goal</option>
                <option>Emergency fund goal</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="newAmt">Amount in pounds</label>
              <input
                className="input" id="newAmt" type="number" min="10" step="10" value={newAmt}
                onChange={(e) => setNewAmt(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="newFreq">Frequency</label>
              <select className="input" id="newFreq" value={newFreq} onChange={(e) => setNewFreq(e.target.value)}>
                <option>Monthly</option>
                <option>Weekly</option>
              </select>
            </div>
            <button className="btn btn-primary" type="submit" style={{ width: '100%' }}>Create rule</button>
            <p className="small muted" style={{ marginTop: 12 }}>Rules pause automatically if available cash cannot cover a run, and Meridian tells you before it happens.</p>
          </form>
        </section>
      </div>
    </AppShell>
  );
}

export function SettingsPage() {
  const { S, setS, update, toast } = useStore();
  const [name, setName] = useState(S.user.name);
  const [email, setEmail] = useState(S.user.email);

  const saveProfile = (e) => {
    e.preventDefault();
    const n = name.trim();
    const em = email.trim();
    if (!n) return toast('Name cannot be empty.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return toast('Please enter a valid email address.');
    update((d) => { d.user.name = n; d.user.email = em; });
    toast('Profile saved. Hello, ' + firstName({ ...S, user: { ...S.user, name: n } }) + '.');
  };

  const reset = () => {
    const seed = seedState();
    setS((prev) => {
      const next = seedState();
      next.user.plan = prev.user.plan;
      return next;
    });
    setName(seed.user.name);
    setEmail(seed.user.email);
    toast('Demo data reset to the original sample account.');
  };

  const notifSettings = [
    ['emailAlerts', 'Email alerts', 'Drift warnings and dividend notices'],
    ['priceAlerts', 'Price alerts', 'Watchlist moves over 3% in a day'],
    ['weeklyDigest', 'Weekly digest', 'Sunday summary of net worth and goals'],
  ];

  return (
    <AppShell active="settings" title="Settings" sub="Profile, notifications and linked accounts.">
      <div className="dash-grid">
        <div className="dash-col">
          <section className="card panel">
            <div className="panel-head"><h3>Profile</h3><span className="pill burg">{S.user.plan} plan</span></div>
            <form id="profileForm" onSubmit={saveProfile}>
              <div className="field">
                <label htmlFor="pName">Full name</label>
                <input className="input" id="pName" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="pEmail">Email</label>
                <input className="input" id="pEmail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <button className="btn btn-dark" type="submit">Save profile</button>
            </form>
            <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--line-soft)' }}>
              <h3 style={{ fontSize: '1.05rem', marginBottom: 8 }}>Plan</h3>
              <p className="muted small" style={{ marginBottom: 14 }}>You are on {S.user.plan}. Compare plans or switch billing period any time.</p>
              <a className="btn btn-outline btn-sm" href="#/pricing">Compare plans</a>
            </div>
          </section>
          <section className="card panel">
            <div className="panel-head"><h3>Linked accounts</h3></div>
            {S.settings.linked.map((a, i) => (
              <div className="list-row" key={a.name}>
                <span className="ticker-badge" style={{ background: 'var(--wash)', color: 'var(--burg-700)', border: '1px solid var(--line)' }}>
                  <Icon name="wallet" size={20} />
                </span>
                <div className="grow"><b>{a.name}</b><span>{a.detail}</span></div>
                <button
                  className={'btn ' + (a.on ? 'btn-outline' : 'btn-dark') + ' btn-sm'} data-link={i}
                  onClick={() => {
                    update((d) => { d.settings.linked[i].on = !d.settings.linked[i].on; });
                    toast(a.name + (!a.on ? ' connected in the demo.' : ' disconnected.'));
                  }}
                >{a.on ? 'Disconnect' : 'Connect'}</button>
              </div>
            ))}
            <p className="small muted" style={{ marginTop: 12 }}>Demo connections only. A live version would use Open Banking with your consent.</p>
          </section>
        </div>
        <div className="dash-col">
          <section className="card panel">
            <div className="panel-head"><h3>Notifications</h3></div>
            {notifSettings.map((n) => (
              <div className="kv" key={n[0]}>
                <span><b>{n[1]}</b><div className="small muted">{n[2]}</div></span>
                <button
                  className={'switch small' + (S.settings[n[0]] ? '' : ' off')} role="switch"
                  aria-checked={S.settings[n[0]]} data-setting={n[0]} aria-label={'Toggle ' + n[1]}
                  onClick={() => {
                    update((d) => { d.settings[n[0]] = !d.settings[n[0]]; });
                    toast('Setting updated.');
                  }}
                ></button>
              </div>
            ))}
          </section>
          <section className="card panel">
            <div className="panel-head"><h3>Demo controls</h3></div>
            <p className="muted small" style={{ marginBottom: 16 }}>Changed lots of figures while exploring? Reset restores the original sample account, holdings, goals and activity.</p>
            <button className="btn btn-outline" id="resetBtn" onClick={reset}>Reset demo data</button>
            <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--line-soft)' }}>
              <a className="btn btn-dark btn-sm" href="#/">Log out to website</a>
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
