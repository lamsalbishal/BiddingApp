"use client";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  Alignment, Bold, ClassicEditor, Essentials, Heading, Indent, IndentBlock, Italic, Link, List, Paragraph, Underline, Undo,
} from "ckeditor5";
import "ckeditor5/ckeditor5.css";

/** CKEditor 5 (GPL build) for formatted text fields. Emits HTML. */
export default function RichText({ value, onChange }: { value: string; onChange: (html: string) => void }) {
  return (
    <div className="rich-text">
      <CKEditor
        editor={ClassicEditor}
        data={value}
        config={{
          licenseKey: "GPL",
          plugins: [Essentials, Paragraph, Heading, Bold, Italic, Underline, List, Indent, IndentBlock, Alignment, Link, Undo],
          toolbar: ["undo", "redo", "|", "heading", "|", "bold", "italic", "underline", "|", "numberedList", "bulletedList", "outdent", "indent", "|", "alignment", "link"],
          heading: { options: [
            { model: "paragraph", title: "Paragraph", class: "ck-heading_paragraph" },
            { model: "heading3", view: "h3", title: "Heading", class: "ck-heading_heading3" },
          ] },
        }}
        onChange={(_, editor) => onChange(editor.getData())}
      />
    </div>
  );
}
