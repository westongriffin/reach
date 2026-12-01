// Toward compatibility scoring.
// Implements docs/methodology-spec.md (sections 2-5). Rule ids in comments (S0-S10) refer to that spec.
// Runs in the browser (window.TowardScoring) and in Node (require('./scoring.js')).
(function (root) {
  'use strict';

  const EPS = 1e-9;
  const MIN_ITEMS = 2;
  const MIN_WEIGHT = 0.6;
  const SKILL_LOW = 0.75;
  const CAP_FLOOR = 0.5;
  const CAP_VALUE = 0.87;

  // Section 2. Order matters (spec 3.3, "ITEMS order").
  const CONSTRUCTS = [
    { id: 'conflict_style', name: 'How you argue', kind: 'similarity', weight: 0.10,
      description: 'How readily and how intensely you each engage in disagreement. No style is wrong; similar styles tend to fit.' },
    { id: 'startup', name: 'Raising hard things', kind: 'skill', weight: 0.15,
      description: 'Bringing up problems gently, with feelings and needs, rather than blame.' },
    { id: 'repair', name: 'Making up', kind: 'skill', weight: 0.15,
      description: 'Offering and accepting peace offerings, and calming down instead of shutting down.' },
    { id: 'turning_toward', name: 'Turning toward each other', kind: 'skill', weight: 0.15,
      description: "Noticing small bids for attention, knowing each other's world, and saying what you appreciate." },
    { id: 'influence', name: 'Give and take', kind: 'skill', weight: 0.10,
      description: "Letting a partner's view change your mind." },
    { id: 'steadiness', name: 'Steadiness', kind: 'skill', weight: 0.15, private: true,
      description: 'Emotional steadiness and comfort with closeness. Counts toward the overall, and is never shown to anyone else.' },
    { id: 'meta_emotion', name: 'Handling feelings', kind: 'similarity', weight: 0.05,
      description: 'Whether feelings are something to talk through or to move past.' },
    { id: 'shared_meaning', name: 'Shared life', kind: 'alignment', weight: 0.15,
      description: 'Rituals, time together, shared goals, and the life you want.' }
  ];

  const LIKERT = Object.freeze([
    { label: 'Not at all true of me', value: 0 },
    { label: 'A little true', value: 1 },
    { label: 'Somewhat true', value: 2 },
    { label: 'Mostly true', value: 3 },
    { label: 'Very true of me', value: 4 }
  ]);
  const sc = (...pairs) => pairs.map(([label, value]) => ({ label, value }));
  const rating = (id, construct, reverse, text) => ({ id, construct, type: 'rating', text, options: LIKERT, reverse });
  const scenario = (id, construct, text, options) => ({ id, construct, type: 'scenario', text, options, reverse: false });

  // Section 3.3, transcribed in display order.
  const ITEMS = [
    scenario('cs1', 'conflict_style', 'Something small your partner does has started to bug you. Most likely you…',
      sc(['Wait for a calm moment, then talk it through', 1], ["Say so right then. I'd rather clear the air.", 3], ['Let it go. Most small things pass.', 0], ["Bring it up soon, while it's fresh", 2])),
    rating('cs2', 'conflict_style', false, "Arguing a point with some heat doesn't bother me. It can even feel close."),
    rating('cs3', 'conflict_style', true, "I'd rather keep the peace than debate something that probably won't change."),
    scenario('cs4', 'conflict_style', 'A good disagreement between partners ends with…',
      sc(["A real back-and-forth until it's settled", 2], ['Agreeing to disagree and moving on', 0], ['A passionate debate, then laughing it off', 3], ['Each person feeling heard, and a compromise', 1])),

    scenario('st1', 'startup', "Your partner forgot plans you'd made together. Your first words are closest to…",
      sc(['"You forgot. What happened?"', 2], ['"You always do this."', 0], ['"I was looking forward to tonight and I felt let down. Can we talk?"', 3], ['Nothing. I go quiet and let them figure it out.', 1])),
    rating('st2', 'startup', true, "When I'm upset with a partner, I tend to point out what's wrong with them, not just what they did."),
    rating('st3', 'startup', false, 'When I bring up a problem, I start with how I feel and what I need.'),
    rating('st4', 'startup', true, 'In arguments, I sometimes roll my eyes or get sarcastic.'),

    scenario('rp1', 'repair', 'In the middle of an argument, your partner cracks a small joke or reaches for your hand. You…',
      sc(["Stay on the point; we're not done", 1], ['Take it. It helps us reset.', 3], ["Feel like they're not taking it seriously", 0], ['Soften a little', 2])),
    rating('rp2', 'repair', true, "When a partner complains about something I did, my first reaction is to explain why it wasn't my fault."),
    rating('rp3', 'repair', false, 'After a fight, I can make the first move to reconnect.'),
    scenario('rp4', 'repair', 'A hard conversation gets so heated that your heart is pounding. You…',
      sc(["Keep going until it's settled, however long it takes", 1], ['Say I need a short break, calm down, and come back at a set time', 3], ['Go quiet and wait for it to be over', 0], ["Step away for a while; we'll get back to it at some point", 2])),

    scenario('tt1', 'turning_toward', "You're busy, and your partner says, 'Come look at this!' about something outside. You…",
      sc(['Say "mm-hm" and keep working', 1], ['Stop and go look with them', 3], ["Probably don't notice", 0], ['Glance over and say something back', 2])),
    rating('tt2', 'turning_toward', false, "I tell the people I'm close to what I appreciate about them, out loud."),
    rating('tt3', 'turning_toward', false, "In past relationships, I knew my partner's daily world well: their stresses, friends and hopes."),
    rating('tt4', 'turning_toward', true, "When I'm absorbed in something, small attempts to get my attention annoy me."),

    scenario('ai1', 'influence', "Your partner disagrees with a decision you'd already made about something you share. You…",
      sc(['Explain why my way works', 1], ['Reopen it and decide together', 3], ['Stick with it; it was my call', 0], ['Hear them out and adjust if it makes sense', 2])),
    rating('ai2', 'influence', false, "A partner's opinion can change my mind, even on things that matter to me."),
    rating('ai3', 'influence', true, 'On decisions we share, I usually expect things to go my way.'),

    rating('sd1', 'steadiness', true, 'My mood can swing a lot over a single day.'),
    rating('sd2', 'steadiness', true, 'When a partner is slow to text back, I start to wonder if something is wrong between us.'),
    rating('sd3', 'steadiness', true, 'When a relationship starts getting serious, part of me wants to pull back.'),
    rating('sd4', 'steadiness', false, 'When something goes wrong, I bounce back fairly quickly.'),

    scenario('me1', 'meta_emotion', 'When someone close to you is sad, your instinct is to…',
      sc(['Cheer them up or take their mind off it', 1], ['Sit with them and ask about it', 3], ['Give them space until it passes', 0], ['Listen, then help them look ahead', 2])),
    rating('me2', 'meta_emotion', false, 'Talking through my feelings in detail helps me.'),
    rating('me3', 'meta_emotion', true, 'Most bad moods are best handled by moving on rather than talking about them.'),

    scenario('sm1', 'shared_meaning', 'How much do shared rituals matter to you: a standing date night, Sunday dinners, holiday traditions?',
      sc(['Nice when they happen', 1], ["They're the heart of a relationship", 3], ['I prefer to keep things spontaneous', 0], ['I like having a few', 2])),
    scenario('sm2', 'shared_meaning', 'On a free weekend, your ideal with a partner is…',
      sc(['Some time apart, some together', 1], ['Together nearly the whole time', 3], ['Mostly our own plans, then catch up', 0], ['Mostly together, with a little time to myself', 2])),
    rating('sm3', 'shared_meaning', false, "I want my big goals and a partner's to fit into one shared plan."),
    scenario('sm4', 'shared_meaning', 'Five years from now, the life you want looks most like…',
      sc(['A home base, with lots of room to move', 1], ['Rooted near family and community', 3], ['Flexible: travel and career first, roots later', 0], ['Settled somewhere, building a home', 2]))
  ];

  const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const mean = xs => { let s = 0; for (const x of xs) s += x; return s / xs.length; };

  // S0
  function normalize(answers) {
    if (answers === null || answers === undefined || typeof answers !== 'object' || Array.isArray(answers)) return {};
    return answers;
  }

  // S1
  function valid(item, answers) {
    if (!hasOwn(answers, item.id)) return false;
    const v = answers[item.id];
    return typeof v === 'number' && Number.isFinite(v) && item.options.some(o => o.value === v);
  }

  // S2
  function itemScore(item, v) {
    let m = -Infinity;
    for (const o of item.options) if (o.value > m) m = o.value;
    const s = v / m;
    return item.reverse ? 1 - s : s;
  }

  // S3
  function level(answers, c) {
    const scores = [];
    for (const i of ITEMS) if (i.construct === c.id && valid(i, answers)) scores.push(itemScore(i, answers[i.id]));
    return scores.length < MIN_ITEMS ? null : mean(scores);
  }

  // S4
  function pairSimilarity(A, B, c) {
    const a = level(A, c), b = level(B, c);
    if (a === null || b === null) return null;
    return 1 - Math.abs(a - b);
  }

  // S5
  function pairAlignment(A, B, c) {
    const diffs = [];
    for (const i of ITEMS) {
      if (i.construct === c.id && valid(i, A) && valid(i, B)) {
        diffs.push(1 - Math.abs(itemScore(i, A[i.id]) - itemScore(i, B[i.id])));
      }
    }
    return diffs.length < MIN_ITEMS ? null : mean(diffs);
  }

  // S6
  function pairSkill(A, B, c) {
    const a = level(A, c), b = level(B, c);
    if (a === null || b === null) return null;
    return SKILL_LOW * Math.min(a, b) + (1 - SKILL_LOW) * Math.max(a, b);
  }

  // S7
  function overallScore(cs) {
    let W = 0, num = 0;
    for (const c of CONSTRUCTS) {
      if (cs[c.id] === null) continue;
      W += c.weight;
      num += c.weight * cs[c.id];
    }
    if (W < MIN_WEIGHT - EPS) return null;
    return num / W;
  }

  // S8
  function applyCap(x, cs) {
    if (x === null) return null;
    for (const c of CONSTRUCTS) if (cs[c.id] !== null && cs[c.id] + EPS < CAP_FLOOR) return Math.min(x, CAP_VALUE);
    return x;
  }

  // S9
  const BANDS = [
    { id: 'some', label: 'Some overlap' },
    { id: 'good', label: 'Good' },
    { id: 'strong', label: 'Strong' },
    { id: 'very_strong', label: 'Very strong' },
    { id: 'exceptional', label: 'Exceptional' }
  ];
  function band(x) {
    if (x === null || typeof x !== 'number' || !Number.isFinite(x)) return { id: 'incomplete', label: 'Not enough answers yet' };
    x = Math.min(1, Math.max(0, x));
    if (x + EPS >= 0.88) return { id: 'exceptional', label: 'Exceptional' };
    if (x + EPS >= 0.75) return { id: 'very_strong', label: 'Very strong' };
    if (x + EPS >= 0.62) return { id: 'strong', label: 'Strong' };
    if (x + EPS >= 0.48) return { id: 'good', label: 'Good' };
    return { id: 'some', label: 'Some overlap' };
  }

  // S10
  function scorePair(answersA, answersB) {
    const A = normalize(answersA), B = normalize(answersB);
    const constructs = {};
    for (const c of CONSTRUCTS) {
      if (c.kind === 'skill') constructs[c.id] = pairSkill(A, B, c);
      else if (c.kind === 'similarity') constructs[c.id] = pairSimilarity(A, B, c);
      else if (c.kind === 'alignment') constructs[c.id] = pairAlignment(A, B, c);
    }
    const overall = applyCap(overallScore(constructs), constructs);
    return { constructs, overall, band: band(overall) };
  }

  // S11 (display only). Callers must not show private constructs (steadiness).
  // Uses the same test as S8, so a construct triggers the cap if and only if it reads "Worth talking about".
  function categoryWord(x) {
    if (x === null || typeof x !== 'number' || !Number.isFinite(x)) return { id: 'not_enough', label: 'Not enough answers' };
    if (x + EPS >= 0.75) return { id: 'shared_strength', label: 'A shared strength' };
    if (x + EPS >= CAP_FLOOR) return { id: 'solid', label: 'Solid' };
    return { id: 'worth_talking', label: 'Worth talking about' };
  }

  const api = { ITEMS, CONSTRUCTS, LIKERT, BANDS, scorePair, band, categoryWord };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TowardScoring = api;
})(typeof window !== 'undefined' ? window : globalThis);
