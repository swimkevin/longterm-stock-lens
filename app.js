
(function () {
'use strict';

const APP_VERSION = '4.6.7';

function updateReloadURL(pathname, v, hash) {
  return pathname + '?v=' + encodeURIComponent(v) + (hash || '');
}

function isNewerVersion(latest, current) {
  const pa = String(latest).trim().split('.').map(Number);
  const pb = String(current).trim().split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const a = pa[i] || 0, b = pb[i] || 0;
    if (a !== b) return a > b;
  }
  return false;
}

const QUIZ = [
  {
    q: 'How old are you?',
    options: [
      { t: 'Under 30', s: 3 },
      { t: '30–45', s: 2 },
      { t: '45–60', s: 1 },
      { t: 'Over 60', s: 0 },
    ],
  },
  {
    q: 'When will you likely need this money?',
    options: [
      { t: '10+ years away', s: 3 },
      { t: '5–10 years', s: 2 },
      { t: '1–5 years', s: 1 },
      { t: 'Within a year', s: 0 },
    ],
  },
  {
    q: 'Your portfolio drops 20% in a year. You…',
    options: [
      { t: 'Buy more of the index funds — it\'s on sale', s: 3 },
      { t: 'Hold and do nothing', s: 2 },
      { t: 'Feel anxious but stay invested', s: 1 },
      { t: 'Sell to stop the pain', s: 0 },
    ],
  },
  {
    q: 'How stable is your income?',
    options: [
      { t: 'Very stable, plus an emergency fund', s: 3 },
      { t: 'Stable, small emergency fund', s: 2 },
      { t: 'Somewhat uncertain', s: 1 },
      { t: 'Unstable, or I carry high-interest debt', s: 0 },
    ],
  },
  {
    q: 'How much investing experience do you have?',
    options: [
      { t: 'Years of researching companies', s: 3 },
      { t: 'I\'ve bought index funds before', s: 2 },
      { t: 'I\'ve read a bit, never invested', s: 1 },
      { t: 'This is all new to me', s: 0 },
    ],
  },
  {
    q: 'If your individual stocks underperformed the index for 3 years, you would…',
    options: [
      { t: 'Re-check what I think calmly and likely hold', s: 3 },
      { t: 'Hold, but second-guess myself', s: 2 },
      { t: 'Probably rotate back to index funds', s: 1 },
      { t: 'I\'d have sold long before that', s: 0 },
    ],
  },
];

const BANDS = [
  { min: 14, index: 80, conv: 20, label: 'Growth-leaning',
    why: 'Long timeline, stable income, and comfort with volatility. You can afford a meaningful individual-stock slice — but the index core still does most of the work.' },
  { min: 10, index: 87, conv: 13, label: 'Balanced',
    why: 'A solid foundation with room for a few well-researched ideas. Keep individual-stock positions small enough that a mistake doesn\'t derail your plan.' },
  { min: 6, index: 93, conv: 7, label: 'Cautious',
    why: 'Either your timeline is shorter or volatility would cost you sleep. A small individual-stock slice lets you learn without much downside.' },
  { min: 0, index: 98, conv: 2, label: 'Capital-preservation',
    why: 'Right now, safety and learning matter more than stock-picking. Build the index core first; revisit individual stocks as your situation changes.' },
];

const VETO_REASONS = {
  1: 'you said you may need this money within a year',
  2: 'you said a 20% drop would make you sell to stop the pain',
  3: 'you said your income is unstable or you carry high-interest debt',
  4: 'you said investing is all new to you',
  5: 'you said you would have sold well before three years of underperformance',
};

function scoreRisk(answers) {
  let total = 0;
  let veto = null;
  answers.forEach((optIdx, qi) => {
    if (typeof optIdx !== 'number' || !Number.isInteger(optIdx)) return;
    const opts = QUIZ[qi] && QUIZ[qi].options;
    if (!opts || optIdx < 0 || optIdx >= opts.length) return;
    total += opts[optIdx].s;
    if (qi !== 0 && opts[optIdx].s === 0 && !veto) veto = VETO_REASONS[qi] || 'one of your answers points to caution first';
  });
  let band = BANDS.find(b => total >= b.min) || BANDS[BANDS.length - 1];
  const cautious = BANDS.find(b => b.label === 'Cautious');
  let capped = null;
  if (veto && band.min > cautious.min) {
    band = cautious;
    capped = veto;
  }
  return { total, max: QUIZ.length * 3, band, capped };
}

const WISDOM = [
  { text: 'Be fearful when others are greedy, and be greedy when others are fearful.',
    who: 'Warren Buffett', source: 'New York Times op-ed, 2008' },
  { text: 'Price is what you pay; value is what you get.',
    who: 'Ben Graham, via Warren Buffett', source: 'Berkshire Hathaway letter, 2008' },
  { text: 'Our favorite holding period is forever.',
    who: 'Warren Buffett', source: 'Berkshire Hathaway letter, 1988' },
  { text: "It's far better to buy a wonderful company at a fair price than a fair company at a wonderful price.",
    who: 'Warren Buffett, crediting Charlie Munger', source: 'Berkshire Hathaway letter, 1989' },
  { text: "If you aren't willing to own a stock for ten years, don't even think about owning it for ten minutes.",
    who: 'Warren Buffett', source: 'Berkshire Hathaway letter, 1996' },
  { text: 'You only find out who is swimming naked when the tide goes out.',
    who: 'Warren Buffett', source: 'Berkshire Hathaway letter, 2001' },
  { text: "Someone's sitting in the shade today because someone planted a tree a long time ago.",
    who: 'Warren Buffett', source: '1991; quoted in Of Permanent Value, 2007' },
  { text: 'In the short run, the market is a voting machine but in the long run it is a weighing machine.',
    who: 'Ben Graham, via Warren Buffett', source: 'Berkshire Hathaway letter, 1987' },
  { text: "What counts for most people in investing is not how much they know, but rather how realistically they define what they don't know.",
    who: 'Warren Buffett', source: 'Berkshire Hathaway letter, 1992' },
  { text: "Success in investing doesn't correlate with IQ once you're above the level of 125. Once you have ordinary intelligence, what you need is the temperament to control the urges that get other people into trouble in investing.",
    who: 'Warren Buffett', source: 'BusinessWeek, 5 June 1999' },
];

function wisdomFor(dateStr) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr || '');
  if (!m) return WISDOM[0];
  const days = Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000);
  return WISDOM[((days % WISDOM.length) + WISDOM.length) % WISDOM.length];
}

const PRINCIPLES = [
  { title: 'Circle of competence',
    body: [
      'Every investor has a circle of competence: the subjects they actually understand from real experience. Inside the circle, your judgment has an edge. Outside it, you are guessing — and the market charges tuition for guesses.',
      "The circle's size doesn't matter much. What matters is knowing where the edges are and staying inside them. Your work, your hobbies, the products you use every day — that is your circle. If you can't explain why a trend matters in two sentences, it's outside your circle for now.",
    ],
    tryIt: 'Write down three subjects you understand better than most people. Those are your hunting grounds — start your trend list there.',
    quote: WISDOM[8] },
  { title: 'Margin of safety',
    body: [
      "Price is what you pay; value is what you get. A margin of safety means only acting when the price is far enough below your estimate of value that you can be wrong and still be fine. It's engineering tolerance applied to money: bridges are built to hold far more than they'll ever carry.",
      "For a long-term holder, the margin of safety isn't just price — it's the strength of the business. A wonderful company at a fair price gives you two margins at once: the business keeps compounding, and time forgives your entry price.",
    ],
    tryIt: "For your next idea, write the price you'd need to see to feel safe — then write what would have to go wrong for even that price to be a mistake.",
    quote: WISDOM[1] },
  { title: 'Mr. Market',
    body: [
      "Imagine a business partner who shows up every day offering to buy your share or sell you his — at prices set entirely by his mood. Some days he's euphoric, some days he's terrified. You don't have to trade with him. His job is to serve you with prices, not to guide you with wisdom.",
      "Your sealed words are the antidote to Mr. Market. When prices swing, you don't re-decide from nothing — you re-read what you believed on a calm day and ask whether anything actually changed.",
    ],
    tryIt: 'Next time a stock you watch drops hard in a week, open your sealed words before you open the chart.',
    quote: WISDOM[7] },
  { title: 'Temperament beats intellect',
    body: [
      "Investing success doesn't track IQ. It tracks temperament: the ability to sit still while everyone is excited, to think clearly while everyone is scared, and to admit you were wrong without quietly rewriting the story.",
      "This is why the app seals your words. Memory is generous to the rememberer — every \u201CI knew it\u201D feels true after the fact. A sealed record is temperament in software form: it won't let future-you flatter past-you.",
    ],
    tryIt: 'After your next check-in, compare what you remember believing with what you actually wrote. Notice the gap — that is the tax temperament saves you.',
    quote: WISDOM[9] },
  { title: 'Time, the quiet compounder',
    body: [
      "Compounding needs two ingredients: a decent rate of return and a long time. Most people overestimate what they can do in a year and underestimate what patience does in a decade. The check-in dates here are gentle nudges, never deadlines, because good long-term moves look boring for long stretches.",
      "The skill is telling \u201Cboring and compounding\u201D apart from \u201Cboring and dying\u201D — which is exactly what sealed words let you do. Re-read your own calm-day reasoning; if it still holds, the boredom is the price of the return.",
    ],
    tryIt: 'Pick your longest-held idea and check in on it. Ask one question: is the tree growing, or just standing still?',
    quote: WISDOM[2] },
];

const GLOSSARY = [
  { abbr: 'P/E', name: 'Price-to-Earnings ratio',
    what: 'Share price divided by earnings per share. Roughly: how many dollars investors pay for each dollar of yearly profit.',
    healthy: 'Varies wildly by industry and growth — fast growers often carry higher P/E. Compare against the company\'s own history and close competitors, not an absolute number.',
    flag: 'Extremely high P/E with slowing growth, or a "cheap" P/E that keeps getting cheaper as earnings fall (a value trap).',
    quiz: [
      { q: 'A stock has a P/E of 25. What does that mean?',
        options: ['Investors pay about $25 for each $1 of yearly earnings', 'The company earns $25 per share of cash', 'The price will rise 25% this year', 'The company pays $25 in dividends'],
        a: 0, why: 'P/E is price per share divided by earnings per share — dollars paid per dollar of profit.' },
      { q: 'Why might a fast-growing company have a higher P/E than a slow-growing one?',
        options: ['Higher P/E is always a red flag', 'Investors expect future earnings to grow faster', 'Fast growers always have more debt', 'The math is different for growing companies'],
        a: 1, why: 'Investors pay up for growth they believe will arrive — the question is whether the growth actually shows up.' },
      { q: 'Which is the classic P/E red flag?',
        options: ['P/E in line with competitors', 'Extremely high P/E while growth is slowing', 'P/E that rises with earnings', 'A P/E below the industry average'],
        a: 1, why: 'Paying a growth multiple for shrinking growth is how investors get stuck in value traps or hype cycles.' },
    ] },
  { abbr: 'PEG', name: 'Price/Earnings-to-Growth ratio',
    what: 'P/E divided by expected earnings growth rate. It asks whether you\'re paying a fair price for the growth you get.',
    healthy: 'Often cited around 1 as "fair value for growth", but estimates are guesses — treat it as a sanity check, not a verdict.',
    flag: 'PEG far above peers with no credible reason the growth will accelerate.',
    quiz: [
      { q: 'The PEG ratio divides P/E by…',
        options: ['expected earnings growth rate', 'the dividend yield', 'total debt', 'last year\'s revenue'],
        a: 0, why: 'PEG normalizes the P/E multiple against how fast earnings are expected to grow.' },
      { q: 'A PEG far above 1 with no special growth story suggests…',
        options: ['a bargain', 'the price is expensive for the growth offered', 'the company is about to split its stock', 'analysts love the company'],
        a: 1, why: 'Around 1 is often cited as "fair value for growth" — far above that, you\'d better have a reason.' },
      { q: 'What is the biggest weakness of the PEG ratio?',
        options: ['It ignores the share price', 'The growth estimate is a guess', 'It only works for banks', 'It changes every day'],
        a: 1, why: 'PEG divides by *expected* growth — if the forecast is wrong, the ratio is wrong. Sanity check, not verdict.' },
    ] },
  { abbr: 'P/S', name: 'Price-to-Sales ratio',
    what: 'Market value divided by revenue. Useful for young companies that aren\'t profitable yet — there are no earnings to measure.',
    healthy: 'Lower generally means cheaper per dollar of sales, but unprofitable companies deserve extra skepticism about when profits arrive.',
    flag: 'High P/S combined with shrinking or flat revenue — paying growth prices for no growth.',
    quiz: [
      { q: 'P/S is most useful for which kind of company?',
        options: ['Young companies that aren\'t profitable yet', 'Banks', 'Companies about to be acquired', 'Only dividend payers'],
        a: 0, why: 'With no earnings to measure, revenue is the best yardstick — price divided by sales.' },
      { q: 'High P/S plus flat revenue means…',
        options: ['a safe value play', 'paying growth prices for no growth', 'the company will definitely grow', 'analysts made an error'],
        a: 1, why: 'A high multiple only makes sense if the sales are actually expanding.' },
      { q: 'Why shouldn\'t you always prefer the lowest P/S?',
        options: ['Low P/S stocks never go up', 'The company may never become profitable', 'P/S ignores revenue entirely', 'It\'s too simple a metric'],
        a: 1, why: 'Cheap sales are only a bargain if profits eventually arrive — unprofitable companies deserve extra skepticism.' },
    ] },
  { abbr: 'FCF', name: 'Free Cash Flow',
    what: 'Cash left over after a company pays for operations and equipment. The money it could use to pay down debt, buy back shares, or pay dividends.',
    healthy: 'Consistently positive and growing FCF is one of the strongest signs of a healthy business.',
    flag: 'Years of negative FCF funded by constantly issuing new shares or piling on debt.',
    quiz: [
      { q: 'Free cash flow is…',
        options: ['total revenue', 'cash left after operations and equipment spending', 'the dividend payment', 'money borrowed from banks'],
        a: 1, why: 'It\'s the cash a company could actually hand to owners — after keeping the business running.' },
      { q: 'Why is consistently growing FCF one of the strongest health signs?',
        options: ['It guarantees the stock rises', 'It\'s real money available for dividends, buybacks, or debt payoff', 'Accountants can\'t touch it', 'It replaces the need for revenue'],
        a: 1, why: 'Unlike accounting profit, FCF is cash you can verify — and spend.' },
      { q: 'Which FCF pattern is a red flag?',
        options: ['FCF growing steadily', 'Years of negative FCF funded by issuing new shares', 'FCF dipping one quarter', 'FCF larger than revenue'],
        a: 1, why: 'Constantly selling new shares to cover negative cash flow dilutes existing owners.' },
    ] },
  { abbr: 'Rev growth', name: 'Revenue growth',
    what: 'How fast sales are increasing year over year. The top line — everything else starts here.',
    healthy: 'Steady growth over 3–5 years beats one spectacular year. For mature companies, even single-digit consistent growth compounds beautifully.',
    flag: 'Growth driven by acquisitions that never quite pay off, or a sudden cliff with no explanation in the filings.',
    quiz: [
      { q: 'Which revenue pattern is generally healthier?',
        options: ['One spectacular year then flat', 'Steady growth over 3–5 years', 'Growth that spikes every other quarter', 'Declining revenue with cost cuts'],
        a: 1, why: 'Compounding rewards consistency — a single spike often doesn\'t repeat.' },
      { q: 'Why is one spectacular growth year less convincing?',
        options: ['Investors dislike excitement', 'It may be a one-off that never repeats', 'Growth only counts in dollars', 'Spectacular years are always fraud'],
        a: 1, why: 'Durability is what matters for a decade-long hold — one year proves little.' },
      { q: 'Which revenue-growth story deserves skepticism?',
        options: ['Growth from selling more of the core product', 'Growth driven by acquisitions that never pay off', 'Growth in a growing industry', 'Slow but steady growth'],
        a: 1, why: 'Acquisition-fueled growth can mask a shrinking core business — check the filings for what\'s organic.' },
    ] },
  { abbr: 'Gross margin', name: 'Gross margin',
    what: 'Revenue minus cost of goods sold, as a percentage. Measures pricing power before overhead.',
    healthy: 'Stable or rising margins suggest customers value the product. Software-like margins (70%+) and retail margins (20–30%) are both fine — in their own industries.',
    flag: 'Margins compressing year after year while competitors hold steady.',
    quiz: [
      { q: 'Gross margin measures…',
        options: ['total company profit', 'pricing power after the cost of goods sold', 'how much debt a company has', 'employee satisfaction'],
        a: 1, why: 'Revenue minus what it cost to make the stuff — before overhead, interest, and taxes.' },
      { q: 'Why compare margins within an industry?',
        options: ['Margins are identical everywhere', 'Normal margins differ by industry — software and retail play different games', 'Regulators require it', 'It makes the numbers bigger'],
        a: 1, why: 'A 25% margin is excellent for a grocer and terrible for software. Context is everything.' },
      { q: 'Which margin trend is a red flag?',
        options: ['Margins stable for years', 'Margins compressing while competitors hold steady', 'Margins rising slowly', 'Margins matching the industry'],
        a: 1, why: 'If rivals keep their pricing power and you can\'t, your edge may be fading.' },
    ] },
  { abbr: 'Op margin', name: 'Operating margin',
    what: 'Profit after operating expenses (but before interest and taxes), as a percentage of revenue. Shows whether the business model itself works.',
    healthy: 'Positive and ideally expanding as the company scales — costs should grow slower than revenue.',
    flag: 'Revenue growing but operating margin stuck near zero: the company may be buying growth at any cost.',
    quiz: [
      { q: 'Operating margin tells you…',
        options: ['how much tax the company pays', 'whether the business model itself works, after operating expenses', 'the CEO\'s salary', 'how many shares exist'],
        a: 1, why: 'It\'s profit from the actual business operations, before financing and taxes muddy the picture.' },
      { q: 'Revenue is growing but operating margin stays near zero. What might that mean?',
        options: ['The company is buying growth at any cost', 'The company is definitely profitable', 'Margins don\'t matter', 'Revenue is fake'],
        a: 0, why: 'Selling more while keeping none of it suggests the growth isn\'t sustainable — or isn\'t real leverage.' },
      { q: 'What\'s a healthy operating-margin pattern?',
        options: ['Always above 50%', 'Positive and expanding as the company scales', 'Exactly equal to revenue growth', 'Negative but improving slightly'],
        a: 1, why: 'As a company scales, costs should grow slower than revenue — margins widening is the signature of leverage.' },
    ] },
  { abbr: 'ROE', name: 'Return on Equity',
    what: 'Net income divided by shareholder equity. How efficiently the company turns its owners\' money into profit.',
    healthy: 'Consistently double-digit ROE often signals a strong business — but check it isn\'t juiced by heavy debt (which shrinks equity).',
    flag: 'High ROE paired with high debt-to-equity: the "efficiency" is borrowed, not earned.',
    quiz: [
      { q: 'ROE is net income divided by…',
        options: ['total revenue', 'shareholder equity', 'number of employees', 'market cap'],
        a: 1, why: 'How much profit per dollar of the owners\' money invested in the business.' },
      { q: 'Why be careful with a very high ROE?',
        options: ['High ROE is always fraud', 'Heavy debt shrinks equity and inflates ROE', 'ROE can\'t exceed 10%', 'Equity is irrelevant'],
        a: 1, why: 'Borrowing heavily shrinks the denominator — the "efficiency" is borrowed, not earned.' },
      { q: 'Consistently double-digit ROE (with low debt) often signals…',
        options: ['an accounting error', 'a strong business earning good returns on capital', 'a coming dividend cut', 'management overpay'],
        a: 1, why: 'Sustained high returns on equity are one of the classic markers of a quality company.' },
    ] },
  { abbr: 'D/E', name: 'Debt-to-Equity ratio',
    what: 'Total debt divided by shareholder equity. How much of the company is funded by borrowing.',
    healthy: 'Low relative to industry peers gives a company room to survive recessions. Some industries (utilities) naturally carry more.',
    flag: 'Rising debt while cash flow falls, or interest payments eating a large share of operating income.',
    quiz: [
      { q: 'Debt-to-equity measures…',
        options: ['how much is funded by borrowing versus owners\' money', 'the interest rate on loans', 'total company value', 'dividend safety'],
        a: 0, why: 'Total debt divided by shareholder equity — the balance between borrowed and owned funding.' },
      { q: 'Low D/E relative to industry peers means…',
        options: ['the company can\'t borrow', 'room to survive downturns', 'the stock is cheap', 'management is lazy'],
        a: 1, why: 'Less debt means fewer mandatory payments when revenue drops — survival room.' },
      { q: 'Which debt pattern is a red flag?',
        options: ['Debt falling as cash flow rises', 'Rising debt while cash flow falls', 'No debt at all', 'Debt stable for a decade'],
        a: 1, why: 'Borrowing more while generating less cash is how balance sheets break — check interest coverage too.' },
    ] },
  { abbr: 'Moat', name: 'Economic moat',
    what: 'Warren Buffett\'s term for a durable competitive advantage: network effects, high switching costs, brand, cost advantages, patents, or regulation.',
    healthy: 'A real moat shows up as sustained high margins and returns over many years, not just in marketing slides.',
    flag: 'Management claims a moat, but margins and market share have been eroding for years.',
    quiz: [
      { q: 'An economic moat is…',
        options: ['a type of debt', 'a durable competitive advantage — network effects, switching costs, brand, scale, patents', 'a cash reserve', 'a government subsidy'],
        a: 1, why: 'Buffett\'s term for what keeps competitors from copying a good business.' },
      { q: 'How does a real moat show up in the numbers?',
        options: ['Sustained high margins and returns over many years', 'One great quarter', 'A high stock price', 'Lots of press coverage'],
        a: 0, why: 'Pricing power that lasts shows up as durable profitability — not in marketing slides.' },
      { q: 'Management claims a moat, but margins and market share have eroded for years. That means…',
        options: ['the moat is getting stronger', 'the claimed moat may not be real — trust the numbers', 'margins don\'t matter', 'it\'s a buying opportunity'],
        a: 1, why: 'A moat is a claim about durability; eroding economics is evidence against it.' },
    ] },
  { abbr: 'Value', name: 'Estimating value: three lenses',
    what: 'A stock price is a claim on future cash. Investors estimate what that claim is worth with three lenses: (1) discounted cash flow — project future cash and discount it back to today; (2) comparables — what multiples do similar businesses trade at; (3) reverse-engineering — what growth is already priced in at today\'s price.',
    healthy: 'Using at least two lenses and writing down the assumptions that would have to be true. Valuation is a range, not a number.',
    flag: 'False precision — one method, one exact price target. Or skipping valuation entirely because "the story is great."',
    quiz: [
      { q: 'Discounted cash flow (DCF) means…',
        options: ['Projecting future cash and discounting it to today', 'Adding up last year\'s revenue', 'Dividing price by earnings', 'Copying an analyst\'s price target'],
        a: 0, why: 'DCF values the cash a business will produce, adjusted for the time value of money.' },
      { q: '"Reverse-engineering" a stock price asks…',
        options: ['Who the CEO is', 'What the price was last year', 'What growth is already priced in at this price', 'How many shares exist'],
        a: 2, why: 'Instead of predicting price, ask what the market already assumes — then judge whether that assumption is reasonable.' },
      { q: 'Why do investors say valuation is a range, not a number?',
        options: ['Stock prices are random', 'Every input is an estimate, so precision is false', 'Math doesn\'t apply to stocks', 'Ranges are easier to remember'],
        a: 1, why: 'Growth, margins, discount rates — all guesses. A range respects the uncertainty; a single target hides it.' },
    ] },
  { abbr: 'Trend', name: 'Reading a trend before the companies exist',
    what: 'Trends arrive before tickers. To judge one, ask: who pays whom for what (the mechanism), how big could the spending become, what could kill it, and who captures the value — the inventor, the platform, or the supplier?',
    healthy: 'Writing the mechanism in one sentence before naming any company. Re-reading your Trends & misses log for rhymes with past waves.',
    flag: 'Confusing attention with revenue — a technology everyone talks about and nobody pays for. Or assuming the inventor automatically wins.',
    quiz: [
      { q: 'Before naming any company, a trend investor should first…',
        options: ['Buy the most talked-about stock', 'Wait for a hot IPO', 'Check social media sentiment', 'Write the mechanism: who pays whom for what'],
        a: 3, why: 'If you can\'t say who pays whom for what, you don\'t understand the trend yet — only the hype.' },
      { q: 'Why might the inventor of a technology not capture its value?',
        options: ['Inventors never make money', 'Platforms, distributors, or suppliers can take the profits', 'Patents always fail', 'New technology is always free'],
        a: 1, why: 'Value flows to bottlenecks and distribution — often not the original inventor.' },
      { q: 'Your Trends & misses log is most useful when you…',
        options: ['Delete old misses', 'Only log wins', 'Re-read it for patterns before the next wave', 'Share it publicly'],
        a: 2, why: 'Misses become a pattern library only if you revisit them — that\'s what the log is for.' },
    ] },
  { abbr: 'Case', name: 'Case study: an incumbent stumbles (illustration)',
    what: 'Illustration only — the past is not a prediction. Starting in the mid-2010s, Intel, the dominant CPU maker, repeatedly delayed its next manufacturing process while AMD bet on a new chip architecture (Zen). When Zen delivered competitive performance, AMD regained share in PCs and data centers over several years.',
    healthy: 'Asking "what was knowable at the time?" — the pattern was an incumbent stumble plus a credible alternative, not a guaranteed outcome.',
    flag: 'Reading this as "I should have bought AMD" — hindsight makes every past winner look obvious. The lesson is the pattern, not the pick.',
    quiz: [
      { q: 'This case study is labeled "illustration" because…',
        options: ['The events didn\'t really happen', 'Past patterns inform thinking but never predict outcomes', 'Illustrations are legally required', 'It\'s about art'],
        a: 1, why: 'History rhymes; it doesn\'t repeat. The value is pattern recognition, not a script.' },
      { q: 'What was the core pattern in the AMD illustration?',
        options: ['A CEO gave great interviews', 'The stock had a catchy ticker', 'An incumbent stumbled while a credible alternative emerged', 'Analysts all agreed'],
        a: 2, why: 'The knowable pattern was Intel\'s delays plus AMD\'s Zen delivering — the outcome was still uncertain for years.' },
      { q: 'The wrong takeaway from a case study is…',
        options: ['Studying what was knowable at the time', 'Looking for similar patterns today', 'Writing down the lesson', '"I should have bought X" — hindsight certainty'],
        a: 3, why: 'Hindsight turns every winner obvious. Ask what was knowable then, not what\'s obvious now.' },
    ] },];

