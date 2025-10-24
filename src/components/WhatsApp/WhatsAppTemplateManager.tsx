import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import apiCall from '../../utils/apiInterceptor';

interface WhatsAppTemplateManagerProps {
  phoneNumberId: string;
  onTemplatesUpdate?: (templates: any[]) => void;
}

const WhatsAppTemplateManager: React.FC<WhatsAppTemplateManagerProps> = ({
  phoneNumberId,
  onTemplatesUpdate
}) => {
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    category: 'UTILITY',
    language: 'en_US',
    components: []
  });

  // Fetch templates
  const fetchTemplates = async () => {
    console.log('🔍 DEBUG: Fetching WhatsApp templates...');
    
    try {
      setLoading(true);
      const data = await apiCall.get(`/auth/whatsapp/multi-tenant/templates/${phoneNumberId}`);
      
      console.log('📡 DEBUG: Templates response:', data);
      setTemplates(data.templates || []);
      onTemplatesUpdate?.(data.templates || []);
    } catch (error: any) {
      console.error('❌ DEBUG: Error fetching templates:', error);
      toast.error('Failed to fetch templates');
    } finally {
      setLoading(false);
    }
  };

  // Create new template
  const createTemplate = async () => {
    if (!newTemplate.name.trim()) {
      toast.error('Template name is required');
      return;
    }

    console.log('🔍 DEBUG: Creating new template...');
    
    try {
      setCreating(true);
      const data = await apiCall.post('/auth/whatsapp/multi-tenant/templates', {
        phoneNumberId,
        ...newTemplate
      });
      
      console.log('✅ DEBUG: Template created:', data);
      toast.success('Template created successfully!');
      
      // Reset form
      setNewTemplate({
        name: '',
        category: 'UTILITY',
        language: 'en_US',
        components: []
      });
      
      // Refresh templates
      fetchTemplates();
    } catch (error: any) {
      console.error('❌ DEBUG: Error creating template:', error);
      toast.error(error.message || 'Failed to create template');
    } finally {
      setCreating(false);
    }
  };

  // Delete template
  const deleteTemplate = async (templateName: string) => {
    if (!confirm(`Are you sure you want to delete template "${templateName}"?`)) {
      return;
    }

    console.log('🔍 DEBUG: Deleting template:', templateName);
    
    try {
      const data = await apiCall.delete(`/auth/whatsapp/multi-tenant/templates/${templateName}`);
      
      console.log('✅ DEBUG: Template deleted:', data);
      toast.success('Template deleted successfully!');
      
      // Refresh templates
      fetchTemplates();
    } catch (error: any) {
      console.error('❌ DEBUG: Error deleting template:', error);
      toast.error(error.message || 'Failed to delete template');
    }
  };

  useEffect(() => {
    if (phoneNumberId) {
      fetchTemplates();
    }
  }, [phoneNumberId]);

  return (
    <div className="whatsapp-template-manager p-6 bg-white rounded-lg shadow-md">
      <h4 className="text-lg font-semibold mb-4">Template Manager</h4>
      
      {/* Create New Template */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <h5 className="font-medium mb-3">Create New Template</h5>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Template Name
            </label>
            <input
              type="text"
              value={newTemplate.name}
              onChange={(e) => setNewTemplate({...newTemplate, name: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="e.g., welcome_message"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              value={newTemplate.category}
              onChange={(e) => setNewTemplate({...newTemplate, category: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="UTILITY">Utility</option>
              <option value="MARKETING">Marketing</option>
              <option value="AUTHENTICATION">Authentication</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Language
            </label>
            <select
              value={newTemplate.language}
              onChange={(e) => setNewTemplate({...newTemplate, language: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="en_US">English (US)</option>
              <option value="en_GB">English (UK)</option>
              <option value="es_ES">Spanish</option>
              <option value="fr_FR">French</option>
            </select>
          </div>
        </div>
        <button
          onClick={createTemplate}
          disabled={creating || !newTemplate.name.trim()}
          className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200"
        >
          {creating ? 'Creating...' : 'Create Template'}
        </button>
      </div>

      {/* Templates List */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h5 className="font-medium">Templates ({templates.length})</h5>
          <button
            onClick={fetchTemplates}
            disabled={loading}
            className="text-sm bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded transition-colors duration-200"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center p-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600"></div>
            <span className="ml-2">Loading templates...</span>
          </div>
        ) : templates.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No templates found. Create your first template above.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {templates.map((template, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h6 className="font-medium text-lg">{template.name}</h6>
                    <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                      <span>Category: {template.category}</span>
                      <span>Language: {template.language}</span>
                      <span className={`px-2 py-1 rounded text-xs ${
                        template.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                        template.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {template.status}
                      </span>
                    </div>
                    {template.components && template.components.length > 0 && (
                      <div className="mt-2">
                        <p className="text-sm text-gray-700">
                          {template.components.map((comp: any, i: number) => 
                            comp.type === 'BODY' ? comp.text : null
                          ).filter(Boolean).join(' ')}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => deleteTemplate(template.name)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WhatsAppTemplateManager;
