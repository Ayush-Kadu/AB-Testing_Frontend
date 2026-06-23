import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import apiCall from '../../utils/apiInterceptor';
import { useTheme } from "../../context/ThemeContext";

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

  const { theme } = useTheme();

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
        toast.success('Template submitted for approval!');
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
        <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-700'}`}>
          Template Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={templateName}
          onChange={(e) => setTemplateName(e.target.value)}
          placeholder="e.g., welcome_message"
          style={{ 
            backgroundColor: theme === 'dark' ? '#1b254b' : '#fff',
            color: theme === 'dark' ? '#fff' : '#000',
            borderColor: theme === 'dark' ? '#2b3674' : '#d1d5db'
          }}
          className="w-full rounded border px-4 py-3 focus:border-primary focus-visible:outline-none"
          required
        />
        <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Use lowercase letters, numbers, and underscores only</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-700'}`}>
            Category <span className="text-red-500">*</span>
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={{ 
              backgroundColor: theme === 'dark' ? '#1b254b' : '#fff',
              color: theme === 'dark' ? '#fff' : '#000',
              borderColor: theme === 'dark' ? '#2b3674' : '#d1d5db'
            }}
            className="w-full rounded border px-4 py-3 focus:border-primary focus-visible:outline-none"
            required
          >
            {categories.map(cat => (
              <option key={cat.value} value={cat.value}>{cat.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-700'}`}>
            Language <span className="text-red-500">*</span>
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            style={{ 
              backgroundColor: theme === 'dark' ? '#1b254b' : '#fff',
              color: theme === 'dark' ? '#fff' : '#000',
              borderColor: theme === 'dark' ? '#2b3674' : '#d1d5db'
            }}
            className="w-full rounded border px-4 py-3 focus:border-primary focus-visible:outline-none"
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
          <label className={`block text-sm font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-700'}`}>
            Template Components
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => addComponent('HEADER')}
              style={{ backgroundColor: theme === 'dark' ? '#1e3a8a' : '#dbeafe', color: theme === 'dark' ? '#93c5fd' : '#1e40af' }}
              className="text-xs px-3 py-1 rounded"
            >
              + Header
            </button>
            <button
              type="button"
              onClick={() => addComponent('FOOTER')}
              style={{ backgroundColor: theme === 'dark' ? '#064e3b' : '#dcfce7', color: theme === 'dark' ? '#6ee7b7' : '#065f46' }}
              className="text-xs px-3 py-1 rounded"
            >
              + Footer
            </button>
            <button
              type="button"
              onClick={() => addComponent('BUTTONS')}
              style={{ backgroundColor: theme === 'dark' ? '#581c87' : '#f3e8ff', color: theme === 'dark' ? '#d8b4fe' : '#6b21a8' }}
              className="text-xs px-3 py-1 rounded"
            >
              + Buttons
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {components.map((component, index) => (
            <div key={index} style={{ borderColor: theme === 'dark' ? '#2b3674' : '#e5e7eb' }} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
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
                    <label className={`block text-xs font-medium mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Format</label>
                    <select
                      value={component.format || 'TEXT'}
                      onChange={(e) => updateComponent(index, 'format', e.target.value)}
                      style={{ backgroundColor: theme === 'dark' ? '#2b3674' : '#f3f4f6', color: theme === 'dark' ? '#fff' : '#000' }}
                      className="w-full rounded px-3 py-2 text-sm"
                    >
                      <option value="TEXT">Text</option>
                      <option value="IMAGE">Image</option>
                      <option value="VIDEO">Video</option>
                      <option value="DOCUMENT">Document</option>
                    </select>
                  </div>
                  <div>
                    <label className={`block text-xs font-medium mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Text</label>
                    <input
                      type="text"
                      value={component.text || ''}
                      onChange={(e) => updateComponent(index, 'text', e.target.value)}
                      placeholder="Header text"
                      style={{ backgroundColor: theme === 'dark' ? '#2b3674' : '#f3f4f6', color: theme === 'dark' ? '#fff' : '#000' }}
                      className="w-full rounded px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              )}

              {component.type === 'BODY' && (
                <div>
                  <label className={`block text-xs font-medium mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    Body Text <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={component.text || ''}
                    onChange={(e) => updateComponent(index, 'text', e.target.value)}
                    placeholder="Enter template body. Use {{1}} for variables."
                    rows={4}
                    style={{ backgroundColor: theme === 'dark' ? '#2b3674' : '#f3f4f6', color: theme === 'dark' ? '#fff' : '#000' }}
                    className="w-full rounded px-3 py-2 text-sm"
                    required
                  />
                </div>
              )}

              {component.type === 'FOOTER' && (
                <div>
                  <label className={`block text-xs font-medium mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Footer Text</label>
                  <input
                    type="text"
                    value={component.text || ''}
                    onChange={(e) => updateComponent(index, 'text', e.target.value)}
                    placeholder="Footer text (optional)"
                    style={{ backgroundColor: theme === 'dark' ? '#2b3674' : '#f3f4f6', color: theme === 'dark' ? '#fff' : '#000' }}
                    className="w-full rounded px-3 py-2 text-sm"
                  />
                </div>
              )}

              {component.type === 'BUTTONS' && (
                <div className="space-y-3">
                  {component.buttons?.map((button: any, btnIndex: number) => (
                    <div key={btnIndex} style={{ borderColor: theme === 'dark' ? '#2b3674' : '#e5e7eb' }} className="border rounded p-3">
                      <div className="space-y-2">
                        <div>
                          <label className="block text-xs font-medium text-gray-400 mb-1">Type</label>
                          <select
                            value={button.type}
                            onChange={(e) => updateButton(index, btnIndex, 'type', e.target.value)}
                            style={{ backgroundColor: theme === 'dark' ? '#2b3674' : '#f3f4f6', color: theme === 'dark' ? '#fff' : '#000' }}
                            className="w-full rounded px-3 py-2 text-sm"
                          >
                            <option value="QUICK_REPLY">Quick Reply</option>
                            <option value="URL">URL</option>
                            <option value="PHONE_NUMBER">Phone Number</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-400 mb-1">Text</label>
                          <input
                            type="text"
                            value={button.text || ''}
                            onChange={(e) => updateButton(index, btnIndex, 'text', e.target.value)}
                            style={{ backgroundColor: theme === 'dark' ? '#2b3674' : '#f3f4f6', color: theme === 'dark' ? '#fff' : '#000' }}
                            className="w-full rounded px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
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
  const { theme } = useTheme();

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const response: any = await apiCall.get(`/auth/whatsapp/multi-tenant/templates/${phoneNumberId}`);
      if (response.success) {
        setTemplates(response.templates || []);
      }
    } catch (error: any) {
      toast.error('Failed to fetch templates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, [phoneNumberId]);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h4 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Your Templates</h4>
      </div>
      {loading ? (
        <p className="text-gray-400">Loading templates...</p>
      ) : (
        <div className="space-y-4">
          {templates.map((template, index) => (
            <div key={index} style={{ borderColor: theme === 'dark' ? '#2b3674' : '#e5e7eb' }} className="border rounded-lg p-4">
              <h5 className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{template.name}</h5>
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
  const { theme } = useTheme();

  const handleAddPhoneNumber = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fullPhoneNumber = countryCode.replace('+', '') + phoneNumber.replace(/\D/g, '');
      const response: any = await apiCall.post('/auth/whatsapp/multi-tenant/add-phone-number', {
        wabaId,
        phoneNumber: fullPhoneNumber,
        verifiedName: verifiedName || 'Business'
      });
      if (response.success) {
        toast.success('Phone number added successfully!');
        if (onSuccess) onSuccess();
      }
    } catch (error: any) {
      toast.error('Failed to add phone number');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleAddPhoneNumber} className="space-y-4">
      <div style={{ backgroundColor: '#1e3a8a33', borderColor: theme === 'dark' ? '#2b3674' : '#bfdbfe' }} className="p-4 rounded-lg border mb-4">
        <p style={{ color: theme === 'dark' ? '#93c5fd' : '#1e40af' }} className="text-sm">
          Phone numbers are managed through Meta Business Manager.
        </p>
      </div>
      <div>
        <input
          type="tel"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
          placeholder="Enter phone number"
          style={{ backgroundColor: theme === 'dark' ? '#1b254b' : '#fff', color: theme === 'dark' ? '#fff' : '#000', borderColor: theme === 'dark' ? '#2b3674' : '#d1d5db' }}
          className="w-full rounded border px-4 py-3"
          required
        />
      </div>
      <button type="submit" className="px-4 py-2 bg-purple-600 text-white rounded-lg">{loading ? 'Adding...' : 'Add Phone Number'}</button>
    </form>
  );
};

const WhatsAppMultiTenantDetails: React.FC<WhatsAppMultiTenantDetailsProps> = ({
  whatsappData,
  onRefresh,
  onDisconnect
}) => {
  const [templates, setTemplates] = useState<any[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [expandedTemplate, setExpandedTemplate] = useState<string | null>(null);
  const [showTemplateCreator, setShowTemplateCreator] = useState(false);
  const [showTemplateManager, setShowTemplateManager] = useState(false);
  const [showPhoneNumberManager, setShowPhoneNumberManager] = useState(false);

  const { theme } = useTheme();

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
      setTemplates(data.templates || []);
    } catch (error: any) {
      setTemplates([]);
    } finally {
      setLoadingTemplates(false);
    }
  };

  const toggleTemplateExpansion = (templateId: string) => {
    setExpandedTemplate(expandedTemplate === templateId ? null : templateId);
  };

  const handleRefresh = async () => {
    try {
      await onRefresh?.();
      await fetchTemplates();
      toast.success('WhatsApp details refreshed');
    } catch (error: any) {
      toast.error('Failed to refresh details');
    }
  };

  const handleDisconnect = async () => {
    if (window.confirm('Are you sure you want to disconnect WhatsApp?')) {
      try {
        await onDisconnect?.();
        toast.success('WhatsApp disconnected');
      } catch (error: any) {
        toast.error('Failed to disconnect');
      }
    }
  };

  return (
    <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
        <div className="whatsapp-multi-tenant-details" style={{ color: theme === 'dark' ? '#fff' : '#000' }}>
      
      {/* Configuration Status Message Box banner layout */}
      <div 
        style={{ 
          backgroundColor: theme === 'dark' ? '#064e3b44' : '#f0fdf4', 
          borderColor: theme === 'dark' ? '#047857' : '#bbf7d0' 
        }} 
        className="mb-6 p-4 border rounded-lg"
      >
        <div className="flex items-start">
          <svg style={{ color: theme === 'dark' ? '#34d399' : '#16a34a' }} className="h-5 w-5 mt-0.5 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <div>
            <h4 style={{ color: theme === 'dark' ? '#a7f3d0' : '#166534' }} className="text-sm font-semibold">WhatsApp Successfully Configured</h4>
            <p style={{ color: theme === 'dark' ? '#34d399' : '#15803d' }} className="text-xs mt-1">
              Your WhatsApp Business API is connected and ready to send campaign messages.
            </p>
          </div>
        </div>
      </div>

      {/* Grid Layout Boxes - Styled to match midnight onboard look */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        
        {/* Phone Box Container */}
        <div style={{ backgroundColor: theme === 'dark' ? '#111c44' : '#f9fafb', borderColor: theme === 'dark' ? '#2b3674' : '#e5e7eb' }} className="p-4 rounded-lg border shadow-sm">
          <div className="flex items-center mb-3">
            <svg style={{ color: theme === 'dark' ? '#34d399' : '#16a34a' }} className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            <h5 className="font-semibold">Phone Number</h5>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span style={{ color: theme === 'dark' ? '#a3b1cc' : '#4b5563' }} className="text-sm">Display Number:</span>
              <span className="text-sm font-semibold">{whatsappData?.displayNumber || whatsappData?.display_phone_number || "N/A"}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: theme === 'dark' ? '#a3b1cc' : '#4b5563' }} className="text-sm">Verified Name:</span>
              <span className="text-sm font-semibold">{whatsappData?.verifiedName || whatsappData?.verified_name || "N/A"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span style={{ color: theme === 'dark' ? '#a3b1cc' : '#4b5563' }} className="text-sm">Status:</span>
              <span style={{ backgroundColor: theme === 'dark' ? '#064e3b' : '#dcfce7', color: theme === 'dark' ? '#6ee7b7' : '#15803d' }} className="px-2.5 py-1 rounded-full text-xs font-semibold">Connected</span>
            </div>
          </div>
        </div>

        {/* Business Box Container */}
        <div style={{ backgroundColor: theme === 'dark' ? '#111c44' : '#f9fafb', borderColor: theme === 'dark' ? '#2b3674' : '#e5e7eb' }} className="p-4 rounded-lg border shadow-sm">
          <div className="flex items-center mb-3">
            <svg style={{ color: theme === 'dark' ? '#60a5fa' : '#2563eb' }} className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <h5 className="font-semibold">Business Account</h5>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span style={{ color: theme === 'dark' ? '#a3b1cc' : '#4b5563' }} className="text-sm">Business Name:</span>
              <span className="text-sm font-semibold">{whatsappData?.businessName || whatsappData?.verified_name || "N/A"}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: theme === 'dark' ? '#a3b1cc' : '#4b5563' }} className="text-sm">Account ID:</span>
              <span style={{ color: theme === 'dark' ? '#cbd5e1' : '#1e293b' }} className="text-sm font-mono font-medium">{whatsappData?.wabaId || whatsappData?.waba_id || "N/A"}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: theme === 'dark' ? '#a3b1cc' : '#4b5563' }} className="text-sm">Phone Number ID:</span>
              <span style={{ color: theme === 'dark' ? '#cbd5e1' : '#1e293b' }} className="text-sm font-mono font-medium">{whatsappData?.phoneNumberId || whatsappData?.phone_number_id || "N/A"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Message Templates Module Container Row */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h5 className="font-semibold flex items-center">
            <svg style={{ color: theme === 'dark' ? '#c084fc' : '#7e22ce' }} className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Message Templates
          </h5>
          <button onClick={fetchTemplates} className="text-sm text-blue-500 font-medium">Refresh Templates</button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Default List Box Card */}
          <div style={{ backgroundColor: theme === 'dark' ? '#1b254b44' : '#eff6ff', borderColor: theme === 'dark' ? '#2b3674' : '#bfdbfe' }} className="p-4 rounded-lg border">
            <h6 style={{ color: theme === 'dark' ? '#93c5fd' : '#1e40af' }} className="font-semibold mb-2">Default Templates</h6>
            {templates.length > 0 ? (
              <div className="space-y-2">
                {templates.slice(0, 3).map((template, idx) => (
                  <div key={idx} style={{ backgroundColor: theme === 'dark' ? '#111c44' : '#fff', borderColor: theme === 'dark' ? '#2b3674' : '#e5e7eb' }} className="border rounded-lg p-3">
                    <div className="flex justify-between items-center cursor-pointer" onClick={() => toggleTemplateExpansion(template.id || template.name)}>
                      <span style={{ color: theme === 'dark' ? '#93c5fd' : '#1e40af' }} className="text-sm font-semibold">{template.name}</span>
                      <span style={{ backgroundColor: theme === 'dark' ? '#064e3b' : '#dcfce7', color: theme === 'dark' ? '#6ee7b7' : '#15803d' }} className="px-2 py-0.5 rounded text-xs font-semibold">{template.status || 'APPROVED'}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">
                <p style={{ color: theme === 'dark' ? '#60a5fa' : '#2563eb' }} className="text-sm font-medium">No templates available yet</p>
              </div>
            )}
          </div>

          {/* Approved List Box Card */}
          <div style={{ backgroundColor: theme === 'dark' ? '#064e3b22' : '#f0fdf4', borderColor: theme === 'dark' ? '#064e3b' : '#bbf7d0' }} className="p-4 rounded-lg border">
            <h6 style={{ color: theme === 'dark' ? '#6ee7b7' : '#166534' }} className="font-semibold mb-2">Approved Templates</h6>
            <div className="text-center py-4">
              <p style={{ color: theme === 'dark' ? '#34d399' : '#16a34a' }} className="text-sm font-medium">No approved templates yet</p>
            </div>
          </div>
        </div>
      </div>

      {/* Embedded Action Workflow Modal Form container panels */}
      {showTemplateCreator && (
        <div style={{ backgroundColor: theme === 'dark' ? '#111c44' : '#fff', borderColor: theme === 'dark' ? '#2b3674' : '#e5e7eb' }} className="mb-6 p-6 border rounded-lg shadow-sm">
          <MultiTenantTemplateCreator phoneNumberId={whatsappData?.phoneNumberId} onClose={() => setShowTemplateCreator(false)} />
        </div>
      )}

      {/* Trigger Buttons Toolbar */}
      <div className="flex flex-wrap gap-3 mb-6">
        <button onClick={() => setShowTemplateCreator(!showTemplateCreator)} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium shadow">
          {showTemplateCreator ? 'Hide Creator' : 'Create Template'}
        </button>
        <button onClick={() => setShowTemplateManager(!showTemplateManager)} className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium shadow">
          {showTemplateManager ? 'Hide Manager' : 'Manage Templates'}
        </button>
        <button onClick={() => setShowPhoneNumberManager(!showPhoneNumberManager)} className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium shadow">
          {showPhoneNumberManager ? 'Hide Number Manager' : 'Add Phone Number'}
        </button>
      </div>

      {/* Primary Configuration Action Footnotes Control Row */}
      <div style={{ borderColor: theme === 'dark' ? '#2b3674' : '#e5e7eb' }} className="flex gap-3 pt-4 border-t">
        <button onClick={handleRefresh} className="rounded-md bg-blue-600 px-6 py-3 text-center font-medium text-white hover:bg-blue-700">Update Configuration</button>
        <button onClick={handleDisconnect} style={{ borderColor: '#dc2626' }} className="rounded-md border px-6 py-3 text-center font-medium text-red-600 hover:bg-red-500/10">Remove Configuration</button>
      </div>
    </div>
    </div>
    
  );
};

export default WhatsAppMultiTenantDetails;