function filterGlossaryTerms(query) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return GLOSSARY.slice();
  return GLOSSARY.filter(g =>
    (g.abbr + ' ' + g.name + ' ' + g.what + ' ' + g.healthy + ' ' + g.flag)
      .toLowerCase().includes(q));
}


function buildAnalyzePrompt(idea) {
  const notYet = '(not written yet)';
  const name = oneLine((idea && idea.name) || 'Unnamed idea');
  const tickers = oneLine((idea && idea.tickers) ? idea.tickers : 'no ticker');
  const th = (idea && idea.thesis) || {};
  const sealedTh = (idea && idea.sealed) || {};
  const belief = oneLine(sealedTh.belief || th.belief || notYet);
  const falsify = oneLine(sealedTh.falsify || th.falsify || notYet);
  const conv = convictionOf(idea);
  const reviewBy = (idea && reviewAtOf(idea)) || '(none set)';

  return [
    "I'm researching a long-term (10+ year) investment idea. This is educational analysis only \u2014 never tell me whether to buy or sell.",
    '',
    'Idea: ' + name + ' (' + tickers + ')',
    '',
    'What I think: ' + belief,
    'What would prove me wrong: ' + falsify,
    'How sure I am: ' + (conv === null ? 'not set' : conv + ' / 5'),
    'Price when I spotted it: ' + (spotPriceOf(idea) !== null ? '$' + spotPriceOf(idea) : 'not noted'),
    'Check in on: ' + reviewBy,
    '',
    'Please do a full workup:',
    '1. Metrics check \u2014 for the ticker above, report the key long-term metrics (P/E or forward P/E, 3-5y revenue growth, operating margin, free cash flow, debt-to-equity, dividend yield if any). Cite the source and date of each number.',
    '2. Bull case \u2014 the 2-3 strongest arguments FOR a decade-long hold, mapped to what I think where they overlap.',
    '3. Bear case \u2014 the strongest arguments AGAINST, especially any evidence that would trigger my stated kill criteria.',
    '4. Red flags \u2014 accounting, governance, or business-model concerns I should investigate before deciding anything.',
    '5. Similar companies \u2014 3-5 public companies in the same broad category I could research as alternatives or comparisons, with one line each on why they are comparable.',
    '',
    'Format: headers with short bullets. Analytical, no hype.',
  ].join('\n');
}

function ideasLabel(n) {
  if (!n) return '';
  return '(' + n + (n === 1 ? ' idea)' : ' ideas)');
}

function addMonths(dateStr, n) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr || '');
  if (!m) return null;
  let y = +m[1], mo = +m[2] - 1 + n, d = +m[3];
  y += Math.floor(mo / 12);
  mo = ((mo % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
  if (d > lastDay) d = lastDay;
  const p = x => String(x).padStart(2, '0');
  return y + '-' + p(mo + 1) + '-' + p(d);
}

function todayISO() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + day;
}

const REVIEW_INTERVALS = [1, 3, 6, 12];

function rescheduleReview(idea, months, today) {
  const m = parseInt(months, 10);
  const n = REVIEW_INTERVALS.includes(m) ? m : 3;
  const t = /^\d{4}-\d{2}-\d{2}$/.test(today || '') ? today : todayISO();
  return Object.assign({}, idea, { reviewMonths: n, reviewAt: addMonths(t, n) });
}

const DEFAULT_REVIEW_MONTHS = 3;
const MAX_IMPORT_IDEAS = 1000;
const MAX_IMPORT_BYTES = 5000000;

function reviewAtOf(idea) {
  if (isPlausibleLocalDate(idea.reviewAt || '')) return idea.reviewAt;
  const fallback = addMonths(idea.createdAt, REVIEW_INTERVALS.includes(idea.reviewMonths) ? idea.reviewMonths : DEFAULT_REVIEW_MONTHS);
  return fallback;
}

function isReviewDue(idea, today) {
  today = today || todayISO();
  const r = reviewAtOf(idea);
  return !!r && r <= today;
}

function isPlausibleLocalDate(dateStr) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr || '');
  if (!m) return false;
  const y = +m[1], mo = +m[2], d = +m[3];
  if (y < 2000 || y > 2100) return false;
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return false;
  const dt = new Date(y, mo - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d;
}
function setReviewAt(idea, dateStr) {
  if (!isPlausibleLocalDate(dateStr)) return null;
  return Object.assign({}, idea, { reviewAt: dateStr });
}

function makeIdea(name, tickers, today) {
  const t = /^\d{4}-\d{2}-\d{2}$/.test(today || '') ? today : todayISO();
  return {
    id: newId('e'),
    name: capStr(name || '', 80),
    tickers: capStr(tickers || '', 60).toUpperCase(),
    tags: [],
    status: 'open',
    createdAt: t,
    updatedAt: t,
    thesis: { belief: '', falsify: '' },
    sealed: null,
    conviction: null,
    reviewMonths: DEFAULT_REVIEW_MONTHS,
    reviewAt: addMonths(t, DEFAULT_REVIEW_MONTHS),
    reviewHistory: [],
    priceLog: [],
    notes: [],
  };
}

const TREND_STATUSES = ['watching', 'missed', 'chased'];
const TREND_STATUS_LABELS = { watching: 'Watching', missed: 'Missed', chased: 'Became an idea' };

function makeTrend(name, why, today) {
  const t = /^\d{4}-\d{2}-\d{2}$/.test(today || '') ? today : todayISO();
  return {
    id: newId('t'),
    name: capStr(name, 80),
    why: capStr(why, 1000),
    createdAt: t,
    updatedAt: t,
    status: 'watching',
    lesson: '',
    ideaId: null,
  };
}

function normalizeTrend(raw) {
  const trend = Object.assign({
    name: '', why: '', status: 'watching', lesson: '', ideaId: null,
  }, raw || {});
  if (!TREND_STATUSES.includes(trend.status)) trend.status = 'watching';
  if (typeof trend.name !== 'string') trend.name = '';
  if (typeof trend.why !== 'string') trend.why = '';
  if (typeof trend.lesson !== 'string') trend.lesson = '';
  trend.name = capStr(trend.name, 80);
  trend.why = capStr(trend.why, 1000);
  trend.lesson = capStr(trend.lesson, 1000);
  if (typeof trend.ideaId !== 'string') trend.ideaId = null;
  if (!isPlausibleLocalDate(trend.createdAt || '')) trend.createdAt = todayISO();
  if (!isPlausibleLocalDate(trend.updatedAt || '')) trend.updatedAt = trend.createdAt;
  if (typeof trend.id !== 'string' || !trend.id) {
    trend.id = 't' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
  }
  return trend;
}

function markTrendMissed(trend, today) {
  const t = /^\d{4}-\d{2}-\d{2}$/.test(today || '') ? today : todayISO();
  return Object.assign({}, trend, { status: 'missed', updatedAt: t });
}

function setTrendLesson(trend, lesson) {
  return Object.assign({}, trend, {
    lesson: capStr(lesson, 1000),
    updatedAt: todayISO(),
  });
}

function trendToIdea(trend, today) {
  const t = /^\d{4}-\d{2}-\d{2}$/.test(today || '') ? today : todayISO();
  const idea = makeIdea(trend.name || 'Untitled idea', '', t);
  const why = (trend.why || '').trim();
  idea.thesis = {
    belief: why ? 'Spotted ' + trend.createdAt + ': ' + why : '',
    falsify: '',
  };
  idea.trendId = trend.id;
  const nextTrend = Object.assign({}, trend, { status: 'chased', ideaId: idea.id, updatedAt: t });
  return { idea, trend: nextTrend };
}

function applyReview(idea, review, today) {
  const t = /^\d{4}-\d{2}-\d{2}$/.test(today || '') ? today : todayISO();
  const outcome = ['intact', 'changed', 'resolved'].includes(review.outcome) ? review.outcome : 'intact';
  const reasonMatch = ['yes', 'no', 'na'].includes(review.reasonMatch) ? review.reasonMatch : 'na';
  const entry = {
    date: t,
    outcome,
    reasonMatch,
    conviction: convictionOf(idea),
    priceNow: (typeof review.priceNow === 'number' && isFinite(review.priceNow) && review.priceNow > 0) ? review.priceNow : null,
    note: capStr(review.note || '', 1000),
  };
  const next = Object.assign({}, idea, {
    reviewHistory: (idea.reviewHistory || []).concat([entry]),
    updatedAt: t,
  });
  if (entry.priceNow !== null) {
    next.priceLog = (idea.priceLog || []).concat([{ date: t, price: entry.priceNow, note: 'check-in' }]);
  }
  if (outcome === 'resolved') next.status = 'resolved';
  const months = parseInt(review.nextMonths, 10);
  if (idea.status === 'resolved') return next;
  return rescheduleReview(next, months, t);
}

function trackRecord(ideas) {
  const out = { intact: 0, changed: 0, resolved: 0, reviews: 0, reasonYes: 0, reasonAnswered: 0 };
  (ideas || []).forEach(idea => {
    (idea.reviewHistory || []).forEach(r => {
      out.reviews++;
      if (out[r.outcome] !== undefined) out[r.outcome]++;
      if (r.reasonMatch === 'yes' || r.reasonMatch === 'no') {
        out.reasonAnswered++;
        if (r.reasonMatch === 'yes') out.reasonYes++;
      }
    });
  });
  out.reasonAccuracy = out.reasonAnswered ? Math.round((out.reasonYes / out.reasonAnswered) * 100) : null;
  return out;
}

function convictionOf(idea) {
  if (!idea) return null;
  if (typeof idea.conviction === 'number' && idea.conviction >= 1 && idea.conviction <= 5) return idea.conviction;
  return null;
}

function convictionDots(n) {
  if (n === null || n === undefined) return 'Unscored';
  return '●'.repeat(n) + '○'.repeat(5 - n);
}

function spottedEntryOf(idea) {
  const log = (idea && idea.priceLog) || [];
  return log.find(p => p && p.note === 'spotted') || null;
}
function spotPriceOf(idea) {
  const spotted = spottedEntryOf(idea);
  return spotted ? spotted.price : null;
}

function pctMove(now, spot) {
  if (!isFinite(now) || !isFinite(spot) || spot <= 0) return null;
  const p = Math.round(((now - spot) / spot) * 100);
  return isFinite(p) ? p : null;
}

