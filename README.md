# Meridian Wealth

A premium AI wealth management SaaS concept for the UK market, built with React and Vite. Marketing site plus a working demo app: net worth dashboard, allocation with drift detection, AI rebalance suggestions with the maths shown, savings goals with pots and rings, watchlist, debit card controls, auto-invest rules and an Ask Meridian chat that answers from the live demo figures.

## Honest labels

This is a concept demo for portfolio and pitch purposes. All figures are illustrative sample data in GBP. No real money moves, no real accounts are connected, and nothing here is financial advice. Regulatory wording is illustrative only and does not claim FCA authorisation. Investments can fall as well as rise and you may get back less than you put in. Capital at risk. The app is front end only: state lives in the browser session and resets on refresh.

## Run it

```bash
npm install
npm run dev
```

## Build it

```bash
npm run build
npm run preview
```

## Deploy

Zero config on Vercel (`vercel.json` included) or Netlify (`netlify.toml` included). Routing uses HashRouter, so URLs look like `/#/app/overview` and any static host works without rewrite rules.

## What is inside

- Marketing: Home with typewriter headline, live dashboard preview and a bento feature grid with mini product visuals, steps timeline, counting price toggle, testimonial cards, FAQ accordion and demo call to action, Features, Pricing with monthly and yearly toggle plus comparison, About, Insights articles, Contact, FAQ, legal pages, sign up and log in.
- App: Overview, Portfolio, Goals, Activity, Ask Meridian AI chat, Cards, Auto-invest, Settings.
- One shared state, so deposits, withdrawals, rebalancing, goal contributions, watchlist changes and card freeze all reconcile across every screen.
- Stylesheet carried over verbatim from the live design: ivory, charcoal and muted clay, Inter Tight and Plus Jakarta Sans, smooth reveal, tilt, parallax and count up animations with reduced motion respected.

## Portfolio case study blurb

Meridian Wealth is a UK SaaS flagship concept for pitching high paying fintech and wealth brands: a calm, premium dashboard that gathers stocks, crypto, ETFs, cash, goals and an everyday card into one honest net worth figure, with AI guidance that explains every suggested move before the user approves it. Built as a true React component app with a single reconciling state model, hash routing for static hosting, and a fully working demo of deposits, rebalancing, goal pots, card controls and conversational insights.
