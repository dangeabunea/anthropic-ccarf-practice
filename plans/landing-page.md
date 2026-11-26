# Landing page and site information

Implements the [landing page spec](../specs/landing-page.md). Copy direction
comes from a 2026-11-25 review of certification and gamified-learning landing
pages: one clear benefit headline, specific action labels, no-friction facts
under the actions, a plain unofficial label, and no invented proof.

## Gaps in the current code

- The hero leads with the author's story and name rather than a student benefit.
- The hero has no direct action buttons; the main actions sit lower on the page.
- The Expansion Pack competes with the free content on the home page.
- The domain picker claims "10 free questions per domain" without mentioning
  where challenges are available.
- The footer disclosure does not say that the questions are not real exam
  questions.

## Changes

- `site/src/navigation.ts`: rewrite `homePage` (hero, benefit cards, previews);
  drop the Expansion Pack from home only.
- `site/src/site.ts`: expand the disclosure.
- `site/styles.css`: hero action row, facts line, benefit cards.
- Publish three animated pixel illustrations for the benefits. Hold the
  checked answer, typed command, and illuminated bulb as their stills.
- Include the published challenge cast and the additional teammates named by
  the manifest’s optional `featuredCharacterIds` in the introduction. Carry the
  character registry’s role and short `intro` through the static build, display
  them beside the corresponding portrait. Describe the available challenges in
  the invitation and direct learners to the inbox to pick a case.

## Verification

| Criterion | Check |
| --- | --- |
| Unofficial label, no author name | `navigation.test.mjs` |
| Main actions, domain, and overview links | `navigation.test.mjs` |
| No Expansion Pack on home | `navigation.test.mjs` |
| No unverifiable claims | `navigation.test.mjs` (pattern check) |
| Disclosure wording | `site.ts` test |
| Layout on desktop and narrow screens | Browser check at 1280px and 390px |
| Benefit illustrations | Check image order and empty alt text in the navigation test. Inspect the motion cycle, reduced-motion stills, and card layout in the browser. |
| Team invitation | Test cast, roles, inbox action, empty state, and that case links are absent from the homepage. Check the card layout and open the inbox from the homepage. |