function buildDiscoverPrompt(trend) {
  const lines = [
    'I\'m researching a long-term trend for buy-and-hold investing: ' + oneLine((trend && trend.name) || ''),
    '',
  ];
  if (trend && trend.why) lines.push('Why I care about it: ' + oneLine(trend.why), '');
  lines.push(
    'Please map this trend for me:',
    '1. Categories — break the trend into 3-5 sub-categories (for example: infrastructure, platforms, applications, picks-and-shovels suppliers).',
    '2. Companies — for each category, list 3-5 publicly traded companies: ticker, what they do in one line, why they fit this trend, and the first thing a long-term investor should check about them.',
    '3. Mix pure-plays with established incumbents, and say which is which.',
    '4. End with 3 questions that would help me narrow the list down.',
    '',
    'Rules: analysis only — no buy or sell recommendations and no price targets. Flag anywhere your information may be out of date.'
  );
  return lines.join('\n');
}

function sealThesis(idea, today) {
  if (!idea || idea.sealed) return idea;
  const belief = (idea.thesis && idea.thesis.belief || '').trim();
  if (!belief) return idea;
  const t = /^\d{4}-\d{2}-\d{2}$/.test(today || '') ? today : todayISO();
  return Object.assign({}, idea, {
    sealed: { belief, falsify: (idea.thesis.falsify || '').trim(), date: t },
  });
}

function captureThesisDraft(i) {
  const det = document.getElementById('idea-detail');
  if (!det) return;
  if (det.dataset.ideaId !== i.id) return;
  const b = det.querySelector('.thesis-belief');
  const f = det.querySelector('.thesis-falsify');
  const p = det.querySelector('.thesis-price');
  if (!b && !f && !p) return;
  i.thesis = i.thesis || {};
  if (b) i.thesis.belief = b.value;
  if (f) i.thesis.falsify = f.value;
  if (p) { if (p.value) i.thesis.priceDraft = p.value; else delete i.thesis.priceDraft; }
}

function calibration(ideas) {
  const levels = {};
  for (let n = 1; n <= 5; n++) levels[n] = { n: 0, yes: 0, rate: null };
  let answered = 0, yes = 0;
  (ideas || []).forEach(idea => {
    (idea.reviewHistory || []).forEach(r => {
      if (r.reasonMatch !== 'yes' && r.reasonMatch !== 'no') return;
      answered++;
      if (r.reasonMatch === 'yes') yes++;
      const c = r.conviction;
      if (Number.isInteger(c) && c >= 1 && c <= 5) {
        levels[c].n++;
        if (r.reasonMatch === 'yes') levels[c].yes++;
      }
    });
  });
  for (let n = 1; n <= 5; n++) {
    if (levels[n].n) levels[n].rate = Math.round((levels[n].yes / levels[n].n) * 100);
  }
  const hi = { n: levels[4].n + levels[5].n, yes: levels[4].yes + levels[5].yes };
  const lo = { n: levels[1].n + levels[2].n, yes: levels[1].yes + levels[2].yes };
  let leveled = 0;
  for (let n = 1; n <= 5; n++) leveled += levels[n].n;
  const legacyAnswered = answered - leveled;
  const hiRate = hi.n ? Math.round((hi.yes / hi.n) * 100) : null;
  const loRate = lo.n ? Math.round((lo.yes / lo.n) * 100) : null;
  let insight = null;
  if (answered >= 8 && hi.n >= 3 && lo.n >= 3 && hiRate !== null && loRate !== null) {
    if (hiRate - loRate >= 20) insight = 'When you\'re sure (4–5), you\'re usually right — your gut means something. Trust the strong calls sooner.';
    else if (loRate - hiRate >= 20) insight = 'Heads up: your surest calls (4–5) have been your weakest, and your maybes (1–2) are doing better. Worth a second look before the next big one.';
    else insight = 'So far, your sure calls and your maybes land about the same. The gap between them is the thing to watch as you check in more.';
  } else if (answered >= 1) {
    insight = 'Your scorecard builds with every check-in. A few more and your pattern starts to show.';
  }
  return {
    levels,
    answered,
    yesCount: yes,
    legacyAnswered,
    overallRate: answered ? Math.round((yes / answered) * 100) : null,
    hiRate, loRate, insight,
  };
}

function journalToJSON(ideas) {
  return JSON.stringify(ideas, null, 2);
}

function journalToMarkdown(ideas, stamp, trends) {
  const lines = [
    '# Long-Term Lens — Research Ideas',
    '',
    'Exported ' + stamp + '. Personal research notes — educational only, not financial advice.',
    ''
  ];
  if (!ideas.length) {
    lines.push('_No ideas yet._', '');
  }
  ideas.forEach(e => {
    const conv = convictionOf(e);
    lines.push('## ' + oneLine(e.name) + (e.tickers ? ' (' + oneLine(e.tickers) + ')' : ''));
    lines.push('');
    lines.push('- How sure I am: ' + (conv === null ? 'not set' : conv + ' / 5'));
    lines.push('- Status: ' + (e.status || 'open') + ' · Written: ' + e.createdAt + ' · Check in by: ' + reviewAtOf(e));
    if (e.tags && e.tags.length) lines.push('- Tags: ' + e.tags.map(t => oneLine(t)).join(', '));
    lines.push('');
    const sealedMd = (e.sealed && e.sealed.belief) ? e.sealed : (e.thesis || {});
    if (sealedMd.belief || sealedMd.falsify) {
      lines.push('What I believe: ' + oneLine(sealedMd.belief || ''));
      lines.push('');
      if (sealedMd.falsify) { lines.push('Would prove me wrong: ' + oneLine(sealedMd.falsify)); lines.push(''); }
    }
    if (Array.isArray(e.assumptions) && e.assumptions.length) {
      lines.push('Key assumptions:');
      e.assumptions.forEach(a => {
        if (typeof a === 'string') lines.push('  - ' + oneLine(a));
        else if (a && typeof a === 'object') lines.push('  - ' + oneLine(typeof a.text === 'string' ? a.text : '') + (typeof a.confidence === 'number' ? ' (' + a.confidence + '% confident)' : ''));
        else lines.push('  - ' + oneLine(String(a)));
      });
      lines.push('');
    }
    if (e.priceLog && e.priceLog.length) {
      lines.push('Price log (manually entered):');
      e.priceLog.forEach(p => lines.push('  - ' + p.date + ': ' + p.price + (p.note ? ' — ' + oneLine(p.note) : '')));
      lines.push('');
    }
    if (Array.isArray(e.notes) && e.notes.length) {
      lines.push('Notes:');
      e.notes.forEach(n => {
        if (typeof n === 'string') lines.push('  - ' + oneLine(n));
        else if (n && typeof n === 'object') lines.push('  - ' + (n.date ? n.date + ': ' : '') + oneLine(typeof n.text === 'string' ? n.text : ''));
        else lines.push('  - ' + oneLine(String(n)));
      });
      lines.push('');
    }
    lines.push('---', '');
  });
  (trends || []).forEach(t => {
    lines.push('## Trend: ' + oneLine(t.name || 'Untitled') + ' (' + (TREND_STATUS_LABELS[t.status] || t.status) + ')');
    lines.push('');
    lines.push('- Spotted: ' + (t.createdAt || '—'));
    if (t.why) { lines.push('- Why it could matter: ' + oneLine(t.why)); }
    if (t.lesson) { lines.push('- Lesson from the miss: ' + oneLine(t.lesson)); }
    lines.push('');
    lines.push('---', '');
  });
  return lines.join('\n');
}

const STORE_KEY = 'longterm-stock-lens-v1';
const SCHEMA_VERSION = 3;

function cleanQuizProfile(qp) {
  if (qp === null || qp === undefined) return qp;
  const knownBand = qp && typeof qp === 'object' && !Array.isArray(qp) && BANDS.some(b => b.label === qp.bandLabel);
  const usableNums = qp && typeof qp === 'object' && typeof qp.index === 'number' && isFinite(qp.index) && qp.index >= 0 && qp.index <= 100 &&
    typeof qp.conv === 'number' && isFinite(qp.conv) && qp.conv >= 0 && qp.conv <= 100;
  const usableAnswers = qp && typeof qp === 'object' && Array.isArray(qp.answers) && qp.answers.length === QUIZ.length &&
    qp.answers.some((a, qi) => typeof a === 'number' && Number.isInteger(a) && a >= 0 && a < QUIZ[qi].options.length);
  if (Array.isArray(qp.answers) && qp.answers.length === QUIZ.length && !usableAnswers) qp.answers = null;
  if (!knownBand && !usableNums && !usableAnswers) return null;
  return qp;
}

function objectEntries(list) {
  return (Array.isArray(list) ? list : []).filter(e => e && typeof e === 'object' && !Array.isArray(e));
}

function migrateV2ToV3(parsed) {
  const upgraded = blankStore();
  const cleanIdeas = objectEntries(parsed.ideas);
  const cleanTrends = objectEntries(parsed.trends);
  if (cleanIdeas.length !== (parsed.ideas || []).length || cleanTrends.length !== (parsed.trends || []).length) loadDiscardedData = true;
  upgraded.ideas = cleanIdeas.map(normalizeIdea);
  upgraded.trends = resetOrphanedTrends(dedupeTrendIds(cleanTrends.map(normalizeTrend)), upgraded.ideas);
  upgraded.glossary = (parsed.glossary && typeof parsed.glossary === 'object' && !Array.isArray(parsed.glossary)) ? parsed.glossary : {};
  upgraded.quizProfile = cleanQuizProfile(parsed.quizProfile) || null;
  return upgraded;
}

function blankStore() {
  return { schema: SCHEMA_VERSION, ideas: [], trends: [], glossary: {}, quizProfile: null };
}

function migrateStore(raw) {
  const store = blankStore();
  let entries = [];
  if (raw && Array.isArray(raw.entries)) entries = raw.entries;
  else if (raw && Array.isArray(raw.ideas)) {
    store.ideas = raw.ideas.map(normalizeIdea);
    store.trends = resetOrphanedTrends(dedupeTrendIds((Array.isArray(raw.trends) ? raw.trends : []).map(normalizeTrend)), store.ideas);
    store.glossary = (raw.glossary && typeof raw.glossary === 'object' && !Array.isArray(raw.glossary)) ? raw.glossary : {};
    store.quizProfile = raw.quizProfile || null;
    return store;
  } else {
    return store;
  }
  const usableEntries = entries.filter(e => e && typeof e === 'object' && !Array.isArray(e));
  store.ideas = usableEntries.map(e => {
    const t = /^\d{4}-\d{2}-\d{2}$/.test(e.createdAt || '') ? e.createdAt : todayISO();
    const oldScores = e.scores || {};
    const num = v => (typeof v === 'number' && v >= 1 && v <= 5) ? v : null;

    const allDims = [num(oldScores.product), num(oldScores.fundamentals), num(oldScores.moat),
      num(oldScores.valuation), num(oldScores.horizon)].filter(v => v !== null);
    const conviction = allDims.length
      ? Math.round(allDims.reduce((s, v) => s + v, 0) / allDims.length)
      : null;
    const idea = makeIdea(e.name || 'Untitled idea', e.tickers || '', t);
    idea.tags = Array.isArray(e.tags) ? e.tags.filter(x => typeof x === 'string').map(x => capStr(x, 60)) : [];
    idea.thesis = {
      belief: typeof e.thesis === 'string' ? capStr(e.thesis, 2000) : '',
      falsify: typeof e.falsify === 'string' ? capStr(e.falsify, 500) : '',
    };
    idea.conviction = conviction;
    idea.legacyScores = {
      product: num(oldScores.product),
      fundamentals: num(oldScores.fundamentals),
      moat: num(oldScores.moat),
      valuation: num(oldScores.valuation),
      horizon: num(oldScores.horizon),
    };
    if (/^\d{4}-\d{2}-\d{2}$/.test(e.reviewAt || '')) {
      idea.reviewAt = e.reviewAt;
      idea.reviewMonths = [1, 3, 6, 12].includes(e.reviewMonths) ? e.reviewMonths : 6;
    } else {
      idea.reviewAt = addMonths(t, 6);
      idea.reviewMonths = 6;
    }
    idea.status = 'open';
    return idea;
  });
  return store;
}

function newId(prefix) {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
}

function normalizeIdea(rawIdea) {
  const idea = Object.assign({
    tags: [], status: 'open', trendId: null,
    thesis: {}, conviction: null,
    reviewMonths: DEFAULT_REVIEW_MONTHS,
    reviewHistory: [],
  }, rawIdea || {});
  if (typeof idea.id === 'number') idea.id = String(idea.id);
  if (typeof idea.id !== 'string' || !idea.id) idea.id = newId('e');
  if (idea.name != null && typeof idea.name !== 'string') idea.name = typeof idea.name === 'object' ? '' : String(idea.name);
  if (!idea.name || !idea.name.trim()) idea.name = 'Untitled idea';
  idea.name = capStr(idea.name, 80);
  if (idea.tickers != null && typeof idea.tickers !== 'string') idea.tickers = typeof idea.tickers === 'object' ? '' : String(idea.tickers);
  if (typeof idea.tickers === 'string') idea.tickers = capStr(idea.tickers, 60);
  if (!['open', 'resolved'].includes(idea.status)) idea.status = 'open';
  if (!REVIEW_INTERVALS.includes(idea.reviewMonths)) idea.reviewMonths = DEFAULT_REVIEW_MONTHS;
  if (typeof idea.thesis === 'string') idea.thesis = { belief: idea.thesis, falsify: '' };
  else idea.thesis = Object.assign({ belief: '', falsify: '' }, idea.thesis);
  if (typeof idea.thesis.belief !== 'string') idea.thesis.belief = '';
  if (typeof idea.thesis.falsify !== 'string') idea.thesis.falsify = '';
  idea.thesis.belief = capStr(idea.thesis.belief, 2000);
  idea.thesis.falsify = capStr(idea.thesis.falsify, 500);
  if (idea.sealed && (typeof idea.sealed.belief !== 'string' || !idea.sealed.belief.trim())) delete idea.sealed;
  if (idea.sealed && typeof idea.sealed.falsify !== 'string') idea.sealed.falsify = '';
  if (idea.sealed) {
    idea.sealed.belief = capStr(idea.sealed.belief, 2000);
    idea.sealed.falsify = capStr(idea.sealed.falsify, 500);
  }
  if (typeof idea.conviction === 'number' && idea.conviction >= 1 && idea.conviction <= 5) idea.conviction = Math.round(idea.conviction);
  else idea.conviction = null;
  if (idea.conviction === null && idea.scores && typeof idea.scores === 'object') {
    const vals = Object.values(idea.scores).filter(v => typeof v === 'number' && v >= 1 && v <= 5);
    if (vals.length) idea.conviction = Math.max(1, Math.min(5, Math.round(vals.reduce((a, b) => a + b, 0) / vals.length)));
  }
  delete idea.scores;
  delete idea.weights;
  if (!Array.isArray(idea.tags)) idea.tags = [];
  else idea.tags = idea.tags.filter(t => typeof t === 'string').map(t => capStr(t, 60));
  if (!Array.isArray(idea.notes)) idea.notes = [];
  if (!Array.isArray(idea.assumptions)) idea.assumptions = [];
  if (!Array.isArray(idea.reviewHistory)) idea.reviewHistory = [];
  idea.reviewHistory = idea.reviewHistory
    .filter(r => r && isPlausibleLocalDate(r.date || ''))
    .map(r => ({
      date: r.date,
      outcome: ['intact', 'changed', 'resolved'].includes(r.outcome) ? r.outcome : 'intact',
      reasonMatch: ['yes', 'no', 'na'].includes(r.reasonMatch) ? r.reasonMatch : 'na',
      conviction: (typeof r.conviction === 'number' && r.conviction >= 1 && r.conviction <= 5) ? Math.round(r.conviction) : null,
      priceNow: (typeof r.priceNow === 'number' && isFinite(r.priceNow) && r.priceNow > 0) ? r.priceNow : null,
      note: capStr(r.note != null && typeof r.note === 'object' ? '' : (r.note || ''), 1000),
    }));
  if (!isPlausibleLocalDate(idea.createdAt || '')) idea.createdAt = todayISO();
  if (idea.sealed && !isPlausibleLocalDate(idea.sealed.date || '')) idea.sealed.date = idea.createdAt;
  if (!isPlausibleLocalDate(idea.reviewAt || '')) idea.reviewAt = reviewAtOf(idea);
  if (!isPlausibleLocalDate(idea.updatedAt || '')) idea.updatedAt = idea.createdAt;
  if (!Array.isArray(idea.priceLog)) idea.priceLog = [];
  idea.priceLog = idea.priceLog
    .filter(p => p && isFinite(+p.price) && +p.price > 0)
    .map(p => ({
      date: isPlausibleLocalDate(p.date || '') ? p.date : idea.createdAt,
      price: +p.price,
      note: capStr(p.note != null && typeof p.note === 'object' ? '' : (p.note || ''), 80),
    }));
  let spottedSeen = false;
  idea.priceLog = idea.priceLog.filter(p => {
    if (p.note !== 'spotted') return true;
    if (spottedSeen) return false;
    spottedSeen = true;
    return true;
  });
  return idea;
}

let loadDiscardedData = false;

