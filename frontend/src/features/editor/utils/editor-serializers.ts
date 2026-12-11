import type { Editor } from "@tiptap/react";

export function serializeEditorHtml(editor: Editor | null): string {
  if (!editor) return "<p></p>";
  return editor.getHTML();
}
