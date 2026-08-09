// Inline SKILL.md content editor for the skills detail dialog.
//
// Functional render helper (matches the page convention in view.ts / the
// skill-workshop page) rather than a standalone LitElement: the editor state
// lives on the SkillsPage owner and is mutated through lib/skills helpers, the
// same pattern used by the API-key editor and ClawHub install flow.
import { html, nothing, type TemplateResult } from "lit";

export type SkillEditorProps = {
  loading: boolean;
  saving: boolean;
  error: string | null;
  value: string;
  original: string;
  onChange: (value: string) => void;
  onSave: () => void;
  onCancel: () => void;
};

const SAVE_CONFIRM =
  "Save changes to SKILL.md? The agent will pick up the new content on its next session.";

const DISCARD_CONFIRM = "Discard unsaved changes to SKILL.md?";

export function renderSkillEditor(props: SkillEditorProps): TemplateResult {
  if (props.loading) {
    return html`<div class="muted" style="font-size: 13px;">Loading SKILL.md…</div>`;
  }
  const dirty = props.value !== props.original;
  return html`
    <div style="display: grid; gap: 8px;">
      <div style="display: flex; align-items: center; justify-content: space-between;">
        <span style="font-size: 13px; font-weight: 600;">Edit SKILL.md</span>
        ${dirty
          ? html`<span class="muted" style="font-size: 12px;">unsaved changes</span>`
          : nothing}
      </div>
      <textarea
        class="skill-content-editor"
        style="width: 100%; min-height: 360px; resize: vertical; font-family: var(--mono, ui-monospace, monospace); font-size: 13px; line-height: 1.5; tab-size: 2; box-sizing: border-box;"
        .value=${props.value}
        ?disabled=${props.saving}
        spellcheck="false"
        autocomplete="off"
        @input=${(e: Event) => props.onChange((e.target as HTMLTextAreaElement).value)}
      ></textarea>
      ${props.error
        ? html`<div class="callout danger" style="white-space: pre-wrap;">${props.error}</div>`
        : nothing}
      <div style="display: flex; gap: 8px; align-items: center;">
        <button
          class="btn primary"
          ?disabled=${props.saving || !dirty || props.value.length === 0}
          @click=${() => {
            if (window.confirm(SAVE_CONFIRM)) {
              props.onSave();
            }
          }}
        >
          ${props.saving ? "Saving…" : "Save"}
        </button>
        <button
          class="btn"
          ?disabled=${props.saving}
          @click=${() => {
            if (!dirty || window.confirm(DISCARD_CONFIRM)) {
              props.onCancel();
            }
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  `;
}