function loadStore() {
  loadDiscardedData = false;
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return blankStore();
    const parsed = JSON.parse(raw);
    if (parsed && parsed.schema === SCHEMA_VERSION && Array.isArray(parsed.ideas)) {
      const cleanIdeas = objectEntries(parsed.ideas);
      const cleanTrends = Array.isArray(parsed.trends) ? objectEntries(parsed.trends) : null;
      if (cleanIdeas.length !== parsed.ideas.length || (cleanTrends !== null && cleanTrends.length !== parsed.trends.length)) {
        try { localStorage.setItem(STORE_KEY + '-corrupt-backup', raw); } catch (e2) {}
        loadDiscardedData = true;
      }
      parsed.ideas = cleanIdeas.map(normalizeIdea);
      const seenIdeaIds = new Set();
      parsed.ideas = parsed.ideas.map(idea => {
        while (seenIdeaIds.has(idea.id)) idea.id = newId('e');
        seenIdeaIds.add(idea.id);
        return idea;
      });
      if (parsed.trends !== undefined && parsed.trends !== null && !Array.isArray(parsed.trends)) {
        try { localStorage.setItem(STORE_KEY + '-corrupt-backup', raw); } catch (e2) {}
        loadDiscardedData = true;
        parsed.trends = [];
      } else {
        parsed.trends = dedupeTrendIds((cleanTrends || []).map(normalizeTrend));
      }
      parsed.trends = resetOrphanedTrends(parsed.trends, parsed.ideas);
      parsed.glossary = (parsed.glossary && typeof parsed.glossary === 'object' && !Array.isArray(parsed.glossary)) ? parsed.glossary : {};
      parsed.quizProfile = cleanQuizProfile(parsed.quizProfile);
      return parsed;
    }
    if (parsed && parsed.schema === SCHEMA_VERSION && !Array.isArray(parsed.ideas)) {
      try { localStorage.setItem(STORE_KEY + '-corrupt-backup', raw); } catch (e2) {}
      loadDiscardedData = true;
      return blankStore();
    }
    if (parsed && parsed.schema === 2 && !Array.isArray(parsed.ideas)) {
      try { localStorage.setItem(STORE_KEY + '-corrupt-backup', raw); } catch (e2) {}
      loadDiscardedData = true;
      return blankStore();
    }
    if (parsed && parsed.schema === 2 && Array.isArray(parsed.ideas)) {
      const upgraded = migrateV2ToV3(parsed);
      if (loadDiscardedData) { try { localStorage.setItem(STORE_KEY + '-corrupt-backup', raw); } catch (e2) {} }
      saveStore(upgraded);
      return upgraded;
    }
    if (parsed && typeof parsed === 'object' && Array.isArray(parsed.trends) && parsed.trends.length) {
      try { localStorage.setItem(STORE_KEY + '-corrupt-backup', raw); } catch (e2) {}
    }

    if (Array.isArray(parsed)) {
      const loaded = blankStore();
      const seen = new Set();
      const clean = objectEntries(parsed);
      if (clean.length !== parsed.length) {
        try { localStorage.setItem(STORE_KEY + '-corrupt-backup', raw); } catch (e2) {}
        loadDiscardedData = true;
      }
      loaded.ideas = clean.map(normalizeIdea).map(idea => {
        while (seen.has(idea.id)) idea.id = newId('e');
        seen.add(idea.id);
        return idea;
      });
      saveStore(loaded);
      return loaded;
    }
    const migrated = migrateStore(parsed);
    if (!(parsed && typeof parsed === 'object' && (Array.isArray(parsed.ideas) || Array.isArray(parsed.entries)))) {
      try { localStorage.setItem(STORE_KEY + '-corrupt-backup', raw); } catch (e2) {}
    }
    saveStore(migrated);
    return migrated;
  } catch (e) {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) localStorage.setItem(STORE_KEY + '-corrupt-backup', raw);
    } catch (e2) {  }
    loadDiscardedData = true;
    return blankStore();
  }
}
function saveStore(store) {
  if (!store || typeof store !== 'object') return false;
  try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); return true; } catch (e) { showSaveFailure(); return false; }
}
function showSaveFailure() {
  if (document.getElementById('save-failure-notice')) return;
  const n = document.createElement('div');
  n.id = 'save-failure-notice';
  n.className = 'notice-banner';
  n.setAttribute('role', 'alert');
  n.textContent = 'Couldn\u2019t save \u2014 your browser storage may be full. Your latest change may not be kept.';
  const btn = document.createElement('button');
  btn.textContent = 'Dismiss';
  btn.addEventListener('click', () => n.remove());
  n.appendChild(btn);
  document.body.insertBefore(n, document.body.firstChild);
}
function showCorruptNotice() {
  try {
    if (!localStorage.getItem(STORE_KEY + '-corrupt-backup')) return;
    if (localStorage.getItem(STORE_KEY + '-corrupt-notice-dismissed')) return;
    const fresh = !(store.ideas && store.ideas.length) && !(store.trends && store.trends.length);
    if (!fresh && !loadDiscardedData) return;
    const n = document.createElement('div');
    n.id = 'corrupt-notice';
    n.className = 'notice-banner';
    n.setAttribute('role', 'alert');
    n.textContent = 'Your saved data couldn\u2019t be read, so you\u2019re starting fresh \u2014 the unreadable copy is kept as a backup and new saves never overwrite it.';
    const btn = document.createElement('button');
    btn.textContent = 'Dismiss';
    btn.addEventListener('click', () => {
      try { localStorage.setItem(STORE_KEY + '-corrupt-notice-dismissed', '1'); } catch (e) {  }
      n.remove();
    });
    n.appendChild(btn);
    document.body.insertBefore(n, document.body.firstChild);
  } catch (e) {  }
}

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function capStr(s, n) {
  return [...String(s == null ? '' : s)].slice(0, n).join('');
}

function oneLine(s) {
  return String(s == null ? '' : s).replace(/[\r\n]+/g, ' ').trim();
}
function $(id) { return document.getElementById(id); }

let lastAnnounce = '';
function announce(msg) {
  const el = document.getElementById('live-region');
  if (!el || !msg) return;
  el.textContent = msg === lastAnnounce ? msg + ' ' : msg;
  lastAnnounce = msg;
}
function emptyState({ title, body, actionId, actionLabel }) {
  const d = document.createElement('div');
  d.className = 'empty rich';
  const t = document.createElement('div');
  t.className = 'empty-title';
  t.textContent = title;
  const b = document.createElement('div');
  b.className = 'empty-body';
  b.textContent = body;
  d.appendChild(t); d.appendChild(b);
  if (actionId && actionLabel) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn empty-action';
    btn.textContent = actionLabel;
    btn.addEventListener('click', () => { const f = $(actionId); if (f) f.focus(); });
    d.appendChild(btn);
  }
  return d;
}

function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
  const el = $('screen-' + name);
  if (el) {
    el.classList.remove('hidden');
    const h = el.querySelector('h1');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus(); }

    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = '';
  }
  document.querySelectorAll('.nav-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.nav === name);
    if (b.dataset.nav === name) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });

  window.scrollTo(0, 0);
}

let store = loadStore();

function getIdea(id) {
  return (store.ideas || []).find(i => i.id === id) || null;
}

function deleteIdea(id) {
  store.ideas = (store.ideas || []).filter(i => i.id !== id);
  (store.trends || []).forEach(t => {
    if (t.ideaId === id) { t.ideaId = null; t.status = 'watching'; t.updatedAt = todayISO(); }
  });
  saveStore(store);
}

function updateIdea(id, fn) {
  store.ideas = (store.ideas || []).map(i => {
    if (i.id !== id) return i;
    const next = fn(i) || i;
    next.updatedAt = todayISO();
    return next;
  });
  return saveStore(store);
}

function openIdeas(today) {
  return (store.ideas || []).filter(i => i.status !== 'resolved');
}

function dueIdeas(today) {
  today = today || todayISO();
  return openIdeas(today).filter(i => isReviewDue(i, today))
    .sort((a, b) => (reviewAtOf(a) || '').localeCompare(reviewAtOf(b) || ''));
}

const quizAnswers = new Array(QUIZ.length).fill(null);
let quizFreshStart = false;
let quizDraft = false;

function renderQuiz() {
  const box = $('quiz');
  box.innerHTML = '';
  const savedAnswers = !quizFreshStart && !quizDraft && store.quizProfile && Array.isArray(store.quizProfile.answers) &&
    store.quizProfile.answers.length === QUIZ.length
    ? store.quizProfile.answers : null;
  if (savedAnswers) {
    QUIZ.forEach((item, qi) => {
      const a = savedAnswers[qi];
      quizAnswers[qi] = (typeof a === 'number' && Number.isInteger(a) && a >= 0 && a < item.options.length) ? a : null;
    });
  } else if (store.quizProfile && !quizFreshStart && !quizDraft) {
    quizAnswers.fill(null);
  }
  const restoredCount = quizAnswers.filter(a => a !== null).length;
  QUIZ.forEach((item, qi) => {
    const qDiv = document.createElement('div');
    qDiv.className = 'q';
    qDiv.dataset.q = qi;
    const title = document.createElement('div');
    title.className = 'q-title';
    title.textContent = (qi + 1) + '. ' + item.q;
    qDiv.appendChild(title);
    const grid = document.createElement('div');
    grid.className = 'opt-grid';
    item.options.forEach((opt, oi) => {
      const btn = document.createElement('button');
      btn.className = 'opt-btn';
      btn.textContent = opt.t;
      btn.setAttribute('aria-pressed', 'false');
      if (quizAnswers[qi] === oi) { btn.classList.add('selected'); btn.setAttribute('aria-pressed', 'true'); }
      btn.addEventListener('click', () => {
        quizDraft = true;
        quizAnswers[qi] = oi;
        grid.querySelectorAll('.opt-btn').forEach(b => { b.classList.remove('selected'); b.setAttribute('aria-pressed', 'false'); });
        btn.classList.add('selected');
        btn.setAttribute('aria-pressed', 'true');
      });
      grid.appendChild(btn);
    });
    qDiv.appendChild(grid);
    box.appendChild(qDiv);
  });
  const capFootnote = document.createElement('p');
  capFootnote.className = 'fineprint';
  capFootnote.textContent = 'One answer can cap your band at Cautious — that\u2019s deliberate: some situations rule out a riskier mix.';
  box.appendChild(capFootnote);
  const row = document.createElement('div');
  row.className = 'btn-row';
  const btn = document.createElement('button');
  btn.className = 'btn primary';
  btn.textContent = 'See my allocation band';
  btn.addEventListener('click', showQuizResult);
  row.appendChild(btn);
  box.appendChild(row);

  if (store.quizProfile && !quizFreshStart) {
    const p = store.quizProfile;
    const known = BANDS.find(b => b.label === p.bandLabel);
    const usable = (typeof p.index === 'number' && isFinite(p.index) && p.index >= 0 && p.index <= 100 &&
      typeof p.conv === 'number' && isFinite(p.conv) && p.conv >= 0 && p.conv <= 100);
    const restorable = Array.isArray(savedAnswers) && savedAnswers.some((a, qi) =>
      typeof a === 'number' && Number.isInteger(a) && a >= 0 && a < QUIZ[qi].options.length);
    const restoredScore = restorable ? scoreRisk(savedAnswers) : null;
    const band = (restoredScore ? restoredScore.band : null) ||
      (typeof p.total === 'number' && isFinite(p.total) ? (BANDS.find(b => p.total >= b.min) || BANDS[BANDS.length - 1]) : null) ||
      known ||
      (usable ? (BANDS.find(b => b.index === p.index && b.conv === p.conv) || null) : null) ||
      BANDS[BANDS.length - 1];
    renderQuizResult(band, restoredScore ? restoredScore.total : p.total, restoredScore ? restoredScore.max : p.max, p.date, restoredCount > 0, restoredScore ? restoredScore.capped : null);
  }
  quizFreshStart = false;
}

