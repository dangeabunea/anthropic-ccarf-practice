# Landing page and site information

Following the [study requirements](../game/Requirements.md), the home page sells
the free practice to first-time CCAR-F candidates who want realistic,
judgment-based preparation. The home page leads with student benefit. The
author tells his story on the [About me page](about-me.md).

## Scope

1. **Hero.** An eyebrow says the practice is unofficial and not affiliated with
   Anthropic. The headline and subheadline state the benefit: practice the
   decisions the exam tests, with no giveaway answers and hands-on challenges.
   Two equally visible main actions: **Play a challenge** (challenge inbox) and
   **Try practice questions** (Domain 3 practice). A single line under them
   states: free, no account, runs in the browser, reasoning after every answer.
2. **Domain picker.** All five domains open from the home page, alongside the
   exam overview link. It states the real coverage: practice questions in every
   domain and challenges in Domain 3, with more coming.
3. **Why practice here.** Three benefit cards: no giveaway answers, real
   situations instead of trivia, and learning from every answer. Each card
   describes what the student does and ends with a **You get:** line stating
   the outcome. Every statement must match the published content.
   Each card opens with one large retro illustration above the heading. A
   selected answer alternates between an incorrect choice and a correct one.
   A terminal types and erases `claude`. A lightbulb warms up and sends out
   short rays as the explanation clicks.
4. **Try one now.** A practice invitation and a challenge invitation sit side by
   side on desktop and stack on mobile. The practice invitation describes the
   scenario-based questions, feedback after every answer, and scores by exam
   objective. Its primary action starts Domain 3 practice. The team invitation
   draws on published cases to give learners a sense of what they’ll investigate.
   It introduces the published cast and Owen, the PM, by portrait, name, role,
   and a short bio.
   Leo is a software engineer learning to use AI in his daily work.
   **Play a challenge** opens the Domain 3 challenge inbox, where learners choose
   an individual case.
5. **Footer disclosure.** The shared footer gives Dan Geabunea’s 2026 copyright,
   identifies the questions as original practice material, discloses the site’s
   independence, and attributes the Claude and Anthropic trademarks.

The current release defers the Hero’s Expansion Pack. The CCAR-F overview
introduces the exam and directs learners to the five domain pages.

## Acceptance criteria

- Home shows the unofficial label in the hero and does not name the author.
- Home links to `#challenges` and `#practice` as main actions, plus all five
  domains and `#exam`. Individual cases are selected from the inbox.
- Home does not mention the Expansion Pack, its price, or its features.
- Home makes no unverifiable claims: no pass rates, learner counts, time
  estimates, saved-progress promises, or "harder than the real exam".
- The footer disclosure states independence and that questions are not real exam
  questions.
- Desktop and narrow layouts keep both main actions visible without scrolling
  past the hero.
- The three illustrated cards share a row on desktop and stack on narrow
  screens. Their artwork is decorative. With reduced motion enabled, each
  illustration holds its completed state.

## Open questions

- Whether to embed a playable question in the hero (a new mechanic, deferred).

See the [implementation plan](../plans/landing-page.md).
