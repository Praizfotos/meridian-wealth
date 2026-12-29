export const ASSETS={
  stocks:{label:"Stocks",color:"#2c7355",target:45},
  crypto:{label:"Crypto",color:"#bc443d",target:15},
  etfs:{label:"ETFs",color:"#46699c",target:25},
  cash:{label:"Cash",color:"#b98a3e",target:15}
};
export function seedState(){
  return {
    user:{name:"Amara Osei",email:"amara@example.co.uk",plan:"Plus"},
    hideBalances:false,
    holdings:[
      {sym:"HSBA",name:"HSBC Holdings",cls:"stocks",value:20400,change:1.8,price:842.5},
      {sym:"AZN",name:"AstraZeneca",cls:"stocks",value:17800,change:0.9,price:12140},
      {sym:"SHEL",name:"Shell",cls:"stocks",value:14800,change:-0.6,price:2685},
      {sym:"ULVR",name:"Unilever",cls:"stocks",value:13400,change:0.4,price:4712},
      {sym:"BTC",name:"Bitcoin",cls:"crypto",value:21480,change:4.6,price:68420},
      {sym:"ETH",name:"Ethereum",cls:"crypto",value:10200,change:2.9,price:2615},
      {sym:"VWRL",name:"Vanguard FTSE All-World",cls:"etfs",value:22950,change:1.2,price:118.4},
      {sym:"VUAG",name:"Vanguard S and P 500",cls:"etfs",value:15300,change:1.6,price:96.2}
    ],
    cashAvailable:2400,
    goals:[
      {id:1,name:"House deposit",target:40000,saved:12400,monthly:650,color:"#8a5a4b"},
      {id:2,name:"Japan trip",target:6000,saved:2400,monthly:250,color:"#96604a"},
      {id:3,name:"Emergency fund",target:12000,saved:6800,monthly:300,color:"#2c7355"}
    ],
    watchlist:["NVDA","LLOY","SOL","CSPX"],
    activity:[
      {id:1,type:"dividend",title:"Dividend from HSBA",detail:"Paid into available cash",amount:214.6,date:"12 Dec 2026"},
      {id:2,type:"trade",title:"Bought VWRL",detail:"Auto-invest, monthly rule",amount:-500,date:"10 Dec 2026"},
      {id:3,type:"deposit",title:"Deposit from Monzo",detail:"Faster Payments",amount:1500,date:"8 Dec 2026"},
      {id:4,type:"goal",title:"House deposit contribution",detail:"Moved from available cash",amount:-650,date:"5 Dec 2026"},
      {id:5,type:"card",title:"Card payment, Tesco",detail:"Meridian debit card",amount:-86.42,date:"4 Dec 2026"},
      {id:6,type:"trade",title:"Rebalance applied",detail:"Crypto trimmed toward target",amount:0,date:"28 Nov 2026"},
      {id:7,type:"dividend",title:"Dividend from SHEL",detail:"Paid into available cash",amount:132.18,date:"24 Nov 2026"},
      {id:8,type:"withdraw",title:"Withdrawal to Monzo",detail:"Faster Payments",amount:-400,date:"20 Nov 2026"}
    ],
    rules:[
      {id:1,asset:"VWRL, FTSE All-World ETF",amount:500,freq:"Monthly",day:"1st",on:true},
      {id:2,asset:"BTC, Bitcoin",amount:100,freq:"Weekly",day:"Monday",on:true},
      {id:3,asset:"House deposit goal",amount:650,freq:"Monthly",day:"5th",on:false}
    ],
    card:{frozen:false,showNumber:false,limit:1500,spent:486},
    aiDismissed:false,
    notifs:[
      {id:1,text:"Crypto is above your 15% target after this week move.",read:false},
      {id:2,text:"HSBA dividend of £214.60 landed in available cash.",read:false},
      {id:3,text:"Your January auto-invest runs on the 1st.",read:true}
    ],
    settings:{emailAlerts:true,priceAlerts:true,weeklyDigest:false,linked:[{name:"Monzo current account",detail:"Sort code ending 04, account ending 2214",on:true},{name:"Barclays savings",detail:"Account ending 8841",on:false}]},
    chat:[{from:"bot",text:"Hello Amara. I can explain your allocation, check a goal, or walk through a rebalance using your live demo figures. What would you like to look at first?"}],
    selectedPlan:"Plus", billing:"monthly"
  };
}
export const CATALOGUE=[
  {sym:"NVDA",name:"NVIDIA",price:131.2,change:3.1},{sym:"LLOY",name:"Lloyds Banking Group",price:0.62,change:0.8},
  {sym:"SOL",name:"Solana",price:164.5,change:-2.4},{sym:"CSPX",name:"iShares Core S and P 500",price:512.8,change:1.1},
  {sym:"AAPL",name:"Apple",price:232.4,change:0.7},{sym:"RR",name:"Rolls-Royce",price:5.86,change:2.2},
  {sym:"BTC",name:"Bitcoin",price:68420,change:4.6},{sym:"VWRL",name:"Vanguard FTSE All-World",price:118.4,change:1.2},
  {sym:"TSLA",name:"Tesla",price:248.9,change:-1.8},{sym:"BARC",name:"Barclays",price:2.74,change:1.4}
];
export const ICONS={
  home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
  pie:'<path d="M12 3v9l7.8 4.5A9 9 0 1 1 12 3Z"/><path d="M15 2.5A9 9 0 0 1 21.5 9H15Z"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1.3" fill="currentColor"/><circle cx="4" cy="12" r="1.3" fill="currentColor"/><circle cx="4" cy="18" r="1.3" fill="currentColor"/>',
  spark:'<path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4Z"/><path d="M19 16.5l.8 2.2 2.2.8-2.2.8L19 22.5l-.8-2.2-2.2-.8 2.2-.8Z"/>',
  card:'<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19"/><path d="M6 15h4"/>',
  repeat:'<path d="M17 2.5 21 6.5l-4 4"/><path d="M3 12.5v-1a5 5 0 0 1 5-5h13"/><path d="m7 21.5-4-4 4-4"/><path d="M21 11.5v1a5 5 0 0 1-5 5H3"/>',
  gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
  bell:'<path d="M18 9a6 6 0 1 0-12 0c0 6-2.5 7-2.5 7h17S18 15 18 9Z"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/>',
  eye:'<path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff:'<path d="M4 4l16 16"/><path d="M9.9 5.2A9.6 9.6 0 0 1 12 5c6 0 9.5 7 9.5 7a17 17 0 0 1-3 3.9M6.1 7A16.6 16.6 0 0 0 2.5 12S6 19 12 19c1.2 0 2.3-.3 3.3-.7"/>',
  check:'<path d="m4.5 12.5 5 5 10-11"/>',
  x:'<path d="M5 5l14 14M19 5 5 19"/>',
  plus:'<path d="M12 4v16M4 12h16"/>',
  arrow:'<path d="M4 12h15M13 5l7 7-7 7"/>',
  chev:'<path d="m6 9 6 6 6-6"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.6-4.6"/>',
  shield:'<path d="M12 3l7.5 2.8v5.7c0 4.8-3.2 7.9-7.5 9.5-4.3-1.6-7.5-4.7-7.5-9.5V5.8Z"/><path d="m9 11.8 2.2 2.2L15.5 9.7"/>',
  chart:'<path d="M3.5 3.5v17h17"/><path d="m7 15 4-5 3.5 3L19 7"/>',
  lock:'<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  wallet:'<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h12A2.5 2.5 0 0 1 20 7.5v1H5.5A2.5 2.5 0 0 0 3 11v6.5A2.5 2.5 0 0 0 5.5 20h12a2.5 2.5 0 0 0 2.5-2.5v-9"/><circle cx="16.5" cy="14" r="1.3" fill="currentColor"/>',
  send:'<path d="M21 3 10.5 13.5"/><path d="M21 3 14 21l-3.5-7.5L3 10Z"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  snow:'<path d="M12 2.5v19M4 6l16 12M20 6 4 18"/>',
  scale:'<path d="M12 3v18M6 21h12"/><path d="M12 6 5 7l3.5 6a4.4 4.4 0 0 1-7 0L5 7M12 6l7 1-3.5 6a4.4 4.4 0 0 0 7 0L19 7"/>',
  cal:'<rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  mail:'<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>',
  pin:'<path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
  play:'<path d="M7 4.5v15l13-7.5Z" fill="currentColor" stroke="none"/>',
  mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
  download:'<path d="M12 4v11M7 11l5 5 5-5"/><path d="M4.5 20h15"/>',
  upload:'<path d="M12 15V4M7 8l5-5 5 5"/><path d="M4.5 20h15"/>',
  grid:'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  star:'<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9Z"/>'
};
export const RANGE_GAIN={"1W":"+0.8% past week","1M":"+1.9% past month","3M":"+4.6% past 3 months","1Y":"+14.2% past year","All":"+38.5% all time"};
export const RANGE_DAYS={"1W":7,"1M":30,"3M":91,"1Y":365,"All":1095};
export const ASSET_COLORS={NVDA:"#2b2622",LLOY:"#2c7355",SOL:"#46699c",CSPX:"#5f4a54",AAPL:"#26221f",RR:"#8a5a4b",BTC:"#9c5f30",VWRL:"#3f3833",TSLA:"#bc443d",BARC:"#46699c"};
export const PLANS=[
  {name:"Starter",monthly:0,yearly:0,blurb:"See everything in one place and start investing with confidence.",features:["Net worth dashboard","1 linked account","Watchlist and price alerts","Monthly AI summary","Meridian debit card"]},
  {name:"Plus",monthly:9.99,yearly:7.99,blurb:"Guidance that acts, for people building wealth every month.",features:["Everything in Starter","Unlimited linked accounts","AI rebalancing suggestions","Auto-invest rules","Savings goals with pots","ISA and pension tracking","Priority support"]},
  {name:"Private",monthly:24.99,yearly:19.99,blurb:"A named adviser alongside the AI, for larger and more complex wealth.",features:["Everything in Plus","Named UK adviser, quarterly reviews","Tax wrapper planning","Family accounts, up to 4 people","Bespoke allocation targets","Same day support, 7 days"]}
];
export const ARTICLES=[
  {slug:"rebalancing-without-the-drama",tag:"Investing",mins:5,title:"Rebalancing without the drama: a calm guide for UK investors",stand:"Your portfolio drifts every day. A simple target and a gentle nudge back can matter more than picking winners.",
   body:["Every portfolio has a shape, whether you chose it or not. When one holding runs hot, it quietly becomes a bigger share of your wealth, and with that comes more risk than you signed up for. Rebalancing is simply the act of returning to the shape you intended.","At Meridian we suggest picking target weights you can live with through a bad quarter, then reviewing when any slice drifts more than five percentage points from target. That threshold keeps you from tinkering weekly while still catching real drift.","Selling a slice of what has grown to top up what has lagged feels uncomfortable. It is also, mechanically, buying low and selling high. Inside an ISA or pension there is usually no tax friction, which makes wrappers the natural home for regular rebalancing.","The honest caveat: rebalancing is risk control, not a return machine. Its job is to keep your portfolio matching your plan, so a surprise in one asset class cannot decide your whole outcome."]},
  {slug:"isa-allowance-2026",tag:"Tax",mins:4,title:"Using your ISA allowance before 5 April, without rushing",stand:"The allowance does not roll over. Here is a steady way to use it that fits monthly investing.",
   body:["Each tax year UK adults can shelter up to £20,000 across ISAs. Anything inside is free of income tax and capital gains tax, which over decades is worth a great deal. The catch is simple: unused allowance disappears on 5 April.","A monthly auto-invest rule spreads the decision across the year, so April never becomes a scramble. If you receive a bonus, topping up early gives the money more time inside the wrapper.","Cash ISAs suit money you may need within a year or two. Stocks and shares ISAs suit money you can leave alone for five years or more. Many people hold both, for different jobs.","This article is general information about UK tax wrappers, not personal advice. Allowances and rules can change, and your own position matters."]},
  {slug:"crypto-position-size",tag:"Crypto",mins:6,title:"How much crypto is too much? Position sizing that lets you sleep",stand:"The question is rarely whether to hold any. It is how much, and what happens to the plan if it halves.",
   body:["Crypto can move 20% in a week without anything being broken. That volatility is not a reason to avoid it entirely, but it is a strong reason to decide your maximum weight in advance, while you are calm.","A common starting point for diversified investors is a target between 2% and 10% of net worth, with the rest in broader assets. The right number is the one where a 50% fall would annoy you, not derail a house deposit.","Drift is the sneaky part. A 10% position that doubles becomes roughly 18% of the portfolio. Without a rebalancing rule, your risk grows precisely after prices have risen.","Meridian flags when crypto passes your target by five points and shows the exact trim needed. You approve every move. Nothing trades behind your back."]},
  {slug:"emergency-fund-size",tag:"Planning",mins:4,title:"The emergency fund, sized properly: three numbers to know",stand:"Too little leaves you borrowing at the worst moment. Too much quietly costs you growth. Find your middle.",
   body:["Start with essential monthly spending: rent or mortgage, bills, food, transport, insurance and minimum payments. For many UK households that figure is lower than total spending, and it is the right base.","If your income is stable and you could find similar work quickly, three months of essentials is a reasonable floor. Freelancers, single income households and anyone with dependants often aim for six.","Keep the fund in easy access cash, separate from everyday spending so it is not nibbled away. A labelled goal pot with a progress ring works well because the target is visible.","Once the fund is full, redirect the same monthly amount into investing. The habit is already built; only the destination changes."]},
  {slug:"dividends-explained",tag:"Income",mins:5,title:"Dividends, explained: income that arrives while you wait",stand:"Share prices get the headlines. Dividends quietly do a large share of the long term work.",
   body:["When a company shares profits with shareholders, that payment is a dividend. UK blue chips such as banks, energy firms and consumer staples have long histories of paying them, though no dividend is guaranteed.","Reinvested dividends buy more units, which then earn dividends of their own. Over long periods this compounding is a major part of total return, which is why judging a holding by price alone misleads.","Outside a wrapper, dividend income above the annual allowance is taxed. Inside an ISA it is sheltered, one more reason to fill wrappers first.","Meridian shows dividends as they land, with the payer and the account they reached, so income never disappears into a statement you never open."]},
  {slug:"first-10000",tag:"Getting started",mins:5,title:"Your first £10,000 invested: the order of operations",stand:"Cash buffer first, wrapper second, broad funds third. A plain sequence that beats cleverness.",
   body:["Before investing, clear expensive debt and set aside a starter cash buffer. Investing while a credit card charges 24% is rowing against the tide.","Next, choose the wrapper. For most UK beginners a stocks and shares ISA is the simplest shelter, with a pension alongside if your employer matches contributions. Employer matching is effectively a pay rise; take it.","For the investment itself, a single diversified global equity ETF is a sensible default. It holds thousands of companies, costs little, and asks nothing of you month to month.","Automate a monthly amount you will not miss, then review once or twice a year. The first £10,000 teaches the habit; the habit builds the rest."]}
];
export const FAQS=[
  ["Is Meridian Wealth a real bank?","No. This site is a concept demo built to show the product experience. Figures are illustrative sample data, no real money moves, and nothing here is financial advice. A live version would operate with the appropriate UK permissions and client money protections."],
  ["What does the AI actually do?","It watches your allocation against targets you set, explains drift in plain English, and proposes specific moves with the maths shown. You approve or dismiss every suggestion. It never trades without your say so."],
  ["Which accounts can I connect?","In the demo you can link sample UK current and savings accounts from Settings. A live version would use Open Banking connections with your consent, and you could revoke access at any time."],
  ["How much does it cost?","Starter is free. Plus is £9.99 a month, or £7.99 a month billed yearly. Private, which adds a named adviser, is £24.99 a month or £19.99 billed yearly. There are no dealing commissions in the demo pricing."],
  ["Can I hold crypto and ETFs together?","Yes. Meridian tracks stocks, crypto, ETFs and cash in one net worth view, each with its own target weight. That single picture is the point: risk only makes sense across the whole portfolio."],
  ["Is my money at risk?","Investments can fall as well as rise, and you may get back less than you put in. Crypto is especially volatile. Past performance is not a guide to future returns. Capital at risk."],
  ["Can I cancel any time?","Yes. Paid plans can be cancelled in Settings and run to the end of the billing period. Your data export stays available, because your records belong to you."]
];
export const ALLOC_COPY={
  stocks:"Individual UK and global shares for long term growth, with dividends along the way. Meridian guards a 45% target in the sample plan.",
  crypto:"Bitcoin and Ethereum for high growth potential, sized so a sharp fall cannot break the plan. Sample target 15%, the slice most likely to drift.",
  etfs:"Broad, low cost funds that hold thousands of companies at once. The steady engine of the portfolio, with a 25% sample target.",
  cash:"Available cash for spending and goal pots for what matters next. A 15% sample target keeps opportunity and emergencies covered."
};
export const APP_NAV=[["overview","Overview","home"],["portfolio","Portfolio","pie"],["goals","Goals","target"],["activity","Activity","list"],["insights","Ask Meridian","spark"],["cards","Cards","card"],["auto-invest","Auto-invest","repeat"],["settings","Settings","gear"]];