function renderQuizResult(band, total, max, savedDate, answersRestored, capNote) {
  const res = $('quiz-result');
  res.classList.remove('hidden');
  const convText = esc(band.conv) + '%';
  const tinyConv = band.conv < 8;
  const hasScore = typeof total === 'number' && isFinite(total) && typeof max === 'number' && isFinite(max);
  const scorePart = hasScore ? ' · Score ' + esc(total) + ' / ' + esc(max) : '';
  res.innerHTML =
    '<h3>Your band: ' + esc(band.label) + '</h3>' +
    '<p class="fineprint">' + (savedDate
      ? 'Saved ' + esc(savedDate) + scorePart + (answersRestored
        ? ' — answers filled in below; change any and resubmit to update.'
        : ' — saved before answers were kept; answer below to store them with your result.')
      : (hasScore ? 'Score ' + esc(total) + ' / ' + esc(max) + ' — ' : '') + 'educational starting point, not advice.') + '</p>' +
    '<div class="alloc-bar" role="img" aria-label="Suggested allocation: ' + esc(band.index) + ' percent index funds, ' + esc(band.conv) + ' percent individual stocks">' +
      '<div class="alloc-index" style="width:' + esc(band.index) + '%">' + esc(band.index) + '% index</div>' +
      '<div class="alloc-conv" style="width:' + esc(band.conv) + '%">' + (tinyConv ? '' : convText) + '</div>' +
    '</div>' +
    (tinyConv ? '<p class="fineprint">' + esc(band.conv) + '% in individual stocks</p>' : '') +
    '<p>' + esc(band.why) + '</p>' +
    (capNote ? '<p class="fineprint">Capped at Cautious — ' + esc(capNote) + '. Sort that out first, then retake the quiz.</p>' : '') +
    '<p class="fineprint">Higher individual-stock % = higher risk, always. Retake this when life changes.</p>';
  const retakeRow = document.createElement('div');
  retakeRow.className = 'btn-row';
  const start = document.createElement('button');
  start.className = 'btn primary';
  start.textContent = 'Start spotting ideas →';
  start.addEventListener('click', () => { renderIdeasHome(); showScreen('ideas'); });
  retakeRow.appendChild(start);
  const retake = document.createElement('button');
  retake.className = 'btn';
  retake.textContent = 'Retake the quiz';
  retake.addEventListener('click', () => {
    quizFreshStart = true;
    quizDraft = false;
    quizAnswers.fill(null);
    renderQuiz();
    res.classList.add('hidden');
    res.innerHTML = '';
    const first = document.querySelector('#quiz .opt-btn');
    if (first) first.focus();
    const q = $('quiz');
    if (q && q.scrollIntoView) q.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  retakeRow.appendChild(retake);
  res.appendChild(retakeRow);
}

function showQuizResult() {
  const missing = quizAnswers.findIndex(a => a === null);
  const res = $('quiz-result');
  if (missing !== -1) {
    res.classList.remove('hidden');
    res.innerHTML = '<p>Please answer question ' + (missing + 1) + ' first — every answer shapes the result.</p>';
    const qEl = document.querySelector('#quiz .q[data-q="' + missing + '"]');
    if (qEl) {
      if (qEl.scrollIntoView) qEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      qEl.classList.add('q-missing');
      setTimeout(() => qEl.classList.remove('q-missing'), 2400);
      const qTitle = qEl.querySelector('.q-title');
      if (qTitle) { qTitle.setAttribute('tabindex', '-1'); qTitle.focus(); }
    } else {
      if (res.scrollIntoView) res.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    return;
  }
  const { total, max, band, capped } = scoreRisk(quizAnswers);
  store.quizProfile = { total, max, bandLabel: band.label, index: band.index, conv: band.conv, date: todayISO(), answers: quizAnswers.slice() };
  saveStore(store);
  quizDraft = false;
  renderQuizResult(band, total, max, todayISO(), true, capped);
  const resH = res.querySelector('h3');
  if (resH) { resH.setAttribute('tabindex', '-1'); resH.focus(); }
  if (res.scrollIntoView) res.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}


function ideaRow(idea, opts) {
  opts = opts || {};
  const today = opts.today || todayISO();
  const conv = convictionOf(idea);
  const row = document.createElement('div');
  row.className = 'idea-row' + (isReviewDue(idea, today) && idea.status !== 'resolved' ? ' due' : '') +
    (idea.status === 'resolved' ? ' resolved' : '');
  const main = document.createElement('button');
  main.className = 'idea-main';
  main.setAttribute('aria-label', 'Open research for ' + idea.name);
  main.addEventListener('click', () => openIdea(idea.id));
  const top = document.createElement('div');
  top.className = 'idea-top';
  const nm = document.createElement('span');
  nm.className = 'idea-name';
  nm.textContent = idea.name;
  top.appendChild(nm);
  if (idea.tickers) {
    const tk = document.createElement('span');
    tk.className = 'idea-ticker';
    tk.textContent = idea.tickers;
    top.appendChild(tk);
  }
  const sc = document.createElement('span');
  sc.className = 'idea-score';
  if (conv === null) {
    sc.textContent = 'Unscored';
  } else {
    sc.setAttribute('aria-label', 'How sure you are: ' + conv + ' of 5');
    for (let d = 1; d <= 5; d++) {
      const dot = document.createElement('span');
      if (d <= conv) dot.className = 'on';
      dot.textContent = d <= conv ? '●' : '○';
      sc.appendChild(dot);
    }
  }
  top.appendChild(sc);
  main.appendChild(top);
  const meta = document.createElement('div');
  meta.className = 'idea-meta';
  meta.appendChild(document.createTextNode('check in on ' + (reviewAtOf(idea) || '—')));
  if (isReviewDue(idea, today) && idea.status !== 'resolved') {
    const badge = document.createElement('span');
    badge.className = 'due-badge';
    badge.textContent = 'Time to check in';
    meta.appendChild(document.createTextNode(' '));
    meta.appendChild(badge);
  }
  if (idea.status === 'resolved') {
    const badge = document.createElement('span');
    badge.className = 'tag';
    badge.textContent = 'Resolved';
    meta.appendChild(document.createTextNode(' '));
    meta.appendChild(badge);
  }
  main.appendChild(meta);
  row.appendChild(main);
  return row;
}

function renderIdeasHome() {
  const today = todayISO();
  renderWisdomLine();

  const strip = $('cal-strip');
  if (strip) {
    strip.innerHTML = '';
    const c = calibration(store.ideas || []);
    if (c.answered > 0) {
      const panel = document.createElement('div');
      panel.className = 'panel cal-strip';
      const strong = document.createElement('strong');
      strong.textContent = c.overallRate + '%';
      panel.appendChild(strong);
      const txt = document.createElement('span');
      const totalCI = (store.ideas || []).reduce((n, i) => n + (i.reviewHistory || []).length, 0);
      const earlyCI = totalCI - c.answered;
      txt.textContent = 'of your check-ins with a verdict played out the way you said (' + c.yesCount + ' of ' + c.answered + ')' +
        (earlyCI > 0 ? ' — plus ' + earlyCI + ' too early to tell.' : ' — your scorecard so far.');
      panel.appendChild(txt);
      const link = document.createElement('button');
      link.className = 'linklike';
      link.textContent = 'See your scorecard →';
      link.addEventListener('click', () => showScreen('track'));
      panel.appendChild(link);
      strip.appendChild(panel);
    }
  }

  const due = dueIdeas(today);
  const queue = $('due-queue');
  queue.innerHTML = '';
  if (!due.length) {
    const d = document.createElement('div');
    d.className = 'empty mini';
    d.textContent = 'Nothing to check in on right now. Every idea gets a check-in date — open an idea to set or change it.';
    queue.appendChild(d);
  } else {
    due.forEach(i => queue.appendChild(ideaRow(i, { today })));
  }

  const open = openIdeas(today).slice().sort((a, b) => {
    const sa = convictionOf(a), sb = convictionOf(b);
    if (sa === null && sb === null) return a.name.localeCompare(b.name);
    if (sa === null) return 1;
    if (sb === null) return -1;
    return sb - sa;
  });
  const resolved = (store.ideas || []).filter(i => i.status === 'resolved');
  const list = $('ideas-list');
  list.innerHTML = '';
  const all = open.concat(resolved);
  const q = ideaFilterQuery;
  const shown = q ? all.filter(i => (i.name + ' ' + (i.tickers || '')).toLowerCase().includes(q)) : all;
  if (q && !shown.length) {
    const none = document.createElement('p');
    none.className = 'empty';
    none.textContent = 'No ideas match "' + q + '" — clear the filter to see all ' + all.length + '.';
    list.appendChild(none);
  } else if (!all.length) {
    list.appendChild(emptyState({
      title: 'Your next good call starts here',
      body: 'Spot a trend, name a company, write two sentences about why. The app handles the rest — how sure you are, a second opinion from AI, and a nudge when it\'s time to check in.',
      actionId: 'qa-name',
      actionLabel: 'Add your first idea'
    }));
  } else {
    shown.forEach(i => list.appendChild(ideaRow(i, { today })));
  }
  $('ideas-count').textContent = q ? shown.length + ' of ' + all.length + ' shown' : ideasLabel(all.length);

  $('export-json').disabled = !all.length;
  $('export-md').disabled = !all.length;

  const badge = $('reviews-badge');
  if (due.length) {
    badge.textContent = due.length;
    badge.classList.remove('hidden');
    badge.setAttribute('aria-label', due.length + (due.length === 1 ? ' check-in ready' : ' check-ins ready'));
  } else {
    badge.textContent = '';
    badge.classList.add('hidden');
  }
}

function quickAddIdea() {
  const err = $('qa-error');
  err.textContent = '';
  err.classList.add('hidden');
  const name = $('qa-name').value.trim();
  const tickers = $('qa-tickers').value.trim().toUpperCase();
  if (!name) {
    err.textContent = 'Give your idea a company or idea name first.';
    err.classList.remove('hidden');
    $('qa-name').focus();
    return;
  }
  const idea = makeIdea(name, tickers);
  store.ideas.push(idea);
  saveStore(store);
  $('qa-name').value = '';
  $('qa-tickers').value = '';
  openIdea(idea.id);
}

function openIdea(id, opts) {
  const idea = getIdea(id);
  if (!idea) { showScreen('ideas'); return; }
  renderIdeaDetail(idea);
  showScreen('idea');
  if (opts && opts.checkin) {
    const btn = document.querySelector('#idea-detail [data-action="checkin-now"]');
    if (btn) {
      btn.click();
      const form = document.querySelector('#idea-detail .review-form');
      if (form && form.scrollIntoView) form.scrollIntoView({ block: 'center' });
    }
  }
}

function sectionShell(title, hint) {
  const sec = document.createElement('section');
  sec.className = 'detail-sec';
  const h = document.createElement('h3');
  h.textContent = title;
  sec.appendChild(h);
  if (hint) {
    const p = document.createElement('p');
    p.className = 'fineprint';
    p.textContent = hint;
    sec.appendChild(p);
  }
  return sec;
}

let pendingDetailReviews = {};
let pendingReviewsForms = {};
let skipReviewsFormFor = null;
let skipDetailReviewRestore = false;
let thesisDraftTimer = null;

function renderIdeaDetail(idea) {
  const box = $('idea-detail');
  const prevId = box.dataset.ideaId;
  if (!skipDetailReviewRestore && prevId) {
    const form = box.querySelector('.detail-review-wrap .review-form');
    if (form) pendingDetailReviews[prevId] = captureReviewFormState(form);
    if (box.querySelector('.thesis-belief, .thesis-falsify, .thesis-price')) {
      updateIdea(prevId, i => captureThesisDraft(i));
    }
  }
  skipDetailReviewRestore = false;
  clearTimeout(thesisDraftTimer);
  thesisDraftTimer = null;
  box.innerHTML = '';
  box.dataset.ideaId = idea.id;
  const conv = convictionOf(idea);

  const head = document.createElement('div');
  head.className = 'detail-head';
  const h1 = document.createElement('h1');
  h1.textContent = idea.name;
  head.appendChild(h1);
  const meta = document.createElement('p');
  meta.className = 'fineprint';
  if (idea.tickers) {
    const tk = document.createElement('span');
    tk.className = 'idea-ticker';
    tk.textContent = idea.tickers;
    meta.appendChild(tk);
    meta.appendChild(document.createTextNode(' \u00b7 '));
  }
  meta.appendChild(document.createTextNode('opened ' + idea.createdAt + ' \u00b7 ' + convictionDots(conv) + (spotPriceOf(idea) !== null ? ' \u00b7 spotted at $' + spotPriceOf(idea) : '')));
  if (idea.trendId) {
    const tr = (store.trends || []).find(t => t.id === idea.trendId);
    if (tr) {
      meta.appendChild(document.createTextNode(' \u00b7 from trend: '));
      const tBtn = document.createElement('button');
      tBtn.className = 'inline-link';
      tBtn.textContent = tr.name;
      tBtn.addEventListener('click', () => {
        renderIdeasHome(); renderTrends(); showScreen('ideas');
        const tp = document.getElementById('trends-part');
        if (tp && tp.scrollIntoView) tp.scrollIntoView({ block: 'start' });
      });
      meta.appendChild(tBtn);
    }
  }
  head.appendChild(meta);
  box.appendChild(head);

  const th = document.createElement('section');
  th.className = 'panel';
  const thH = document.createElement('h2');
  thH.textContent = 'What you think';
  th.appendChild(thH);
  if (idea.sealed) {
    const lockNote = document.createElement('p');
    lockNote.className = 'fineprint';
    lockNote.textContent = 'Locked in on ' + idea.sealed.date + ' — this is your record, exactly as you wrote it. It never changes; check-ins are where your thinking updates.';
    th.appendChild(lockNote);
    const words = document.createElement('div');
    words.className = 'sealed-words';
    const bq = document.createElement('p');
    bq.className = 'note-text';
    bq.textContent = idea.sealed.belief;
    words.appendChild(bq);
    if (idea.sealed.falsify) {
      const fq = document.createElement('p');
      fq.className = 'fineprint';
      fq.textContent = 'What would prove me wrong: ' + idea.sealed.falsify;
      words.appendChild(fq);
    }
    th.appendChild(words);
    const spotS = spotPriceOf(idea);
    if (spotS !== null) {
      const spotted = document.createElement('p');
      spotted.className = 'fineprint';
      spotted.textContent = 'Spotted at $' + spotS + ' on ' + spottedEntryOf(idea).date + ' — locked in with your words.';
      th.appendChild(spotted);
    }
  } else {
  const beliefLab = document.createElement('label');
  beliefLab.className = 'field';
  beliefLab.appendChild(document.createTextNode('What you think happens, and why'));
  const belief = document.createElement('textarea');
  belief.rows = 3;
  belief.maxLength = 2000;
  belief.classList.add('thesis-belief');
  belief.placeholder = 'One or two sentences: what you think happens, and the reasons.';
  belief.value = (idea.thesis && idea.thesis.belief) || '';
  beliefLab.appendChild(belief);
  th.appendChild(beliefLab);
  const falsLab = document.createElement('label');
  falsLab.className = 'field';
  falsLab.appendChild(document.createTextNode('What would prove me wrong'));
  const falsify = document.createElement('input');
  falsify.type = 'text';
  falsify.maxLength = 500;
  falsify.classList.add('thesis-falsify');
  falsify.placeholder = 'Be specific \u2014 write it while you\u2019re being honest with yourself.';
  falsify.value = (idea.thesis && idea.thesis.falsify) || '';
  falsLab.appendChild(falsify);
  th.appendChild(falsLab);
  const spot = spotPriceOf(idea);
  let priceInput = null;
  if (spot !== null) {
    const spotted = document.createElement('p');
    spotted.className = 'fineprint';
    spotted.textContent = 'Spotted at $' + spot + ' on ' + spottedEntryOf(idea).date + ' — locked in with your words.';
    th.appendChild(spotted);
  } else {
    const priceLab = document.createElement('label');
    priceLab.className = 'field';
    priceLab.appendChild(document.createTextNode('Price when you spotted it ($) — optional'));
    priceInput = document.createElement('input');
    priceInput.type = 'number';
    priceInput.min = '0';
    priceInput.step = '0.01';
    priceInput.classList.add('thesis-price');
    priceInput.placeholder = 'e.g. 84.50 — whatever it costs today';
    if (idea.thesis && idea.thesis.priceDraft) priceInput.value = idea.thesis.priceDraft;
    priceLab.appendChild(priceInput);
    th.appendChild(priceLab);
  }
  const saveBtn = document.createElement('button');
  saveBtn.className = 'btn';
  saveBtn.dataset.action = 'thesis-save';
  saveBtn.textContent = 'Save';
  const draftStatus = document.createElement('p');
  draftStatus.className = 'fineprint thesis-draft-status hidden';
  const queueDraftSave = () => {
    draftStatus.classList.add('hidden');
    clearTimeout(thesisDraftTimer);
    thesisDraftTimer = setTimeout(() => {
      const savedOk = updateIdea(idea.id, i => {
        i.thesis = i.thesis || {};
        i.thesis.belief = belief.value;
        i.thesis.falsify = falsify.value;
        if (priceInput) {
          if (priceInput.value) i.thesis.priceDraft = priceInput.value;
          else delete i.thesis.priceDraft;
        }
      });
      thesisDraftTimer = null;
      draftStatus.textContent = savedOk === false ? 'Not saved — storage may be full' : 'Draft saved ✓';
      draftStatus.classList.remove('hidden');
    }, 800);
  };
  belief.addEventListener('input', queueDraftSave);
  falsify.addEventListener('input', queueDraftSave);
  if (priceInput) priceInput.addEventListener('input', queueDraftSave);
  saveBtn.addEventListener('click', () => {
    clearTimeout(thesisDraftTimer);
    thesisDraftTimer = null;
    const words = belief.value.trim();
    let hint = th.querySelector('.thesis-hint');
    if (!words) {
      if (!hint) {
        hint = document.createElement('p');
        hint.className = 'fineprint thesis-hint';
        th.insertBefore(hint, saveBtn);
      }
      hint.textContent = 'Write what you think first — saving locks it in and it can never be edited.';
      belief.focus();
      return;
    }
    if (hint) hint.remove();
    const savedOk = updateIdea(idea.id, i => {
      i.thesis = { belief: words, falsify: falsify.value.trim() };
      const sealed = sealThesis(i);
      if (sealed !== i) Object.assign(i, sealed);
      if (priceInput) {
        const p = parseFloat(priceInput.value);
        if (isFinite(p) && p > 0 && spotPriceOf(i) === null) {
          i.priceLog = (i.priceLog || []).concat([{ date: todayISO(), price: p, note: 'spotted' }]);
        }
      }
    });
    renderIdeaDetail(getIdea(idea.id));
    announce(savedOk === false ? 'Couldn\u2019t save \u2014 storage may be full' : 'What you think is saved and locked in');
  });
  th.appendChild(draftStatus);
  th.appendChild(saveBtn);
  }
  box.appendChild(th);

  const cv = document.createElement('section');
  cv.className = 'panel';
  const cvH = document.createElement('h2');
  cvH.textContent = 'How sure are you?';
  cv.appendChild(cvH);
  const cvRow = document.createElement('div');
  cvRow.className = 'conv-row';
  cvRow.setAttribute('role', 'radiogroup');
  cvRow.setAttribute('aria-label', 'How sure you are, 1 to 5');
  for (let n = 1; n <= 5; n++) {
    const b = document.createElement('button');
    b.className = 'conv-btn' + (conv === n ? ' selected' : '');
    b.textContent = n;
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', conv === n ? 'true' : 'false');
    b.setAttribute('aria-label', n + ' out of 5');
    b.tabIndex = (conv === n || (conv === null && n === 1)) ? 0 : -1;
    b.addEventListener('click', () => {
      updateIdea(idea.id, i => { i.conviction = n; captureThesisDraft(i); });
      renderIdeaDetail(getIdea(idea.id));
      document.querySelectorAll('#idea-detail .conv-btn').forEach(c => {
        if (c.textContent === String(n)) c.focus();
      });
    });
    cvRow.appendChild(b);
  }
  cvRow.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const btns = [...cvRow.querySelectorAll('.conv-btn')];
    const cur = btns.indexOf(document.activeElement);
    if (cur === -1) return;
    const d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : -1;
    const next = btns[(cur + d + btns.length) % btns.length];
    if (next) next.click();
  });
  cv.appendChild(cvRow);
  const cvCap = document.createElement('p');
  cvCap.className = 'fineprint conv-cap';
  cvCap.textContent = '1 · just watching — 3 · real interest — 5 · as sure as it gets. When you check in later, this is the number we look back at.';
  cv.appendChild(cvCap);
  box.appendChild(cv);

  renderAnalyzeSection(box, idea);

  if (idea.tickers) {
    const research = document.createElement('p');
    research.className = 'fineprint research-links';
    const chart = document.createElement('a');
    chart.href = 'https://www.google.com/finance/quote/' + encodeURIComponent(idea.tickers.split(/[\s,]+/)[0]);
    chart.target = '_blank';
    chart.rel = 'noopener';
    chart.textContent = 'See the chart';
    research.appendChild(chart);
    research.appendChild(document.createTextNode(' · and read the company\u2019s own filings (the 10-K) before anyone\u2019s take on it.'));
    box.appendChild(research);
  }

  const rev = document.createElement('section');
  rev.className = 'panel';
  const revH = document.createElement('h2');
  revH.textContent = 'Check in';
  rev.appendChild(revH);
  const revRow = document.createElement('div');
  revRow.className = 'review-row';
  const revLab = document.createElement('label');
  revLab.className = 'field inline-field';
  revLab.appendChild(document.createTextNode('Check in on'));
  const revDate = document.createElement('input');
  revDate.type = 'date';
  revDate.value = reviewAtOf(idea) || '';
  revDate.disabled = idea.status === 'resolved';
  revDate.setAttribute('aria-label', 'Check-in date for this idea');
  const revErr = document.createElement('p');
  revErr.className = 'form-error hidden';
  revErr.setAttribute('role', 'alert');
  revDate.addEventListener('change', () => {
    const next = setReviewAt(idea, revDate.value);
    if (!next) {
      revDate.value = reviewAtOf(idea) || '';
      revErr.textContent = 'That date doesn\u2019t work — your check-in date is unchanged.';
      revErr.classList.remove('hidden');
      revDate.focus();
      return;
    }
    revErr.classList.add('hidden');
    updateIdea(idea.id, i => { captureThesisDraft(i); return Object.assign(i, next); });
    renderIdeasHome();
    openIdea(idea.id);
    const nd = document.querySelector('#idea-detail input[type="date"]');
    if (nd) nd.focus();
  });
  revLab.appendChild(revDate);
  revRow.appendChild(revLab);
  if (idea.status !== 'resolved') {
    const nowBtn = document.createElement('button');
    nowBtn.className = 'btn';
    nowBtn.dataset.action = 'checkin-now';
    nowBtn.textContent = 'Check in now';
    nowBtn.addEventListener('click', () => {
      const existing = box.querySelector('.detail-review-wrap .review-form');
      if (existing) {
        const ta = existing.querySelector('textarea');
        if (ta) ta.focus();
        else if (existing.scrollIntoView) existing.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        return;
      }
      const prev = box.querySelector('.detail-review-wrap');
      if (prev) prev.remove();
      const wrap = document.createElement('div');
      wrap.className = 'detail-review-wrap';
      box.appendChild(wrap);
      renderReviewForm(wrap, getIdea(idea.id) || idea, () => openIdea(idea.id));
      if (wrap.scrollIntoView) wrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    revRow.appendChild(nowBtn);
  }
  rev.appendChild(revRow);
  rev.appendChild(revErr);
  box.appendChild(rev);

  const hist = (idea.reviewHistory || []).slice().sort((a, b) => b.date.localeCompare(a.date));
  if (hist.length) {
    const hs = document.createElement('section');
    hs.className = 'panel idea-history';
    const hh = document.createElement('h2');
    hh.textContent = 'Past check-ins';
    hs.appendChild(hh);
    hist.forEach(r => {
      const item = document.createElement('div');
      item.className = 'note-card';
      const meta = document.createElement('p');
      meta.className = 'fineprint';
      const oc = { intact: 'Still holds up', changed: 'Mind changed', resolved: 'Done' }[r.outcome] || r.outcome;
      const rm = { yes: 'played out like you said', no: 'moved for other reasons', na: 'too early to tell' }[r.reasonMatch] || '';
      let move = '';
      const spot = spotPriceOf(idea);
      if (r.priceNow && spot) {
        const pct = pctMove(r.priceNow, spot);
        if (pct !== null) move = ' · $' + spot + ' when spotted → $' + r.priceNow + ' now (' + (pct >= 0 ? '+' : '') + pct + '%)';
      }
      meta.textContent = r.date + ' · ' + oc + (rm ? ' · ' + rm : '') + move;
      item.appendChild(meta);
      if (r.note) {
        const np = document.createElement('p');
        np.className = 'note-text';
        np.textContent = r.note;
        item.appendChild(np);
      }
      hs.appendChild(item);
    });
    box.appendChild(hs);
  }

  const del = document.createElement('button');
  del.className = 'link-danger';
  del.textContent = 'Delete this idea';
  del.addEventListener('click', () => {
    if (!confirm('Delete "' + idea.name + '"? This cannot be undone.')) return;
    deleteIdea(idea.id);
    showScreen('ideas');
    renderIdeasHome();
  });
  box.appendChild(del);
  if (pendingDetailReviews[idea.id]) {
    const saved = pendingDetailReviews[idea.id];
    delete pendingDetailReviews[idea.id];
    const nowBtn = box.querySelector('[data-action="checkin-now"]');
    if (nowBtn) {
      nowBtn.click();
      const form = box.querySelector('.detail-review-wrap .review-form');
      if (form) fillReviewForm(form, saved);
    }
  }
}

function selectedChipIndex(group) {
  if (!group) return null;
  const chips = group.querySelectorAll('.chip');
  for (let k = 0; k < chips.length; k++) if (chips[k].classList.contains('selected')) return k;
  return null;
}

function captureReviewFormState(form) {
  const groups = form.querySelectorAll('.chips');
  const noteEl = form.querySelector('textarea');
  const priceEl = form.querySelector('input[type="number"]');
  const monthsEl = form.querySelector('select');
  return {
    note: noteEl ? noteEl.value : '',
    reason: selectedChipIndex(groups[0]),
    outcome: selectedChipIndex(groups[1]),
    price: priceEl ? priceEl.value : '',
    months: monthsEl ? monthsEl.value : '',
  };
}

function wireCopyButton(btn, ta, label) {
  if (label) btn.setAttribute('aria-label', label);
  btn.addEventListener('click', () => {
    const done = () => {
      btn.textContent = 'Copied';
      announce('Prompt copied');
      btn.disabled = true;
      setTimeout(() => { btn.textContent = 'Copy prompt'; btn.disabled = false; }, 1600);
    };
    const fallbackCopy = () => {
      try {
        ta.focus(); ta.select();
        if (document.execCommand('copy')) { done(); return; }
      } catch (e) {  }
      ta.focus(); ta.select();
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ta.value).then(done, () => fallbackCopy());
      } else {
        fallbackCopy();
      }
    } catch (e) { fallbackCopy(); }
  });
}

function fillReviewForm(form, saved) {
  const ta = form.querySelector('textarea');
  if (ta) ta.value = saved.note;
  const chipGroups = form.querySelectorAll('.chips');
  const pick = (group, idx) => {
    if (!group || typeof idx !== 'number') return;
    const chips = group.querySelectorAll('.chip');
    if (chips[idx]) chips[idx].click();
  };
  pick(chipGroups[0], saved.reason);
  pick(chipGroups[1], saved.outcome);
  const priceEl = form.querySelector('input[type="number"]');
  if (priceEl) {
    priceEl.value = saved.price;
    priceEl.dispatchEvent(new Event('input', { bubbles: true }));
  }
  const monthsEl = form.querySelector('select');
  if (monthsEl && saved.months) monthsEl.value = saved.months;
}

function renderAnalyzeSection(box, idea) {
  const sec = sectionShell('Second opinion',
    'Turn everything above into one prompt. Paste it into ChatGPT or Claude and let it stress-test your thinking — the numbers, the case for, the case against, the red flags. It analyzes; it never says "buy".');
  sec.classList.add('analyze-sec');
  const ta = document.createElement('textarea');
  ta.className = 'analyze-prompt';
  ta.rows = 16;
  ta.readOnly = true;
  ta.setAttribute('aria-label', 'Generated analysis prompt for this idea');
  ta.value = buildAnalyzePrompt(idea);
  sec.appendChild(ta);
  const fitPrompt = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
  fitPrompt();
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(fitPrompt);
  const row = document.createElement('div');
  row.className = 'btn-row';
  const copyBtn = document.createElement('button');
  copyBtn.className = 'btn primary';
  copyBtn.textContent = 'Copy prompt';
  wireCopyButton(copyBtn, ta, 'Copy the analysis prompt to the clipboard');
  row.appendChild(copyBtn);
  sec.appendChild(row);
  const fp = document.createElement('p');
  fp.className = 'fineprint';
  fp.textContent = 'Tip: paste it into your AI chat for the full workup against what you wrote.';
  sec.appendChild(fp);
  box.appendChild(sec);
}

function renderReviews() {
  const today = todayISO();
  const due = dueIdeas(today);
  const box = $('reviews-list');
  box.querySelectorAll('.review-form').forEach(openForm => {
    const card = openForm.closest('.entry');
    const id = card && card.dataset.ideaId;
    if (id && id !== skipReviewsFormFor) pendingReviewsForms[id] = captureReviewFormState(openForm);
  });
  skipReviewsFormFor = null;
  box.innerHTML = '';
  const upcoming = openIdeas(today).filter(i => !isReviewDue(i, today))
    .sort((a, b) => (reviewAtOf(a) || '').localeCompare(reviewAtOf(b) || ''));

  if (!due.length) {
    const d = document.createElement('div');
    d.className = 'empty';
    d.textContent = 'Nothing waiting on you. It\'s quiet here — come back after your check-in dates pass.';
    box.appendChild(d);
  }
  due.forEach(idea => {
    const card = document.createElement('div');
    card.className = 'entry due';
    card.dataset.ideaId = idea.id;
    const head = document.createElement('div');
    head.className = 'entry-head';
    const nm = document.createElement('span');
    nm.className = 'entry-name';
    nm.textContent = idea.name;
    head.appendChild(nm);
    if (idea.tickers) {
      const tk = document.createElement('span');
      tk.className = 'entry-tickers';
      tk.textContent = idea.tickers;
      head.appendChild(tk);
    }
    const badge = document.createElement('span');
    badge.className = 'due-badge';
    badge.textContent = 'Time to check in';
    head.appendChild(badge);
    card.appendChild(head);

    const thesis = document.createElement('p');
    thesis.className = 'entry-thesis';
    const sealedCard = (idea.sealed && idea.sealed.belief) ? idea.sealed : idea.thesis;
    thesis.textContent = sealedCard.belief || '(nothing written yet)';
    card.appendChild(thesis);
    if (sealedCard.falsify) {
      const f = document.createElement('p');
      f.className = 'entry-falsify';
      const strong = document.createElement('strong');
      strong.textContent = 'Would prove me wrong: ';
      f.appendChild(strong);
      f.appendChild(document.createTextNode(sealedCard.falsify));
      card.appendChild(f);
    }
    const meta = document.createElement('p');
    meta.className = 'fineprint';
    meta.textContent = 'Check in on ' + (reviewAtOf(idea) || '—') +
      ' · ' + (idea.reviewHistory || []).length + ' past check-ins';
    card.appendChild(meta);

    const actions = document.createElement('div');
    actions.className = 'entry-actions';
    const open = document.createElement('button');
    open.className = 'btn';
    open.textContent = 'Open research';
    open.addEventListener('click', () => openIdea(idea.id));
    actions.appendChild(open);
    const start = document.createElement('button');
    start.className = 'btn primary';
    start.textContent = 'Check in';
    start.setAttribute('aria-label', 'Check in on ' + idea.name);
    start.addEventListener('click', () => renderReviewForm(card, idea));
    actions.appendChild(start);
    card.appendChild(actions);
    box.appendChild(card);
  });

  if (upcoming.length) {
    const h = document.createElement('h2');
    h.textContent = 'Coming up';
    box.appendChild(h);
    upcoming.forEach(idea => {
      const card = document.createElement('div');
      card.className = 'entry';
      const head = document.createElement('div');
      head.className = 'entry-head';
      const nm = document.createElement('span');
      nm.className = 'entry-name';
      nm.textContent = idea.name;
      head.appendChild(nm);
      if (idea.tickers) {
        const tk = document.createElement('span');
        tk.className = 'entry-tickers';
        tk.textContent = idea.tickers;
        head.appendChild(tk);
      }
      card.appendChild(head);
      const meta = document.createElement('p');
      meta.className = 'fineprint';
      meta.textContent = 'Check in on ' + (reviewAtOf(idea) || '—') +
        ' · ' + (idea.reviewHistory || []).length + ' past check-ins' +
        (spotPriceOf(idea) !== null ? ' · spotted at $' + spotPriceOf(idea) : '');
      card.appendChild(meta);
      const actions = document.createElement('div');
      actions.className = 'entry-actions';
      const open = document.createElement('button');
      open.className = 'btn';
      open.textContent = 'Open';
      open.addEventListener('click', () => openIdea(idea.id));
      actions.appendChild(open);
      const start = document.createElement('button');
      start.className = 'btn';
      start.textContent = 'Check in early';
      start.setAttribute('aria-label', 'Check in on ' + idea.name + ' now');
      start.addEventListener('click', () => openIdea(idea.id, { checkin: true }));
      actions.appendChild(start);
      card.appendChild(actions);
      box.appendChild(card);
    });
  }
  const savedForms = pendingReviewsForms;
  pendingReviewsForms = {};
  due.forEach(idea => {
    const saved = savedForms[idea.id];
    if (!saved) return;
    const card = box.querySelector('.entry[data-idea-id="' + idea.id + '"]');
    if (card) {
      renderReviewForm(card, idea);
      const form = card.querySelector('.review-form');
      if (form) fillReviewForm(form, saved);
    }
  });
}

function renderReviewForm(card, idea, onDone) {
  const old = card.querySelector('.review-form');
  let prev = null;
  if (old) prev = captureReviewFormState(old);
  if (old) old.remove();
  const form = document.createElement('div');
  form.className = 'review-form panel';

  if (idea.sealed) {
    const sb = document.createElement('div');
    sb.className = 'sealed-box';
    const when = document.createElement('div');
    when.className = 'sealed-when';
    when.textContent = 'What you wrote on ' + idea.sealed.date + ' — locked in, exactly as you left it:';
    const bel = document.createElement('div');
    bel.textContent = '"' + idea.sealed.belief + '"';
    sb.appendChild(when);
    sb.appendChild(bel);
    if (idea.sealed.falsify) {
      const f = document.createElement('div');
      f.className = 'fineprint';
      f.textContent = 'What would change your mind: ' + idea.sealed.falsify;
      sb.appendChild(f);
    }
    form.appendChild(sb);
  }

  const q1 = document.createElement('p');
  const q1t = document.createElement('strong');
  q1t.textContent = 'Did it play out the way you said?';
  q1.appendChild(q1t);
  const q1h = document.createElement('span');
  q1h.className = 'hint';
  q1h.textContent = ' Compare what actually happened to the reasons you wrote down — that\'s how you tell a good eye from a lucky guess. It starts at \'Too early to tell\' — change it if you know.';
  q1.appendChild(q1h);
  form.appendChild(q1);
  const reasonChips = document.createElement('div');
  reasonChips.className = 'chips';
  reasonChips.setAttribute('role', 'group');
  reasonChips.setAttribute('aria-label', 'Did it play out the way you said?');
  const reasonOpts = [['yes', 'Yes — for my reasons'], ['no', 'It moved, but for other reasons'], ['na', 'Too early to tell']];
  let reasonMatch = prev && typeof prev.reason === 'number' ? reasonOpts[prev.reason][0] : 'na';
  reasonOpts.forEach(opt => {
    const b = document.createElement('button');
    b.className = 'chip' + (reasonMatch === opt[0] ? ' selected' : '');
    b.textContent = opt[1];
    b.setAttribute('aria-pressed', reasonMatch === opt[0] ? 'true' : 'false');
    b.addEventListener('click', () => {
      reasonMatch = opt[0];
      reasonChips.querySelectorAll('.chip').forEach(c => { c.classList.remove('selected'); c.setAttribute('aria-pressed', 'false'); });
      b.classList.add('selected');
      b.setAttribute('aria-pressed', 'true');
    });
    reasonChips.appendChild(b);
  });
  form.appendChild(reasonChips);

  const q2 = document.createElement('p');
  const q2t = document.createElement('strong');
  q2t.textContent = 'So where does it stand?';
  q2.appendChild(q2t);
  form.appendChild(q2);
  const outcomeChips = document.createElement('div');
  outcomeChips.className = 'chips';
  outcomeChips.setAttribute('role', 'group');
  outcomeChips.setAttribute('aria-label', 'So where does it stand?');
  const outcomeOpts = [
    ['intact', 'Still holds up', 'The story still holds — keep watching.'],
    ['changed', 'My thinking changed', 'New facts changed the picture — worth another look.'],
    ['resolved', 'Done with this one', 'Question answered — it goes on your scorecard.'],
  ];
  let outcome = prev && typeof prev.outcome === 'number' ? outcomeOpts[prev.outcome][0] : null;
  const outErr = document.createElement('p');
  outErr.className = 'form-error hidden';
  outErr.setAttribute('role', 'alert');
  outcomeOpts.forEach(opt => {
    const b = document.createElement('button');
    b.className = 'chip' + (outcome === opt[0] ? ' selected' : '');
    b.textContent = opt[1];
    b.title = opt[2];
    b.setAttribute('aria-pressed', outcome === opt[0] ? 'true' : 'false');
    b.addEventListener('click', () => {
      outcome = opt[0];
      outErr.classList.add('hidden');
      outcomeChips.querySelectorAll('.chip').forEach(c => { c.classList.remove('selected'); c.setAttribute('aria-pressed', 'false'); });
      b.classList.add('selected');
      b.setAttribute('aria-pressed', 'true');
    });
    outcomeChips.appendChild(b);
  });
  form.appendChild(outcomeChips);
  form.appendChild(outErr);

  const lab = document.createElement('label');
  lab.className = 'field';
  lab.appendChild(document.createTextNode('Note (optional)'));
  const ta = document.createElement('textarea');
  ta.rows = 2;
  ta.maxLength = 1000;
  ta.placeholder = 'What changed? What did you learn?';
  if (prev) ta.value = prev.note;
  lab.appendChild(ta);
  form.appendChild(lab);

  const nextLab = document.createElement('label');
  nextLab.className = 'field inline-field';
  nextLab.appendChild(document.createTextNode('Check in again in'));
  const sel = document.createElement('select');
  REVIEW_INTERVALS.forEach(n => {
    const o = document.createElement('option');
    o.value = String(n);
    o.textContent = n + (n === 1 ? ' month' : ' months');
    if (n === (idea.reviewMonths || DEFAULT_REVIEW_MONTHS)) o.selected = true;
    sel.appendChild(o);
  });
  if (prev && prev.months) sel.value = prev.months;
  nextLab.appendChild(sel);
  form.appendChild(nextLab);

  const priceLab = document.createElement('label');
  priceLab.className = 'field';
  priceLab.appendChild(document.createTextNode('Price now ($) — optional'));
  const priceNowInput = document.createElement('input');
  priceNowInput.type = 'number';
  priceNowInput.min = '0';
  priceNowInput.step = '0.01';
  priceNowInput.placeholder = spotPriceOf(idea) !== null
    ? 'It was $' + spotPriceOf(idea) + ' when you spotted it — what is it now?'
    : 'What does it cost today? Worth noting next to your call.';
  if (prev) priceNowInput.value = prev.price;
  priceLab.appendChild(priceNowInput);
  form.appendChild(priceLab);
  const spotForPreview = spotPriceOf(idea);
  if (spotForPreview !== null) {
    const preview = document.createElement('p');
    preview.className = 'fineprint price-preview';
    form.appendChild(preview);
    priceNowInput.addEventListener('input', () => {
      const v = parseFloat(priceNowInput.value);
      const pct = (isFinite(v) && v > 0) ? pctMove(v, spotForPreview) : null;
      if (pct !== null) {
        preview.textContent = 'That\u2019s ' + (pct >= 0 ? '+' : '') + pct + '% vs $' + spotForPreview + ' when you spotted it.';
      } else {
        preview.textContent = '';
      }
    });
    if (prev && prev.price) priceNowInput.dispatchEvent(new Event('input', { bubbles: true }));
  }

  const row = document.createElement('div');
  row.className = 'btn-row';
  const save = document.createElement('button');
  save.className = 'btn primary';
  save.textContent = 'Save check-in';
  save.addEventListener('click', () => {
    if (!outcome) {
      outErr.textContent = 'Pick where it stands first — that\u2019s the call the scorecard keeps.';
      outErr.classList.remove('hidden');
      return;
    }
    const pn = parseFloat(priceNowInput.value);
    const updated = applyReview(getIdea(idea.id), {
      outcome, reasonMatch, note: ta.value.trim(), nextMonths: sel.value,
      priceNow: isFinite(pn) && pn > 0 ? pn : null,
    }, todayISO());
    const savedOk = updateIdea(idea.id, () => { captureThesisDraft(updated); return updated; });
    announce(savedOk === false ? 'Check-in not saved \u2014 storage may be full' : 'Check-in saved');
    renderIdeasHome();
    skipDetailReviewRestore = true;
    if (card.closest('#reviews-list')) skipReviewsFormFor = idea.id;
    renderReviews();
    if (onDone) onDone();
    else {
      const h = document.querySelector('#screen-reviews h1');
      if (h) { h.setAttribute('tabindex', '-1'); h.focus(); }
    }
  });
  row.appendChild(save);
  priceNowInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); save.click(); } });
  const cancel = document.createElement('button');
  cancel.className = 'btn';
  cancel.textContent = 'Cancel';
  cancel.addEventListener('click', () => { captureThesisDraft(getIdea(idea.id)); saveStore(store); skipDetailReviewRestore = true; if (card.closest('#reviews-list')) skipReviewsFormFor = idea.id; if (onDone) { onDone(); } else { renderReviews(); const h = document.querySelector('#screen-reviews h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); } } });
  row.appendChild(cancel);
  form.appendChild(row);
  card.appendChild(form);
  const firstChip = reasonChips.querySelector('.chip.selected') || reasonChips.querySelector('.chip');
  if (firstChip) firstChip.focus();
}

function renderTrackRecord() {
  const box = $('track-record');
  box.innerHTML = '';
  const tr = trackRecord(store.ideas || []);
  const kpis = document.createElement('div');
  kpis.className = 'kpi-strip';
  [
    ['Check-ins', String(tr.reviews)],
    ['Still holds up', String(tr.intact)],
    ['Mind changed', String(tr.changed)],
    ['Done', String(tr.resolved)],
  ].forEach(pair => {
    const card = document.createElement('div');
    card.className = 'kpi-card';
    const lab = document.createElement('div');
    lab.className = 'kpi-label';
    lab.textContent = pair[0];
    const val = document.createElement('div');
    val.className = 'kpi-value';
    val.textContent = pair[1];
    card.appendChild(lab);
    card.appendChild(val);
    kpis.appendChild(card);
  });
  box.appendChild(kpis);

  const cal = document.createElement('div');
  cal.className = 'panel';
  const h = document.createElement('h3');
  h.textContent = 'Your scorecard';
  cal.appendChild(h);
  const c = calibration(store.ideas || []);
  const p = document.createElement('p');
  if (c.overallRate === null) {
    if (tr.reviews > 0) {
      p.textContent = 'No verdicts yet — your check-ins so far were all "too early to tell". Once you record whether a call played out the way you said, this page scores how often you were right.';
    } else {
      p.textContent = 'No check-ins yet. Each one asks "did it play out the way you said?" and remembers how sure you were. Give it a few months and this page answers a question no AI can: when you\'re sure about something, are you usually right?';
    }
  } else {
    const strong = document.createElement('strong');
    strong.textContent = c.overallRate + '%';
    p.appendChild(strong);
    const earlyTR = tr.reviews - c.answered;
    p.appendChild(document.createTextNode(' of your check-ins with a verdict played out for the reason you gave — ' +
      c.yesCount + ' of ' + c.answered + (earlyTR > 0 ? ' (the other ' + earlyTR + ' were too early to tell and don\'t count in this rate)' : '') +
      '. Broken down by how sure you were:'));
    if (c.answered < 5) {
      const warn = document.createElement('span');
      warn.className = 'cal-caution';
      warn.textContent = ' Only a few check-ins so far — a hint, not the full picture.';
      p.appendChild(warn);
    }
  }
  cal.appendChild(p);
  if (c.overallRate === null && tr.reviews === 0) cal.appendChild(wisdomNode(WISDOM[8]));
  if (c.overallRate !== null) {
    const bars = document.createElement('div');
    bars.className = 'cal-bars';
    for (let n = 5; n >= 1; n--) {
      const L = c.levels[n];
      const row = document.createElement('div');
      row.className = 'cal-row';
      const lab = document.createElement('span');
      lab.className = 'cal-lab';
      lab.textContent = n + ' / 5';
      const track = document.createElement('span');
      track.className = 'cal-track';
      const fill = document.createElement('span');
      fill.className = 'cal-fill';
      fill.style.width = (L.rate === null ? 0 : L.rate) + '%';
      track.appendChild(fill);
      const val = document.createElement('span');
      val.className = 'cal-val';
      val.textContent = L.rate === null ? 'no check-ins yet' : L.rate + '% · ' + L.n + (L.n === 1 ? ' check-in' : ' check-ins');
      row.appendChild(lab); row.appendChild(track); row.appendChild(val);
      bars.appendChild(row);
    }
    cal.appendChild(bars);
    if (c.legacyAnswered > 0) {
      const leg = document.createElement('p');
      leg.className = 'fineprint';
      leg.textContent = c.legacyAnswered + (c.legacyAnswered === 1 ? ' older check-in predates' : ' older check-ins predate') +
        ' keeping track of how sure you were — counted in the overall number, not in the levels above.';
      cal.appendChild(leg);
    }
    if (c.insight) {
      const ins = document.createElement('p');
      ins.className = 'cal-insight';
      ins.textContent = c.insight;
      cal.appendChild(ins);
    }
  }
  const fine = document.createElement('p');
  fine.className = 'fineprint';
  fine.textContent = 'Ideas you wrap up never disappear — they stay in your list, marked Resolved, so the record can\'t be quietly edited later. Hindsight is the enemy.';
  cal.appendChild(fine);
  box.appendChild(cal);

  const moves = [];
  (store.ideas || []).forEach(i => {
    const sp = spotPriceOf(i);
    if (sp) (i.reviewHistory || []).forEach(r => {
      if (r.priceNow) {
        const pct = pctMove(r.priceNow, sp);
        if (pct !== null) moves.push(pct);
      }
    });
  });
  if (moves.length) {
    const avg = Math.round(moves.reduce((a, b) => a + b, 0) / moves.length);
    const mp = document.createElement('div');
    mp.className = 'panel';
    const mh = document.createElement('h3');
    mh.textContent = 'The price side of your record';
    mp.appendChild(mh);
    const mt = document.createElement('p');
    mt.textContent = 'Across the ' + moves.length + ' check-in' + (moves.length === 1 ? '' : 's') +
      ' where you noted prices, the things you spotted moved ' + (avg >= 0 ? '+' : '') + avg +
      '% on average between spotting them and checking in. That\u2019s a simple average of the individual % moves, not a portfolio return — your own journal math, no benchmark, no live feed.';
    mp.appendChild(mt);
    box.appendChild(mp);
  }

  const hist = [];
  (store.ideas || []).forEach(idea => {
    (idea.reviewHistory || []).forEach(r => hist.push({ idea, r }));
  });
  hist.sort((a, b) => b.r.date.localeCompare(a.r.date));
  const h2 = document.createElement('h2');
  h2.textContent = 'Past check-ins';
  box.appendChild(h2);
  if (!hist.length) {
    const d = document.createElement('div');
    d.className = 'empty';
    d.textContent = 'No check-ins yet. When an idea\'s check-in date arrives, it shows up under Check-ins.';
    box.appendChild(d);
  } else {
    hist.forEach(hx => {
      const card = document.createElement('div');
      card.className = 'note-card';
      const head = document.createElement('div');
      head.className = 'entry-head';
      const nm = document.createElement('span');
      nm.className = 'entry-name';
      nm.textContent = hx.idea.name;
      head.appendChild(nm);
      const oc = document.createElement('span');
      oc.className = 'tag';
      oc.textContent = { intact: 'Still holds up', changed: 'Mind changed', resolved: 'Done' }[hx.r.outcome] || hx.r.outcome;
      head.appendChild(oc);
      card.appendChild(head);
      const meta = document.createElement('p');
      meta.className = 'fineprint';
      const rm = { yes: 'played out like you said', no: 'moved for other reasons', na: 'too early to tell' }[hx.r.reasonMatch] || '';
      let move = '';
      const spot = spotPriceOf(hx.idea);
      if (hx.r.priceNow && spot) {
        const pct = pctMove(hx.r.priceNow, spot);
        if (pct !== null) move = ' · $' + spot + ' when spotted → $' + hx.r.priceNow + ' now (' + (pct >= 0 ? '+' : '') + pct + '%)';
      }
      meta.textContent = hx.r.date + (rm ? ' · ' + rm : '') + move;
      card.appendChild(meta);
      if (hx.r.note) {
        const np = document.createElement('p');
        np.className = 'note-text';
        np.textContent = hx.r.note;
        card.appendChild(np);
      }
      box.appendChild(card);
    });
  }
}

function updateTrend(id, fn) {
  store.trends = (store.trends || []).map(t => {
    if (t.id !== id) return t;
    const next = fn(t) || t;
    next.updatedAt = todayISO();
    return next;
  });
  return saveStore(store);
}

function focusTrendButton(trendId, label, prefix) {
  const boxes = ['trends-watching', 'trends-missed', 'trends-chased'];
  for (let b = 0; b < boxes.length; b++) {
    const box = $(boxes[b]);
    if (!box) continue;
    const rows = box.querySelectorAll('[data-trend-id]');
    for (let r = 0; r < rows.length; r++) {
      if (rows[r].dataset.trendId !== trendId) continue;
      const btns = rows[r].querySelectorAll('button');
      for (let k = 0; k < btns.length; k++) {
        if (prefix ? btns[k].textContent.indexOf(label) === 0 : btns[k].textContent === label) { btns[k].focus(); return; }
      }
    }
  }
}

function trendRow(trend) {
  const row = document.createElement('div');
  row.className = 'note-card';
  row.dataset.trendId = trend.id;
  const head = document.createElement('div');
  head.className = 'entry-head';
  const nm = document.createElement('span');
  nm.className = 'entry-name';
  nm.textContent = trend.name || 'Untitled trend';
  head.appendChild(nm);
  const st = document.createElement('span');
  st.className = 'tag';
  st.textContent = TREND_STATUS_LABELS[trend.status] || trend.status;
  head.appendChild(st);
  row.appendChild(head);
  const meta = document.createElement('p');
  meta.className = 'fineprint';
  meta.textContent = 'Spotted ' + (trend.createdAt || '—');
  row.appendChild(meta);
  if (trend.why) {
    const why = document.createElement('p');
    why.className = 'note-text';
    why.textContent = trend.why;
    row.appendChild(why);
  }
  const actions = document.createElement('div');
  actions.className = 'btn-row';
  if (trend.status === 'watching') {
    const mk = document.createElement('button');
    mk.className = 'btn primary';
    mk.textContent = 'Make an idea';
    mk.addEventListener('click', () => {
      const made = trendToIdea(trend, todayISO());
      store.ideas.push(made.idea);
      updateTrend(trend.id, () => made.trend);
      renderTrends();
      openIdea(made.idea.id);
    });
    actions.appendChild(mk);
    const miss = document.createElement('button');
    miss.className = 'btn';
    miss.textContent = 'Missed it';
    miss.addEventListener('click', () => {
      updateTrend(trend.id, t => markTrendMissed(t, todayISO()));
      renderTrends();
      focusTrendButton(trend.id, 'Watching again', false);
    });
    actions.appendChild(miss);
  } else if (trend.status === 'missed') {
    const lab = document.createElement('label');
    lab.className = 'field';
    lab.appendChild(document.createTextNode('What did this miss teach you?'));
    const ta = document.createElement('textarea');
    ta.rows = 2;
    ta.maxLength = 1000;
    ta.placeholder = 'e.g. I noticed it early but waited for a dip that never came.';
    ta.value = (trend.id in trendLessonDrafts) ? trendLessonDrafts[trend.id] : (trend.lesson || '');
    ta.addEventListener('input', () => { trendLessonDrafts[trend.id] = ta.value; });
    lab.appendChild(ta);
    row.appendChild(lab);
    const save = document.createElement('button');
    save.className = 'btn';
    save.textContent = 'Save lesson';
    save.addEventListener('click', () => {
      const savedOk = updateTrend(trend.id, t => setTrendLesson(t, ta.value));
      delete trendLessonDrafts[trend.id];
      const orig = save.textContent;
      save.textContent = savedOk === false ? 'Not saved' : 'Saved ✓';
      announce(savedOk === false ? 'Lesson not saved \u2014 storage may be full' : 'Lesson saved');
      save.disabled = true;
      setTimeout(() => { save.textContent = orig; save.disabled = false; }, 1200);
    });
    actions.appendChild(save);
    const back = document.createElement('button');
    back.className = 'btn';
    back.textContent = 'Watching again';
    back.addEventListener('click', () => {
      updateTrend(trend.id, t => Object.assign({}, t, { status: 'watching' }));
      delete trendLessonDrafts[trend.id];
      renderTrends();
      focusTrendButton(trend.id, 'Missed it', false);
    });
    actions.appendChild(back);
  } else if (trend.status === 'chased') {
    const idea = trend.ideaId ? getIdea(trend.ideaId) : null;
    const open = document.createElement('button');
    open.className = 'btn';
    open.textContent = idea ? 'Open idea: ' + idea.name : 'Idea no longer exists';
    open.disabled = !idea;
    if (idea) open.addEventListener('click', () => openIdea(idea.id));
    actions.appendChild(open);
  }
  row.appendChild(actions);
  if (trend.status === 'watching' || trend.status === 'chased') {
    const find = document.createElement('button');
    find.className = 'btn';
    find.textContent = 'Find companies';
    find.setAttribute('aria-label', 'Find companies in ' + (trend.name || 'this trend'));
    find.addEventListener('click', () => {
      const existing = row.querySelector('.discover-box');
      if (existing) { existing.remove(); openDiscoverTrendId = null; return; }
      openDiscoverTrendId = trend.id;
      row.appendChild(buildDiscoverBox(trend));
    });
    actions.appendChild(find);
    if (openDiscoverTrendId === trend.id) row.appendChild(buildDiscoverBox(trend));
  }
  return row;
}

let openDiscoverTrendId = null;
let ideaFilterQuery = '';
let discoverFeedback = '';
let discoverDraft = null;
let trendLessonDrafts = {};

function buildDiscoverBox(trend) {
  const box = document.createElement('div');
  box.className = 'discover-box';
  const intro = document.createElement('p');
  intro.className = 'fineprint';
  intro.textContent = 'Paste this into ChatGPT or Claude — it maps the trend into categories and names the companies in each. Analysis only, never "buy this one".';
  box.appendChild(intro);
  const ta = document.createElement('textarea');
  ta.className = 'analyze-prompt';
  ta.readOnly = true;
  ta.setAttribute('aria-label', 'Prompt to find companies in ' + (trend.name || 'this trend'));
  ta.value = buildDiscoverPrompt(trend);
  box.appendChild(ta);
  const fit = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
  fit();
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(fit);
  const row = document.createElement('div');
  row.className = 'btn-row';
  const copy = document.createElement('button');
  copy.className = 'btn primary';
  copy.textContent = 'Copy prompt';
  wireCopyButton(copy, ta);
  row.appendChild(copy);
  box.appendChild(row);
  const addH = document.createElement('p');
  addH.className = 'fineprint';
  addH.textContent = 'Spot a company you like? Add it here — it stays linked to this trend: start with the one whose business you already understand.';
  box.appendChild(addH);
  const form = document.createElement('div');
  form.className = 'review-row';
  const nameIn = document.createElement('input');
  nameIn.type = 'text';
  nameIn.placeholder = 'Company name';
  nameIn.setAttribute('aria-label', 'Company name for a new idea from this trend');
  if (discoverDraft && discoverDraft.trendId === trend.id) nameIn.value = discoverDraft.name;
  const tickIn = document.createElement('input');
  tickIn.type = 'text';
  tickIn.placeholder = 'Ticker (optional)';
  tickIn.setAttribute('aria-label', 'Ticker, optional');
  if (discoverDraft && discoverDraft.trendId === trend.id) tickIn.value = discoverDraft.ticker;
  const saveDiscoverDraft = () => {
    discoverDraft = (nameIn.value.trim() || tickIn.value.trim())
      ? { trendId: trend.id, name: nameIn.value, ticker: tickIn.value }
      : null;
  };
  nameIn.addEventListener('input', saveDiscoverDraft);
  tickIn.addEventListener('input', saveDiscoverDraft);
  const add = document.createElement('button');
  add.className = 'btn';
  add.textContent = 'Add as idea';
  nameIn.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add.click(); } });
  tickIn.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add.click(); } });
  add.addEventListener('click', () => {
    const nm = nameIn.value.trim();
    if (!nm) { nameIn.focus(); return; }
    const idea = makeIdea(nm, tickIn.value.trim(), todayISO());
    idea.trendId = trend.id;
    store.ideas.push(idea);
    saveStore(store);
    discoverDraft = null;
    updateTrend(trend.id, t => Object.assign({}, t, { status: 'chased', ideaId: idea.id }));
    discoverFeedback = 'Added ' + nm + ' ✓ — find it under Ideas, linked to this trend.';
    announce(discoverFeedback);
    renderTrends();
    renderIdeasHome();
    focusTrendButton(trend.id, 'Open idea', true);
  });
  form.appendChild(nameIn);
  form.appendChild(tickIn);
  form.appendChild(add);
  box.appendChild(form);
  if (discoverFeedback) {
    const fb = document.createElement('p');
    fb.className = 'fineprint';
    fb.textContent = discoverFeedback;
    discoverFeedback = '';
    box.appendChild(fb);
  }
  return box;
}

