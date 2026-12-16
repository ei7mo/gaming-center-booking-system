# M1 – Documentation Plan and Gap Analysis (English adaptation)

**Course:** Software Documentation · **Milestone:** M1 · **Due:** 24 November 2026
**System:** Gaming Center Booking System

This is the English version of the submitted M1 planning document. The original Arabic file is `M1 – خطة التوثيق وتحليل الفجوة.docx`.

## 1. Purpose

Identify the system to be documented, inventory the documentation that exists and what is missing, choose a reference standard, and define the plan for producing the required documents.

## 2. Selected system

A web application that lets users view available gaming-center devices, reserve one for a defined period, prevents conflicting reservations, calculates the price by duration (with long-session discounts), cancels reservations, and gives an administrator a simple panel for viewing bookings and changing device status.

Rationale: small and clear scope; real business rules (conflict, pricing, discount); reusable for the Software Testing and Software Architecture courses.

Current state at M1: planning and initial design; the code is developed in parallel with the documentation. The chosen system was pending instructor approval at the time of writing.

## 3. Main components and scope

| Component | Description | Technology |
| --- | --- | --- |
| User interface | Device list, booking form, cancellation | React |
| Admin panel | View bookings, change device status | React |
| Backend API | Receive requests, execute booking logic | Node.js / Express |
| Business logic | Conflict detection, pricing and discount | Standalone JavaScript modules |
| Database | Store devices and bookings | SQLite |

**In scope:** device listing and status, booking, conflict prevention, pricing and discount, cancellation, admin panel.
**Out of scope:** online payment, center-management integrations, mobile apps, notifications.

## 4. Reference standards

- **Primary:** ISO/IEC/IEEE 29148 for software requirements (SRS).
- **Supporting:** IEEE 1016 for software design documentation (SDD).

Justification: IEEE 830 is superseded by 29148; 29148 covers functional/non-functional requirements and the characteristics of a good requirement (clear, testable, traceable), which also serves the testing course. IEEE 1016 provides a design structure aligned with architecture deliverables. Only the essential sections of each standard are applied because the system is small.

## 5. Documentation gap analysis

| # | Document | Status at M1 | Gap | Priority | Owner |
| --- | --- | --- | --- | --- | --- |
| 1 | README | Missing | Create with description, install and run | High | Team lead |
| 2 | SRS | Missing; idea only | Write functional/non-functional requirements and use cases | High | Requirements analyst |
| 3 | SDD | Missing | Component, class and sequence diagrams plus design decisions | High | Designer |
| 4 | API documentation | Missing | OpenAPI/Swagger specification for endpoints | High | Backend developer |
| 5 | User guide | Missing | Explain booking, cancellation and device management | Medium | Documentation writer |
| 6 | Developer guide | Missing | Project structure, running and contributing | Medium | Developer |
| 7 | Installation guide | Missing | Installation and database setup steps | Medium | Developer |
| 8 | Code comments | Missing | JSDoc for main functions | Medium | Developers |
| 9 | Test documentation | Missing | Plan and test cases linked to the SRS | Medium | Test team |
| 10 | Changelog | Missing | File recording releases | Low | Team lead |

All high-priority items are now present in this repository; links are collected in the [README](../../README.md).

## 6. Documentation plan and timeline

| Phase | Activities | Outputs | Period |
| --- | --- | --- | --- |
| M1 Planning | Choose system, gap analysis, standard, create repository | This document + repository + initial README | 15–24 Nov 2026 |
| Analysis | Gather requirements, write SRS and use cases | SRS | Per course schedule |
| Design | Draw diagrams, write SDD and API spec | SDD + OpenAPI | Per course schedule |
| Technical docs | Developer/installation guides and code comments | Guides | Per course schedule |
| User guide and review | User guide, peer review, final delivery | Final documentation package | Per course schedule |

Working agreement: all documents are written in Markdown in the repository and reviewed by another team member through a pull request before approval.

## 7. Tools

GitHub (code, docs, issues and PR reviews), Markdown, Swagger/OpenAPI, Draw.io or Mermaid for diagrams, JSDoc for code comments, Word/PDF for the final submission copy.

## 8. Risks and mitigation

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Requirements change during development | Documentation drift | Link docs to versions and update with each change |
| Tight deadline | Missing documents | Prioritise SRS → SDD → API |
| Uneven contributions | Late delivery | Clear task table and weekly follow-up |
| Scope creep | Harder documentation | Keep the agreed scope and defer extra features |

## 9. Team roles (template)

| Member | Role | M1 tasks | Contribution |
| --- | --- | --- | --- |
| [Name 1] | Team lead / repository | Repository, README, delivery follow-up | [ ]% |
| [Name 2] | Requirements analyst | Gap analysis, standard choice | [ ]% |
| [Name 3] | Documentation writer | Write and format the plan | [ ]% |
| [Name 4] | Reviewer | Review documents and task table | [ ]% |

## 10. Repository structure

```text
docs/                   Documentation (srs, design, api, user-guide, dev-guide)
docs/gap-analysis/      Gap analysis and documentation plan
src/                    Source code
tests/                  Tests
README.md               Project overview
```
