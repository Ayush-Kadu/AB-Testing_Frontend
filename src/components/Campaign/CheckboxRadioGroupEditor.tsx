import React from 'react';
import { CampaignComponent } from '../../types/campaign'; // Adjust path as needed
import { Plus, Trash2 } from 'lucide-react'; // Assuming lucide-react is available

interface CheckboxRadioGroupEditorProps {
  component: CampaignComponent;
  onUpdate: (componentId: string, updates: Partial<CampaignComponent>) => void;
}

const CheckboxRadioGroupEditor: React.FC<CheckboxRadioGroupEditorProps> = ({ component, onUpdate }) => {
  if (component.type !== 'checkboxGroup' && component.type !== 'radioGroup') {
    return null; // This editor is only for these types
  }

  const handleOptionChange = (index: number, field: 'value' | 'label', newValue: string) => {
    const newOptions = component.options?.map((opt, i) =>
      i === index ? { ...opt, [field]: newValue } : opt
    );
    onUpdate(component.id, { options: newOptions });
  };

  const addOption = () => {
    onUpdate(component.id, {
      options: [...(component.options || []), { value: '', label: '' }]
    });
  };

  const removeOption = (index: number) => {
    const newOptions = component.options?.filter((_, i) => i !== index);
    onUpdate(component.id, { options: newOptions });
  };

  return (
    <div className="space-y-4 p-4 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800">
      <h5 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
        {component.type === 'checkboxGroup' ? 'Checkbox Group' : 'Radio Button Group'} Settings
      </h5>

      {/* Group Label */}
      <div>
        <label htmlFor={`label-${component.id}`} className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Group Label:
        </label>
        <input
          id={`label-${component.id}`}
          type="text"
          value={component.label || ''}
          onChange={(e) => onUpdate(component.id, { label: e.target.value })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white p-2"
          placeholder="e.g., Select your preferences"
        />
      </div>

      {/* Group Name (for form submission) */}
      <div>
        <label htmlFor={`name-${component.id}`} className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          HTML Name Attribute:
        </label>
        <input
          id={`name-${component.id}`}
          type="text"
          value={component.name || ''}
          onChange={(e) => onUpdate(component.id, { name: e.target.value })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white p-2"
          placeholder="e.g., favorite_colors"
        />
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          This name is used when the form is submitted. All items in this group will share this name.
        </p>
      </div>

      {/* Layout Options (Row/Column) */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Layout:
        </label>
        <div className="mt-1 flex flex-wrap gap-4">
          <label className="inline-flex items-center">
            <input
              type="radio"
              className="form-radio text-blue-600"
              name={`layout-${component.id}`}
              value="row"
              checked={component.layout === 'row' || !component.layout}
              onChange={() => onUpdate(component.id, { layout: 'row' })}
            />
            <span className="ml-2 text-gray-700 dark:text-gray-300">Row</span>
          </label>
          <label className="inline-flex items-center">
            <input
              type="radio"
              className="form-radio text-blue-600"
              name={`layout-${component.id}`}
              value="column"
              checked={component.layout === 'column'}
              onChange={() => onUpdate(component.id, { layout: 'column' })}
            />
            <span className="ml-2 text-gray-700 dark:text-gray-300">Column</span>
          </label>
          <label className="inline-flex items-center">
            <input
              type="radio"
              className="form-radio text-blue-600"
              name={`layout-${component.id}`}
              value="columns-2"
              checked={component.layout === 'columns-2'}
              onChange={() => onUpdate(component.id, { layout: 'columns-2' })}
            />
            <span className="ml-2 text-gray-700 dark:text-gray-300">2 Columns</span>
          </label>
          <label className="inline-flex items-center">
            <input
              type="radio"
              className="form-radio text-blue-600"
              name={`layout-${component.id}`}
              value="columns-3"
              checked={component.layout === 'columns-3'}
              onChange={() => onUpdate(component.id, { layout: 'columns-3' })}
            />
            <span className="ml-2 text-gray-700 dark:text-gray-300">3 Columns</span>
          </label>
        </div>
      </div>

      {/* Options Editor */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Options:
        </label>
        {component.options?.map((option, index) => (
          <div key={index} className="flex items-center space-x-2 mb-2">
            <input
              type="text"
              placeholder="Value"
              value={option.value}
              onChange={(e) => handleOptionChange(index, 'value', e.target.value)}
              className="block w-1/2 rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white p-2 text-sm"
            />
            <input
              type="text"
              placeholder="Label"
              value={option.label}
              onChange={(e) => handleOptionChange(index, 'label', e.target.value)}
              className="block w-1/2 rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white p-2 text-sm"
            />
            <button
              onClick={() => removeOption(index)}
              className="p-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors flex items-center justify-center"
              title="Remove Option"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
        <button
          onClick={addOption}
          className="mt-2 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm flex items-center gap-1"
        >
          <Plus size={16} /> Add Option
        </button>
      </div>

      {/* Preview */}
      <div className="mt-4 p-3 border border-dashed border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-900">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Preview:</p>
        <div className={getLayoutClass(component.layout || 'row')}>
          {component.options?.map((option, index) => (
            <label key={index} className="flex items-center space-x-2 text-gray-800 dark:text-gray-200">
              <input
                type={component.type === 'checkboxGroup' ? 'checkbox' : 'radio'}
                name={component.name || `default_${component.id}`}
                value={option.value}
                disabled // Disable for preview
                className="form-checkbox text-blue-600"
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

// Helper function for Tailwind CSS classes based on layout
const getLayoutClass = (layout: CampaignComponent['layout']) => {
  switch (layout) {
    case 'column':
      return 'flex flex-col space-y-2';
    case 'columns-2':
      return 'grid grid-cols-2 gap-x-4 gap-y-2';
    case 'columns-3':
    return 'grid grid-cols-3 gap-x-4 gap-y-2';
    case 'row':
    default:
      return 'flex flex-wrap gap-x-4 gap-y-2';
  }
};

export default CheckboxRadioGroupEditor;