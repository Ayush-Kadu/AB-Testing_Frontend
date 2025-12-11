import {
  useMemo,
  useEffect,
  useCallback,
  useState,
  forwardRef,
  useImperativeHandle
} from "react";
import {
  createEditor,
  Transforms,
  Editor,
  Element as SlateElement,
  BaseEditor
} from "slate";
import { Slate, Editable, withReact, ReactEditor, useSlate } from "slate-react";
import { css } from "@emotion/css";
import isEqual from "lodash/isEqual";

import {
  FaBold,
  FaItalic,
  FaUnderline,
  FaStrikethrough,
  FaCode,
  FaHeading,
  FaQuoteLeft,
  FaListOl,
  FaListUl,
  FaAlignLeft,
  FaAlignCenter,
  FaAlignRight
} from "react-icons/fa";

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

declare module "slate" {
  interface CustomTypes {
    Editor: BaseEditor & ReactEditor;
    Element: CustomElement;
    Text: CustomText;
  }
}

interface SlateEditorProps {
  initialValue: any;
  editorConfig?: any;
}

const SlateEditor = forwardRef((props: SlateEditorProps, ref) => {
  const { initialValue, editorConfig } = props;
  const editor = useMemo(() => withReact(createEditor()), []);
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    const currentContent = JSON.stringify(editor.children);
    const newContent = JSON.stringify(initialValue);

    if (currentContent !== newContent) {
      editor.children = initialValue;
      Transforms.select(editor, Editor.start(editor, []));
    }
  }, [editor, initialValue]);

  const renderElement = useCallback((props: any) => <Element {...props} />, []);
  const renderLeaf = useCallback((props: any) => <Leaf {...props} />, []);

  // ✅ Expose methods to parent via ref
  useImperativeHandle(ref, () => ({
    getValue: () => value,
    setValue: (newVal: any) => {
      setValue(newVal);
      editor.children = newVal;
      Transforms.select(editor, Editor.start(editor, []));
    },
    clear: () => {
      const emptyValue = [{ type: "paragraph", children: [{ text: "" }] }];
      setValue(emptyValue);
      editor.children = emptyValue;
      Transforms.select(editor, Editor.start(editor, []));
    }
  }));

  return (
    <Slate
      editor={editor}
      initialValue={value}
      onChange={(val) => {
        if (!isEqual(val, value)) {
          setValue(val);
        }
      }}
    >
      {editorConfig?.showToolBar && <Toolbar />}
      <Editable
        renderElement={renderElement}
        renderLeaf={renderLeaf}
        placeholder={editorConfig?.readOnly ? "Template content (read-only)" : "Start typing here..."}
        spellCheck
        autoFocus={!editorConfig?.readOnly}
        readOnly={editorConfig?.readOnly || false}
        className={`border p-3 rounded shadow min-h-[200px] ${editorConfig?.readOnly ? 'bg-gray-50 cursor-not-allowed' : ''}`}
      />
    </Slate>
  );
});

const Toolbar = () => {
  return (
    <div className="flex flex-wrap gap-2 mb-2 border-b pb-2">
      <MarkButton format="bold" label={<FaBold />} />
      <MarkButton format="italic" label={<FaItalic />} />
      <MarkButton format="underline" label={<FaUnderline />} />
      <MarkButton format="strikethrough" label={<FaStrikethrough />} />
      <MarkButton format="code" label={<FaCode />} />

      <BlockButton format="heading-one" label={<FaHeading />} />
      <BlockButton format="heading-two" label={<FaHeading style={{ fontSize: '0.8em' }} />} />
      <BlockButton format="block-quote" label={<FaQuoteLeft />} />
      <BlockButton format="numbered-list" label={<FaListOl />} />
      <BlockButton format="bulleted-list" label={<FaListUl />} />

      <AlignButton format="left" icon={<FaAlignLeft />} />
      <AlignButton format="center" icon={<FaAlignCenter />} />
      <AlignButton format="right" icon={<FaAlignRight />} />
    </div>
  );
};

const BlockButton = ({ format, label }: { format: string; label: any }) => {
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

const AlignButton = ({ format, icon }: { format: string; icon: any }) => {
  const editor = useSlate();
  return (
    <Button
      active={isAlignActive(editor, format)}
      onMouseDown={(e: any) => {
        e.preventDefault();
        toggleAlign(editor, format);
      }}
    >
      {icon}
    </Button>
  );
};

const MarkButton = ({ format, label }: { format: string; label: any }) => {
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

  const newType = isActive ? 'paragraph' : isList ? 'list-item' : format;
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
      match: n => SlateElement.isElement(n) && n.align === align,
    })
  );
  return !!match;
};

const isBlockActive = (editor: Editor, format: string) => {
  const [match] = Array.from(
    Editor.nodes(editor, {
      match: n => SlateElement.isElement(n) && n.type === format,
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
        display: flex;
        align-items: center;
        gap: 4px;
      `}
      {...props}
    >
      {children}
    </button>
  );
};

export default SlateEditor;
