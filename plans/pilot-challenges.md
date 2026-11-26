# Free challenges implementation plan

The [feature spec](../specs/pilot-challenges.md) defines the checks for the three manually authored free challenges. The local site publishes Leo’s instruction-scope case and [Elena’s CI review](buried-review.md) in Domain 3. The remaining release slot is open.

| Order | Work item | Prerequisites |
| --- | --- | --- |
| P05 | Approve the briefs, domain assignments, case content and objective references | D15 |
| P06–P07 | Manually author and review the selected content, reusing approved demo material | P05 |
| P08–P09 | Deferred additional cases | Outside free release |
| P10 | Check domain access and unavailable paid challenges | P06–P07 |
| P11 | Verify completion, Archive replay and reload | P10 |

Use the existing scenario engine. Validate stable IDs and domain references. Play each published case from its domain, check its direct link, and verify paid cases cannot be opened by direct link. Verify question-only domain behavior with a practice bank and no assigned cases.

Follow the [project verification workflow](../AGENTS.md) for each change.
