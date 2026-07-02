# OpenClaw Role Editor And Web Skill Creation Ideation

Date: 2026-07-02

## Goal

Make the current role introduction editor clearly editable in Web UI, add online Web creation for skills, and avoid affecting existing OpenClaw behavior. The implementation should be incremental: no runtime prompt assembly changes, no direct arbitrary file editor, no bypass of existing Gateway scopes, and no direct writes to live skill files outside Skill Workshop.

## Recommended Direction

1. Productize a dedicated Role Editor as a thin UI layer over the existing `agents.files.*` backend.
2. Add a manual "New skill" flow in Skills or Skill Workshop that creates a Skill Workshop proposal through `skills.proposals.create`.
3. Keep apply/reject/revise in the existing Skill Workshop lifecycle. A created skill becomes live only after apply.
4. Preserve `operator.admin` for all writes and show missing-scope UI instead of weakening permissions.

## Evidence

- Agent file mutations are intentionally capped to UI-owned bootstrap and memory files in `src/gateway/server-methods/agents.ts`.
- `agents.files.set` already writes whitelisted workspace files and is scoped as `operator.admin`.
- Current Files panel already has textarea, preview, reset, and save controls.
- Skill Workshop is documented as the governed path for creating and updating workspace skills.
- `skills.proposals.create` already accepts name, description, content, support files, goal, and evidence.
- `applySkillProposal` rescans, writes rollback metadata, asserts workspace boundaries, publishes, and bumps the skills snapshot version.

## Ideas Considered

### Survivor: Dedicated Role Editor

Add `Agent -> Role` or an Overview role card that focuses on `SOUL.md`, `IDENTITY.md`, `AGENTS.md`, and optionally `USER.md`.

This reuses `agents.files.list/get/set`; it does not add backend write surface. The current Files tab can remain as the advanced view. The Role Editor can provide clearer labels:

- `SOUL.md`: tone, style, boundaries.
- `IDENTITY.md`: name, visible identity, avatar/theme-level identity.
- `AGENTS.md`: operating instructions.
- `USER.md`: user preferences/context.

Risk is low because runtime prompt assembly already consumes these files. The change is UI affordance only.

### Survivor: Manual Skill Creation Via Proposals

Add a "New skill" button in the Skills page and/or Skill Workshop.

Minimum form:

- name
- description
- `SKILL.md` content
- target agent/workspace, optional if default agent is acceptable

Submit calls `skills.proposals.create`, then navigates to Skill Workshop detail where the operator reviews and applies. A later "Create and apply" shortcut may chain create + apply, but should still use the proposal pipeline and confirmation.

Risk is low to moderate because the backend path already handles size limits, duplicate prevention, scans, workspace assertions, rollback, and snapshot invalidation.

### Survivor: Admin-Scope UX

Add a clear disabled state or callout when the connection only has `operator.read`. Do not auto-escalate silently and do not weaken scopes.

This is important because Web users may see the editor but fail on save. The UI should make the permission boundary visible before mutation.

### Later: Edit Existing Workspace Skill

Can be added after create MVP. Use `skills.proposals.update`, only for writable workspace sources. Avoid editing bundled, plugin, ClawHub, managed, personal, or system skills.

This may require a read endpoint for exact current `SKILL.md` content if existing UI cannot reliably recover the source content from skill cards. Keep this phase separate.

## Rejected Ideas

- Directly write `<workspace>/skills/<name>/SKILL.md` from Web UI. This bypasses proposal scan, rollback, stale checks, and the existing governed lifecycle.
- Add a general Web file manager for arbitrary workspace writes. This expands security and correctness risk far beyond the requested feature.
- Remove or weaken `operator.admin` requirements. That conflicts with the existing Gateway permission model.
- Modify session prompt assembly so role edits are stored in a new database field. Existing bootstrap files are already the canonical editable artifact.
- Add broad hot-reload/watch changes for skills. `applySkillProposal` already bumps the skills snapshot version.

## Workload Estimate

MVP:

- Role Editor UI over existing agent files: 1-2 dev days.
- Manual New Skill form using `skills.proposals.create`: 2-4 dev days.
- Missing-scope/admin UX and targeted tests: 1-2 dev days.

Total MVP: about 3-6 dev days.

Polished version with support files, existing skill update, preview templates, browser tests, and docs: about 1-2 weeks.

## Suggested MVP Cut

1. Add an `Agent -> Role` tab that edits `SOUL.md`, `IDENTITY.md`, and `AGENTS.md` using existing file APIs.
2. Add "New skill" in Skill Workshop. Submit creates a pending proposal, not a live skill.
3. Keep apply/reject/revise exactly where they are.
4. Add clear `operator.admin` missing-scope copy for role save and skill create/apply.
5. Add tests around UI handlers and no backend behavior changes unless unavoidable.
