# M1 – Software Test Plan (English adaptation)

**Course:** Software Testing · **Milestone:** M1 – Test planning
**System:** Gaming Center Booking System
**Source:** English adaptation of `M1 – خطة الاختبار (Test Plan).docx`

## 1. Introduction and purpose

This document defines the testing approach for the Gaming Center Booking System: scope, objectives, resources, schedule, risks, entry and exit criteria, and deliverables. It is linked to the [SRS](../srs.md) so every test case can be traced to a requirement.

## 2. System under test

A web application built with React, Node.js/Express and SQLite. Test items:

- Booking conflict detection logic.
- Pricing and discount logic.
- Booking creation and cancellation operations.
- REST API endpoints.
- User interface and admin panel (main happy paths).

## 3. Test objectives

1. Verify that business rules (conflict, pricing, discount) behave as specified.
2. Detect defects early at boundaries (back-to-back bookings, exactly two hours).
3. Confirm main paths work from the UI through the API to the database.
4. Measure code coverage of the booking and pricing logic and improve it over time.
5. Document discovered defects in a consistent format.

## 4. Scope

### In scope

- Unit tests for conflict detection, interval validation and pricing.
- Integration tests of API endpoints with a separate in-memory SQLite database.
- End-to-end (E2E) tests of the booking and cancellation journeys in a browser.
- Limited manual exploratory testing of the interface.
- Coverage measurement with Vitest v8.

### Out of scope

- Performance and high-load testing.
- Advanced security testing.
- Compatibility with legacy browsers and mobile devices.

## 5. Test levels and techniques

| Level | What is tested | Tool |
| --- | --- | --- |
| Unit | Conflict, interval and pricing functions | Vitest |
| Integration | API endpoints with database | Supertest + Vitest |
| System (E2E) | Booking and cancellation from the browser | Playwright |
| Coverage | Percentage of code exercised | Vitest Coverage (v8) |
| Manual exploratory | UI and unexpected states | Browser + defect log |

Test design techniques: boundary-value analysis (1h / 2h / 4h, adjacent intervals), equivalence partitioning (available vs. maintenance devices), state transition testing (confirmed → cancelled) and negative testing (invalid durations, unknown ids).

## 6. Planned test cases

The full set is in [test-cases.md](test-cases.md). Summary from the original plan:

| ID | Description | Input | Expected result |
| --- | --- | --- | --- |
| TC-01 | Book an available device | Available device, 1 hour | Booking created, device state shown |
| TC-02 | Book an already booked slot | Overlapping interval | Rejected with error message |
| TC-03 | Booking starts exactly when another ends | Adjacent boundaries | Accepted, no conflict |
| TC-04 | One-hour price | 1 hour | Base rate, no discount |
| TC-05 | Exactly two hours | 2 hours | Discount applied |
| TC-06 | Cancel an existing booking | Valid booking id | Cancelled and device available again |
| TC-07 | Book a device under maintenance | Maintenance device | Rejected |
| TC-08 | Zero or negative duration | Invalid duration | Rejected with error message |

## 7. Resources and environment

- **Human resources:** team members per §12.
- **Tools:** Vitest, Supertest, Playwright, GitHub Actions, Word for the plan and Excel/this Markdown file for case tracking.
- **Test environment:** local Windows machine with Node.js 22.5+, dedicated in-memory SQLite databases for both integration and E2E runs, so real data is never modified and each run starts clean.

## 8. Schedule

| Activity | Output | Period |
| --- | --- | --- |
| Test planning | This plan | M1 |
| Test case design | Test case table | Next milestone |
| Unit and integration test implementation | Test files in repository | Per course schedule |
| E2E and manual exploratory testing | Result reports | Per course schedule |
| Coverage and defect reports | Final report | Final milestone |

## 9. Risks and mitigation

| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| System not ready at test time | Medium | Test the standalone business logic first. |
| Unclear requirements | Medium | Link every test case to the SRS. |
| Tight deadline | High | Prioritise tests by severity. |
| Unstable E2E tests | Medium | Fixed test data and a separate database. |
| Uneven team contribution | Medium | Clear task assignment and weekly follow-up. |

## 10. Entry and exit criteria

### Entry criteria

1. This plan is approved by the instructor.
2. A stable locally runnable build of the system is available.
3. System requirements are written (an initial SRS is sufficient).
4. The test environment and tools are prepared.

### Exit criteria

1. 100% of high-priority test cases executed.
2. Line coverage of booking and pricing logic ≥ 80%.
3. No open critical defects.
4. Every discovered defect is documented in the defect report.

## 11. Deliverables

- This test plan.
- Test case table ([test-cases.md](test-cases.md)).
- Automated test files in the repository.
- Coverage report (`coverage/`).
- Defect report (issue tracker or `docs/testing/defect-report.md` when defects are found).

## 12. Team responsibilities (template)

| Member | Role | Tasks |
| --- | --- | --- |
| [Name 1] | Test lead | Planning, environment setup, final report |
| [Name 2] | Unit tester | Booking and pricing tests |
| [Name 3] | Integration tester | API tests |
| [Name 4] | E2E tester | UI journeys and defect reports |

## 13. Relation to other documents

- Requirements: [SRS](../srs.md), especially FR-03 to FR-11 and the traceability matrix.
- Design: [SDD](../design/sdd.md), especially §3.3–§3.6.
- API contract: [OpenAPI](../api/openapi.yaml).