function renderTrends() {
  const trends = (store.trends || []).slice()
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  const watching = trends.filter(t => t.status === 'watching');
  const missed = trends.filter(t => t.status === 'missed');
  const chased = trends.filter(t => t.status === 'chased');
  const fill = (id, list, emptyText) => {
    const box = $(id);
    box.innerHTML = '';
    if (!list.length) {
      const d = document.createElement('div');
      d.className = 'empty';
      d.textContent = emptyText;
      box.appendChild(d);
    } else {
      list.forEach(t => box.appendChild(trendRow(t)));
    }
  };
  fill('trends-watching', watching,
    'Nothing on your radar. Spot a trend above — the shift you can see but can\u2019t invest in yet.');
  fill('trends-missed', missed,
    'No missed waves logged. When one gets away, mark it here with the lesson \u2014 that\u2019s the pattern library.');
  fill('trends-chased', chased, 'No trends turned into ideas yet.');
  $('trends-count').textContent =
    watching.length === 1 ? '1 trend watched' : watching.length + ' trends watched';
}

function quickAddTrend() {
  const err = $('trend-error');
  err.textContent = '';
  err.classList.add('hidden');
  const name = $('trend-name').value.trim();
  const why = $('trend-why').value.trim();
  if (!name) {
    err.textContent = 'Give the trend a name first \u2014 e.g. the shift you keep noticing.';
    err.classList.remove('hidden');
    $('trend-name').focus();
    return;
  }
  const trend = makeTrend(name, why);
  store.trends = store.trends || [];
  store.trends.push(trend);
  saveStore(store);
  $('trend-name').value = '';
  $('trend-why').value = '';
  renderTrends();
}

