import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { toast } from 'react-toastify';
import apiCall from '../../utils/apiInterceptor';

interface TemplateComponent {
    type: 'HEADER' | 'BODY' | 'FOOTER' | 'BUTTONS';
    format?: 'TEXT' | 'IMAGE' | 'VIDEO' | 'DOCUMENT';
    text?: string;
    buttons?: Array<{
        type: 'QUICK_REPLY' | 'URL' | 'PHONE_NUMBER';
        text: string;
        url?: string;
        phone_number?: string;
    }>;
}

interface TemplateCreatorProps {
    onSuccess?: () => void;
    onClose?: () => void;
}

const TemplateCreator: React.FC<TemplateCreatorProps> = ({ onSuccess, onClose }) => {
    const [templateName, setTemplateName] = useState('');
    const [language, setLanguage] = useState('en_US');
    const [category, setCategory] = useState('MARKETING');
    const [components, setComponents] = useState<TemplateComponent[]>([
        { type: 'BODY', text: '' }
    ]);
    const [loading, setLoading] = useState(false);

    const categories = [
        { value: 'MARKETING', label: 'Marketing' },
        { value: 'UTILITY', label: 'Utility' },
        { value: 'AUTHENTICATION', label: 'Authentication' }
    ];

    const languages = [
        { value: 'en_US', label: 'English (US)' },
        { value: 'en_GB', label: 'English (UK)' },
        { value: 'es', label: 'Spanish' },
        { value: 'fr', label: 'French' },
        { value: 'de', label: 'German' },
        { value: 'pt_BR', label: 'Portuguese (Brazil)' },
        { value: 'hi', label: 'Hindi' }
    ];

    const addComponent = (type: 'HEADER' | 'FOOTER' | 'BUTTONS') => {
        const newComponent: TemplateComponent = { type };
        if (type === 'HEADER') {
            newComponent.format = 'TEXT';
            newComponent.text = '';
        } else if (type === 'FOOTER') {
            newComponent.text = '';
        } else if (type === 'BUTTONS') {
            newComponent.buttons = [{ type: 'QUICK_REPLY', text: '' }];
        }
        setComponents([...components, newComponent]);
    };

    const removeComponent = (index: number) => {
        setComponents(components.filter((_, i) => i !== index));
    };

    const updateComponent = (index: number, field: string, value: any) => {
        const updated = [...components];
        updated[index] = { ...updated[index], [field]: value };
        setComponents(updated);
    };

    const addButton = (componentIndex: number) => {
        const updated = [...components];
        if (updated[componentIndex].buttons) {
            updated[componentIndex].buttons!.push({ type: 'QUICK_REPLY', text: '' });
        }
        setComponents(updated);
    };

    const updateButton = (componentIndex: number, buttonIndex: number, field: string, value: any) => {
        const updated = [...components];
        if (updated[componentIndex].buttons) {
            updated[componentIndex].buttons![buttonIndex] = {
                ...updated[componentIndex].buttons![buttonIndex],
                [field]: value
            };
        }
        setComponents(updated);
    };

    const removeButton = (componentIndex: number, buttonIndex: number) => {
        const updated = [...components];
        if (updated[componentIndex].buttons) {
            updated[componentIndex].buttons = updated[componentIndex].buttons!.filter((_, i) => i !== buttonIndex);
        }
        setComponents(updated);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Validation
        if (!templateName.trim()) {
            toast.error('Template name is required');
            return;
        }

        const bodyComponent = components.find(c => c.type === 'BODY');
        if (!bodyComponent || !bodyComponent.text?.trim()) {
            toast.error('Template body is required');
            return;
        }

        setLoading(true);
        try {
            const response: any = await apiCall.post('/auth/whatsapp/templates/create', {
                name: templateName.toLowerCase().replace(/\s+/g, '_'),
                language,
                category,
                components: components.map(comp => {
                    const component: any = { type: comp.type };
                    if (comp.format) component.format = comp.format;
                    if (comp.text) component.text = comp.text;
                    if (comp.buttons) component.buttons = comp.buttons;
                    return component;
                })
            });

            if (response.success) {
                toast.success('Template submitted for approval! You will be notified within 24 hours.');
                // Reset form
                setTemplateName('');
                setComponents([{ type: 'BODY', text: '' }]);
                if (onSuccess) onSuccess();
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to create template');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Create WhatsApp Template
                </h3>
                {onClose && (
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                        <X className="w-5 h-5" />
                    </button>
                )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Template Name */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Template Name *
                    </label>
                    <input
                        type="text"
                        value={templateName}
                        onChange={(e) => setTemplateName(e.target.value)}
                        placeholder="e.g., welcome_message"
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        required
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Use lowercase letters, numbers, and underscores only
                    </p>
                </div>

                {/* Category and Language */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Category *
                        </label>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        >
                            {categories.map(cat => (
                                <option key={cat.value} value={cat.value}>{cat.label}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Language *
                        </label>
                        <select
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        >
                            {languages.map(lang => (
                                <option key={lang.value} value={lang.value}>{lang.label}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Components */}
                <div className="space-y-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Template Components
                    </label>

                    {components.map((component, index) => (
                        <div key={index} className="border border-gray-300 dark:border-gray-600 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    {component.type}
                                </span>
                                {component.type !== 'BODY' && (
                                    <button
                                        type="button"
                                        onClick={() => removeComponent(index)}
                                        className="text-red-500 hover:text-red-700"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                )}
                            </div>

                            {component.type === 'HEADER' && (
                                <>
                                    <select
                                        value={component.format}
                                        onChange={(e) => updateComponent(index, 'format', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg mb-2 dark:bg-gray-700 dark:text-white"
                                    >
                                        <option value="TEXT">Text</option>
                                        <option value="IMAGE">Image</option>
                                        <option value="VIDEO">Video</option>
                                        <option value="DOCUMENT">Document</option>
                                    </select>
                                    {component.format === 'TEXT' && (
                                        <input
                                            type="text"
                                            value={component.text || ''}
                                            onChange={(e) => updateComponent(index, 'text', e.target.value)}
                                            placeholder="Header text"
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
                                        />
                                    )}
                                </>
                            )}

                            {(component.type === 'BODY' || component.type === 'FOOTER') && (
                                <textarea
                                    value={component.text || ''}
                                    onChange={(e) => updateComponent(index, 'text', e.target.value)}
                                    placeholder={`${component.type.toLowerCase()} text`}
                                    rows={component.type === 'BODY' ? 4 : 2}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
                                    required={component.type === 'BODY'}
                                />
                            )}

                            {component.type === 'BUTTONS' && (
                                <div className="space-y-2">
                                    {component.buttons?.map((button, btnIndex) => (
                                        <div key={btnIndex} className="flex gap-2">
                                            <select
                                                value={button.type}
                                                onChange={(e) => updateButton(index, btnIndex, 'type', e.target.value)}
                                                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
                                            >
                                                <option value="QUICK_REPLY">Quick Reply</option>
                                                <option value="URL">URL</option>
                                                <option value="PHONE_NUMBER">Phone</option>
                                            </select>
                                            <input
                                                type="text"
                                                value={button.text}
                                                onChange={(e) => updateButton(index, btnIndex, 'text', e.target.value)}
                                                placeholder="Button text"
                                                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
                                            />
                                            {button.type === 'URL' && (
                                                <input
                                                    type="url"
                                                    value={button.url || ''}
                                                    onChange={(e) => updateButton(index, btnIndex, 'url', e.target.value)}
                                                    placeholder="https://..."
                                                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
                                                />
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => removeButton(index, btnIndex)}
                                                className="text-red-500 hover:text-red-700"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={() => addButton(index)}
                                        className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400"
                                    >
                                        + Add Button
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}

                    {/* Add Component Buttons */}
                    <div className="flex gap-2">
                        {!components.find(c => c.type === 'HEADER') && (
                            <button
                                type="button"
                                onClick={() => addComponent('HEADER')}
                                className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:text-white"
                            >
                                <Plus className="w-4 h-4 inline mr-1" />
                                Add Header
                            </button>
                        )}
                        {!components.find(c => c.type === 'FOOTER') && (
                            <button
                                type="button"
                                onClick={() => addComponent('FOOTER')}
                                className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:text-white"
                            >
                                <Plus className="w-4 h-4 inline mr-1" />
                                Add Footer
                            </button>
                        )}
                        {!components.find(c => c.type === 'BUTTONS') && (
                            <button
                                type="button"
                                onClick={() => addComponent('BUTTONS')}
                                className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:text-white"
                            >
                                <Plus className="w-4 h-4 inline mr-1" />
                                Add Buttons
                            </button>
                        )}
                    </div>
                </div>

                {/* Submit Button */}
                <div className="flex gap-3">
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                    >
                        {loading ? 'Submitting...' : 'Submit for Approval'}
                    </button>
                    {onClose && (
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:text-white"
                        >
                            Cancel
                        </button>
                    )}
                </div>

                {/* Info */}
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                    <p className="text-sm text-blue-800 dark:text-blue-300">
                        <strong>Note:</strong> Templates are reviewed by Meta and typically approved within 24 hours. 
                        You'll receive a notification once your template is approved or if changes are needed.
                    </p>
                </div>
            </form>
        </div>
    );
};

export default TemplateCreator;
