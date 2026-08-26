import React from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Italic, Strikethrough, Heading1, Heading2, List, ListOrdered, Quote, Undo, Redo } from 'lucide-react';

interface RichTextEditorProps {
  content: string;
  onChange: (html: string) => void;
  readOnly?: boolean;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  content,
  onChange,
  readOnly = false
}) => {
  const editor = useEditor({
    extensions: [StarterKit],
    content,
    editable: !readOnly,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    }
  });

  // Watch content changes from external websocket/prop modifications
  React.useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content, false);
    }
  }, [content, editor]);

  if (!editor) return null;

  return (
    <div className="border border-zinc-800 bg-zinc-950 rounded-xl overflow-hidden shadow-2xl flex flex-col h-[calc(100vh-16rem)]">
      {/* Menu toolbar */}
      {!readOnly && (
        <div className="flex flex-wrap items-center gap-1.5 p-2 bg-zinc-900/40 border-b border-zinc-800">
          <button
            onClick={() => editor.chain().focus().toggleBold().run()}
            disabled={!editor.can().chain().focus().toggleBold().run()}
            className={`p-2 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors ${
              editor.isActive('bold') ? 'bg-zinc-800 text-indigo-400 font-semibold' : ''
            }`}
            title="Bold"
          >
            <Bold className="h-4 w-4" />
          </button>
          <button
            onClick={() => editor.chain().focus().toggleItalic().run()}
            disabled={!editor.can().chain().focus().toggleItalic().run()}
            className={`p-2 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors ${
              editor.isActive('italic') ? 'bg-zinc-800 text-indigo-400 font-semibold' : ''
            }`}
            title="Italic"
          >
            <Italic className="h-4 w-4" />
          </button>
          <button
            onClick={() => editor.chain().focus().toggleStrike().run()}
            disabled={!editor.can().chain().focus().toggleStrike().run()}
            className={`p-2 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors ${
              editor.isActive('strike') ? 'bg-zinc-800 text-indigo-400 font-semibold' : ''
            }`}
            title="Strike"
          >
            <Strikethrough className="h-4 w-4" />
          </button>
          <div className="h-4 w-px bg-zinc-800 mx-1" />
          <button
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            className={`p-2 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors ${
              editor.isActive('heading', { level: 1 }) ? 'bg-zinc-800 text-indigo-400 font-semibold' : ''
            }`}
            title="H1"
          >
            <Heading1 className="h-4 w-4" />
          </button>
          <button
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className={`p-2 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors ${
              editor.isActive('heading', { level: 2 }) ? 'bg-zinc-800 text-indigo-400 font-semibold' : ''
            }`}
            title="H2"
          >
            <Heading2 className="h-4 w-4" />
          </button>
          <div className="h-4 w-px bg-zinc-800 mx-1" />
          <button
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={`p-2 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors ${
              editor.isActive('bulletList') ? 'bg-zinc-800 text-indigo-400 font-semibold' : ''
            }`}
            title="Bullet List"
          >
            <List className="h-4 w-4" />
          </button>
          <button
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={`p-2 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors ${
              editor.isActive('orderedList') ? 'bg-zinc-800 text-indigo-400 font-semibold' : ''
            }`}
            title="Ordered List"
          >
            <ListOrdered className="h-4 w-4" />
          </button>
          <button
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            className={`p-2 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors ${
              editor.isActive('blockquote') ? 'bg-zinc-800 text-indigo-400 font-semibold' : ''
            }`}
            title="Blockquote"
          >
            <Quote className="h-4 w-4" />
          </button>
          <div className="h-4 w-px bg-zinc-800 mx-1 flex-1" />
          <button
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().chain().focus().undo().run()}
            className="p-2 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 disabled:opacity-30 transition-all"
            title="Undo"
          >
            <Undo className="h-4 w-4" />
          </button>
          <button
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().chain().focus().redo().run()}
            className="p-2 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 disabled:opacity-30 transition-all"
            title="Redo"
          >
            <Redo className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Editor Content Area */}
      <div className="flex-1 overflow-y-auto p-6 prose prose-invert max-w-none prose-indigo selection:bg-indigo-500/30">
        <EditorContent editor={editor} className="outline-none h-full" />
      </div>
    </div>
  );
};
