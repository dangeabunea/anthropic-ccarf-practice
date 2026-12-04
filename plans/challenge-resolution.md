# Challenge resolution

Follow the [resolution spec](../specs/challenge-resolution.md). The current renderer mixes graded feedback and resolution copy and lets each case place the outcome independently. Both live completion and Archive already use the same rendering function.

```text
catalog.endingArtwork → authored sheet and panel coordinates keyed by scenario ID
scenario.steps[type=resolution].sections[]
  outcome → shared completion banner and outcome sentence
  evidence sections → Evidence
  text and explanation excerpts → Why it worked
  mistake-review and references → shared labeled groups
```

1. Publish the supplied artwork and validate its panel references.
2. Use the shared renderer for the banner, outcome, and debrief order, including Archive.
3. Keep the primary proof prominent and use existing disclosures for the longer authored excerpts.
4. Run all published routes through completion and Archive. Inspect the illustration crop, heading focus, and reading order on desktop and a narrow viewport.
