// components/EditorPanel.tsx
import React from "react";

interface EditorPanelProps {
  selectedElement: string | null;
  content: any;
  styles: any;
  fontSizeOptions: any[];
  fontFamilyOptions: any[];
  onContentChange: (element: string, value: string) => void;
  onStyleChange: (element: string, styleType: string, value: string) => void;
}

const EditorPanel: React.FC<EditorPanelProps> = ({
  selectedElement,
  content,
  styles,
  fontSizeOptions,
  fontFamilyOptions,
  onContentChange,
  onStyleChange,
}) => {
  return (
    <div className="bg-white p-4 rounded shadow-md">
      <h2 className="text-xl font-bold mb-4">Edit Component</h2>

      {selectedElement ? (
        <div className="space-y-4">
          <div>
            <label className="block text-gray-700 mb-2 font-medium">Content</label>
            <textarea
              className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
              value={content[selectedElement]}
              onChange={(e) => onContentChange(selectedElement, e.target.value)}
              rows={selectedElement === "heading" ? 3 : 2}
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-2 font-medium">Font Color</label>
            <input
              type="color"
              className="w-full h-10 border rounded p-1"
              value={styles[selectedElement].color}
              onChange={(e) => onStyleChange(selectedElement, "color", e.target.value)}
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-2 font-medium">Font Size</label>
            <select
              className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
              value={styles[selectedElement].fontSize}
              onChange={(e) => onStyleChange(selectedElement, "fontSize", e.target.value)}
            >
              {fontSizeOptions.map((option: any) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-gray-700 mb-2 font-medium">Font Weight</label>
            <select
              className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
              value={styles[selectedElement].fontFamily}
              onChange={(e) => onStyleChange(selectedElement, "fontFamily", e.target.value)}
            >
              {fontFamilyOptions.map((option: any) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : (
        <div className="text-gray-600 italic">
          Click on any element in the preview to edit its properties
        </div>
      )}
    </div>
  );
};

export default EditorPanel;
