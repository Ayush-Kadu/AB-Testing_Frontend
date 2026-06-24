// components/EditorPanel.tsx
import React from "react";

const ColorPickerWithDropper = ({ label, value, onChange }: { label?: string, value: string, onChange: (val: string) => void }) => {
  const handleEyeDropper = async () => {
    if ('EyeDropper' in window) {
      try {
        const eyeDropper = new (window as any).EyeDropper();
        const result = await eyeDropper.open();
        onChange(result.sRGBHex);
      } catch (e) {
        console.log(e);
      }
    } else {
      alert("EyeDropper is not supported in your browser.");
    }
  };

  return (
    <div className="w-full">
      {label && <label className="block text-gray-700 mb-2 font-medium">{label}</label>}
      <div className="flex items-center gap-2">
        <input
          type="color"
          className="w-10 h-10 border rounded p-1 cursor-pointer flex-shrink-0"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <input
          type="text"
          className="flex-1 p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none uppercase"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        {'EyeDropper' in window && (
          <button
            type="button"
            onClick={handleEyeDropper}
            className="p-2 bg-gray-100 hover:bg-gray-200 border rounded text-gray-600 flex-shrink-0"
            title="Pick color from screen"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/></svg>
          </button>
        )}
      </div>
    </div>
  );
};

interface EditorPanelProps {
  selectedElement: string | null;
  elementType?: string | null;
  content: any;
  styles: any;
  subCategory?: string;
  fontSizeOptions: any[];
  fontFamilyOptions: any[];
  onContentChange: (element: string, value: any) => void;
  onStyleChange: (element: string, styleType: string, value: any) => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  radioLayout?: 'row' | 'column';
  onRadioLayoutChange?: (value: 'row' | 'column') => void;
}

