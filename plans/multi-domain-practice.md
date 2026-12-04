# Multi-domain practice plan

Implement [multi-domain practice](../specs/multi-domain-practice.md) by publishing the additional bank as domain-indexed sets alongside the existing Domain 3 manifest output. Verify counts, objective isolation, references, and stable IDs with the publication tests.

Import the 60-question revision into the same publication inputs. Match existing questions by domain and stem to retain their IDs, assign unused IDs to the additions, and extend the Domain 3 manifest. Keep the earlier Domain 3 authoring questions in source. Derive the home page total from the published catalog.

Connect practice launch links, rendering, and answer handling to the selected domain. Verify links in navigation tests and exercise domain switching, feedback, results, and the Domain 3 inbox in the desktop browser. Run the site tests and static build.

Let the active question panel use the shared page width. Check the long Domain 5 question on desktop and at a narrow viewport, including answer feedback and the next question.

Render documentation links in the shared feedback renderer using the existing Docs lines. Test multiple URLs in feedback and review, then verify that opening a link preserves the quiz and long links wrap on mobile.

Combine authored links and optional objective documentation in one shared list. Check duplicate links, empty sections, both answer outcomes and the separate guide citation.

Keep each Exam tip on its own explanation line. Render it in shared feedback for both outcomes and review. Check all published questions for one tip each and verify wrapping on a narrow screen.
