import React, { useMemo, useEffect, useCallback } from 'react';
import { createEditor, Transforms, Editor, Text, Element as SlateElement, BaseEditor } from 'slate';
import { Slate, Editable, withReact, ReactEditor, useSlate } from 'slate-react';
import { css } from '@emotion/css';
import isEqual from 'lodash/isEqual';

type CustomElement = {
  type: string;
  align?: string;
  children: CustomText[];
};

type CustomText = {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  code?: boolean;
};

declare module 'slate' {
  interface CustomTypes {
    Editor: BaseEditor & ReactEditor;
    Element: CustomElement;
    Text: CustomText;
  }
}

const SlateEditor = ({ initialValue, onChange }: { initialValue: any; onChange: (value: any) => void }) => {
  // Create a memoized editor instance that won't change across renders
  const editor = useMemo(() => withReact(createEditor()), []);
  
  // Reset editor content when initialValue changes
  useEffect(() => {
    // Don't reset if nothing has changed
    const currentContent = JSON.stringify(editor.children);
    const newContent = JSON.stringify(initialValue);
    
    if (currentContent !== newContent) {
      console.log('Resetting editor with new content:', initialValue);
      
      // This is the key fix - reset the editor when initialValue changes
      editor.children = initialValue;
      
      // Move selection to the start to ensure consistent behavior
      Transforms.select(editor, Editor.start(editor, []));
    }
  }, [editor, initialValue]);

  const renderElement = useCallback((props: any) => <Element {...props} />, []);
  const renderLeaf = useCallback((props: any) => <Leaf {...props} />, []);

  return (
    <Slate 
      editor={editor} 
      initialValue={initialValue}
      onChange={value => {
        // Only trigger onChange when content actually changes
        if (!isEqual(value, initialValue)) {
          onChange(value);
        }
      }}
    >
      <Toolbar />
      <Editable
        renderElement={renderElement}
        renderLeaf={renderLeaf}
        placeholder="Start typing here..."
        spellCheck
        autoFocus
        className="border p-3 rounded shadow min-h-[200px]"
      />
    </Slate>
  );
};

const Toolbar = () => {

  return (
    <div className="flex flex-wrap gap-2 mb-2 border-b pb-2">
      <MarkButton format="bold" label="Bold" />
      <MarkButton format="italic" label="Italic" />
      <MarkButton format="underline" label="Underline" />
      <MarkButton format="strikethrough" label="Strike" />
      <MarkButton format="code" label="Code" />

      <BlockButton format="heading-one" label="H1" />
      <BlockButton format="heading-two" label="H2" />
      <BlockButton format="block-quote" label="Quote" />
      <BlockButton format="numbered-list" label="1." />
      <BlockButton format="bulleted-list" label="•" />

      <AlignButton format="left" />
      <AlignButton format="center" />
      <AlignButton format="right" />
    </div>
  );
};

// --- Block Formatting ---
const BlockButton = ({ format, label }: { format: string; label: string }) => {
  const editor = useSlate();
  return (
    <Button
      active={isBlockActive(editor, format)}
      onMouseDown={(e: any) => {
        e.preventDefault();
        toggleBlock(editor, format);
      }}
    >
      {label}
    </Button>
  );
};

const AlignButton = ({ format }: { format: string }) => {
  const editor = useSlate();
  return (
    <Button
      active={isAlignActive(editor, format)}
      onMouseDown={(e:any) => {
        e.preventDefault();
        toggleAlign(editor, format);
      }}
    >
      {format}
    </Button>
  );
};

// --- Mark Formatting ---
const MarkButton = ({ format, label }: { format: string; label: string }) => {
  const editor = useSlate();
  return (
    <Button
      active={isMarkActive(editor, format)}
      onMouseDown={(e: any) => {
        e.preventDefault();
        toggleMark(editor, format);
      }}
    >
      {label}
    </Button>
  );
};

// --- Utility Functions ---
const toggleBlock = (editor: Editor, format: string) => {
  const isActive = isBlockActive(editor, format);
  const isList = format === 'numbered-list' || format === 'bulleted-list';

  Transforms.unwrapNodes(editor, {
    match: (n: any) =>
      !Editor.isEditor(n) &&
      SlateElement.isElement(n) &&
      ['numbered-list', 'bulleted-list'].includes(n.type),
    split: true,
  });

  let newType = isActive ? 'paragraph' : isList ? 'list-item' : format;
  Transforms.setNodes<SlateElement>(editor, { type: newType });

  if (!isActive && isList) {
    const block = { type: format, children: [] };
    Transforms.wrapNodes(editor, block);
  }
};

const toggleAlign = (editor: Editor, align: string) => {
  const isActive = isAlignActive(editor, align);
  Transforms.setNodes<SlateElement>(
    editor,
    { align: isActive ? undefined : align },
    { match: n => SlateElement.isElement(n), split: true }
  );
};

const isAlignActive = (editor: Editor, align: string) => {
  const [match] = Array.from(
    Editor.nodes(editor, {
      match: n =>
        SlateElement.isElement(n) &&
        n.align === align,
    })
  );
  return !!match;
};

const isBlockActive = (editor: Editor, format: string) => {
  const [match] = Array.from(
    Editor.nodes(editor, {
      match: n =>
        SlateElement.isElement(n) &&
        n.type === format,
    })
  );
  return !!match;
};

const toggleMark = (editor: Editor, format: string) => {
  const isActive = isMarkActive(editor, format);
  if (isActive) {
    Editor.removeMark(editor, format);
  } else {
    Editor.addMark(editor, format, true);
  }
};

const isMarkActive = (editor: Editor, format: string) => {
  const marks: any = Editor.marks(editor);
  return marks ? marks[format] === true : false;
};

// --- Custom Renderers ---
const Element = ({ attributes, children, element }: any) => {
  const style = { textAlign: element.align };

  switch (element.type) {
    case 'heading-one':
      return <h1 {...attributes} style={style}>{children}</h1>;
    case 'heading-two':
      return <h2 {...attributes} style={style}>{children}</h2>;
    case 'block-quote':
      return <blockquote {...attributes} style={style}>{children}</blockquote>;
    case 'numbered-list':
      return <ol {...attributes} style={style}>{children}</ol>;
    case 'bulleted-list':
      return <ul {...attributes} style={style}>{children}</ul>;
    case 'list-item':
      return <li {...attributes} style={style}>{children}</li>;
    default:
      return <p {...attributes} style={style}>{children}</p>;
  }
};

const Leaf = ({ attributes, children, leaf }: any) => {
  if (leaf.bold) children = <strong>{children}</strong>;
  if (leaf.italic) children = <em>{children}</em>;
  if (leaf.underline) children = <u>{children}</u>;
  if (leaf.strikethrough) children = <s>{children}</s>;
  if (leaf.code) children = <code>{children}</code>;

  return <span {...attributes}>{children}</span>;
};

// --- Optional: Button Component ---
export const Button = ({ active, children, ...props }: any) => {
  return (
    <button
      className={css`
        background: ${active ? '#ddd' : 'white'};
        border: 1px solid #ccc;
        border-radius: 4px;
        padding: 4px 8px;
        cursor: pointer;
        font-size: 0.9rem;
      `}
      {...props}
    >
      {children}
    </button>
  );
};

export default SlateEditor;