import { ASSETS } from './data.js';

export function makeFmt(S) {
  const gbp = (n, dec) => S.hideBalances ? '£••••' : '£' + Number(n).toLocaleString('en-GB', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 });
  const gbp2 = (n) => gbp(n, 2);
  const signed = (n) => S.hideBalances ? '£••••' : (n > 0 ? '+' : n < 0 ? '-' : '') + gbp(Math.abs(n), 2);
  return { gbp, gbp2, signed };
}
export const pct = (n, d) => n.toFixed(d == null ? 1 : d) + '%';
export const firstName = (S) => S.user.name.trim().split(/\s+/)[0] || 'there';
export const goalPots = (S) => S.goals.reduce((a, g) => a + g.saved, 0);
export function classTotals(S) {
  const t = { stocks: 0, crypto: 0, etfs: 0, cash: S.cashAvailable + goalPots(S) };
  S.holdings.forEach((h) => { t[h.cls] += h.value; });
  return t;
}
export function netWorth(S) { const t = classTotals(S); return t.stocks + t.crypto + t.etfs + t.cash; }
export const todayLabel = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export function addActivity(S, type, title, detail, amount) {
  S.activity.unshift({ id: Date.now() + Math.random(), type, title, detail, amount, date: todayLabel() });
}
export function rebalancePlan(S) {
  const t = classTotals(S), nw = netWorth(S);
  return Object.keys(ASSETS).map((k) => { const target = nw * ASSETS[k].target / 100; return { k, now: t[k], target, move: target - t[k] }; });
}
export function applyRebalance(S) {
  const plan = rebalancePlan(S), t = classTotals(S);
  plan.forEach((p) => {
    if (p.k === 'cash') { S.cashAvailable = Math.max(0, p.target - goalPots(S)); }
    else { const scale = t[p.k] > 0 ? p.target / t[p.k] : 1; S.holdings.forEach((h) => { if (h.cls === p.k) h.value = Math.round(h.value * scale); }); }
  });
  addActivity(S, 'trade', 'Rebalance applied', 'Allocation restored to target weights', 0);
  S.aiDismissed = false;
}
export function aiReply(S, q) {
  const { gbp } = makeFmt(S);
  const t = classTotals(S), nw = netWorth(S), s = q.toLowerCase();
  if (/rebalance|trim|drift|overweight/.test(s)) return 'Crypto is ' + pct(t.crypto / nw * 100) + ' of your ' + gbp(nw) + ' net worth against your 15% target. The plan trims ' + gbp(Math.max(0, t.crypto - nw * 0.15)) + ' from crypto and spreads it across stocks, ETFs and cash to hit every target exactly. Tap Review plan on the overview or portfolio page and I will show each move before anything happens.';
  if (/allocat|shape|split|portfolio/.test(s)) return 'Your shape right now: stocks ' + pct(t.stocks / nw * 100) + ' (' + gbp(t.stocks) + '), crypto ' + pct(t.crypto / nw * 100) + ' (' + gbp(t.crypto) + '), ETFs ' + pct(t.etfs / nw * 100) + ' (' + gbp(t.etfs) + ') and cash ' + pct(t.cash / nw * 100) + ' (' + gbp(t.cash) + ', including ' + gbp(goalPots(S)) + ' in goal pots). Targets are 45, 15, 25 and 15 percent, so crypto is the only class meaningfully out of line.';
  if (/crypto|bitcoin|btc|ethereum|eth/.test(s)) return 'You hold ' + gbp(t.crypto) + ' in crypto, which is ' + pct(t.crypto / nw * 100) + ' of net worth. Bitcoin is the larger position. If crypto halved tomorrow you would lose about ' + gbp(t.crypto / 2) + ', roughly ' + pct(t.crypto / 2 / nw * 100) + ' of net worth, painful but not plan breaking. Trimming to your 15% target would soften that further.';
  if (/house|deposit|goal|japan|emergency|save|saving/.test(s)) { const g = S.goals[0]; return 'Your ' + g.name.toLowerCase() + ' goal has ' + gbp(g.saved) + ' of ' + gbp(g.target) + ' saved, ' + pct(g.saved / g.target * 100, 0) + ' of the way. At ' + gbp(g.monthly) + ' a month you finish in about ' + Math.ceil((g.target - g.saved) / g.monthly) + ' months. Available cash is ' + gbp(S.cashAvailable) + ', so a one off top up today is possible without touching investments.'; }
  if (/isa|tax|allowance|pension/.test(s)) return 'For UK tax wrappers: the ISA allowance is £20,000 per tax year and does not roll over after 5 April. A monthly auto-invest rule is the calm way to use it. Your current rules invest about ' + gbp(S.rules.filter((r) => r.on).reduce((a, r) => a + (r.freq === 'Weekly' ? r.amount * 52 / 12 : r.amount), 0)) + ' a month. This is general information, not personal tax advice.';
  if (/fee|cost|price|plan|plus|private/.test(s)) return 'You are on the ' + S.user.plan + ' plan. Starter is free, Plus is £9.99 a month or £7.99 billed yearly, and Private with a named adviser is £24.99 or £19.99 yearly. The pricing page compares every feature line by line.';
  if (/cash|spend|card|withdraw/.test(s)) return 'Available cash is ' + gbp(S.cashAvailable) + ', which is what your debit card can spend. Another ' + gbp(goalPots(S)) + ' sits protected in goal pots. Card spending this month is ' + gbp(S.card.spent) + ' against your ' + gbp(S.card.limit) + ' limit' + (S.card.frozen ? ', and the card is currently frozen.' : '.');
  if (/dividend|income/.test(s)) return 'Recent dividends: HSBA paid £214.60 and SHEL paid £132.18, both into available cash. Reinvesting dividends inside a wrapper is where compounding quietly does its best work.';
  if (/today|did i do|how am i doing/.test(s)) return 'Today in the sample data you are at ' + gbp(nw) + ', up 14.2% over the past year. Crypto at ' + pct(t.crypto / nw * 100) + ' is the one slice over target, and your emergency fund is ' + pct(S.goals[2].saved / S.goals[2].target * 100, 0) + ' full. Nothing needs urgent action; a rebalance would tidy the shape.';
  if (/hello|hi|hey/.test(s)) return 'Hello ' + firstName(S) + '. Net worth is ' + gbp(nw) + ', up 6.8% over six months in the sample data. Ask me about allocation, rebalancing, goals or your ISA and I will answer with your figures.';
  if (/worth|total|balance|how much/.test(s)) return 'Your total net worth is ' + gbp(nw) + ': stocks ' + gbp(t.stocks) + ', ETFs ' + gbp(t.etfs) + ', crypto ' + gbp(t.crypto) + ' and cash ' + gbp(t.cash) + '. Available cash for spending is ' + gbp(S.cashAvailable) + '.';
  return 'I can help with allocation, rebalancing, crypto sizing, goals, ISA allowances, fees and card spending, all using your live demo figures. Your net worth is ' + gbp(nw) + ' right now. Try asking: should I rebalance?';
}
export const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