const EditorPanel: React.FC<EditorPanelProps> = ({
  selectedElement,
  elementType,
  content,
  styles,
  subCategory,
  fontSizeOptions,
  fontFamilyOptions,
  onContentChange,
  onStyleChange,
  onMoveUp,
  onMoveDown,
  canMoveUp = false,
  canMoveDown = false,
  radioLayout = 'row',
  onRadioLayoutChange,
}) => {
  console.log(selectedElement)
  
  // Helper to get current duration or convert from HH:MM:SS
  const getTimerSettings = () => {
    if (!selectedElement) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    const duration = styles[selectedElement]?.duration || 0;
    if (duration > 0) {
      return {
        days: Math.floor(duration / 86400),
        hours: Math.floor((duration % 86400) / 3600),
        minutes: Math.floor((duration % 3600) / 60),
        seconds: duration % 60
      };
    }
    return { days: 0, hours: 0, minutes: 5, seconds: 0 }; // Default 5 mins
  };

  const timerSettings = elementType === 'timer' ? getTimerSettings() : null;

  return (
    <div className="bg-white p-4 rounded shadow-md">
      <h2 className="text-xl font-bold mb-4">Edit Component</h2>

      {selectedElement ? (
        <div className="flex flex-col gap-4 mb-4">
          <div className="flex flex-wrap gap-2 items-center">
            {onMoveUp && onMoveDown && (
              <>
                <button
                  type="button"
                  disabled={!canMoveUp}
                  onClick={onMoveUp}
                  className={`px-3 py-2 rounded border text-sm ${canMoveUp ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700' : 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'}`}
                >
                  ↑ Move up
                </button>
                <button
                  type="button"
                  disabled={!canMoveDown}
                  onClick={onMoveDown}
                  className={`px-3 py-2 rounded border text-sm ${canMoveDown ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700' : 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'}`}
                >
                  ↓ Move down
                </button>
              </>
            )}
            {elementType === 'radio' && onRadioLayoutChange && (
              <div className="flex items-center gap-2 ml-auto">
                <span className="text-sm font-medium">Radio layout:</span>
                <button
                  type="button"
                  onClick={() => onRadioLayoutChange('row')}
                  className={`px-3 py-2 rounded text-sm ${radioLayout === 'row' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  Row
                </button>
                <button
                  type="button"
                  onClick={() => onRadioLayoutChange('column')}
                  className={`px-3 py-2 rounded text-sm ${radioLayout === 'column' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  Column
                </button>
              </div>
            )}
          </div>
        </div>
      ) : null}

      {selectedElement ? (
        <div className="space-y-4">
          {selectedElement === 'image' || elementType === 'image' ? (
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
          ) : selectedElement === 'emailPlaceholder' || elementType === 'email' ? (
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
          ) : elementType === 'timer' ? (
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 mb-2 font-medium">Timer Duration</label>
                <div className="flex gap-2">
                  <div className="flex flex-col">
                    <label className="text-xs text-gray-500">Days</label>
                    <input
                      type="number"
                      min="0"
                      className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                      value={timerSettings?.days || 0}
                      onChange={(e) => {
                        const d = parseInt(e.target.value) || 0;
                        const h = timerSettings?.hours || 0;
                        const m = timerSettings?.minutes || 0;
                        const s = timerSettings?.seconds || 0;
                        onStyleChange(selectedElement, 'duration', d * 86400 + h * 3600 + m * 60 + s);
                      }}
                    />
                  </div>
                  <div className="flex flex-col">
                    <label className="text-xs text-gray-500">Hours</label>
                    <input
                      type="number"
                      min="0"
                      max="23"
                      className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                      value={timerSettings?.hours || 0}
                      onChange={(e) => {
                        const d = timerSettings?.days || 0;
                        const h = parseInt(e.target.value) || 0;
                        const m = timerSettings?.minutes || 0;
                        const s = timerSettings?.seconds || 0;
                        onStyleChange(selectedElement, 'duration', d * 86400 + h * 3600 + m * 60 + s);
                      }}
                    />
                  </div>
                  <div className="flex flex-col">
                    <label className="text-xs text-gray-500">Minutes</label>
                    <input
                      type="number"
                      min="0"
                      max="59"
                      className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                      value={timerSettings?.minutes || 0}
                      onChange={(e) => {
                        const d = timerSettings?.days || 0;
                        const h = timerSettings?.hours || 0;
                        const m = parseInt(e.target.value) || 0;
                        const s = timerSettings?.seconds || 0;
                        onStyleChange(selectedElement, 'duration', d * 86400 + h * 3600 + m * 60 + s);
                      }}
                    />
                  </div>
                  <div className="flex flex-col">
                    <label className="text-xs text-gray-500">Seconds</label>
                    <input
                      type="number"
                      min="0"
                      max="59"
                      className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                      value={timerSettings?.seconds || 0}
                      onChange={(e) => {
                        const d = timerSettings?.days || 0;
                        const h = timerSettings?.hours || 0;
                        const m = timerSettings?.minutes || 0;
                        const s = parseInt(e.target.value) || 0;
                        onStyleChange(selectedElement, 'duration', d * 86400 + h * 3600 + m * 60 + s);
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : selectedElement === 'spinwheel' || elementType === 'spinwheel' ? (
            <div className="space-y-4">
              <label className="block text-gray-700 mb-2 font-medium">Spin Wheel Options (Edit up to 8 options)</label>
              <div className="grid grid-cols-2 gap-2">
                {[0, 1, 2, 3, 4, 5, 6, 7].map((idx: number) => {
                  const currentOptions = Array.isArray(content[selectedElement]) ? content[selectedElement] : [];
                  const optionValue = currentOptions[idx] || '';
                  return (
                    <div key={idx} className="flex flex-col gap-1">
                      <label className="text-xs text-gray-600 font-medium">Option {idx + 1}</label>
                      <input
                        type="text"
                        className="w-full p-2 border rounded text-sm focus:ring focus:ring-blue-300 focus:outline-none"
                        value={optionValue}
                        onChange={(e) => {
                          const newOptions = Array.isArray(content[selectedElement]) ? [...content[selectedElement]] : [];
                          newOptions[idx] = e.target.value;
                          // Remove empty trailing options
                          while (newOptions.length > 0 && newOptions[newOptions.length - 1] === '') {
                            newOptions.pop();
                          }
                          onContentChange(selectedElement, newOptions);
                        }}
                        placeholder={`Option ${idx + 1}`}
                      />
                    </div>
                  );
                })}
              </div>
              <p className="text-xs text-gray-500 mt-2">Enter text for each option. Leave empty to skip.</p>
            </div>
          ) : elementType === 'price' || elementType === 'discount' || elementType === 'gst' ? (
            <div>
              <label className="block text-gray-700 mb-2 font-medium">
                {elementType === 'price' ? 'Enter Price' : elementType === 'discount' ? 'Enter Discount (%)' : 'Enter GST (%)'}
              </label>
              <input
                type="text"
                className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                value={content[selectedElement] || ''}
                onChange={(e) => onContentChange(selectedElement, e.target.value)}
                placeholder={elementType === 'price' ? '0' : elementType === 'discount' ? '0' : '0'}
              />
            </div>
          ) : elementType === 'spinwheel' ? null : (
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

          {selectedElement !== 'image' && elementType !== 'image' && selectedElement !== 'emailPlaceholder' && elementType !== 'email' && elementType !== 'spinwheel' && elementType !== 'price' && elementType !== 'discount' && elementType !== 'gst' && (
            <>
              <ColorPickerWithDropper
                label={elementType === 'timer' ? 'Text Color' : 'Font Color'}
                value={styles[selectedElement]?.color || '#FFFFFF'}
                onChange={(val) => onStyleChange(selectedElement, "color", val)}
              />
              
              {(elementType === 'timer' || elementType === 'input' || elementType === 'textarea' || elementType === 'button') && (
                <ColorPickerWithDropper
                  label="Background Color"
                  value={styles[selectedElement]?.backgroundColor || '#ffffff'}
                  onChange={(val) => onStyleChange(selectedElement, "backgroundColor", val)}
                />
              )}

              {elementType === 'button' && (
                <>
                  <div>
                    <label className="block text-gray-700 mb-2 font-medium">Button Size</label>
                    <select
                      className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                      value={styles[selectedElement]?.padding || '0.75rem 1.5rem'}
                      onChange={(e) => onStyleChange(selectedElement, "padding", e.target.value)}
                    >
                      <option value="0.25rem 0.75rem">Small</option>
                      <option value="0.5rem 1rem">Medium</option>
                      <option value="0.75rem 1.5rem">Default</option>
                      <option value="1rem 2rem">Large</option>
                      <option value="1.25rem 2.5rem">Extra Large</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-700 mb-2 font-medium">Button Width</label>
                    <select
                      className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                      value={styles[selectedElement]?.width || '100%'}
                      onChange={(e) => onStyleChange(selectedElement, "width", e.target.value)}
                    >
                      <option value="auto">Auto (fit content)</option>
                      <option value="50%">50% Width</option>
                      <option value="75%">75% Width</option>
                      <option value="100%">Full Width</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-700 mb-2 font-medium">Button Corner Radius</label>
                    <select
                      className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                      value={styles[selectedElement]?.borderRadius || '9999px'}
                      onChange={(e) => onStyleChange(selectedElement, "borderRadius", e.target.value)}
                    >
                      <option value="0px">Square</option>
                      <option value="4px">Slightly Rounded</option>
                      <option value="8px">Rounded</option>
                      <option value="12px">More Rounded</option>
                      <option value="9999px">Pill Shape</option>
                    </select>
                  </div>
                </>
              )}

              {elementType !== 'timer' && (
                <>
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
            </>
          )}

          {(selectedElement === 'image' || elementType === 'image') && (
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
        <div className="space-y-4">
          <h3 className="font-semibold text-gray-800">Template Background</h3>

          {subCategory && (
            <div>
              <label className="block text-gray-700 mb-2 font-medium">Template Position</label>
              <select
                className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none mb-4"
                value={styles.templateContainer?.floatPosition || (subCategory === "Side Bar" ? "left" : subCategory === "Floating Bar" ? "top" : "center")}
                onChange={(e) => onStyleChange('templateContainer', 'floatPosition', e.target.value)}
              >
                <option value="center">Center</option>
                <option value="left">Left</option>
                <option value="right">Right</option>
                <option value="top">Top</option>
                <option value="bottom">Bottom</option>
                <option value="top-left">Top Left</option>
                <option value="bottom-left">Bottom Left</option>
                <option value="top-right">Top Right</option>
                <option value="bottom-right">Bottom Right</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-gray-700 mb-2 font-medium">Background Type</label>
            <select
               className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none mb-4"
               value={styles.templateContainer?.backgroundType || 'solid'}
               onChange={(e) => {
                 onStyleChange('templateContainer', 'backgroundType', e.target.value);
                 if (e.target.value === 'solid') {
                    onStyleChange('templateContainer', 'background', styles.templateContainer?.solidColor || '#6B21A8');
                 } else {
                    onStyleChange('templateContainer', 'background', `linear-gradient(to right, ${styles.templateContainer?.gradientStart || '#6B21A8'}, ${styles.templateContainer?.gradientEnd || '#3B82F6'})`);
                 }
               }}
            >
               <option value="solid">Solid Color</option>
               <option value="gradient">Gradient</option>
            </select>
            
            {styles.templateContainer?.backgroundType === 'gradient' ? (
              <div className="flex flex-col gap-4">
                <ColorPickerWithDropper
                  label="Gradient Start"
                  value={styles.templateContainer?.gradientStart || '#6B21A8'}
                  onChange={(val) => {
                     onStyleChange('templateContainer', 'gradientStart', val);
                     onStyleChange('templateContainer', 'background', `linear-gradient(to right, ${val}, ${styles.templateContainer?.gradientEnd || '#3B82F6'})`);
                  }}
                />
                <ColorPickerWithDropper
                  label="Gradient End"
                  value={styles.templateContainer?.gradientEnd || '#3B82F6'}
                  onChange={(val) => {
                     onStyleChange('templateContainer', 'gradientEnd', val);
                     onStyleChange('templateContainer', 'background', `linear-gradient(to right, ${styles.templateContainer?.gradientStart || '#6B21A8'}, ${val})`);
                  }}
                />
              </div>
            ) : (
              <ColorPickerWithDropper
                label="Solid Color"
                value={styles.templateContainer?.solidColor || '#6B21A8'}
                onChange={(val) => {
                   onStyleChange('templateContainer', 'solidColor', val);
                   onStyleChange('templateContainer', 'background', val);
                }}
              />
            )}
          </div>
          <div className="text-gray-600 italic text-sm mt-4">
            Click on any element in the preview to edit its specific properties
          </div>
        </div>
      )}
    </div>
  );
};

export default EditorPanel;
