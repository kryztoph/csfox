<!--
Sync Impact Report
- Version change: unversioned scaffold → 1.0.0 (initial ratification)
- Modified principles: none
- Added principles: Static Site Delivery, Stable Report Links, Generated Report
  Integrity, Public Data Boundaries, and Verify Reader Workflows
- Added sections: Publishing Constraints, Development and Review, and Governance
- Removed sections: none
- Follow-up TODOs: none
-->

# CSFox Constitution

## Core Principles

### I. Static Site Delivery

Public pages and report entry points MUST deploy as static files. Site changes
MUST reuse the shared styles and navigation where they fit. A proposal that
requires a build step or server-side runtime MUST explain the need and document
its effect on publication before implementation.

### II. Stable Report Links

Changes MUST preserve public page, report, chart, and download URLs or provide
a working redirect or replacement at the old URL. Links labeled as current or
latest MUST resolve to the intended published edition. Dated archives MUST
remain identifiable by their original report date.

### III. Generated Report Integrity

Changes to generated report content MUST be made in the producing project or
publishing workflow and regenerated for publication. Publishing MUST preserve
the source's as-of dates, units, and attribution where supplied. Corrections
MUST be traceable to the source or generation change.

### IV. Public Data Boundaries

Public site files and generated artifacts MUST contain only information
approved for public release. Credentials, account identifiers, and private
financial records MUST be excluded from pages, downloads, and chart data.
Public account briefs MUST remain read-only.

### V. Verify Reader Workflows

Changes MUST be verified through the affected reader entry points. For changes
to navigation or layout, check affected pages at desktop and mobile widths.
For report changes, open the linked report, confirm the intended edition, and
check affected charts and downloads. Record what was checked and any
verification gaps in the review.

## Publishing Constraints

The site links to reports hosted in this repository and to reports published
separately. Changes MUST verify report and asset URLs against their intended
hosting location. Moving a report MUST include verification of the destination
and any compatibility path required by Principle II.

## Development and Review

Specs and plans MUST describe the reader-facing outcome, affected public
paths, and acceptance checks. Report changes MUST identify the producing
project or publishing workflow. Reviews MUST record the validation results
and any remaining gaps.

GitHub ticket work MUST follow the workspace ticket conventions, including a
pickup comment, progress updates, and a completion report. Before requesting
review for changes that affect the published site or reports, publish from the
committed ticket worktree and verify the affected live URLs. If publication
fails, record the failure on the ticket and keep it blocked. Merging requires
separate authorization.

## Governance

The constitution governs CSFox specifications, plans, implementation, and
review. An amendment MUST document the proposed change, its rationale, and
any migration required for existing work. The project maintainer MUST
approve the amendment before it takes effect. Record the approved version and
amendment date here and preserve the original ratification date.

Increment the major version for incompatible rule changes or removals, the
minor version for new principles or materially expanded guidance, and the
patch version for clarifications that preserve requirements. Reviewers MUST
check applicable principles against the change and resolve any violations
before approval.

**Version**: 1.0.0 | **Ratified**: 2026-12-09 | **Last Amended**: 2026-12-09
