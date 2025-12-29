import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import apiCall from '../../utils/apiInterceptor';

interface WhatsAppMultiTenantDetailsProps {
  whatsappData: any;
  onRefresh?: () => void;
  onDisconnect?: () => void;
}

// Multi-Tenant Template Creator Wrapper
const MultiTenantTemplateCreator: React.FC<{
  phoneNumberId: string;
  onSuccess?: () => void;
  onClose?: () => void;
}> = ({ phoneNumberId, onSuccess, onClose }) => {
  const [templateName, setTemplateName] = useState('');
  const [language, setLanguage] = useState('en_US');
  const [category, setCategory] = useState('MARKETING');
  const [components, setComponents] = useState<any[]>([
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
    const newComponent: any = { type };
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
    setComponents(components.filter((_component: any, i: number) => i !== index));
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
      updated[componentIndex].buttons = updated[componentIndex].buttons!.filter((_button: any, i: number) => i !== buttonIndex);
    }
    setComponents(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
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
      const response: any = await apiCall.post('/auth/whatsapp/multi-tenant/templates', {
        phoneNumberId,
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
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Template Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={templateName}
          onChange={(e) => setTemplateName(e.target.value)}
          placeholder="e.g., welcome_message"
          className="w-full rounded border border-stroke bg-gray px-4 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
          required
        />
        <p className="text-xs text-gray-500 mt-1">Use lowercase letters, numbers, and underscores only</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Category <span className="text-red-500">*</span>
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded border border-stroke bg-gray px-4 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
            required
          >
            {categories.map(cat => (
              <option key={cat.value} value={cat.value}>{cat.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Language <span className="text-red-500">*</span>
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full rounded border border-stroke bg-gray px-4 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
            required
          >
            {languages.map(lang => (
              <option key={lang.value} value={lang.value}>{lang.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Template Components
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => addComponent('HEADER')}
              className="text-xs px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 dark:bg-blue-900/20 dark:text-blue-400"
            >
              + Header
            </button>
            <button
              type="button"
              onClick={() => addComponent('FOOTER')}
              className="text-xs px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 dark:bg-green-900/20 dark:text-green-400"
            >
              + Footer
            </button>
            <button
              type="button"
              onClick={() => addComponent('BUTTONS')}
              className="text-xs px-3 py-1 bg-purple-100 text-purple-700 rounded hover:bg-purple-200 dark:bg-purple-900/20 dark:text-purple-400"
            >
              + Buttons
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {components.map((component, index) => (
            <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {component.type}
                </span>
                {components.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeComponent(index)}
                    className="text-red-600 hover:text-red-800 dark:text-red-400"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>

              {component.type === 'HEADER' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                      Format
                    </label>
                    <select
                      value={component.format || 'TEXT'}
                      onChange={(e) => updateComponent(index, 'format', e.target.value)}
                      className="w-full rounded border border-stroke bg-gray px-3 py-2 text-sm text-black dark:bg-meta-4 dark:text-white"
                    >
                      <option value="TEXT">Text</option>
                      <option value="IMAGE">Image</option>
                      <option value="VIDEO">Video</option>
                      <option value="DOCUMENT">Document</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                      Text
                    </label>
                    <input
                      type="text"
                      value={component.text || ''}
                      onChange={(e) => updateComponent(index, 'text', e.target.value)}
                      placeholder="Header text"
                      className="w-full rounded border border-stroke bg-gray px-3 py-2 text-sm text-black dark:bg-meta-4 dark:text-white"
                    />
                  </div>
                </div>
              )}

              {component.type === 'BODY' && (
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Body Text <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={component.text || ''}
                    onChange={(e) => updateComponent(index, 'text', e.target.value)}
                    placeholder="Enter your message template body. Use {{1}} for variables."
                    rows={4}
                    className="w-full rounded border border-stroke bg-gray px-3 py-2 text-sm text-black dark:bg-meta-4 dark:text-white"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">Use {'{{1}}'}, {'{{2}}'}, etc. for dynamic variables</p>
                </div>
              )}

              {component.type === 'FOOTER' && (
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Footer Text
                  </label>
                  <input
                    type="text"
                    value={component.text || ''}
                    onChange={(e) => updateComponent(index, 'text', e.target.value)}
                    placeholder="Footer text (optional)"
                    className="w-full rounded border border-stroke bg-gray px-3 py-2 text-sm text-black dark:bg-meta-4 dark:text-white"
                  />
                </div>
              )}

              {component.type === 'BUTTONS' && (
                <div className="space-y-3">
                  {component.buttons?.map((button: any, btnIndex: number) => (
                    <div key={btnIndex} className="border border-gray-200 dark:border-gray-700 rounded p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                          Button {btnIndex + 1}
                        </span>
                        {component.buttons!.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeButton(index, btnIndex)}
                            className="text-red-600 hover:text-red-800 dark:text-red-400"
                          >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        )}
                      </div>
                      <div className="space-y-2">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                            Type
                          </label>
                          <select
                            value={button.type}
                            onChange={(e) => updateButton(index, btnIndex, 'type', e.target.value)}
                            className="w-full rounded border border-stroke bg-gray px-3 py-2 text-sm text-black dark:bg-meta-4 dark:text-white"
                          >
                            <option value="QUICK_REPLY">Quick Reply</option>
                            <option value="URL">URL</option>
                            <option value="PHONE_NUMBER">Phone Number</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                            Text
                          </label>
                          <input
                            type="text"
                            value={button.text || ''}
                            onChange={(e) => updateButton(index, btnIndex, 'text', e.target.value)}
                            placeholder="Button text"
                            className="w-full rounded border border-stroke bg-gray px-3 py-2 text-sm text-black dark:bg-meta-4 dark:text-white"
                          />
                        </div>
                        {button.type === 'URL' && (
                          <div>
                            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                              URL
                            </label>
                            <input
                              type="url"
                              value={button.url || ''}
                              onChange={(e) => updateButton(index, btnIndex, 'url', e.target.value)}
                              placeholder="https://example.com"
                              className="w-full rounded border border-stroke bg-gray px-3 py-2 text-sm text-black dark:bg-meta-4 dark:text-white"
                            />
                          </div>
                        )}
                        {button.type === 'PHONE_NUMBER' && (
                          <div>
                            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                              Phone Number
                            </label>
                            <input
                              type="tel"
                              value={button.phone_number || ''}
                              onChange={(e) => updateButton(index, btnIndex, 'phone_number', e.target.value)}
                              placeholder="+1234567890"
                              className="w-full rounded border border-stroke bg-gray px-3 py-2 text-sm text-black dark:bg-meta-4 dark:text-white"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addButton(index)}
                    className="text-xs px-3 py-1 bg-purple-100 text-purple-700 rounded hover:bg-purple-200 dark:bg-purple-900/20 dark:text-purple-400"
                  >
                    + Add Button
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Creating...' : 'Create Template'}
        </button>
      </div>
    </form>
  );
};

// Multi-Tenant Template Manager Wrapper
const MultiTenantTemplateManager: React.FC<{
  phoneNumberId: string;
  onRefresh?: () => void;
}> = ({ phoneNumberId, onRefresh }) => {
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [expandedTemplate, setExpandedTemplate] = useState<string | null>(null);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const response: any = await apiCall.get(`/auth/whatsapp/multi-tenant/templates/${phoneNumberId}`);
      if (response.success) {
        setTemplates(response.templates || []);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch templates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, [phoneNumberId]);

  const handleDelete = async (templateName: string) => {
    if (!confirm(`Are you sure you want to delete the template "${templateName}"?`)) {
      return;
    }

    setDeleting(templateName);
    try {
      const response: any = await apiCall.delete(`/auth/whatsapp/multi-tenant/templates/${templateName}`);
      if (response.success) {
        toast.success('Template deleted successfully');
        fetchTemplates();
        if (onRefresh) onRefresh();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete template');
    } finally {
      setDeleting(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
            ✓ Approved
          </span>
        );
      case 'PENDING':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400">
            ⏳ Pending
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400">
            ✗ Rejected
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-gray-900 dark:text-white">Your Templates</h4>
        <button
          onClick={fetchTemplates}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm"
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {loading ? (
        <div className="text-center py-8">
          <p className="text-gray-500 dark:text-gray-400">Loading templates...</p>
        </div>
      ) : templates.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500 dark:text-gray-400">No templates found. Create your first template!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {templates.map((template, index) => (
            <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h5 className="font-medium text-gray-900 dark:text-white">{template.name}</h5>
                    {getStatusBadge(template.status)}
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {template.category} • {template.language}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setExpandedTemplate(expandedTemplate === template.name ? null : template.name)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <svg
                      className={`w-5 h-5 transition-transform ${expandedTemplate === template.name ? 'rotate-180' : ''}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleDelete(template.name)}
                    disabled={deleting === template.name}
                    className="text-red-600 hover:text-red-800 dark:text-red-400 disabled:opacity-50"
                  >
                    {deleting === template.name ? (
                      <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {expandedTemplate === template.name && template.components && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="space-y-3">
                    {template.components.map((component: any, compIndex: number) => (
                      <div key={compIndex} className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                        <div className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                          {component.type}
                        </div>
                        {component.text && (
                          <div className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                            {component.text}
                          </div>
                        )}
                        {component.buttons && component.buttons.length > 0 && (
                          <div className="mt-2 space-y-1">
                            {component.buttons.map((button: any, btnIndex: number) => (
                              <div key={btnIndex} className="text-xs text-gray-600 dark:text-gray-400">
                                • {button.text} ({button.type})
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Multi-Tenant Phone Number Manager Wrapper
const MultiTenantPhoneNumberManager: React.FC<{
  wabaId: string;
  onSuccess?: () => void;
}> = ({ wabaId, onSuccess }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verifiedName, setVerifiedName] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [loading, setLoading] = useState(false);

  const countryCodes = [
    { code: '+1', country: 'United States/Canada' },
    { code: '+44', country: 'United Kingdom' },
    { code: '+91', country: 'India' },
    { code: '+86', country: 'China' },
    { code: '+81', country: 'Japan' },
    { code: '+49', country: 'Germany' },
    { code: '+33', country: 'France' },
    { code: '+39', country: 'Italy' },
    { code: '+34', country: 'Spain' },
    { code: '+55', country: 'Brazil' },
    { code: '+52', country: 'Mexico' },
    { code: '+61', country: 'Australia' },
    { code: '+971', country: 'UAE' },
    { code: '+966', country: 'Saudi Arabia' }
  ];

  const handleAddPhoneNumber = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!phoneNumber.trim()) {
      toast.error('Phone number is required');
      return;
    }

    setLoading(true);
    try {
      const fullPhoneNumber = countryCode.replace('+', '') + phoneNumber.replace(/\D/g, '');
      
      const response: any = await apiCall.post('/auth/whatsapp/multi-tenant/add-phone-number', {
        wabaId,
        phoneNumber: fullPhoneNumber,
        verifiedName: verifiedName || 'Business'
      });

      if (response.success) {
        toast.success('Phone number added successfully! Please verify it in Meta Business Manager.');
        setPhoneNumber('');
        setVerifiedName('');
        if (onSuccess) onSuccess();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to add phone number');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleAddPhoneNumber} className="space-y-4">
      <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800 mb-4">
        <p className="text-sm text-blue-800 dark:text-blue-200">
          <strong>Note:</strong> For multi-tenant WhatsApp, phone numbers are managed through Meta Business Manager. 
          You can add additional phone numbers to your WABA, but they need to be verified through Meta's verification process.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Country Code <span className="text-red-500">*</span>
        </label>
        <select
          value={countryCode}
          onChange={(e) => setCountryCode(e.target.value)}
          className="w-full rounded border border-stroke bg-gray px-4 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
          required
        >
          {countryCodes.map(cc => (
            <option key={cc.code} value={cc.code}>{cc.code} - {cc.country}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Phone Number <span className="text-red-500">*</span>
        </label>
        <input
          type="tel"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
          placeholder="Enter phone number without country code"
          className="w-full rounded border border-stroke bg-gray px-4 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
          required
        />
        <p className="text-xs text-gray-500 mt-1">Enter only digits (e.g., 9876543210 for India)</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Verified Name (Optional)
        </label>
        <input
          type="text"
          value={verifiedName}
          onChange={(e) => setVerifiedName(e.target.value)}
          placeholder="Your business name"
          className="w-full rounded border border-stroke bg-gray px-4 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
        />
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Adding...' : 'Add Phone Number'}
        </button>
      </div>
    </form>
  );
};

const WhatsAppMultiTenantDetails: React.FC<WhatsAppMultiTenantDetailsProps> = ({
  whatsappData,
  onRefresh,
  onDisconnect
}) => {
  const [loading, setLoading] = useState(false);
  const [templates, setTemplates] = useState<any[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [expandedTemplate, setExpandedTemplate] = useState<string | null>(null);
  const [showTemplateCreator, setShowTemplateCreator] = useState(false);
  const [showTemplateManager, setShowTemplateManager] = useState(false);
  const [showPhoneNumberManager, setShowPhoneNumberManager] = useState(false);

  // Fetch templates when component mounts
  useEffect(() => {
    if (whatsappData?.phoneNumberId) {
      fetchTemplates();
    }
  }, [whatsappData?.phoneNumberId]);

  const fetchTemplates = async () => {
    if (!whatsappData?.phoneNumberId) return;
    
    setLoadingTemplates(true);
    try {
      const data: any = await apiCall.get(`/auth/whatsapp/multi-tenant/templates/${whatsappData.phoneNumberId}`);
      console.log('📋 DEBUG: Templates fetched:', data);
      setTemplates(data.templates || []);
    } catch (error: any) {
      console.error('❌ DEBUG: Error fetching templates:', error);
      setTemplates([]);
    } finally {
      setLoadingTemplates(false);
    }
  };

  const toggleTemplateExpansion = (templateId: string) => {
    setExpandedTemplate(expandedTemplate === templateId ? null : templateId);
  };

  const handleRefresh = async () => {
    setLoading(true);
    try {
      await onRefresh?.();
      await fetchTemplates();
      toast.success('WhatsApp details refreshed successfully');
    } catch (error: any) {
      toast.error('Failed to refresh details');
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshPhoneDetails = async () => {
    if (!whatsappData?.phoneNumberId) {
      toast.error('Phone number ID not available');
      return;
    }
    
    setLoading(true);
    try {
      console.log('🔄 DEBUG: Refreshing phone details for:', whatsappData.phoneNumberId);
      const response = await apiCall.post(`/auth/whatsapp/multi-tenant/refresh-phone/${whatsappData.phoneNumberId}`);
      console.log('✅ DEBUG: Phone details refresh response:', response);
      
      toast.success('Phone details refreshed successfully');
      await onRefresh?.(); // Refresh the main status
    } catch (error: any) {
      console.error('❌ DEBUG: Error refreshing phone details:', error);
      toast.error('Failed to refresh phone details');
    } finally {
      setLoading(false);
    }
  };

  const handleTestPhoneDetails = async () => {
    if (!whatsappData?.phoneNumberId) {
      toast.error('Phone number ID not available');
      return;
    }
    
    setLoading(true);
    try {
      console.log('🧪 DEBUG: Testing phone details API for:', whatsappData.phoneNumberId);
      const response: any = await apiCall.get(`/auth/whatsapp/multi-tenant/test-phone/${whatsappData.phoneNumberId}`);
      console.log('🧪 DEBUG: Test results:', response);
      
      // Show detailed results in console and toast
      toast.success('Phone API test completed - check console for details');
      console.log('📊 DEBUG: Full test results:', response.results);
      
      // Log each test result with error details
      if (response.results) {
        Object.keys(response.results).forEach((testKey: string, index: number) => {
          const test = response.results[testKey];
        console.log(`🧪 DEBUG: Test ${index + 1} (${test.fields}):`, {
          success: test.success,
          error: test.error
        });
        
        if (!test.success && test.error) {
          console.error(`❌ DEBUG: Test ${index + 1} Error Details:`, {
            message: test.error.error?.message,
            type: test.error.error?.type,
            code: test.error.error?.code,
            error_subcode: test.error.error?.error_subcode
          });
        }
        });
      }
      
    } catch (error: any) {
      console.error('❌ DEBUG: Error testing phone details:', error);
      toast.error('Failed to test phone details API');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckSystemToken = async () => {
    setLoading(true);
    try {
      console.log('🔍 DEBUG: Checking System User Token...');
      const response: any = await apiCall.get('/auth/whatsapp/multi-tenant/check-token');
      console.log('🔍 DEBUG: System Token check result:', response);
      
      if (response.success) {
        toast.success('System User Token is valid and working!');
        console.log('✅ DEBUG: Token info:', response.tokenInfo);
        
        // Check business account access
        if (response.tokenInfo?.businessAccountTest) {
          if (response.tokenInfo.businessAccountTest.success) {
            console.log('✅ DEBUG: Business Account access successful:', response.tokenInfo.businessAccountTest.data);
            toast.success('Business Account access confirmed!');
          } else {
            console.error('❌ DEBUG: Business Account access failed:', response.tokenInfo.businessAccountTest.error);
            toast.error('Business Account access failed - check permissions');
          }
        }
      } else {
        toast.error(`System User Token issue: ${response.message || 'Unknown error'}`);
        console.error('❌ DEBUG: Token error:', response.error);
      }
      
    } catch (error: any) {
      console.error('❌ DEBUG: Error checking system token:', error);
      toast.error('Failed to check system token');
    } finally {
      setLoading(false);
    }
  };

  const handleViewLogs = async () => {
    setLoading(true);
    try {
      console.log('📋 DEBUG: Fetching Multi-Tenant WhatsApp logs...');
      const response: any = await apiCall.get('/auth/whatsapp/multi-tenant/logs?lines=50&level=all');
      console.log('📋 DEBUG: Logs response:', response);
      
      if (response.success) {
        console.log('📋 DEBUG: Recent logs:', response.logs);
        toast.success(`Retrieved ${response.totalLines} log entries - check console for details`);
        
        // Display logs in console
        console.log('📋 ===== MULTI-TENANT WHATSAPP LOGS =====');
        if (response.logs && Array.isArray(response.logs)) {
          response.logs.forEach((log: string, index: number) => {
            console.log(`${index + 1}. ${log}`);
          });
        }
        console.log('📋 ===== END OF LOGS =====');
      } else {
        toast.error('Failed to retrieve logs');
      }
      
    } catch (error: any) {
      console.error('❌ DEBUG: Error fetching logs:', error);
      toast.error('Failed to fetch logs');
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribeApp = async () => {
    if (!whatsappData?.phoneNumberId) {
      toast.error('Phone number ID not available');
      return;
    }
    
    setLoading(true);
    try {
      console.log('📱 DEBUG: Subscribing app to phone number:', whatsappData.phoneNumberId);
      const response: any = await apiCall.post('/auth/whatsapp/multi-tenant/subscribe-app', {
        phoneNumberId: whatsappData.phoneNumberId
      });
      
      if (response.success) {
        toast.success('App subscribed to phone number successfully! Webhooks and messaging features are now enabled.');
        console.log('✅ DEBUG: App subscription response:', response.data);
      } else {
        throw new Error(response.message || 'Failed to subscribe app');
      }
    } catch (error: any) {
      console.error('❌ DEBUG: Error subscribing app:', error);
      toast.error(error.response?.data?.message || 'Failed to subscribe app to phone number');
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    if (window.confirm('Are you sure you want to disconnect WhatsApp? This will remove all configuration.')) {
      try {
        await onDisconnect?.();
        toast.success('WhatsApp disconnected successfully');
      } catch (error: any) {
        toast.error('Failed to disconnect WhatsApp');
      }
    }
  };

  return (
    <div className="whatsapp-multi-tenant-details">
      {/* Success Status Banner */}
      <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
        <div className="flex items-start">
          <svg className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <div className="flex-1">
            <h4 className="text-sm font-medium text-green-800 dark:text-green-200">WhatsApp Successfully Configured</h4>
            <p className="text-xs text-green-700 dark:text-green-300 mt-1">
              Your WhatsApp Business API is connected and ready to send campaign messages.
            </p>
          </div>
        </div>
      </div>

      {/* WhatsApp Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Phone Number Details */}
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center mb-3">
            <svg className="h-5 w-5 text-green-600 dark:text-green-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            <h5 className="font-medium text-gray-900 dark:text-white">Phone Number</h5>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Display Number:</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {whatsappData?.displayNumber || whatsappData?.display_phone_number || "Loading..."}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Verified Name:</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {whatsappData?.verifiedName || whatsappData?.verified_name || "Loading..."}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Status:</span>
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Connected
              </span>
            </div>
          </div>
        </div>

        {/* Business Account Details */}
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center mb-3">
            <svg className="h-5 w-5 text-blue-600 dark:text-blue-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <h5 className="font-medium text-gray-900 dark:text-white">Business Account</h5>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Business Name:</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {whatsappData?.businessName || whatsappData?.verified_name || "Loading..."}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Account ID:</span>
              <span className="text-sm font-mono text-gray-900 dark:text-white">
                {whatsappData?.wabaId || whatsappData?.waba_id || "Loading..."}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Phone Number ID:</span>
              <span className="text-sm font-mono text-gray-900 dark:text-white">
                {whatsappData?.phoneNumberId || whatsappData?.phone_number_id || "Loading..."}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Templates Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h5 className="font-medium text-gray-900 dark:text-white flex items-center">
            <svg className="h-5 w-5 text-purple-600 dark:text-purple-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Message Templates
          </h5>
          <button 
            onClick={fetchTemplates}
            disabled={loadingTemplates}
            className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loadingTemplates ? "Refreshing..." : "Refresh Templates"}
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Default Templates */}
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
            <h6 className="font-medium text-blue-800 dark:text-blue-200 mb-2">Default Templates</h6>
            {loadingTemplates ? (
              <div className="text-center py-2">
                <p className="text-sm text-blue-600 dark:text-blue-400">Loading templates...</p>
              </div>
            ) : templates.length > 0 ? (
              <div className="space-y-2">
                {templates.slice(0, 3).map((template, index) => (
                  <div key={index} className="border border-blue-200 dark:border-blue-700 rounded-lg p-3 bg-white dark:bg-gray-800">
                    <div 
                      className="flex items-center justify-between cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900/10 rounded p-2 -m-2"
                      onClick={() => toggleTemplateExpansion(template.id || template.name)}
                    >
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-blue-700 dark:text-blue-300">{template.name}</span>
                        <span className="text-xs text-blue-600 dark:text-blue-400">({template.category})</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                          {template.status || 'APPROVED'}
                        </span>
                        <svg 
                          className={`w-4 h-4 text-blue-600 dark:text-blue-400 transition-transform ${expandedTemplate === (template.id || template.name) ? 'rotate-180' : ''}`}
                          fill="none" 
                          stroke="currentColor" 
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                    
                    {/* Expanded Template Details */}
                    {expandedTemplate === (template.id || template.name) && (
                      <div className="mt-3 pt-3 border-t border-blue-200 dark:border-blue-700">
                        <div className="space-y-3">
                          {/* Template Info */}
                          <div className="grid grid-cols-2 gap-4 text-xs">
                            <div>
                              <span className="font-medium text-blue-800 dark:text-blue-200">Language:</span>
                              <span className="ml-2 text-blue-700 dark:text-blue-300">{template.language || 'en'}</span>
                            </div>
                            <div>
                              <span className="font-medium text-blue-800 dark:text-blue-200">Category:</span>
                              <span className="ml-2 text-blue-700 dark:text-blue-300">{template.category || 'N/A'}</span>
                            </div>
                          </div>

                          {/* Template Components */}
                          {template.components && template.components.length > 0 && (
                            <div>
                              <h6 className="font-medium text-blue-800 dark:text-blue-200 mb-2">Template Components:</h6>
                              <div className="space-y-2">
                                {template.components.map((component: any, compIndex: number) => (
                                  <div key={compIndex} className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-700">
                                    <div className="flex items-center justify-between mb-2">
                                      <span className="text-xs font-medium text-blue-800 dark:text-blue-200 uppercase tracking-wide">
                                        {component.type}
                                      </span>
                                      {component.format && (
                                        <span className="text-xs text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-800 px-2 py-1 rounded">
                                          {component.format}
                                        </span>
                                      )}
                                    </div>
                                    
                                    {component.text && (
                                      <div className="text-sm text-blue-700 dark:text-blue-300 whitespace-pre-wrap">
                                        {component.text}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-sm text-blue-600 dark:text-blue-400">No templates available yet</p>
                <p className="text-xs text-blue-500 dark:text-blue-500 mt-1">Create your first template to get started</p>
              </div>
            )}
          </div>

          {/* Approved Templates */}
          <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
            <h6 className="font-medium text-green-800 dark:text-green-200 mb-2">Approved Templates</h6>
            {loadingTemplates ? (
              <div className="text-center py-2">
                <p className="text-sm text-green-600 dark:text-green-400">Loading templates...</p>
              </div>
            ) : templates.length > 0 ? (
              <div className="space-y-2">
                {templates.filter(t => t.status === 'APPROVED' || !t.status).slice(0, 3).map((template, index) => (
                  <div key={index} className="border border-green-200 dark:border-green-700 rounded-lg p-3 bg-white dark:bg-gray-800">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-green-700 dark:text-green-300">{template.name}</span>
                        <span className="text-xs text-green-600 dark:text-green-400">({template.category})</span>
                      </div>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                        Approved
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-sm text-green-600 dark:text-green-400">No approved templates yet</p>
                <p className="text-xs text-green-500 dark:text-green-500 mt-1">Templates need Meta approval before use</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Testing Information */}
      <div className="mb-6">
        <div className="flex items-center mb-4">
          <svg className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          <h5 className="font-medium text-gray-900 dark:text-white">Testing Information</h5>
        </div>
        <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
          <h6 className="font-medium text-yellow-800 dark:text-yellow-200 mb-2">Test Phone Numbers</h6>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-yellow-700 dark:text-yellow-300">Test Recipient 1:</span>
              <span className="text-sm font-mono text-yellow-800 dark:text-yellow-200">+91 99532 90444</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-yellow-700 dark:text-yellow-300">Meta Test Number:</span>
              <span className="text-sm font-mono text-yellow-800 dark:text-yellow-200">+1555 153 0461</span>
            </div>
          </div>
          <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-2">
            Use these numbers to test your WhatsApp campaigns before going live.
          </p>
        </div>
      </div>

      {/* Action Buttons - Only show when CONNECTED */}
      {whatsappData?.status === 'CONNECTED' && (
        <div className="mb-6">
          <h6 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <svg
              className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 6v6m0 0v6m0-6h6m-6 0H6"
              />
            </svg>
            WhatsApp Management Tools
          </h6>
          <div className="flex flex-wrap gap-3 mb-4">
            <button
              onClick={() => setShowTemplateCreator(!showTemplateCreator)}
              className={`inline-flex items-center justify-center px-4 py-2 font-medium rounded-lg shadow-md hover:shadow-lg transition-all duration-200 ${
                showTemplateCreator
                  ? 'bg-blue-700 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              {showTemplateCreator ? 'Hide Template Creator' : 'Create Template'}
            </button>
            <button
              onClick={() => setShowTemplateManager(!showTemplateManager)}
              className={`inline-flex items-center justify-center px-4 py-2 font-medium rounded-lg shadow-md hover:shadow-lg transition-all duration-200 ${
                showTemplateManager
                  ? 'bg-green-700 text-white'
                  : 'bg-green-600 hover:bg-green-700 text-white'
              }`}
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              {showTemplateManager ? 'Hide Template Manager' : 'Manage Templates'}
            </button>
            <button
              onClick={() => setShowPhoneNumberManager(!showPhoneNumberManager)}
              className={`inline-flex items-center justify-center px-4 py-2 font-medium rounded-lg shadow-md hover:shadow-lg transition-all duration-200 ${
                showPhoneNumberManager
                  ? 'bg-purple-700 text-white'
                  : 'bg-purple-600 hover:bg-purple-700 text-white'
              }`}
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              {showPhoneNumberManager ? 'Hide Phone Manager' : 'Add Phone Number'}
            </button>
            <button
              onClick={handleSubscribeApp}
              disabled={loading}
              className="inline-flex items-center justify-center px-4 py-2 font-medium rounded-lg shadow-md hover:shadow-lg transition-all duration-200 bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {loading ? 'Subscribing...' : 'Subscribe App'}
            </button>
          </div>

          {/* Template Creator Section - Inline */}
          {showTemplateCreator && (
            <div className="mb-6 p-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Create WhatsApp Template</h3>
                <button
                  onClick={() => setShowTemplateCreator(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <MultiTenantTemplateCreator
                phoneNumberId={whatsappData?.phoneNumberId}
                onSuccess={() => {
                  setShowTemplateCreator(false);
                  fetchTemplates();
                  if (onRefresh) onRefresh();
                }}
                onClose={() => setShowTemplateCreator(false)}
              />
            </div>
          )}

          {/* Template Manager Section - Inline */}
          {showTemplateManager && (
            <div className="mb-6 p-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Manage Templates</h3>
                <button
                  onClick={() => setShowTemplateManager(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <MultiTenantTemplateManager
                phoneNumberId={whatsappData?.phoneNumberId}
                onRefresh={() => {
                  fetchTemplates();
                  if (onRefresh) onRefresh();
                }}
              />
            </div>
          )}

          {/* Phone Number Manager Section - Inline */}
          {showPhoneNumberManager && (
            <div className="mb-6 p-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Add Phone Number</h3>
                <button
                  onClick={() => setShowPhoneNumberManager(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <MultiTenantPhoneNumberManager
                wabaId={whatsappData?.wabaId}
                onSuccess={() => {
                  setShowPhoneNumberManager(false);
                  if (onRefresh) onRefresh();
                }}
              />
            </div>
          )}
        </div>
      )}

      {/* Debug/Admin Buttons - Always show for debugging */}
      <div className="flex flex-wrap gap-3 mb-6">
        <button
          onClick={handleRefreshPhoneDetails}
          disabled={loading}
          className="bg-yellow-600 hover:bg-yellow-700 disabled:bg-yellow-400 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          {loading ? 'Refreshing...' : 'Refresh Phone Details'}
        </button>
        <button
          onClick={handleTestPhoneDetails}
          disabled={loading}
          className="bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          {loading ? 'Testing...' : 'Test Phone API'}
        </button>
        <button
          onClick={handleCheckSystemToken}
          disabled={loading}
          className="bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          {loading ? 'Checking...' : 'Check System Token'}
        </button>
        <button
          onClick={handleViewLogs}
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          {loading ? 'Loading...' : 'View Logs'}
        </button>
      </div>


      {/* Bottom Action Buttons */}
      <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center justify-center rounded-md bg-blue-600 px-6 py-3 text-center font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Refreshing..." : "Update Configuration"}
        </button>
        <button
          onClick={handleDisconnect}
          disabled={loading}
          className="inline-flex items-center justify-center rounded-md border border-red-600 px-6 py-3 text-center font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Removing..." : "Remove Configuration"}
        </button>
      </div>
    </div>
  );
};

export default WhatsAppMultiTenantDetails;