let lessonNodes = [];
let lessonQuizState = {};

function lessonProgress(abbr) {
  const g = (store.glossary || {})[abbr];
  return (g && typeof g.best === 'number') ? g.best : null;
}

function wisdomNode(q) {
  const p = document.createElement('p');
  p.className = 'wisdom';
  const t = document.createElement('span');
  t.className = 'wisdom-text';
  t.textContent = '\u201C' + q.text + '\u201D';
  const by = document.createElement('span');
  by.className = 'wisdom-by';
  by.textContent = ' — ' + q.who + ', ' + q.source;
  p.appendChild(t);
  p.appendChild(by);
  return p;
}

function renderWisdomLine() {
  const el = $('wisdom-line');
  if (!el) return;
  el.innerHTML = '';
  el.appendChild(wisdomNode(wisdomFor(todayISO())));
}

function renderPrinciples() {
  const box = $('principles');
  if (!box) return;
  box.innerHTML = '';
  PRINCIPLES.forEach(pr => {
    const art = document.createElement('article');
    art.className = 'panel principle';
    const h = document.createElement('h3');
    h.textContent = pr.title;
    art.appendChild(h);
    pr.body.forEach(par => {
      const p = document.createElement('p');
      p.textContent = par;
      art.appendChild(p);
    });
    const bq = document.createElement('blockquote');
    bq.className = 'wisdom';
    const t = document.createElement('span');
    t.className = 'wisdom-text';
    t.textContent = '\u201C' + pr.quote.text + '\u201D';
    const by = document.createElement('span');
    by.className = 'wisdom-by';
    by.textContent = ' — ' + pr.quote.who + ', ' + pr.quote.source;
    bq.appendChild(t);
    bq.appendChild(by);
    art.appendChild(bq);
    const act = document.createElement('p');
    act.className = 'fineprint';
    const lab = document.createElement('strong');
    lab.textContent = 'Try it: ';
    act.appendChild(lab);
    act.appendChild(document.createTextNode(pr.tryIt));
    art.appendChild(act);
    box.appendChild(art);
  });
}

function renderWisdomList() {
  const box = $('wisdom-list');
  if (!box) return;
  box.innerHTML = '';
  WISDOM.forEach(q => box.appendChild(wisdomNode(q)));
}

function renderGlossary() {
  const box = $('glossary');
  box.innerHTML = '';
  lessonNodes = [];
  GLOSSARY.forEach(g => {
    const d = document.createElement('details');
    d.className = 'gloss lesson';
    lessonNodes.push({ el: d, term: g });
    const summary = document.createElement('summary');
    const tag = document.createElement('span');
    tag.className = 'ticker';
    tag.textContent = g.abbr;
    summary.appendChild(tag);
    summary.appendChild(document.createTextNode(g.name));
    const best = lessonProgress(g.abbr);
    if (best === 3) {
      const done = document.createElement('span');
      done.className = 'lesson-done';
      done.textContent = '✓';
      done.title = 'Quiz completed';
      summary.appendChild(done);
    }
    const body = document.createElement('div');
    body.className = 'body';
    const p1 = document.createElement('p'); p1.textContent = g.what;
    const p2 = document.createElement('p');
    const s2 = document.createElement('span'); s2.className = 'healthy'; s2.textContent = 'Generally healthy: ';
    p2.appendChild(s2); p2.appendChild(document.createTextNode(g.healthy));
    const p3 = document.createElement('p');
    const s3 = document.createElement('span'); s3.className = 'flag'; s3.textContent = 'Red flag: ';
    p3.appendChild(s3); p3.appendChild(document.createTextNode(g.flag));
    body.appendChild(p1); body.appendChild(p2); body.appendChild(p3);

    const qHead = document.createElement('h4');
    qHead.textContent = 'Check your understanding';
    body.appendChild(qHead);
    const quizBox = document.createElement('div');
    quizBox.className = 'lesson-quiz';
    if (!lessonQuizState[g.abbr]) lessonQuizState[g.abbr] = new Array(g.quiz.length).fill(null);
    const picked = lessonQuizState[g.abbr];
    g.quiz.forEach((item, qi) => {
      const qd = document.createElement('div');
      qd.className = 'q';
      const qt = document.createElement('div');
      qt.className = 'q-title';
      qt.textContent = (qi + 1) + '. ' + item.q;
      qd.appendChild(qt);
      const grid = document.createElement('div');
      grid.className = 'opt-grid';
      item.options.forEach((opt, oi) => {
        const b = document.createElement('button');
        b.className = 'opt-btn' + (picked[qi] === oi ? ' selected' : '');
        b.textContent = opt;
        b.setAttribute('aria-pressed', picked[qi] === oi ? 'true' : 'false');
        b.addEventListener('click', () => {
          picked[qi] = oi;
          grid.querySelectorAll('.opt-btn').forEach(x => { x.classList.remove('selected'); x.setAttribute('aria-pressed', 'false'); });
          b.classList.add('selected');
          b.setAttribute('aria-pressed', 'true');
          updateLessonScore(g, quizBox, picked);
        });
        grid.appendChild(b);
      });
      qd.appendChild(grid);
      quizBox.appendChild(qd);
    });
    const scoreLine = document.createElement('p');
    scoreLine.className = 'fineprint lesson-score';
    quizBox.appendChild(scoreLine);
    body.appendChild(quizBox);
    updateLessonScore(g, quizBox, picked, true);
    d.appendChild(summary); d.appendChild(body);
    box.appendChild(d);
  });
  applyGlossaryFilter();
}

