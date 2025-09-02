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
  console.log(selectedElement)
  return (
    <div className="bg-white p-4 rounded shadow-md">
      <h2 className="text-xl font-bold mb-4">Edit Component</h2>

      {selectedElement ? (
        <div className="space-y-4">
          {selectedElement === 'image' ? (
            <div>
              <label className="block text-gray-700 mb-2 font-medium">Image URL</label>
              <input
                type="url"
                className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                value={content[selectedElement] || ''}
                onChange={(e) => onContentChange(selectedElement, e.target.value)}
                placeholder="Enter image URL"
              />
              <p className="text-xs text-gray-500 mt-1">
                Enter a valid image URL (e.g., https://example.com/image.jpg)
              </p>
            </div>
          ) : selectedElement === 'emailPlaceholder' ? (
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 mb-2 font-medium">Email Placeholder</label>
                <input
                  type="text"
                  className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                  value={content[selectedElement] || ''}
                  onChange={(e) => onContentChange(selectedElement, e.target.value)}
                  placeholder="Enter email placeholder text"
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-2 font-medium">Button Text</label>
                <input
                  type="text"
                  className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                  value={content.emailButtonText || ''}
                  onChange={(e) => onContentChange('emailButtonText', e.target.value)}
                  placeholder="Enter button text"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-gray-700 mb-2 font-medium">Content</label>
              <textarea
                className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                value={content[selectedElement] || ''}
                onChange={(e) => onContentChange(selectedElement, e.target.value)}
                rows={3}
              />
            </div>
          )}

          {selectedElement !== 'image' && selectedElement !== 'emailPlaceholder' && (
            <>
              <div>
                <label className="block text-gray-700 mb-2 font-medium">Font Color</label>
                <input
                  type="color"
                  className="w-full h-10 border rounded p-1"
                  value={styles[selectedElement]?.color || '#FFFFFF'}
                  onChange={(e) => onStyleChange(selectedElement, "color", e.target.value)}
                />
              </div>

              <div>
                <label className="block text-gray-700 mb-2 font-medium">Font Size</label>
                <select
                  className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                  value={styles[selectedElement]?.fontSize || 'text-base'}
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
                <label className="block text-gray-700 mb-2 font-medium">Font Family</label>
                <select
                  className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                  value={styles[selectedElement]?.fontFamily || 'font-normal'}
                  onChange={(e) => onStyleChange(selectedElement, "fontFamily", e.target.value)}
                >
                  {fontFamilyOptions.map((option: any) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          {selectedElement === 'image' && (
            <>
              <div>
                <label className="block text-gray-700 mb-2 font-medium">Image Width</label>
                <select
                  className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                  value={styles[selectedElement]?.width || '100%'}
                  onChange={(e) => onStyleChange(selectedElement, "width", e.target.value)}
                >
                  <option value="100%">Full Width</option>
                  <option value="75%">75% Width</option>
                  <option value="50%">50% Width</option>
                  <option value="25%">25% Width</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-700 mb-2 font-medium">Border Radius</label>
                <select
                  className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                  value={styles[selectedElement]?.borderRadius || '8px'}
                  onChange={(e) => onStyleChange(selectedElement, "borderRadius", e.target.value)}
                >
                  <option value="0px">No Border</option>
                  <option value="4px">Small Border</option>
                  <option value="8px">Medium Border</option>
                  <option value="12px">Large Border</option>
                  <option value="50%">Rounded</option>
                </select>
              </div>
            </>
          )}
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
