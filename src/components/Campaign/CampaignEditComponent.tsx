import React, { useState, useCallback, useEffect } from 'react';
import { CampaignComponent } from '../../types/campaign'; // Adjust path as needed
import CheckboxRadioGroupEditor from './CheckboxRadioGroupEditor'; // Adjust path as needed
import { useParams, useNavigate } from 'react-router-dom';
import apiCall from '../../utils/apiInterceptor';
import { toast, ToastContainer } from 'react-toastify';
import { ArrowUp, ArrowDown, Trash2, PlusCircle } from 'lucide-react'; // Icons for move/delete
import PageBreadcrumb from '../common/PageBreadCrumb'; // Assuming this path
import BackButton from '../common/BackButton'; // Assuming this path

interface CampaignEditComponentProps {
  // No props needed if it fetches campaign data internally
}

const CampaignEditComponent: React.FC<CampaignEditComponentProps> = () => {
  const { campaignId } = useParams<{ campaignId: string }>();
  const navigate = useNavigate();
  const [campaignName, setCampaignName] = useState<string>('');
  const [components, setComponents] = useState<CampaignComponent[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);

  useEffect(() => {
    const fetchCampaignDetails = async () => {
      if (!campaignId) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const response: any = await apiCall.get(`/campaign/get-campaign/${campaignId}`);
        if (response.success && response.data) {
          setCampaignName(response.data.campaigndesignerName || response.data.campaignName || 'Untitled Campaign');
          // Prioritize 'elements' from the campaign itself, then 'templateId.elements'
          const fetchedElements = response.data.elements || response.data.templateId?.elements || [];
          // Ensure each component has a unique ID for React keys and reordering logic
          setComponents(fetchedElements.map((comp: CampaignComponent) => ({ ...comp, id: comp.id || crypto.randomUUID() })));
        } else {
          toast.error('Failed to load campaign details.');
          navigate('/campaign'); // Redirect if campaign not found
        }
      } catch (error) {
        console.error('Error fetching campaign details:', error);
        toast.error('Error loading campaign details.');
        navigate('/campaign');
      } finally {
        setLoading(false);
      }
    };

    fetchCampaignDetails();
  }, [campaignId, navigate]);

  const moveComponent = useCallback((id: string, direction: 'up' | 'down') => {
    setComponents(prev => {
      const index = prev.findIndex(comp => comp.id === id);
      if (index === -1) return prev;

      const newComponents = [...prev];
      if (direction === 'up' && index > 0) {
        [newComponents[index - 1], newComponents[index]] = [newComponents[index], newComponents[index - 1]];
      } else if (direction === 'down' && index < newComponents.length - 1) {
        [newComponents[index + 1], newComponents[index]] = [newComponents[index], newComponents[index + 1]];
      }
      return newComponents;
    });
  }, []);

  const updateComponent = useCallback((id: string, updates: Partial<CampaignComponent>) => {
    setComponents(prev =>
      prev.map(comp => (comp.id === id ? { ...comp, ...updates } : comp))
    );
  }, []);

  const deleteComponent = useCallback((id: string) => {
    setComponents(prev => prev.filter(comp => comp.id !== id));
  }, []);

  const addComponent = useCallback((type: CampaignComponent['type']) => {
    const newComponent: CampaignComponent = {
      id: crypto.randomUUID(),
      type,
      label: `New ${type.charAt(0).toUpperCase() + type.slice(1)}`,
      content: `This is a new ${type}.`,
      style: {},
      // Add default properties based on type
      ...(type === 'image' && { src: 'https://via.placeholder.com/150', alt: 'Placeholder Image' }),
      ...(type === 'button' && { content: 'Click Me', style: { backgroundColor: '#FACC15', color: '#4C1D95' } }),
      ...(type === 'link' && { content: 'Visit Link', style: { color: '#ffffff' } }),
      ...(type === 'input' && { placeholder: 'Enter text here' }),
      ...(type === 'textarea' && { placeholder: 'Enter longer text here' }),
      ...(type === 'checkboxGroup' && { name: 'checkbox_group', options: [{ value: 'option1', label: 'Option 1' }], layout: 'column' }),
      ...(type === 'radioGroup' && { name: 'radio_group', options: [{ value: 'radio1', label: 'Radio 1' }], layout: 'column' }),
      ...(type === 'spinwheel' && { options: [{ value: 'win', label: 'Win', color: '#ff0000', probability: 50 }] }),
      ...(type === 'timer' && { days: 0, hours: 0, minutes: 5, seconds: 0 }),
    };
    setComponents(prev => [...prev, newComponent]);
  }, []);

  const handleSave = async () => {
    if (!campaignId) {
      toast.error('Campaign ID is missing. Cannot save.');
      return;
    }
    setSaving(true);
    try {
      // Filter out temporary IDs before sending to backend if backend expects specific IDs
      const componentsToSave = components.map(({ id, ...rest }) => ({ ...rest, id: id.startsWith('temp-') ? undefined : id }));
      const response: any = await apiCall.put(`/campaign/update-campaign-elements/${campaignId}`, { elements: componentsToSave });
      if (response.success) {
        toast.success('Campaign components saved successfully!');
        // Optionally navigate back or to a preview page
        // navigate(`/campaign/stat/${campaignId}`);
      } else {
        toast.error(response.message || 'Failed to save campaign components.');
      }
    } catch (error) {
      console.error('Error saving campaign components:', error);
      toast.error('Error saving campaign components.');
    } finally {
      setSaving(false);
    }
  };

  const renderComponentEditor = (component: CampaignComponent, index: number) => {
    const isFirst = index === 0;
    const isLast = index === components.length - 1;

    return (
      <div key={component.id} className="border border-gray-200 dark:border-gray-700 p-4 mb-4 rounded-md bg-white dark:bg-gray-800 shadow-sm">
        <div className="flex justify-between items-center mb-3">
          <h4 className="font-semibold text-gray-900 dark:text-white text-lg">
            {component.label || `${component.type.charAt(0).toUpperCase() + component.type.slice(1)} Component`}
          </h4>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => moveComponent(component.id, 'up')}
              disabled={isFirst}
              className="p-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 transition-colors"
              title="Move Up"
            >
              <ArrowUp size={16} />
            </button>
            <button
              onClick={() => moveComponent(component.id, 'down')}
              disabled={isLast}
              className="p-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 transition-colors"
              title="Move Down"
            >
              <ArrowDown size={16} />
            </button>
            <button
              onClick={() => deleteComponent(component.id)}
              className="p-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
              title="Delete Component"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        {/* Component-specific editors */}
        {(component.type === 'checkboxGroup' || component.type === 'radioGroup') ? (
          <CheckboxRadioGroupEditor component={component} onUpdate={updateComponent} />
        ) : (
          // Generic editor for other component types (can be expanded)
          <div className="space-y-3">
            {/* Label/Content editor */}
            {(component.type === 'heading' || component.type === 'subheading' || component.type === 'text' || component.type === 'button' || component.type === 'link' || component.type === 'social') && (
              <div>
                <label htmlFor={`content-${component.id}`} className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  {component.type === 'button' || component.type === 'link' ? 'Text' : 'Content'}:
                </label>
                <input
                  id={`content-${component.id}`}
                  type="text"
                  value={component.content || component.label || ''}
                  onChange={(e) => updateComponent(component.id, { content: e.target.value, label: e.target.value })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white p-2"
                />
              </div>
            )}

            {/* Image/Video Source editor */}
            {(component.type === 'image' || component.type === 'video') && (
              <div>
                <label htmlFor={`src-${component.id}`} className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Source URL:
                </label>
                <input
                  id={`src-${component.id}`}
                  type="text"
                  value={component.src || ''}
                  onChange={(e) => updateComponent(component.id, { src: e.target.value })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white p-2"
                />
                {component.type === 'image' && component.src && (
                  <img src={component.src} alt="Preview" className="mt-2 max-w-full h-auto rounded-md" />
                )}
                {component.type === 'video' && component.src && (
                  <video src={component.src} controls className="mt-2 max-w-full h-auto rounded-md" />
                )}
              </div>
            )}

            {/* Placeholder editor for inputs/textareas/price/discount/gst/productUrl */}
            {(component.type === 'input' || component.type === 'textarea' || component.type === 'price' || component.type === 'discount' || component.type === 'gst' || component.type === 'productUrl') && (
              <div>
                <label htmlFor={`placeholder-${component.id}`} className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Placeholder/Default Value:
                </label>
                <input
                  id={`placeholder-${component.id}`}
                  type="text"
                  value={component.placeholder || component.content || ''}
                  onChange={(e) => updateComponent(component.id, { placeholder: e.target.value, content: e.target.value })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white p-2"
                />
              </div>
            )}

            {/* Basic Style editor (example: background color for button) */}
            {component.type === 'button' && (
              <div>
                <label htmlFor={`bgColor-${component.id}`} className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Background Color:
                </label>
                <input
                  id={`bgColor-${component.id}`}
                  type="color"
                  value={component.style?.backgroundColor || '#FACC15'}
                  onChange={(e) => updateComponent(component.id, { style: { ...component.style, backgroundColor: e.target.value } })}
                  className="mt-1 block w-full h-10 rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600"
                />
              </div>
            )}

            {/* Timer editor */}
            {component.type === 'timer' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor={`timer-minutes-${component.id}`} className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Minutes:
                  </label>
                  <input
                    id={`timer-minutes-${component.id}`}
                    type="number"
                    min="0"
                    value={component.minutes || 0}
                    onChange={(e) => updateComponent(component.id, { minutes: parseInt(e.target.value) || 0 })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white p-2"
                  />
                </div>
                <div>
                  <label htmlFor={`timer-seconds-${component.id}`} className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Seconds:
                  </label>
                  <input
                    id={`timer-seconds-${component.id}`}
                    type="number"
                    min="0"
                    max="59"
                    value={component.seconds || 0}
                    onChange={(e) => updateComponent(component.id, { seconds: parseInt(e.target.value) || 0 })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white p-2"
                  />
                </div>
              </div>
            )}

            {/* Spinwheel options editor (simplified) */}
            {component.type === 'spinwheel' && (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Spinwheel Options:</label>
                {component.options?.map((option, optIndex) => (
                  <div key={optIndex} className="flex items-center space-x-2">
                    <input
                      type="text"
                      placeholder="Label"
                      value={option.label || ''}
                      onChange={(e) => {
                        const newOptions = [...(component.options || [])];
                        newOptions[optIndex] = { ...newOptions[optIndex], label: e.target.value };
                        updateComponent(component.id, { options: newOptions });
                      }}
                      className="block w-1/2 rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white p-2 text-sm"
                    />
                    <input
                      type="color"
                      value={option.color || '#cccccc'}
                      onChange={(e) => {
                        const newOptions = [...(component.options || [])];
                        newOptions[optIndex] = { ...newOptions[optIndex], color: e.target.value };
                        updateComponent(component.id, { options: newOptions });
                      }}
                      className="block w-1/4 h-10 rounded-md border-gray-300 shadow-sm dark:bg-gray-700 dark:border-gray-600"
                    />
                    <button
                      onClick={() => {
                        const newOptions = component.options?.filter((_, i) => i !== optIndex);
                        updateComponent(component.id, { options: newOptions });
                      }}
                      className="p-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors flex items-center justify-center"
                      title="Remove Option"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => {
                    updateComponent(component.id, {
                      options: [...(component.options || []), { value: `option${(component.options?.length || 0) + 1}`, label: `Option ${(component.options?.length || 0) + 1}`, color: '#cccccc', probability: 100 }]
                    });
                  }}
                  className="mt-2 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm flex items-center gap-1"
                >
                  <PlusCircle size={16} /> Add Spinwheel Option
                </button>
              </div>
            )}

            {/* Add more specific editors for other types here */}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-300">Loading campaign...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} />
      <BackButton />
      <PageBreadcrumb pageTitle={`Edit Campaign: ${campaignName}`} />
      <div className="p-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
            Edit Campaign: {campaignName}
          </h2>

          <div className="mb-6 p-4 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 shadow-sm">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Add New Component</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {[
                'heading', 'subheading', 'text', 'image', 'button', 'link', 'divider', 'video', 'input', 'textarea',
                'price', 'discount', 'gst', 'productUrl', 'social', 'feedback', 'spinwheel', 'timer', 'checkboxGroup', 'radioGroup'
              ].map(type => (
                <button
                  key={type}
                  onClick={() => addComponent(type as CampaignComponent['type'])}
                  className="flex items-center justify-center px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
                >
                  <PlusCircle size={16} className="mr-2" /> {type.charAt(0).toUpperCase() + type.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            {components.length > 0 ? (
              components.map(renderComponentEditor)
            ) : (
              <div className="text-center p-8 border border-dashed border-gray-300 dark:border-gray-600 rounded-md text-gray-500 dark:text-gray-400">
                No components added yet. Use the "Add New Component" section above.
              </div>
            )}
          </div>

          <div className="mt-8 flex justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {saving && <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></span>}
              {saving ? 'Saving...' : 'Save Campaign Components'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default CampaignEditComponent;