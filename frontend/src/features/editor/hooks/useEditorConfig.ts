"use client";

import { useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import { serializeEditorHtml } from "../utils/editor-serializers";

export function useEditorConfig(options: {
  initialContent: string;
  editable: boolean;
  onContentChange: (html: string) => void;
}): Editor | null {
  return useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2] },
      }),
      Underline,
      Placeholder.configure({
        placeholder: "Start writing your document...",
      }),
    ],
    content: options.initialContent,
    editable: options.editable,
    onUpdate: ({ editor }) => {
      options.onContentChange(serializeEditorHtml(editor));
    },
  });
}
