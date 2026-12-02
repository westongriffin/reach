# Reach Compatibility Methodology Spec

Version 1.0 (draft for pilot). Author: Eve, relationship science. Date: 2026-11-30.

This document defines what Reach's compatibility questionnaire measures, the exact questions, the exact scoring, what users see, and how we will check whether any of it works. Sections 1 to 3 and 8 to 9 are for the founder. Sections 4, 6 and 7 are for engineering and the test agent: they are exact, and the code in `scoring.js` must match them.

Evidence grades used throughout:
- **Strong**: replicated or meta-analytic.
- **Moderate**: a few good studies, usually with established couples.
- **Speculative**: theory, or Reach's own extrapolation.

---

## 1. Purpose and claims

### 1.1 What the score is

The score summarizes how two people's answers fit together on eight areas that relationship research, led by John and Julie Gottman's work, ties to how couples handle conflict and stay connected. It combines two kinds of information:

1. **Shared skills**: habits that help any relationship (gentle start-up, repair, turning toward, accepting influence, emotional steadiness). Here the pair is scored by both people's levels, weighted toward the lower of the two.
2. **Fit in style**: areas with no right answer, where being alike seems to matter (how you engage in conflict, how you handle feelings, what shared life you want).

### 1.2 What the score does not do

Be clear-eyed here, because the research is.

- **It does not predict attraction or chemistry.** In a speed-dating study using more than 100 self-report measures collected before people met, machine-learning models could not predict which specific pairs would desire each other (Joel, Eastwick and Finkel, 2017). *Strong.*
- **It does not predict whether a relationship will last.** In 43 longitudinal datasets (11,196 couples), relationship-specific perceptions (commitment, appreciation, conflict) were the best predictors of relationship quality, and these only exist once a relationship does. Individual traits measured beforehand, such as negative affect and attachment anxiety and avoidance, predicted less, and *change* in quality over time was largely unpredictable (Joel et al., 2020). *Strong.*
- **Most of what a pre-meeting questionnaire captures is about each person, not the pair.** Traits like neuroticism predict a person's own satisfaction, with small effects (Malouff et al., 2010). That is why Reach scores skills at the pair level but is honest that this mostly reflects "two people who each bring good habits," not unique chemistry.
- **Actual similarity matters less once people know each other.** In a meta-analysis of 313 studies, actual similarity predicted attraction in no-interaction and short-interaction studies but not in existing relationships, where perceived similarity still did (Montoya, Horton and Kirchner, 2008). *Strong.* So our similarity constructs are a weak signal and are weighted accordingly.
- **No matching algorithm has been shown to work.** A major review of online dating found little evidence that matching algorithms can predict whether people are good matches. After reviewing the evidence, it concluded that dating sites' claims to have special matching formulas are unsubstantiated and likely false (Finkel et al., 2012, as summarized by its publisher, the Association for Psychological Science, 2012a, 2012b). The lead author put it more strongly in the publisher's press release: "To date, there is no compelling evidence that any online dating matching algorithm actually works" (Eli Finkel, quoted in Association for Psychological Science, 2012b). That is an interview quote, not the paper's wording. *Strong.* Reach should not claim otherwise until our own validation plan (Section 8) says so.
- **Gottman's own predictions came from watching established couples, not from strangers' questionnaires.** The famous accuracy figures (for example 83% for divorce versus stability in 130 newlyweds; Gottman, Coan, Carrère and Swanson, 1998) came from coded lab interactions, and similar divorce-prediction equations lose much of their accuracy when tested on new samples (Heyman and Slep, 2001). Reach is extrapolating Gottman's observed-behavior findings to self-reported tendencies in single people. That extrapolation is **speculative** and is the main thing our validation plan has to test.

### 1.3 Exact wording users may see

