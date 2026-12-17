---
ki-id: ODR-KI-WEBSITE-001
title: 'Tool Release Updates Need No Website Review'
date: 2026-12-17
ki-status: current
ki-decision-type-url: https://knowledgeislands.info/specifications/decision-records/odr
ki-decision-type: operations
---

# ODR-KI-WEBSITE-001: Tool Release Updates Need No Website Review

## Context

When a `tools-*` repository publishes an immutable release, the website's tool registry should advertise it. The synchronizer in `apps/site/scripts/sync-tool-release.ts` verifies the release and the Homebrew tap commit that carries its formula independently, and advances only the tool's four version pins in `projects.json5`. The decision that update carries has already been taken upstream: someone chose to cut that release, and GitHub made it immutable.

Kris applies the downstream steps of every release locally, with `gh` and his own credentials, through the post-release script in `tools-ki`. No GitHub App, cross-repository dispatch or receiving workflow in this repository takes part.

## Decision

**The immutable release is the human gate.** A version-only registry update produced by the synchronizer needs no further website review. The `tools-ki` post-release script runs the synchronizer in this repository after each release and lands the update.

**`main` carries a ruleset requiring pull requests and the `build` check.** The `build` job of `.github/workflows/ci.yml`, reported by GitHub Actions, is the required status check; the pull-request rule requires no approving review.

**Only repository admins may bypass the ruleset.** The admin role is the sole bypass actor, which keeps the owner's direct pushes to `main` working, the post-release script's run as Kris included.

**Eligibility stays structural, not judged.** The synchronizer refuses an unregistered slug, a non-tool entry, a repository mismatch, a downgrade, or a block without exactly four coherent version pins. A first-time entry, maturity change, route change or editorial change therefore never comes from the post-release script; it arrives as an ordinary human-authored change.

## Consequences

- A verified release reaches the website in the same local sweep that updates the tap, without a separate website review.
- Non-admin contributors, and any agent not acting with admin credentials, must land changes through pull requests that pass `build`.
- Landing on `main` deploys the site, so the synchronizer's refusals are the automated check that stands between a release and publication. Weakening them weakens this gate directly; changes to the synchronizer deserve the same care as a change to this record.
- No repository secret, variable or App installation is needed for tool-release updates.

## References

- Tool routes (`docs/guides/developer/tool-routes.md`) - the synchronizer's verification and the release advance path.
- [Release tools-ki](https://github.com/knowledgeislands/tools-ki/blob/main/docs/guides/developer/releasing.md) - the post-release script that runs the synchronizer.
- `KI-WEBSITE-SITE-042`, [as delivered](https://github.com/knowledgeislands/ki-website/blob/fa6bc4428d2f4835c3e95b129338584602f120ab/docs/roadmap/KI-WEBSITE-SITE-042-auto-accept-verified-tool-versions.md) - implementation and verification evidence for the synchronizer; accepted 2026-10-06.