const lessonLastAnswered = {};

function updateLessonScore(term, quizBox, picked, silent) {
  const answered = picked.filter(p => p !== null).length;
  const correct = picked.filter((p, i) => p === term.quiz[i].a).length;
  const wasComplete = (lessonLastAnswered[term.abbr] || 0) === 3;
  lessonLastAnswered[term.abbr] = answered;
  const line = quizBox.querySelector('.lesson-score');
  const best = lessonProgress(term.abbr);
  if (line && answered === 0 && best !== null) {
    line.textContent = 'Completed — best: ' + best + ' / 3. Answer the questions to try again.';
    return;
  }
  if (line) line.textContent = answered + ' of 3 answered · ' + correct + ' correct' +
    (best !== null ? ' · best: ' + best + ' / 3' : '');
  if (answered === 3 && !silent) {
    store.glossary = store.glossary || {};
    const prev = lessonProgress(term.abbr);
    const prevAttempts = (store.glossary[term.abbr] || {}).attempts || 0;
    store.glossary[term.abbr] = { best: Math.max(prev === null ? 0 : prev, correct), attempts: wasComplete ? prevAttempts : prevAttempts + 1 };
    saveStore(store);
    if (correct === 3) {
      const openAbbrs = lessonNodes.filter(n => n.el.open).map(n => n.term.abbr);
      renderGlossary();
      openAbbrs.forEach(ab => {
        const openNode = lessonNodes.find(n => n.term.abbr === ab);
        if (openNode) openNode.el.open = true;
      });
      const node = lessonNodes.find(n => n.term === term);
      const summary = node && node.el.querySelector('summary');
      if (summary) summary.focus();
    }
    else if (line) line.textContent = 'Answered: ' + correct + ' of 3 correct — best saved. Re-open to try again.';
  }
}

function applyGlossaryFilter() {
  const q = ($('glossary-search').value || '').trim();
  const visible = new Set(filterGlossaryTerms(q));
  let shown = 0;
  lessonNodes.forEach(n => {
    const show = visible.has(n.term);
    n.el.classList.toggle('hidden', !show);
    if (show) shown++;
  });
  const count = $('glossary-count');
  const empty = $('glossary-empty');
  if (!q) {
    count.classList.add('hidden');
    empty.classList.add('hidden');
    return;
  }
  count.textContent = shown + ' of ' + GLOSSARY.length + ' lessons match "' + q + '"';
  count.classList.remove('hidden');
  empty.classList.toggle('hidden', shown !== 0);
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportJSON() {
  const stamp = todayISO();
  downloadBlob(
    new Blob([journalToJSON(store.ideas || [])], { type: 'application/json' }),
    'longterm-lens-ideas-' + stamp + '.json'
  );
  announce('JSON backup downloaded');
}

function exportMarkdown() {
  const stamp = todayISO();
  downloadBlob(
    new Blob([journalToMarkdown(store.ideas || [], stamp, store.trends || [])], { type: 'text/markdown' }),
    'longterm-lens-ideas-' + stamp + '.md'
  );
  announce('Markdown notes downloaded');
}

function importIdeasFromJSON(text) {
  let parsed;
  try { parsed = JSON.parse(text); } catch (e) { return { error: 'not-json' }; }
  const list = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.ideas) ? parsed.ideas : null);
  if (!list) return { error: 'not-a-backup' };
  if (!list.length) return { error: 'empty' };
  const skipped = { reviews: 0, sealed: 0, dates: 0, lists: 0, prices: 0, ideas: 0, invalid: 0 };
  const usable = list.filter(raw => raw && typeof raw === 'object' && !Array.isArray(raw));
  skipped.invalid = list.length - usable.length;
  if (!usable.length) return { error: 'empty' };
  const seen = new Set();
  const ideas = usable.map(normalizeIdea).map(idea => {
    while (seen.has(idea.id)) idea.id = newId('e');
    seen.add(idea.id);
    return idea;
  });
  usable.forEach((raw, i) => {
    const n = ideas[i];
    if (Array.isArray(raw.reviewHistory) && n.reviewHistory.length < raw.reviewHistory.length) {
      skipped.reviews += raw.reviewHistory.length - n.reviewHistory.length;
    } else if (('reviewHistory' in raw) && !Array.isArray(raw.reviewHistory)) skipped.reviews++;
    if (raw.sealed && typeof raw.sealed === 'object' && (raw.sealed.belief || raw.sealed.falsify || raw.sealed.date) && !n.sealed) skipped.sealed++;
    if (typeof raw.createdAt === 'string' && raw.createdAt && n.createdAt !== raw.createdAt) skipped.dates++;
    else if (('createdAt' in raw) && typeof raw.createdAt !== 'string') skipped.dates++;
    if ((('tags' in raw) && !Array.isArray(raw.tags)) || (('notes' in raw) && !Array.isArray(raw.notes))) skipped.lists++;
    if (Array.isArray(raw.priceLog) && n.priceLog.length < raw.priceLog.length) {
      skipped.prices += raw.priceLog.length - n.priceLog.length;
    } else if (('priceLog' in raw) && !Array.isArray(raw.priceLog)) skipped.prices++;
  });
  if (ideas.length > MAX_IMPORT_IDEAS) {
    skipped.ideas = ideas.length - MAX_IMPORT_IDEAS;
    ideas.splice(MAX_IMPORT_IDEAS);
  }
  return { ideas, skipped };
}

function resetOrphanedTrends(trends, ideas) {
  const ids = new Set((ideas || []).map(i => i && i.id));
  return (trends || []).map(t => (t && t.status === 'chased' && !ids.has(t.ideaId))
    ? Object.assign({}, t, { status: 'watching', ideaId: null }) : t);
}

function dedupeTrendIds(trends) {
  const seen = new Set();
  return (trends || []).map(t => {
    while (seen.has(t.id)) t.id = newId('t');
    seen.add(t.id);
    return t;
  });
}

function importJSONBackup(file) {
  const btn = $('import-json');
  const orig = btn.textContent;
  if (file && typeof file.size === 'number' && file.size > MAX_IMPORT_BYTES) {
    btn.textContent = 'File too large — over 5 MB';
    announce('File too large — over 5 MB');
    setTimeout(() => { btn.textContent = orig; }, 2500);
    return;
  }
  const rd = new FileReader();
  rd.onload = () => {
    const res = importIdeasFromJSON(String(rd.result || ''));
    const sealedInFile = res.ideas ? res.ideas.filter(i => i.sealed && i.sealed.belief).length : 0;
    if (res.error) {
      btn.textContent = res.error === 'not-json' ? 'Not a JSON file'
        : res.error === 'empty' ? 'Nothing to import — no ideas in file'
        : 'Not a Lens backup file';
      announce(btn.textContent);
    } else if (!confirm('Replace your ' + store.ideas.length + ' idea' + (store.ideas.length === 1 ? '' : 's') + ' with the ' + res.ideas.length + ' from this file?' + (sealedInFile ? ' This file contains ' + sealedInFile + ' locked-in record' + (sealedInFile === 1 ? '' : 's') + ', which will replace your current locked records.' : '') + ' This cannot be undone.')) {
      btn.textContent = orig;
    } else {
      store.ideas = res.ideas;
      store.trends = resetOrphanedTrends(store.trends, res.ideas);
      const saved = saveStore(store);
      ideaFilterQuery = '';
      const ideaFilterEl = $('idea-filter');
      if (ideaFilterEl) ideaFilterEl.value = '';
      reloadJournal();
      const sk = res.skipped || {};
      const parts = [];
      if (sk.reviews) parts.push(sk.reviews + ' check-in' + (sk.reviews === 1 ? '' : 's') + ' skipped');
      if (sk.sealed) parts.push(sk.sealed + ' locked-in record' + (sk.sealed === 1 ? '' : 's') + ' dropped');
      if (sk.dates) parts.push(sk.dates + ' date' + (sk.dates === 1 ? '' : 's') + ' reset');
      if (sk.lists) parts.push(sk.lists + ' list' + (sk.lists === 1 ? '' : 's') + ' reset');
      if (sk.prices) parts.push(sk.prices + ' price' + (sk.prices === 1 ? '' : 's') + ' skipped');
      if (sk.ideas) parts.push(sk.ideas + ' idea' + (sk.ideas === 1 ? '' : 's') + ' skipped — import takes at most ' + MAX_IMPORT_IDEAS + ' ideas');
      if (sk.invalid) parts.push(sk.invalid + ' non-idea ' + (sk.invalid === 1 ? 'entry' : 'entries') + ' skipped');
      btn.textContent = saved
        ? 'Imported ' + res.ideas.length + (res.ideas.length === 1 ? ' idea' : ' ideas') + ' ✓' + (parts.length ? ' — ' + parts.join(', ') : '')
        : 'Import failed — not saved';
      announce(btn.textContent);
    }
    setTimeout(() => { btn.textContent = orig; }, 2500);
  };
  rd.onerror = () => {
    const btn = $('import-json');
    const orig = btn.textContent;
    btn.textContent = 'Could not read file';
    announce('Could not read file');
    setTimeout(() => { btn.textContent = orig; }, 2500);
  };
  rd.readAsText(file);
}

function init() {
  const THEME_KEY = 'ltl_theme';
  let theme = 'dark';
  try { theme = localStorage.getItem(THEME_KEY) || 'dark'; } catch (e) {  }
  if (theme !== 'light' && theme !== 'dark') theme = 'dark';
  document.documentElement.dataset.theme = theme;
  $('theme-toggle').setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
  $('theme-toggle').addEventListener('click', () => {
    theme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    $('theme-toggle').setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {  }
  });
  document.querySelectorAll('.nav-btn').forEach(b =>
    b.addEventListener('click', () => showScreen(b.dataset.nav)));

  const brandHome = $('brand-home');
  if (brandHome) brandHome.addEventListener('click', () => { renderIdeasHome(); showScreen('ideas'); });

  const cu = $('btn-check-update');
  function refreshUpdateButton(latest) {
    if (!cu) return;
    if (latest && latest !== APP_VERSION) {
      cu.textContent = 'Update available — reload';
      cu.classList.add('update-available');
    }
  }
  function checkForUpdates(manual) {
    if (!cu) return;
    if (typeof fetch !== 'function') {
      if (manual) {
        cu.textContent = 'Check failed';
        announce('Update check failed');
        setTimeout(() => { cu.textContent = 'Check for updates'; }, 2000);
      }
      return;
    }
    if (manual) cu.textContent = 'Checking…';
    fetch('version.txt?v=' + Date.now())
      .then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.text(); })
      .then(t => {
        const v = (t || '').trim();
        if (!/^\d+\.\d+\.\d+$/.test(v)) {
          if (manual) {
            cu.textContent = 'Check failed';
            announce('Update check failed');
            setTimeout(() => { cu.textContent = 'Check for updates'; }, 2000);
          }
          return;
        }
        if (isNewerVersion(v, APP_VERSION)) {
          refreshUpdateButton(v);
          if (manual && confirm('New version ' + v + ' available (you have ' + APP_VERSION + '). Reload now?')) {
            window.location.href = updateReloadURL(window.location.pathname, v, window.location.hash);
          } else if (manual) {
            cu.textContent = 'Update available — reload';
            announce('Update available — reload');
            try { sessionStorage.setItem('lrl-healed-' + v, '1'); } catch (e) {}
          } else {
            const dirty = thesisDraftTimer !== null || quizDraft || !!discoverDraft ||
              Object.keys(trendLessonDrafts).some(k => trendLessonDrafts[k]) ||
              Object.values(lessonQuizState).some(a => Array.isArray(a) && a.some(x => x !== null) && a.some(x => x === null)) ||
              (document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) ||
              !!document.querySelector('.review-form') ||
              ($('qa-name') && $('qa-name').value.trim() !== '') ||
              ($('trend-name') && $('trend-name').value.trim() !== '');
            if (dirty) return;
            try {
              if (!sessionStorage.getItem('lrl-healed-' + v)) {
                sessionStorage.setItem('lrl-healed-' + v, '1');
                window.location.href = updateReloadURL(window.location.pathname, v, window.location.hash);
              }
            } catch (e) {}
          }
        } else if (manual) {
          cu.textContent = 'Up to date ✓';
          announce('Up to date');
          setTimeout(() => { cu.textContent = 'Check for updates'; }, 2000);
        }
      })
      .catch(() => {
        if (manual) {
          cu.textContent = 'Check failed';
          announce('Update check failed');
          setTimeout(() => { cu.textContent = 'Check for updates'; }, 2000);
        }
      });
  }
  globalThis.LongTermLens.checkForUpdates = checkForUpdates;
  if (cu) {
    cu.addEventListener('click', () => checkForUpdates(true));

    setTimeout(() => checkForUpdates(false), 2500);
  }
  document.querySelectorAll('[data-goto]').forEach(b =>
    b.addEventListener('click', () => showScreen(b.dataset.goto)));
  $('idea-back').addEventListener('click', () => { renderIdeasHome(); showScreen('ideas'); });
  renderQuiz();
  renderGlossary();
  renderPrinciples();
  renderWisdomList();
  $('glossary-search').addEventListener('input', applyGlossaryFilter);
  renderIdeasHome();
  renderReviews();
  renderTrackRecord();
  renderTrends();
  showCorruptNotice();
  showScreen(store.quizProfile ? 'ideas' : 'profile');
  const ideaFilterEl = $('idea-filter');
  if (ideaFilterEl) ideaFilterEl.addEventListener('input', () => {
    ideaFilterQuery = ideaFilterEl.value.trim().toLowerCase();
    renderIdeasHome();
  });
  $('qa-add').addEventListener('click', quickAddIdea);
  ['qa-name', 'qa-tickers'].forEach(id => {
    $(id).addEventListener('keydown', e => { if (e.key === 'Enter') quickAddIdea(); });
  });
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      showScreen('ideas');
      const f = $('qa-name');
      if (f) f.focus();
    }
  });
  $('trend-add').addEventListener('click', quickAddTrend);
  $('trend-name').addEventListener('keydown', e => { if (e.key === 'Enter') quickAddTrend(); });
  $('export-json').addEventListener('click', exportJSON);
  $('export-md').addEventListener('click', exportMarkdown);
  $('import-json').addEventListener('click', () => $('import-json-file').click());
  $('import-json-file').addEventListener('change', e => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (f) importJSONBackup(f);
  });
  const delData = $('delete-data');
  let delArmTimer = null;
  delData.addEventListener('click', () => {
    if (!delData.classList.contains('armed')) {
      delData.classList.add('armed');
      delData.textContent = 'Click again to delete everything — ideas, check-ins, trends, profile';
      announce(delData.textContent);
      delArmTimer = setTimeout(() => {
        delData.classList.remove('armed');
        delData.textContent = 'Delete my data';
      }, 4000);
      return;
    }
    clearTimeout(delArmTimer);
    try { localStorage.removeItem(STORE_KEY); localStorage.removeItem(STORE_KEY + '-corrupt-backup'); localStorage.removeItem(STORE_KEY + '-corrupt-notice-dismissed'); } catch (e) {}
    store = blankStore();
    saveStore(store);
    lessonQuizState = {};
    quizAnswers.fill(null);
    quizDraft = false;
    const qr = $('quiz-result');
    if (qr) { qr.classList.add('hidden'); qr.innerHTML = ''; }
    const gSearch = $('glossary-search');
    if (gSearch) gSearch.value = '';
    const corruptNote = document.getElementById('corrupt-notice');
    if (corruptNote) corruptNote.remove();
    renderQuiz();
    ideaFilterQuery = '';
    const ideaFilterEl = $('idea-filter');
    if (ideaFilterEl) ideaFilterEl.value = '';
    renderIdeasHome();
    renderReviews();
    renderTrends();
    renderGlossary();
    renderTrackRecord();
    delData.classList.remove('armed');
    delData.textContent = 'Deleted — everything is gone. Fresh start.';
    announce('Deleted — everything is gone. Fresh start.');
    setTimeout(() => { delData.textContent = 'Delete my data'; }, 3000);
  });

  document.querySelector('.nav-btn[data-nav="reviews"]').addEventListener('click', renderReviews);
  document.querySelector('.nav-btn[data-nav="track"]').addEventListener('click', renderTrackRecord);
  document.querySelector('.nav-btn[data-nav="profile"]').addEventListener('click', renderQuiz);
  document.querySelector('.nav-btn[data-nav="ideas"]').addEventListener('click', () => { renderIdeasHome(); renderTrends(); });
}

function reloadJournal() {
  store = loadStore();
  lessonQuizState = {};
  renderIdeasHome();
  renderReviews();
  renderTrackRecord();
  renderTrends();
  renderGlossary();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

if (typeof globalThis !== 'undefined') {
  globalThis.LongTermLens = { QUIZ, BANDS, scoreRisk, GLOSSARY, filterGlossaryTerms,
    WISDOM, PRINCIPLES, wisdomFor,
    REVIEW_INTERVALS, DEFAULT_REVIEW_MONTHS,
    TREND_STATUSES, TREND_STATUS_LABELS,
    convictionOf, convictionDots, spotPriceOf, spottedEntryOf, buildDiscoverPrompt,
    ideasLabel, esc, addMonths, todayISO, reviewAtOf, isReviewDue, setReviewAt, isPlausibleLocalDate,
    rescheduleReview, makeIdea, makeTrend, normalizeTrend, markTrendMissed, setTrendLesson,
    trendToIdea, migrateV2ToV3, dedupeTrendIds, capStr, oneLine, pctMove,
    applyReview, trackRecord, calibration, sealThesis, buildAnalyzePrompt,
    journalToJSON, journalToMarkdown, importIdeasFromJSON, importJSONBackup, resetOrphanedTrends, migrateStore, normalizeIdea, reloadJournal, loadStore, saveStore, SCHEMA_VERSION, STORE_KEY, renderQuizResult,
    APP_VERSION, updateReloadURL, isNewerVersion, MAX_IMPORT_BYTES };
}
})();