Approved copy (use verbatim or get Eve's review for changes):

- Meter caption: **"How your answers fit together."**
- Explainer (one line): **"Built on research about how couples handle disagreement and stay connected. It's a conversation starter, not a prediction."**
- Longer explainer (About page): **"Reach's questions draw on decades of relationship research, especially the work of John and Julie Gottman on conflict, repair and connection. Your match meter shows how your answers line up. It can't measure chemistry, and no questionnaire can tell you whether a relationship will work. Use it as a way into a good first conversation."**
- Quiz intro: **"There are no right answers. Answer for how you actually are, not how you'd like to be. If you haven't been in a relationship, answer for your closest relationships, or for how you honestly expect you'd act."**
- Quiz intro, item count and time: the quiz intro screen may also show **"30 questions, about 5 to 7 minutes."** above the approved explainer. This line is factual, not a claim, and needs no review, but it must match Section 3.1. If the number of items or the time estimate changes, update this line too.

Reach must never say (see also Section 9):
- any percentage or number ("87% compatible")
- "predicts," "guarantees," "scientifically proven," "soulmate," "the one"
- anything implying endorsement by, affiliation with, or certification from the Gottman Institute or the Gottmans
- anything about divorce prediction

---

## 2. Constructs

Eight constructs. Three `kind` values are used:

- `skill`: a habit that helps any couple. Each person gets a level from 0 to 1; the pair score leans toward the lower partner (rule S6).
- `similarity`: a single style dimension with no right answer. Each person gets a position from 0 to 1; the pair score is closeness of positions (rule S4).
- `alignment`: several independent preference dimensions with no right answer. Pair score is item-by-item closeness (rule S5).

| id | Name shown to users | kind | weight | Items |
|---|---|---|---|---|
| `conflict_style` | How you argue | similarity | 0.10 | 4 |
| `startup` | Raising hard things | skill | 0.15 | 4 |
| `repair` | Making up | skill | 0.15 | 4 |
| `turning_toward` | Turning toward each other | skill | 0.15 | 4 |
| `influence` | Give and take | skill | 0.10 | 3 |
| `steadiness` | Steadiness | skill | 0.15 | 4 |
| `meta_emotion` | Handling feelings | similarity | 0.05 | 3 |
| `shared_meaning` | Shared life | alignment | 0.15 | 4 |

Weights sum to 1.00. Weight rationale (a **hypothesis to test**, not an evidence-based rule): skill constructs with the most research behind them get 0.15; constructs with one key study or narrower scope get 0.10; meta-emotion, the most speculative extrapolation, gets 0.05; shared life gets 0.15 because practical life-direction mismatches are an obvious source of early breakups even though the research grade is low. After the pilot, weights should be re-estimated from data (Section 8).

### 2.1 `conflict_style`: How you argue (similarity)

**Definition.** How readily and how intensely a person engages in disagreement, from avoiding (low) through validating (middle) to volatile (high).

**Gottman anchor.** Gottman's typology of three stable couple types (validating, volatile, conflict-avoiding) and two unstable ones, from 73 couples studied four years apart (Gottman, 1993). In his account, each stable style can work when both partners share it; mismatched styles are a risk.

**Supporting.** In 1,983 couples, about 32% perceived a mismatch with their partner's conflict style; volatile-avoidant was the most problematic mismatch (Busby and Holman, 2009).

**Complicating.** The same study found the validating style had substantially better outcomes than volatile and avoidant, contrary to Gottman's claim that the three stable styles are equivalent (Busby and Holman, 2009). Their measure was each partner's *perception* of styles, cross-sectional, in established couples. Hostile conflict is handled separately, under `startup`.

**Grade.** Moderate that the styles exist and that volatile-avoidant mismatch is hard in established couples. Speculative that self-report by strangers predicts it.

### 2.2 `startup`: Raising hard things (skill)

**Definition.** Whether a person brings up problems gently (feelings and needs) or harshly (blame, criticism, contempt).

**Gottman anchor.** Harsh start-up and the first two of the Four Horsemen (criticism, contempt), and their antidote, gentle start-up (Gottman and Silver, 1999). Negativity outweighing positivity during conflict discussions predicted later dissolution in 73 couples (Gottman and Levenson, 1992); newlywed negative affect predicted divorce (Gottman, Coan, Carrère and Swanson, 1998).

**Complicating.** In newlyweds, observed communication more often followed satisfaction than predicted it, and in most cases neither predicted the other over time (Lavner, Karney and Bradbury, 2016). Communication may be partly a symptom, not only a cause.

**Grade.** Moderate for established couples (observed behavior). Speculative for self-reported tendencies in singles.

### 2.3 `repair`: Making up (skill)

**Definition.** Offering and accepting repair attempts during conflict, low defensiveness, and calming down instead of shutting down when overwhelmed.

**Gottman anchor.** Repair attempts; defensiveness and stonewalling (the other two Horsemen); flooding and self-soothing. A lack of physiological soothing of the husband predicted divorce in newlyweds (Gottman, Coan, Carrère and Swanson, 1998).

**Complicating.** As with `startup`, these findings come from coded lab interactions and physiology, not self-report, and the original prediction models were not cross-validated (Heyman and Slep, 2001).

**Grade.** Moderate for established couples. Speculative for self-report in singles.

### 2.4 `turning_toward`: Turning toward each other (skill)

**Definition.** Noticing and responding to small bids for attention, knowing a partner's world (love maps), and expressing appreciation (fondness and admiration).

**Gottman anchor.** Bids and turning toward; love maps; fondness and admiration. In 49 newlywed couples, everyday turning toward at dinnertime was linked to positive affect during later conflict (Driver and Gottman, 2004).

**Supporting.** Appreciation was among the top five relationship-specific predictors of relationship quality across 43 datasets (Joel et al., 2020). Note: that is appreciation *within* a relationship, not a trait measured beforehand.

**Grade.** Moderate (small observational samples; appreciation finding is strong but relationship-specific). Speculative as a pre-meeting trait.

### 2.5 `influence`: Give and take (skill)

**Definition.** Willingness to let a partner's views change one's decisions.

**Gottman anchor.** Accepting influence. In the newlywed study, husbands who accepted influence from their wives were more likely to be in stable, happy marriages (Gottman, Coan, Carrère and Swanson, 1998).

**Complicating.** Single sample, heterosexual newlyweds, finding specific to husbands. Reach applies it to all users regardless of gender, which is an extrapolation.

**Grade.** Moderate (one well-known study) for its original population. Speculative for Reach's use.

### 2.6 `steadiness`: Steadiness (skill)

**Definition.** Emotional steadiness and relationship security: mood stability, recovery from setbacks, low worry about a partner's interest (low attachment anxiety), and comfort with closeness (low attachment avoidance).

**Gottman anchor.** Weak. Gottman's flooding and physiological arousal touch on this, but this construct mostly comes from outside his work. It is where other research *extends* the Gottman lens: the house needs a foundation of two people who can regulate themselves.

**Supporting.** Life satisfaction, negative affect, depression, attachment avoidance and attachment anxiety were the top individual-difference predictors of relationship quality across 43 datasets (Joel et al., 2020). Neuroticism was the strongest Big Five correlate of relationship satisfaction in a meta-analysis of 19 samples (Malouff et al., 2010). Karney and Bradbury's (1995) review placed enduring personal vulnerabilities among the main influences on marital quality and stability.

**Complicating.** These are mostly *actor* effects: they predict a person's own satisfaction more than their partner's, and effects are small. This construct also raises the largest fairness concerns (Section 9).

**Grade.** Strong that it predicts relationship quality (small effects). Speculative that it adds anything pair-specific.

### 2.7 `meta_emotion`: Handling feelings (similarity)

**Definition.** A person's philosophy about emotions: whether feelings are something to explore and talk through (high) or to move past quickly (low).

**Gottman anchor.** Meta-emotion philosophy (emotion coaching versus emotion dismissing), developed in research on parents and children (Gottman, Katz and Hooven, 1996). Gottman later applied the idea to couples, arguing that partners with clashing meta-emotion philosophies struggle.

**Complicating.** The core research is on parenting. Evidence for meta-emotion matching between romantic partners is thin; Reach is extrapolating.

**Grade.** Speculative. Hence the lowest weight (0.05).

### 2.8 `shared_meaning`: Shared life (alignment)

**Definition.** Fit on what a shared life looks like: rituals, how much time together, how intertwined goals should be, and settledness versus flexibility.

**Gottman anchor.** The top floor of the Sound Relationship House, creating shared meaning: rituals of connection, shared goals, and supporting each other's dreams (Gottman and Silver, 1999).

**Complicating.** Actual similarity predicts less once people know each other (Montoya, Horton and Kirchner, 2008), and stated ideal-partner preferences predict real-world attraction poorly (Eastwick, Luchies, Finkel and Hunt, 2014). Hard dealbreakers (wanting children, religion, location) should be **profile filters**, not quiz items: they are binary, and blending them into a score hides them.

**Grade.** Speculative.

---

## 3. Items

### 3.1 Format

- **30 items** total (19 rating items, 11 scenario items). Estimated time: 5 to 7 minutes.
- **Length tradeoff.** Three to four items per construct is the minimum for a usable reliability estimate and for scoring a construct when one answer is missing. Fewer items means noisier scores; more items means drop-off in onboarding. 30 sits mid-range of the 20 to 35 budget. If the pilot shows a construct's reliability below target (Section 8), the fix is a better item, not just more items.
- **Rating items** use the shared 5-point scale `LIKERT`, always shown in this ascending order:

| label | value |
|---|---|
| Not at all true of me | 0 |
| A little true | 1 |
| Somewhat true | 2 |
| Mostly true | 3 |
| Very true of me | 4 |

- **Scenario items** have 4 options valued 0 to 3. Options are displayed **in the order listed below** (deliberately not ranked). Do not shuffle at runtime in v1, so the display is reproducible.
- **Reverse-scored items** (`reverse: true`) are rating items where agreeing means *less* of the construct. Scoring handles this (rule S2); option values stay 0 to 4.
- One question per screen. Users may go back and change answers.
- **All 30 items are mandatory** (founder decision, 2026-11-30). A user cannot skip a question or start swiping until every item is answered. The missing-answer rules in Section 4 stay in place as a safety net, for example if items are added later and existing users haven't answered them yet.

### 3.2 Guarding against picking the answer that sounds best

1. **Scenario items in unranked order**, with the best-keyed option written to sound ordinary rather than saintly, and weaker options written to sound reasonable ("Stay on the point; we're not done").
2. **Reverse-keyed rating items** in every skill construct, so agreeing with everything does not maximize a score, and straight-lining lands mid-scale.
3. **Behavior-anchored wording** ("When a partner is slow to text back…") instead of abstract virtues ("I am a good communicator").
4. **30% of the weight has no right answer** (similarity and alignment constructs), so there is no single "best" profile.
5. **No numbers shown**, which lowers the incentive to game.
6. **Pilot-only checks (not in `scoring.js` v1):** add 3 candor items (statements nobody can honestly fully endorse, such as never having been irritated with anyone), and log straight-lining and very fast completion. Use these in the pilot to measure how much inflation exists before deciding whether to act on it in-product.

Honest limit: a motivated person can still inflate skill answers. The pair formula (S6) limits how far one partner's strong answers can hide the other's weak ones, but it does not stop someone inflating their own.

### 3.3 Item bank

Transcribe exactly. `L` means the options are the `LIKERT` table above. Scenario option lists are in display order.

#### conflict_style (similarity; higher = more engaged/expressive)

**cs1** (scenario, reverse: false). "Something small your partner does has started to bug you. Most likely you…"
| label | value |
|---|---|
| Wait for a calm moment, then talk it through | 1 |
| Say so right then. I'd rather clear the air. | 3 |
| Let it go. Most small things pass. | 0 |
| Bring it up soon, while it's fresh | 2 |

**cs2** (L, reverse: false). "Arguing a point with some heat doesn't bother me. It can even feel close."

**cs3** (L, reverse: true). "I'd rather keep the peace than debate something that probably won't change."

**cs4** (scenario, reverse: false). "A good disagreement between partners ends with…"
| label | value |
|---|---|
| A real back-and-forth until it's settled | 2 |
| Agreeing to disagree and moving on | 0 |
| A passionate debate, then laughing it off | 3 |
| Each person feeling heard, and a compromise | 1 |

#### startup (skill)

**st1** (scenario, reverse: false). "Your partner forgot plans you'd made together. Your first words are closest to…"
| label | value |
|---|---|
| "You forgot. What happened?" | 2 |
| "You always do this." | 0 |
| "I was looking forward to tonight and I felt let down. Can we talk?" | 3 |
| Nothing. I go quiet and let them figure it out. | 1 |

**st2** (L, reverse: true). "When I'm upset with a partner, I tend to point out what's wrong with them, not just what they did."

**st3** (L, reverse: false). "When I bring up a problem, I start with how I feel and what I need."

**st4** (L, reverse: true). "In arguments, I sometimes roll my eyes or get sarcastic."

#### repair (skill)

**rp1** (scenario, reverse: false). "In the middle of an argument, your partner cracks a small joke or reaches for your hand. You…"
| label | value |
|---|---|
| Stay on the point; we're not done | 1 |
| Take it. It helps us reset. | 3 |
| Feel like they're not taking it seriously | 0 |
| Soften a little | 2 |

**rp2** (L, reverse: true). "When a partner complains about something I did, my first reaction is to explain why it wasn't my fault."

**rp3** (L, reverse: false). "After a fight, I can make the first move to reconnect."

**rp4** (scenario, reverse: false). "A hard conversation gets so heated that your heart is pounding. You…"
| label | value |
|---|---|
| Keep going until it's settled, however long it takes | 1 |
| Say I need a short break, calm down, and come back at a set time | 3 |
| Go quiet and wait for it to be over | 0 |
| Step away for a while; we'll get back to it at some point | 2 |

#### turning_toward (skill)

**tt1** (scenario, reverse: false). "You're busy, and your partner says, 'Come look at this!' about something outside. You…"
| label | value |
|---|---|
| Say "mm-hm" and keep working | 1 |
| Stop and go look with them | 3 |
| Probably don't notice | 0 |
| Glance over and say something back | 2 |

**tt2** (L, reverse: false). "I tell the people I'm close to what I appreciate about them, out loud."

**tt3** (L, reverse: false). "In past relationships, I knew my partner's daily world well: their stresses, friends and hopes."

**tt4** (L, reverse: true). "When I'm absorbed in something, small attempts to get my attention annoy me."

#### influence (skill)

**ai1** (scenario, reverse: false). "Your partner disagrees with a decision you'd already made about something you share. You…"
| label | value |
|---|---|
| Explain why my way works | 1 |
| Reopen it and decide together | 3 |
| Stick with it; it was my call | 0 |
| Hear them out and adjust if it makes sense | 2 |

**ai2** (L, reverse: false). "A partner's opinion can change my mind, even on things that matter to me."

**ai3** (L, reverse: true). "On decisions we share, I usually expect things to go my way."

#### steadiness (skill)

**sd1** (L, reverse: true). "My mood can swing a lot over a single day."

**sd2** (L, reverse: true). "When a partner is slow to text back, I start to wonder if something is wrong between us."

**sd3** (L, reverse: true). "When a relationship starts getting serious, part of me wants to pull back."

**sd4** (L, reverse: false). "When something goes wrong, I bounce back fairly quickly."

#### meta_emotion (similarity; higher = explore feelings)

**me1** (scenario, reverse: false). "When someone close to you is sad, your instinct is to…"
| label | value |
|---|---|
| Cheer them up or take their mind off it | 1 |
| Sit with them and ask about it | 3 |
| Give them space until it passes | 0 |
| Listen, then help them look ahead | 2 |

**me2** (L, reverse: false). "Talking through my feelings in detail helps me."

**me3** (L, reverse: true). "Most bad moods are best handled by moving on rather than talking about them."

#### shared_meaning (alignment; each item is its own dimension)

**sm1** (scenario, reverse: false). "How much do shared rituals matter to you: a standing date night, Sunday dinners, holiday traditions?"
| label | value |
|---|---|
| Nice when they happen | 1 |
| They're the heart of a relationship | 3 |
| I prefer to keep things spontaneous | 0 |
| I like having a few | 2 |

**sm2** (scenario, reverse: false). "On a free weekend, your ideal with a partner is…"
| label | value |
|---|---|
| Some time apart, some together | 1 |
| Together nearly the whole time | 3 |
| Mostly our own plans, then catch up | 0 |
| Mostly together, with a little time to myself | 2 |

**sm3** (L, reverse: false). "I want my big goals and a partner's to fit into one shared plan."

**sm4** (scenario, reverse: false). "Five years from now, the life you want looks most like…"
| label | value |
|---|---|
| A home base, with lots of room to move | 1 |
| Rooted near family and community | 3 |
| Flexible: travel and career first, roots later | 0 |
| Settled somewhere, building a home | 2 |

#### `ITEMS` order

`ITEMS` must list items in this order: cs1, cs2, cs3, cs4, st1, st2, st3, st4, rp1, rp2, rp3, rp4, tt1, tt2, tt3, tt4, ai1, ai2, ai3, sd1, sd2, sd3, sd4, me1, me2, me3, sm1, sm2, sm3, sm4. `CONSTRUCTS` must list constructs in the order of the table in Section 2. Each item's `construct` field is the construct id. Rating items carry the full `LIKERT` option array (a shared constant is fine).

---

## 4. Scoring

All rules are deterministic. No randomness, no rounding inside `scorePair`, no dependence on argument order.

Constants:

```
EPS        = 1e-9
MIN_ITEMS  = 2      // valid answers needed per person per construct
MIN_WEIGHT = 0.6    // share of total weight needed to produce an overall
SKILL_LOW  = 0.75   // weight on the lower partner in a skill construct
CAP_FLOOR  = 0.5    // any construct below this blocks "Exceptional"
CAP_VALUE  = 0.87   // overall is capped here when CAP_FLOOR is breached
```

**S0. Input normalization.** Reason: the function must never throw on JSON-like user data (scope defined in I3).
*Engineering rule.*
```
normalize(answers):
  if answers is null, undefined, not of type "object", or Array.isArray(answers):
      return {}
  return answers
```
Only own properties are read (`Object.prototype.hasOwnProperty.call(answers, item.id)`). Keys that are not item ids are ignored.

**S1. Valid answer.** Reason: a value that isn't one of the item's options can't be scored.
*Engineering rule.*
```
valid(item, answers):
  if not hasOwn(answers, item.id): return false
  v = answers[item.id]
  return typeof v === "number" && Number.isFinite(v)
         && item.options.some(o => o.value === v)
```
Strings such as `"2"` are invalid. Invalid answers are treated exactly like missing ones.

**S2. Item score.** Reason: puts every item on 0..1 and applies reverse keying.
*Engineering rule.*
```
itemScore(item, v):
  m = max(item.options[*].value)      // 3 for scenario items, 4 for LIKERT
  s = v / m
  if item.reverse: s = 1 - s
  return s                             // in [0,1]
```
All items have minimum option value 0 (invariant I8).

**S3. Person construct level.** Reason: averaging several items is more reliable than any one; requiring 2 answers prevents a construct resting on a single response.
*Evidence-based (standard psychometric practice); the threshold of 2 is a hypothesis.*
```
level(answers, c):
  scores = [ itemScore(i, answers[i.id]) for i in ITEMS
             if i.construct == c.id and valid(i, answers) ]
  if scores.length < MIN_ITEMS: return null
  return mean(scores)
```

**S4. Similarity constructs** (`kind == "similarity"`). Reason: for a single style dimension, closeness of positions is what matters; volatile versus avoidant (the two ends) scores 0, matching the mismatch Busby and Holman (2009) found most problematic.
*Hypothesis (linear form).*
```
pairSimilarity(A, B, c):
  a = level(A, c); b = level(B, c)
  if a == null or b == null: return null
  return 1 - abs(a - b)
```

**S5. Alignment constructs** (`kind == "alignment"`). Reason: shared-life items are separate dimensions; averaging them into one position first would let "wants lots of rituals but lots of independence" look like "wants a medium amount of everything."
*Hypothesis.*
```
pairAlignment(A, B, c):
  diffs = [ 1 - abs(itemScore(i, A[i.id]) - itemScore(i, B[i.id]))
            for i in ITEMS
            if i.construct == c.id and valid(i, A) and valid(i, B) ]
  if diffs.length < MIN_ITEMS: return null
  return mean(diffs)
```

**S6. Skill constructs** (`kind == "skill"`). Reason: a simple average lets one strong partner hide a weak one. In Gottman's research, one partner's harsh start-up, contempt or stonewalling does damage regardless of the other's skill, so the pair score leans toward the lower partner.
*Hypothesis (the 0.75 / 0.25 split is a design choice to be tested against simple mean, pure minimum and product in the validation study).*
```
pairSkill(A, B, c):
  a = level(A, c); b = level(B, c)
  if a == null or b == null: return null
  return SKILL_LOW * min(a, b) + (1 - SKILL_LOW) * max(a, b)
```

**S7. Overall.** Reason: weighted mean over constructs that could be scored, renormalized so a skipped construct neither helps nor hurts; refused if too little is known.
*Hypothesis (weights).*
```
overallScore(constructScores):
  avail = [ c in CONSTRUCTS where constructScores[c.id] != null ]
  W = sum(c.weight for c in avail)
  if W < MIN_WEIGHT - EPS: return null
  x = sum(c.weight * constructScores[c.id] for c in avail) / W
  // iterate in CONSTRUCTS order for reproducible floating point
  return x
```

**S8. Exceptional cap.** Reason: "Exceptional" should mean strong everywhere. A pair with a clear weak spot (for example opposite conflict styles) should not receive the top label, however strong the rest.
*Hypothesis.*
```
applyCap(x, constructScores):
  if x == null: return null
  if any(constructScores[c.id] != null and constructScores[c.id] + EPS < CAP_FLOOR
         for c in CONSTRUCTS):
      return min(x, CAP_VALUE)
  return x
```
EPS works the same way here as in S9 and S11. A construct whose exact value is 1/2 but computes as 0.49999999999999994 does **not** trigger the cap. The test is written `s + EPS < CAP_FLOOR` rather than `s < CAP_FLOOR - EPS` so that it is the exact negation of S11's `s + EPS >= 0.50` test. That way a construct triggers the cap if and only if S11 labels it "Worth talking about" (invariant I9).

**S9. Band.** Reason: users see words, not numbers. EPS absorbs floating-point error at cut-points.
*Hypothesis (cut-points provisional until pilot; see Section 5).*
```
band(x):
  if x === null or typeof x !== "number" or not Number.isFinite(x):
      return {id: "incomplete", label: "Not enough answers yet"}
  x = min(1, max(0, x))
  if x + EPS >= 0.88: return {id: "exceptional", label: "Exceptional"}
  if x + EPS >= 0.75: return {id: "very_strong", label: "Very strong"}
  if x + EPS >= 0.62: return {id: "strong",      label: "Strong"}
  if x + EPS >= 0.48: return {id: "good",        label: "Good"}
  return               {id: "some",        label: "Some overlap"}
```

**S10. scorePair.** Reason: ties the rules together.
```
scorePair(answersA, answersB):
  A = normalize(answersA); B = normalize(answersB)
  constructs = {}
  for c in CONSTRUCTS:
    if c.kind == "skill":      constructs[c.id] = pairSkill(A, B, c)
    if c.kind == "similarity": constructs[c.id] = pairSimilarity(A, B, c)
    if c.kind == "alignment":  constructs[c.id] = pairAlignment(A, B, c)
  overall = applyCap(overallScore(constructs), constructs)
  return { constructs, overall, band: band(overall) }
```

**S11. Category word** (display only; not called by `scorePair`). Reason: each construct is shown as a word, not a bar (Section 5.2). The thresholds use the same EPS form as S8 and S9.
*Hypothesis (cut-points provisional until pilot).*
```
categoryWord(s):
  if s === null or typeof s !== "number" or not Number.isFinite(s):
      return {id: "not_enough", label: "Not enough answers"}
  if s + EPS >= 0.75:      return {id: "shared_strength", label: "A shared strength"}
  if s + EPS >= CAP_FLOOR: return {id: "solid",           label: "Solid"}
  return                          {id: "worth_talking",   label: "Worth talking about"}
```
The 0.50 cut-point is `CAP_FLOOR` by definition. If `CAP_FLOOR` changes, this cut-point changes with it.

**Interface note.** `constructs[id]` and `overall` are `number` in 0..1 **or `null`** when not computable (S3, S5, S7). Every construct id is always present as a key. This is the one extension to the stated interface; the alternative (substituting a default number) would hide missing data.

Mean is the arithmetic mean: `sum / count`.

---

## 5. Display

### 5.1 Overall meter

- A horizontal gradient bar split into five equal-width segments, left to right: Some overlap, Good, Strong, Very strong, Exceptional. The word label for the pair's band is shown under the bar.
- **The marker sits at the center of its band's segment**, not at the raw score. Reason: the score is not precise enough to justify a finer position, and a sliding marker invites people to read it as a number.
- If the band is `incomplete`, show no marker, and the text "Not enough answers yet."
- Never show the number, a percentage, or a rank anywhere in the UI, API responses to the client, or analytics visible to users.

| band id | label | overall range (after S8) |
|---|---|---|
| some | Some overlap | below 0.48 |
| good | Good | 0.48 to below 0.62 |
| strong | Strong | 0.62 to below 0.75 |
| very_strong | Very strong | 0.75 to below 0.88 |
| exceptional | Exceptional | 0.88 and above |

These cut-points are provisional. After the pilot, reset them to percentiles of the observed distribution of overall scores across random pairs: roughly bottom 20% Some overlap, next 30% Good, next 30% Strong, next 15% Very strong, top 5% Exceptional. Keep the labels; change only the numbers, and record the change in this spec.

### 5.2 Category results

Show **words, not bars** (bars imply precision the data doesn't have). For each construct except `steadiness`, show the word from rule S11 (`categoryWord`). EPS applies at **both** cut-points, exactly as written in S11:

| construct score s | word shown |
|---|---|
| s + EPS ≥ 0.75 | A shared strength |
| s + EPS ≥ 0.50 and s + EPS < 0.75 | Solid |
| s + EPS < 0.50 | Worth talking about |
| null (or not a finite number) | Not enough answers |

Because S8 uses the same test (`s + EPS < CAP_FLOOR`, with `CAP_FLOOR` = 0.50), any construct that triggers the Exceptional cap is always labelled "Worth talking about", and the reverse holds too. A construct at exactly 1/2, including one that computes as 0.49999999999999994, is "Solid" and does not trigger the cap.

Use the construct names from the Section 2 table. "Worth talking about" should link to one gentle conversation prompt for that area, which turns a weak spot into a first-date question.

**`steadiness` is never shown to the other person**, as a word or otherwise. It counts toward the overall only. Reason: it is close to mental-health information (Section 9).

### 5.3 Chapter reflections and the "how you connect" portrait

Added 2026-12-01. The quiz is shown as 8 chapters, one per construct, in `CONSTRUCTS` order. After each chapter the in-app guide (labelled an AI) shows one pre-written line about the person's own answers. At the end the person gets a portrait: one short phrase per construct. This is a display feature only. It does not change `scorePair`, and nothing here is validated (grade: **speculative**; cut-points provisional until the pilot).

**D1. Level bucket.** Uses the person's own construct level from rule S3 (for `shared_meaning`, the mean of the person's four item scores).
```
bucket(level):
  if level === null or not a finite number: return null   // show no line and no phrase
  if level + EPS >= 0.7: return "high"
  if level + EPS >= 0.4: return "mid"
  return "low"
```
The words "low", "mid" and "high" and the level itself are never shown to anyone, including the person.

**D2. Style constructs have no better end.** For `conflict_style`, `meta_emotion` and `shared_meaning`, low and high are two ends of a style. Copy for all three levels must be neutral and must not describe one end using a negative word for the other (for example "dwelling", "dodging").

**D3. `shared_meaning` mid is a mix, not a middle.** Rule S5 scores this construct item by item because averaging hides people who want a lot of one thing and little of another. The portrait does average, so the mid copy must say "a mix", never "a medium amount of everything".

**D4. Skill constructs are described, not graded.** Copy for `startup`, `repair`, `turning_toward`, `influence` and `steadiness` describes what the person reported, at construct level, without naming a specific answer, and never uses diagnostic or clinical words, "should", "red flag", "score", "low" or "weak". Low-level lines pair the description with a normalizing or practical remark. Low `influence` and low `repair` lines must not tell the person to give way or to reconnect (Section 9, people recovering from abusive relationships).

**D5. No prediction language.** Lines say "You told me" or "Your answers", and never say what the answers mean for a future relationship. Section 1.3 word rules apply.

**D6. Required caption on every reflection:** "Based only on your answers in this chapter. A reflection, not an assessment. Only you see this."

**D7. Who sees what.**

| construct | reflection and portrait phrase, to the person | portrait phrase on the public profile |
|---|---|---|
| `conflict_style`, `meta_emotion`, `shared_meaning` | yes | only if the person turns sharing on; any level |
| `startup`, `repair`, `turning_toward`, `influence` | yes, labelled private | never, at any level |
| `steadiness` | yes, labelled private | never, at any level |

Reasons the four skill constructs stay private even at "high": a public "high" works as a badge, its absence then reveals "not high", and a visible reward for skill answers encourages people to inflate the same answers that feed the match meter (Section 3.2).

**D8. Sharing rules.**
- Off by default. One explicit action turns it on; it can be turned off at any time and the phrases disappear at once.
- A profile with sharing off shows no portrait section and no placeholder, so not sharing is not visible.
- After a retake, sharing goes back to off until the person has seen the new portrait and turned it on again. Deleting answers removes the portrait.
- Public phrases are never used to search, filter, sort, rank or hide profiles (Section 9).
- Public caption under the phrases: "Based on [name]'s own answers, shared by choice. A style, not a score."
- Individual answers are never shown (Section 9, Data). `docs/mission.md` promise 6 was reworded to mention the opt-in summary (founder decision, 2026-12-01).

**D9. Pilot check.** Because people can go back and change answers after seeing a reflection, log answer changes made after a reflection is shown, per construct, and report them with the gaming checks in Section 8.1.

---

## 6. Invariants

The code must satisfy all of these for all inputs, including malformed ones.

- **I1 Symmetry.** `scorePair(A, B)` deep-equals `scorePair(B, A)` exactly (bitwise for numbers).
- **I2 Range.** Every non-null construct score and every non-null overall is in [0, 1].
- **I3 No throw.** `scorePair`, `band` and `categoryWord` never throw for any **JSON-like** input. JSON-like means any value built only from:
  - primitives: `null`, `undefined`, booleans, strings, numbers (including `NaN`, `Infinity`, `-Infinity`, `-0`), BigInt and Symbol;
  - arrays;
  - plain objects (prototype `Object.prototype` or `null`) whose properties are ordinary data properties, including objects with extra or garbage keys and nested values of any JSON-like kind.

  Out of scope: objects with getters that throw (or any accessor properties), Proxies (including revoked Proxies), and objects with a tampered prototype chain. S0 and S1 can't guard against these as written, and behaviour on them is undefined. Callers must pass answers that were parsed from JSON or built as plain data.
- **I4 Identity.** If A and B answer every item identically, every `similarity` and `alignment` construct scores exactly 1.
- **I5 Determinism.** Same inputs give the same outputs, on every call.
- **I6 Weakest link.** For skill constructs, with a = levelA, b = levelB and pair score p:
  - always: min(a, b) − EPS ≤ p ≤ max(a, b) + EPS;
  - if |a − b| > EPS ("the levels differ"): p < (a + b) / 2, strictly;
  - if |a − b| ≤ EPS (the levels are equal up to floating-point error, for example equal exact fractions that computed one ulp apart): |p − (a + b) / 2| ≤ EPS, and the strict inequality is not required.
- **I7 Skill monotonicity.** Raising either person's answer on a skill item toward its keyed direction (higher value for non-reverse, lower for reverse), with all else fixed, never lowers that construct's score or the overall.
- **I8 Item bank shape.** Every item has a unique id, belongs to an existing construct, has option values that are distinct integers with minimum 0, and every construct has at least 3 items. Scenario items have values {0,1,2,3}; rating items {0,1,2,3,4}. Construct weights sum to 1 (within EPS).
- **I9 Cap.**
  - If any non-null construct score s has s + EPS < 0.5, then `overall` ≤ 0.87 and the band is never `exceptional`.
  - For every construct, S8 counts it as breaching the cap if and only if `categoryWord(s).id` is `worth_talking` (S11). This also covers `steadiness`, even though its word is never shown.
  - A construct score within EPS of 0.5 or above, such as an exact 1/2 computed as 0.49999999999999994, never triggers the cap.
- **I10 Null handling.** `overall` is null if and only if the weight of non-null constructs is < 0.6; then band id is `incomplete`. When `overall` is a number, band id is never `incomplete`.
- **I11 Band consistency.** `scorePair(A, B).band` deep-equals `band(scorePair(A, B).overall)`.
- **I12 Band monotonicity.** For numbers x ≤ y, `band(x)` is the same as or lower than `band(y)` in the order some < good < strong < very_strong < exceptional.
- **I13 Missing is not zero.** Removing a valid answer never changes how other answers are scored; a construct with fewer than 2 valid answers for either person is null, never 0.

---

## 7. Test vectors

Test tolerance: numeric outputs must match within absolute 1e-9. Exact fractions are given.

### 7.1 Answer profiles

Three reusable profiles. For `similarity` and `alignment` constructs, HIGH and LOW are just the two ends, not "good" and "bad."

| item | type | reverse | HIGH | MID | LOW |
|---|---|---|---|---|---|
| cs1 | scenario | no | 3 | 2 | 0 |
| cs2 | L | no | 4 | 2 | 0 |
| cs3 | L | yes | 0 | 2 | 4 |
| cs4 | scenario | no | 3 | 2 | 0 |
| st1 | scenario | no | 3 | 2 | 0 |
| st2 | L | yes | 0 | 2 | 4 |
| st3 | L | no | 4 | 2 | 0 |
| st4 | L | yes | 0 | 2 | 4 |
| rp1 | scenario | no | 3 | 2 | 0 |
| rp2 | L | yes | 0 | 2 | 4 |
| rp3 | L | no | 4 | 2 | 0 |
| rp4 | scenario | no | 3 | 2 | 0 |
| tt1 | scenario | no | 3 | 2 | 0 |
| tt2 | L | no | 4 | 2 | 0 |
| tt3 | L | no | 4 | 2 | 0 |
| tt4 | L | yes | 0 | 2 | 4 |
| ai1 | scenario | no | 3 | 2 | 0 |
| ai2 | L | no | 4 | 2 | 0 |
| ai3 | L | yes | 0 | 2 | 4 |
| sd1 | L | yes | 0 | 2 | 4 |
| sd2 | L | yes | 0 | 2 | 4 |
| sd3 | L | yes | 0 | 2 | 4 |
| sd4 | L | no | 4 | 2 | 0 |
| me1 | scenario | no | 3 | 2 | 0 |
| me2 | L | no | 4 | 2 | 0 |
| me3 | L | yes | 0 | 2 | 4 |
| sm1 | scenario | no | 3 | 2 | 0 |
| sm2 | scenario | no | 3 | 2 | 0 |
| sm3 | L | no | 4 | 2 | 0 |
| sm4 | scenario | no | 3 | 2 | 0 |

Item scores by S2:
- HIGH: every item scores 1.
- LOW: every item scores 0.
- MID: scenario items score 2/3; rating items score 2/4 = 1/2, reversed or not (1 − 1/2 = 1/2).

MID person levels (S3):
- conflict_style: cs1 2/3, cs2 1/2, cs3 1/2, cs4 2/3 → (4/3 + 1)/4 = **7/12**
- startup: st1 2/3, st2–st4 1/2 each → (2/3 + 3/2)/4 = (13/6)/4 = **13/24**
- repair: rp1 2/3, rp2 1/2, rp3 1/2, rp4 2/3 → **7/12**
- turning_toward: tt1 2/3, tt2–tt4 1/2 → **13/24**
- influence: ai1 2/3, ai2 1/2, ai3 1/2 → (5/3)/3 = **5/9**
- steadiness: all 1/2 → **1/2**
- meta_emotion: me1 2/3, me2 1/2, me3 1/2 → **5/9**
- shared_meaning item scores: sm1 2/3, sm2 2/3, sm3 1/2, sm4 2/3

### TV1. Identical HIGH pair

Input: A = HIGH, B = HIGH.

- Every person level is 1. Similarity: 1 − 0 = 1. Skill: 0.75·1 + 0.25·1 = 1. Alignment: each item 1 − 0 = 1.
- constructs: all eight = **1**.
- overall = 1.00 (all weights × 1). No construct < 0.5, no cap.
- **overall = 1, band = {id: "exceptional", label: "Exceptional"}**

### TV2. Opposite ends (HIGH vs LOW)

Input: A = HIGH, B = LOW.

- conflict_style: 1 − |1 − 0| = **0**
- startup, repair, turning_toward, influence, steadiness: 0.75·0 + 0.25·1 = **0.25** each
- meta_emotion: 1 − |1 − 0| = **0**
- shared_meaning: each item 1 − |1 − 0| = 0 → **0**
- overall = 0.25 × (0.15 + 0.15 + 0.15 + 0.10 + 0.15) = 0.25 × 0.70 = **0.175**
- Cap applies (constructs < 0.5) but min(0.175, 0.87) = 0.175.
- **overall = 0.175, band = {id: "some", label: "Some overlap"}**
- Symmetry: scorePair(LOW, HIGH) is identical.

### TV3. Identical MID pair

Input: A = MID, B = MID.

- conflict_style: 1 − |7/12 − 7/12| = **1**
- startup: both 13/24 → 0.75·13/24 + 0.25·13/24 = **13/24** (0.5416667)
- repair: **7/12** (0.5833333)
- turning_toward: **13/24**
- influence: **5/9** (0.5555556)
- steadiness: **1/2**
- meta_emotion: **1**
- shared_meaning: every item identical → **1**
- overall:
  - similarity and alignment: 0.10·1 + 0.05·1 + 0.15·1 = 0.30
  - startup + turning_toward: 2 × 0.15 × 13/24 = 0.1625
  - repair: 0.15 × 7/12 = 0.0875
  - influence: 0.10 × 5/9 = 1/18 = 0.0555556
  - steadiness: 0.15 × 1/2 = 0.075
  - sum = 0.30 + 0.1625 + 0.0875 + 0.075 + 1/18 = 0.625 + 1/18 = **49/72 = 0.6805556**
- No construct < 0.5 (lowest is exactly 0.5, not below), no cap.
- **overall = 49/72 ≈ 0.6805556, band = {id: "strong", label: "Strong"}**

### TV4. HIGH with MID (weakest link and style distance)

Input: A = HIGH, B = MID.

- conflict_style: 1 − |1 − 7/12| = **7/12** (0.5833333)
- startup: 0.75·13/24 + 0.25·1 = 39/96 + 24/96 = **21/32** (0.65625)
- repair: 0.75·7/12 + 0.25 = 21/48 + 12/48 = **11/16** (0.6875)
- turning_toward: **21/32**
- influence: 0.75·5/9 + 0.25 = 15/36 + 9/36 = **2/3**
- steadiness: 0.75·1/2 + 0.25 = **5/8** (0.625)
- meta_emotion: 1 − |1 − 5/9| = **5/9**
- shared_meaning: sm1 1 − 1/3 = 2/3; sm2 2/3; sm3 1 − 1/2 = 1/2; sm4 2/3 → (2 + 1/2)/4 = **5/8**
- overall:
  - conflict_style 0.10 × 7/12 = 7/120 and influence 0.10 × 2/3 = 8/120 → together 0.125
  - startup + turning_toward 2 × 0.15 × 21/32 = 0.196875; repair 0.15 × 11/16 = 0.103125 → together 0.3
  - steadiness + shared_meaning 2 × 0.15 × 5/8 = 0.1875
  - meta_emotion 0.05 × 5/9 = 1/36 = 0.0277778
  - sum = 0.125 + 0.3 + 0.1875 + 1/36 = 0.6125 + 1/36 = **461/720 = 0.6402778**
- No construct < 0.5, no cap.
- **overall = 461/720 ≈ 0.6402778, band = {id: "strong", label: "Strong"}**
- Note: this is lower than TV3 (49/72). Two moderately skilled people who are alike outscore a strong person paired with a moderate one, because style distance costs points. This is intended.
- Symmetry check (I1): scorePair(MID, HIGH) returns identical values.

### TV5. Opposite conflict styles, strong everywhere else (cap)

Input: A = HIGH except cs1 = 0, cs2 = 0, cs3 = 4, cs4 = 0. B = HIGH.

- A's conflict_style level: item scores 0, 0, 1 − 4/4 = 0, 0 → 0. B's: 1.
- conflict_style: 1 − |0 − 1| = **0**
- all other seven constructs: **1**
- overall before cap: 1.00 − 0.10 = 0.90
- conflict_style 0 < 0.5, so cap: min(0.90, 0.87) = **0.87**
- **overall = 0.87, band = {id: "very_strong", label: "Very strong"}** (without S8 this pair would have been Exceptional)

### TV6. Missing, invalid and unknown answers

Input: A = HIGH, but with cs1, cs2, cs3 omitted; st1 = 7 (not an option); st2 = "0" (a string); plus an extra key `"zz9": 3`. B = MID.

- A's conflict_style: only cs4 valid → 1 < MIN_ITEMS → null. conflict_style = **null**.
- A's startup: st1 invalid, st2 invalid, st3 = 4 → 1, st4 = 0 (reverse) → 1 → level 1 (2 valid answers, enough). startup = 0.75·13/24 + 0.25·1 = **21/32**.
- `zz9` ignored.
- Other constructs as in TV4: repair **11/16**, turning_toward **21/32**, influence **2/3**, steadiness **5/8**, meta_emotion **5/9**, shared_meaning **5/8**.
- Available weight W = 1.00 − 0.10 = 0.90 ≥ 0.6.
- Weighted sum = 461/720 − 7/120 = 461/720 − 42/720 = 419/720.
- overall = (419/720) / 0.9 = **419/648 ≈ 0.6466049**
- No construct < 0.5 (null is skipped), no cap.
- **constructs.conflict_style = null, overall = 419/648 ≈ 0.6466049, band = {id: "strong", label: "Strong"}**

### TV7. Empty and malformed input

Inputs (each case separately), with B = HIGH:
- (a) A = `{}`
- (b) A = `null`
- (c) A = `[]`
- (d) A = `"hello"`

For every case: every construct = **null**, W = 0 < 0.6, **overall = null, band = {id: "incomplete", label: "Not enough answers yet"}**. No exception thrown. Same result with A and B swapped, and for scorePair(undefined, undefined).

### TV8. Alignment needs answers from both people on the same items

Input: A = HIGH but with sm1, sm2, sm3 omitted. B = HIGH.

- shared_meaning: items valid for both = sm4 only → 1 < 2 → **null**
- all other seven constructs: **1**
- W = 1.00 − 0.15 = 0.85. overall = 0.85 / 0.85 = **1**
- **overall = 1, band = {id: "exceptional", label: "Exceptional"}**

### TV9. Too little answered for an overall

Input: A answers only st1–st4, rp1–rp4 and tt1–tt4, at HIGH values. B = HIGH.

- startup = repair = turning_toward = **1**; the other five constructs = **null**.
- W = 0.15 × 3 = 0.45 < 0.6 → **overall = null, band = {id: "incomplete", label: "Not enough answers yet"}**
- Construct scores that could be computed are still returned.

### TV10. `band()` boundaries

| input | expected id |
|---|---|
| 1 | exceptional |
| 0.88 | exceptional |
| 0.8799 | very_strong |
| 0.87 | very_strong |
| 0.75 | very_strong |
| 0.7499 | strong |
| 0.62 | strong |
| 0.6199 | good |
| 0.48 | good |
| 0.4799 | some |
| 0 | some |
| 1.5 | exceptional (clamped) |
| -0.2 | some (clamped) |
| null | incomplete |
| undefined | incomplete |
| NaN | incomplete |
| Infinity | incomplete |
| "0.9" | incomplete |

Labels: exceptional "Exceptional", very_strong "Very strong", strong "Strong", good "Good", some "Some overlap", incomplete "Not enough answers yet".

### TV11. Reverse scoring on one item

Input: A = MID except sd1 = 0. B = MID except sd1 = 4.

- A's steadiness: sd1 reverse, 0 → 1 − 0 = 1; sd2, sd3, sd4 = 1/2 → (1 + 1.5)/4 = 5/8.
- B's steadiness: sd1 = 4 → 1 − 1 = 0; others 1/2 → 1.5/4 = 3/8.
- steadiness = 0.75 × 3/8 + 0.25 × 5/8 = 9/32 + 5/32 = **14/32 = 7/16 = 0.4375**
- All other constructs as TV3 (identical MID answers).
- overall = 49/72 − 0.15 × 1/2 + 0.15 × 7/16 = 49/72 − 0.075 + 0.065625 = 49/72 − 0.009375 = 0.6805556 − 0.009375 = **0.6711806** (exact: 49/72 − 3/320 = 1960/2880 − 27/2880 = **1933/2880**)
- steadiness 0.4375 < 0.5 → cap: min(0.6711806, 0.87) = 0.6711806 (no effect)
- **overall = 1933/2880 ≈ 0.6711806, band = {id: "strong", label: "Strong"}**

---

## 8. Validation plan

Nothing in this spec is validated for Reach's use yet. This plan is how we find out.

### 8.1 Pilot psychometrics (before or alongside launch)

- Sample: at least 500 single adults recruited outside the app, diverse by age, gender, sexual orientation and culture.
- Add for the pilot only: Mini-IPIP (public domain), the 3 candor items, completion time, straight-lining flag, and ECR-R if Fraley grants commercial permission (Section 10).
- Check per construct: internal consistency (target omega ≥ 0.70; accept ≥ 0.60 for 3 to 4 item scales in v1, and rewrite the weakest item otherwise); item-total correlations; confirmatory factor analysis of the 8-factor model; 2-week test-retest (target r ≥ 0.70).
- Convergent validity: `steadiness` should correlate negatively with Mini-IPIP Neuroticism and with ECR-R anxiety and avoidance; `startup` and `repair` should correlate with Agreeableness.
- Gaming: share of people at the ceiling on each skill construct; correlation of skill scores with candor items. If more than 25% are at ceiling on a construct, rewrite items to be harder to endorse.
- Measurement invariance across gender, sexual orientation and language before comparing groups.
- Reset band cut-points to the percentiles in Section 5.1 using random pairings from the pilot.

### 8.2 Existing-couples study (the key test)

- Sample: about 300 established couples, each partner completes the quiz separately, plus the CSI-4 (with permission confirmed) at baseline and at 6 months.
- Question 1: does `overall` correlate with both partners' satisfaction at baseline and predict it at 6 months?
- Question 2, the one that matters: **does the pair score add anything beyond the two individuals' scores?** Compare a model using each person's own levels (actor and partner effects) with one that adds the pair terms (similarity, alignment, the weakest-link combination). Joel et al. (2020) suggest the pair terms may add little. If so, we say so and simplify.
- Compare S6 against alternatives (simple mean, minimum, product) and fit weights from data, with cross-validation (train on half, test on the other half; Heyman and Slep, 2001, is the cautionary tale).
- Caveat: established couples are not strangers. Satisfied couples may answer differently because they are satisfied (Lavner, Karney and Bradbury, 2016).
- Preregister hypotheses and analysis before collecting data.

### 8.3 In-app holdout

- Randomly assign a small share of new users (for example 10%) to see a meter driven by a scrambled score (randomly permuted across their potential matches) instead of the real one, disclosed in the terms as product testing. Alternatively, show no meter to the holdout group.
- Compare real versus holdout on outcomes. If the real meter performs no better, the meter is decoration and the copy must say so or it should be removed.
- Ethics review of this design before launch (Section 9).

### 8.4 Outcome metrics

- Short term: likes that turn into conversations; reply rate; conversation length.
- Medium term: dates reported (in-app prompt); still talking at 30 days.
- Long term: in a relationship at 3 and 6 months (opt-in survey on leaving the app); CSI-4 for users who leave because they found someone.
- Guardrails: no group (gender, orientation, age band, language) systematically gets lower bands; complaint rate about the meter.

---

## 9. Ethics and limits

**Fairness.**
- `steadiness` will on average give lower scores to people with anxiety, depression or insecure attachment, who will then get lower bands with everyone. Mitigations in v1: modest weight (0.15), never shown to the other person (Section 5.2), and the score must **not** be used to rank, hide or filter profiles in v1. It is shown, nothing more. Revisit after the couples study: if steadiness adds no pair-specific prediction, consider dropping it from the pair score.
- Most of the underlying research sampled married, heterosexual, often white American couples. Gottman's lab did study gay and lesbian couples and reported broadly similar conflict processes (Gottman, Levenson et al., 2003), but invariance must be checked in our own data.
- Conflict expression norms differ across cultures. A "volatile" or "avoiding" answer may mean different things in different places. Check invariance before launching in new languages.
- `influence` generalizes a finding about husbands to everyone; monitor for gender differences.

**People the model doesn't fit.** Users with no relationship history, neurodivergent users who process bids or conflict differently, people in non-monogamous arrangements, and people recovering from abusive relationships (for whom "accepting influence" or "making the first move to reconnect" can be the wrong advice). The quiz intro tells users there are no right answers; the meter copy says it is a conversation starter. Add a support link for anyone whose answers suggest fear of a partner (to be designed with a safety specialist; not in v1 scoring).

**Data.** Quiz answers are sensitive. Store them as personal data, never show raw answers to other users, and let users retake or delete them.

**Never claim:**
- that the score predicts relationship success, satisfaction or divorce
- any number, percentage or ranking of compatibility
- that the method is "proven," "scientific matching," or validated, until Section 8 results support a specific, narrower claim
- any affiliation with or endorsement by the Gottman Institute or the Gottmans; Reach may say its questions "draw on" their published research
- that a "Some overlap" result means a relationship won't work

---

## 10. Established instruments

Reach's v1 items are Reach's own wording, so no license is needed for them. The table below covers instruments for validation now and possible adoption later. Item text from copyrighted instruments must not be copied into the app without written permission.

| Instrument | What it measures | Items | Evidence | License and commercial use | Suits strangers? | Recommendation |
|---|---|---|---|---|---|---|
| **IPIP** (International Personality Item Pool), Goldberg et al., 2006 | Thousands of personality items and scales | varies | Large literature; IPIP scales built to parallel commercial inventories | **Public domain.** The official site says the items and scales can be copied, edited, translated or used "for any purpose without asking permission" and without fee (ipip.ori.org). Commercial use: yes. | Yes | **Adopt now** as the source for any personality items we add |
| **Mini-IPIP**, Donnellan, Oswald, Baird and Lucas, 2006 | Big Five (Neuroticism is the relevant scale) | 20 (4 per trait) | Five studies; acceptable internal consistency; test-retest close to the 50-item parent; convergent, discriminant and criterion validity comparable to other Big Five measures (from the abstract) | **Public domain** (IPIP items). Commercial use: yes. | Yes | **Adopt now**: use in the pilot for convergent validity; consider swapping its 4 Neuroticism items in for sd1 and sd4 if they outperform ours |
| **ECR-R** (Experiences in Close Relationships-Revised), Fraley, Waller and Brennan, 2000 | Attachment anxiety and avoidance | 36 (18 + 18) | Internal consistency typically .90 or higher (Fraley's lab page); IRT-based development | Free for **non-commercial** research without contacting the authors. Fraley's page states the scales may not be used for commercial purposes without permission. **Commercial: requires permission, contact R. Chris Fraley (University of Illinois).** | Yes (general romantic attachment) | **Later**: request permission for the pilot; too long for onboarding |
| **ECR-RS**, Fraley, Heffernan, Vicary and Brumbaugh, 2011 | Attachment across relationships, with a general version | 9 per target | 30-day test-retest about .65 for the romantic domain, about .80 for parents (Fraley's lab page) | No license stated on the authors' page. **License unclear: contact R. Chris Fraley.** | Yes (global version) | **Later**: the best candidate to replace sd2 and sd3 if permission is granted, because it is short |
| **ECR-S**, Wei, Russell, Mallinckrodt and Vogel, 2007 | Attachment anxiety and avoidance | 12 (6 + 6) | Alphas .78 (anxiety) and .84 (avoidance) in 851 undergraduates; 4-week test-retest .80 and .83; later work questions its factor structure | Listed as **copyrighted; permission from Taylor & Francis** (publisher of *Journal of Personality Assessment*), per Carnegie Mellon's measures listing. Commercial: requires permission. | Yes | **Not recommended**: ECR-RS is shorter and less encumbered |
| **CSI** (Couples Satisfaction Index), Funk and Rogge, 2007 | Relationship satisfaction | 32, 16 or 4 | Developed with IRT from 5,315 participants (per a secondary summary); more precise than the older MAT and DAS | A developer permission form (seen only in a third-party copy) says the scales are free for research and clinical use. **Commercial use unclear: contact Ronald Rogge (University of Rochester).** | No (existing couples only) | **Later**: outcome measure for the couples study (8.2) and for users who leave in a relationship, once permission is confirmed |
| **Gottman Relationship Checkup**, Gottman Institute | Gottman Method areas (friendship, conflict, shared meaning, and more) | long, multi-part | Clinical tool; no independent psychometric publication verified | Proprietary. The Institute describes it as a tool for clinicians working with couples, with paid assessments. Not available for app use. | No (couples in therapy) | **Do not use** |
| **CRSI** (Conflict Resolution Styles Inventory), Kurdek, 1994 | Conflict engagement, positive problem solving, withdrawal, compliance | unverified | Used with gay, lesbian and heterosexual couples (Kurdek, 1994) | **License unclear**; author deceased; contact the publisher of *Journal of Marriage and Family* (Wiley) | Partly | **Later**: reference only, for designing `conflict_style` and `repair` items |
| **ERQ** (Emotion Regulation Questionnaire), Gross and John, 2003 | Cognitive reappraisal and expressive suppression | unverified | Widely used | Conflicting information: some sources call it public domain, others say the items are the authors' copyright, and it appears on a Stanford technology-licensing listing. **License unclear: contact Stanford's Office of Technology Licensing or James Gross.** | Yes | **Later**, only if `meta_emotion` survives the pilot |

**Summary recommendation.** Adopt now: IPIP and Mini-IPIP (public domain) for the pilot and any personality items. Request permission now, for use later: ECR-RS (short attachment measure) and CSI-4 (outcome measure for validation). Do not use: the Gottman Relationship Checkup.

---

## 11. References

All checked against publisher, PubMed, Crossref or author pages on 2026-11-30 unless marked.

- Busby, D. M., and Holman, T. B. (2009). Perceived match or mismatch on the Gottman conflict styles: Associations with relationship outcome variables. *Family Process, 48*(4), 531–545. https://doi.org/10.1111/j.1545-5300.2009.01300.x
- Donnellan, M. B., Oswald, F. L., Baird, B. M., and Lucas, R. E. (2006). The Mini-IPIP scales: Tiny-yet-effective measures of the Big Five factors of personality. *Psychological Assessment, 18*(2), 192–203. https://doi.org/10.1037/1040-3590.18.2.192
- Driver, J. L., and Gottman, J. M. (2004). Daily marital interactions and positive affect during marital conflict among newlywed couples. *Family Process, 43*(3), 301–314. https://doi.org/10.1111/j.1545-5300.2004.00024.x
- Eastwick, P. W., Luchies, L. B., Finkel, E. J., and Hunt, L. L. (2014). The predictive validity of ideal partner preferences: A review and meta-analysis. *Psychological Bulletin, 140*(3), 623–665. https://doi.org/10.1037/a0032432
- Finkel, E. J., Eastwick, P. W., Karney, B. R., Reis, H. T., and Sprecher, S. (2012). Online dating: A critical analysis from the perspective of psychological science. *Psychological Science in the Public Interest, 13*(1), 3–66. https://doi.org/10.1177/1529100612436522 . Bibliographic details verified through PubMed, Crossref and the DOI. PubMed has no abstract, the publisher's page blocked access, and the author-hosted PDF could not be text-extracted, so the Section 1.2 wording comes from the publisher's summaries below, not from the paper's own text.
  - Association for Psychological Science. (2012a). Online dating: A critical analysis from the perspective of psychological science [Report summary]. https://www.psychologicalscience.org/publications/journals/pspi/online-dating.html
  - Association for Psychological Science. (2012b, February 6). Grading the online dating industry [Press release; includes the interview quote from Eli Finkel]. https://www.psychologicalscience.org/news/releases/grading-the-online-dating-industry.html
- Fraley, R. C., Heffernan, M. E., Vicary, A. M., and Brumbaugh, C. C. (2011). The Experiences in Close Relationships-Relationship Structures questionnaire: A method for assessing attachment orientations across relationships. *Psychological Assessment, 23*, 615–625. DOI not verified; author page: https://labs.psychology.illinois.edu/~rcfraley/measures/relstructures.htm
- Fraley, R. C., Waller, N. G., and Brennan, K. A. (2000). An item response theory analysis of self-report measures of adult attachment. *Journal of Personality and Social Psychology, 78*(2), 350–365. https://doi.org/10.1037/0022-3514.78.2.350 . Terms of use: https://labs.psychology.illinois.edu/~rcfraley/measures/ecrr.htm
- Funk, J. L., and Rogge, R. D. (2007). Testing the ruler with item response theory: Increasing precision of measurement for relationship satisfaction with the Couples Satisfaction Index. *Journal of Family Psychology, 21*(4), 572–583. https://doi.org/10.1037/0893-3200.21.4.572
- Goldberg, L. R., Johnson, J. A., Eber, H. W., Hogan, R., Ashton, M. C., Cloninger, C. R., et al. (2006). The International Personality Item Pool and the future of public-domain personality measures. *Journal of Research in Personality, 40*(1), 84–96. https://doi.org/10.1016/j.jrp.2005.08.007 . License statement: https://ipip.ori.org/ (The seventh author was not confirmed; verify before external publication.)
- Gottman, J. M. (1993). The roles of conflict engagement, escalation, and avoidance in marital interaction: A longitudinal view of five types of couples. *Journal of Consulting and Clinical Psychology, 61*(1), 6–15. https://doi.org/10.1037/0022-006X.61.1.6
- Gottman, J. M., Coan, J., Carrère, S., and Swanson, C. (1998). Predicting marital happiness and stability from newlywed interactions. *Journal of Marriage and the Family, 60*(1), 5–22. https://doi.org/10.2307/353438
- Gottman, J. M., Katz, L. F., and Hooven, C. (1996). Parental meta-emotion philosophy and the emotional life of families: Theoretical models and preliminary data. *Journal of Family Psychology, 10*(3), 243–268. https://doi.org/10.1037/0893-3200.10.3.243
- Gottman, J. M., and Levenson, R. W. (1992). Marital processes predictive of later dissolution: Behavior, physiology, and health. *Journal of Personality and Social Psychology, 63*(2), 221–233. https://doi.org/10.1037/0022-3514.63.2.221
- Gottman, J. M., Levenson, R. W., Swanson, C., Swanson, K., Tyson, R., and Yoshimoto, D. (2003). Observing gay, lesbian and heterosexual couples' relationships: Mathematical modeling of conflict interaction. *Journal of Homosexuality, 45*(1), 65–91. https://doi.org/10.1300/J082v45n01_04
- Gottman, J. M., and Silver, N. (1999). *The seven principles for making marriage work.* New York: Crown Publishers. ISBN 0-609-60104-0.
- Gross, J. J., and John, O. P. (2003). Individual differences in two emotion regulation processes. *Journal of Personality and Social Psychology, 85*, 348–362. Journal, volume and pages from the authors' hosted copy; **DOI unverified**.
- Heyman, R. E., and Slep, A. M. S. (2001). The hazards of predicting divorce without crossvalidation. *Journal of Marriage and Family, 63*(2), 473–479. https://doi.org/10.1111/j.1741-3737.2001.00473.x
- Joel, S., Eastwick, P. W., and Finkel, E. J. (2017). Is romantic desire predictable? Machine learning applied to initial romantic attraction. *Psychological Science, 28*(10), 1478–1489. https://doi.org/10.1177/0956797617714580
- Joel, S., Eastwick, P. W., Allison, C. J., et al. (2020). Machine learning uncovers the most robust self-report predictors of relationship quality across 43 longitudinal couples studies. *Proceedings of the National Academy of Sciences, 117*(32), 19061–19071. https://doi.org/10.1073/pnas.1917036117 (Author list after Joel and Eastwick not individually verified; 86 authors.)
- Karney, B. R., and Bradbury, T. N. (1995). The longitudinal course of marital quality and stability: A review of theory, method, and research. *Psychological Bulletin, 118*(1), 3–34. https://doi.org/10.1037/0033-2909.118.1.3
- Kurdek, L. A. (1994). Conflict resolution styles in gay, lesbian, heterosexual nonparent, and heterosexual parent couples. *Journal of Marriage and the Family, 56*, 705–722. https://doi.org/10.2307/352880 (DOI seen on an aggregator only.)
- Lavner, J. A., Karney, B. R., and Bradbury, T. N. (2016). Does couples' communication predict marital satisfaction, or does marital satisfaction predict communication? *Journal of Marriage and Family, 78*(3), 680–694. https://doi.org/10.1111/jomf.12301
- Le, B., Dove, N. L., Agnew, C. R., Korn, M. S., and Mutso, A. A. (2010). Predicting nonmarital romantic relationship dissolution: A meta-analytic synthesis. *Personal Relationships, 17*(3), 377–390. https://doi.org/10.1111/j.1475-6811.2010.01285.x (Background reading for Section 8 outcomes; not cited above.)
- Malouff, J. M., Thorsteinsson, E. B., Schutte, N. S., Bhullar, N., and Rooke, S. E. (2010). The Five-Factor Model of personality and relationship satisfaction of intimate partners: A meta-analysis. *Journal of Research in Personality, 44*(1), 124–127. https://doi.org/10.1016/j.jrp.2009.09.004
- Montoya, R. M., Horton, R. S., and Kirchner, J. (2008). Is actual similarity necessary for attraction? A meta-analysis of actual and perceived similarity. *Journal of Social and Personal Relationships, 25*(6), 889–922. https://doi.org/10.1177/0265407508096700
- Wei, M., Russell, D. W., Mallinckrodt, B., and Vogel, D. L. (2007). The Experiences in Close Relationship Scale (ECR)-Short Form: Reliability, validity, and factor structure. *Journal of Personality Assessment, 88*(2), 187–204. https://doi.org/10.1080/00223890701268041

**Claims I could not fully verify** (kept out of the body or flagged above): the CSI's commercial-use terms; the ECR-RS and CRSI license terms; the ERQ's license and DOI; the CRSI and ERQ item counts; the full author lists for Goldberg et al. (2006) and Joel et al. (2020); the DOI for Fraley et al. (2011). The popular figures about "turning toward" percentages in couples who stayed together versus divorced were deliberately left out because I did not verify a primary source.
