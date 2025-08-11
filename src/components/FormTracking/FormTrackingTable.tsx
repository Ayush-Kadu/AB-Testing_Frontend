import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import Badge from '../ui/badge/Badge';
import toast, { Toaster } from 'react-hot-toast';
import { 
  User, 
  Globe, 
  Monitor, 
  Link, 
  BarChart3, 
  Mail, 
  Phone, 
  UserCheck,
  Eye,
  EyeOff,
  Copy,
  Check,
  Plus,
  Trash2,
  Edit,
  X,
  ChevronDown,
  ChevronRight
} from 'lucide-react';

interface TrackingData {
  [key: string]: any;
}

interface CustomInput {
  id: string;
  name: string;
  value: string;
  type: string;
  category: string;
  description?: string;
}

// Extend Window interface for the refresh function
declare global {
  interface Window {
    refreshCustomFormInputs?: () => void;
  }
}

const FormTrackingTable: React.FC = () => {
  const [trackingData, setTrackingData] = useState<TrackingData>({});
  const [showSensitiveData, setShowSensitiveData] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingInput, setEditingInput] = useState<CustomInput | null>(null);
  const [customInputs, setCustomInputs] = useState<CustomInput[]>([]);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  // Form state for adding/editing custom inputs
  const [formData, setFormData] = useState({
    name: '',
    value: '',
    type: 'text',
    category: 'Custom',
    description: ''
  });

  // Simulate tracking data (in real app, this would come from your backend)
  useEffect(() => {
    const mockData: TrackingData = {
      // User Data
      userId: 'user_123456789',
      visitorId: 'visitor_987654321',
      visitId: 'visit_456789123',
      
      // Device Info
      user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      urlpt_ip: '192.168.1.100',
      
      // Page Info
      urlpt_url: 'https://example.com/contact-form',
      urlpt_ref: 'https://google.com/search?q=contact+form',
      
      // UTM Parameters
      utm_source: 'google',
      utm_medium: 'cpc',
      utm_campaign: 'spring_sale_2024',
      utm_term: 'contact+form',
      utm_content: 'banner_ad',
      fbclid: 'fbclid_123456789',
      msclkid: 'msclkid_987654321',
      gclid: 'gclid_456789123',
      
      // Traffic Source
      traffic_source: 'Google',
      
      // Form Data (example)
      email: 'john.doe@example.com',
      name: 'John Doe',
      phone: '+1-555-123-4567',
      firstName: 'John',
      lastName: 'Doe',
      
      // Additional tracking data from userCookie
      userCookie_visitCount: '5',
      userCookie_firstVisit: '2024-01-15T10:30:00Z',
      userCookie_lastVisit: '2024-03-20T14:45:00Z',
      userCookie_deviceType: 'desktop',
      userCookie_browser: 'Chrome',
      userCookie_os: 'Windows',
      userCookie_screenResolution: '1920x1080',
      userCookie_timezone: 'America/New_York',
      userCookie_language: 'en-US',
      userCookie_country: 'US',
      userCookie_city: 'New York',
      userCookie_region: 'NY'
    };
    
    setTrackingData(mockData);
  }, []);

  // Load custom inputs from localStorage
  useEffect(() => {
    const savedCustomInputs = localStorage.getItem('customFormTrackingInputs');
    if (savedCustomInputs) {
      setCustomInputs(JSON.parse(savedCustomInputs));
    }
  }, []);

  // Save custom inputs to localStorage
  const saveCustomInputs = (inputs: CustomInput[]) => {
    localStorage.setItem('customFormTrackingInputs', JSON.stringify(inputs));
  };

  const copyToClipboard = async (text: string, fieldName: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldName);
      setTimeout(() => setCopiedField(null), 2000);
      toast.success(`"${fieldName}" copied to clipboard!`);
    } catch (err) {
      console.error('Failed to copy text: ', err);
      toast.error('Failed to copy to clipboard');
    }
  };

  const maskSensitiveData = (value: string, fieldName: string): string => {
    if (!showSensitiveData) {
      if (fieldName.includes('email')) {
        const [local, domain] = value.split('@');
        return `${local.substring(0, 2)}***@${domain}`;
      }
      if (fieldName.includes('phone')) {
        return value.replace(/\d(?=\d{4})/g, '*');
      }
      if (fieldName.includes('name') || fieldName.includes('firstName') || fieldName.includes('lastName')) {
        return value.substring(0, 1) + '*'.repeat(value.length - 1);
      }
      if (fieldName.includes('ip')) {
        const parts = value.split('.');
        return `${parts[0]}.${parts[1]}.*.*`;
      }
    }
    return value;
  };

  const getFieldIcon = (fieldName: string) => {
    if (fieldName.includes('user') || fieldName.includes('name')) return <User className="w-4 h-4" />;
    if (fieldName.includes('email')) return <Mail className="w-4 h-4" />;
    if (fieldName.includes('phone')) return <Phone className="w-4 h-4" />;
    if (fieldName.includes('url') || fieldName.includes('ref')) return <Link className="w-4 h-4" />;
    if (fieldName.includes('utm') || fieldName.includes('clid')) return <BarChart3 className="w-4 h-4" />;
    if (fieldName.includes('agent') || fieldName.includes('device') || fieldName.includes('browser')) return <Monitor className="w-4 h-4" />;
    if (fieldName.includes('traffic') || fieldName.includes('source')) return <Globe className="w-4 h-4" />;
    return <UserCheck className="w-4 h-4" />;
  };

  const getFieldCategory = (fieldName: string): string => {
    if (fieldName.includes('user') || fieldName.includes('visitor') || fieldName.includes('visit')) return 'User Data';
    if (fieldName.includes('email') || fieldName.includes('name') || fieldName.includes('phone')) return 'Form Data';
    if (fieldName.includes('agent') || fieldName.includes('device') || fieldName.includes('browser') || fieldName.includes('ip')) return 'Device Info';
    if (fieldName.includes('url') || fieldName.includes('ref')) return 'Page Info';
    if (fieldName.includes('utm') || fieldName.includes('clid')) return 'UTM Parameters';
    if (fieldName.includes('traffic') || fieldName.includes('source')) return 'Traffic Source';
    if (fieldName.includes('Cookie')) return 'User Cookie Data';
    return 'Other';
  };

  const getFieldType = (fieldName: string): string => {
    if (fieldName.includes('email')) return 'email';
    if (fieldName.includes('phone') || fieldName.includes('tel')) return 'phone';
    if (fieldName.includes('url')) return 'url';
    if (fieldName.includes('ip')) return 'ip';
    if (fieldName.includes('agent')) return 'user-agent';
    return 'text';
  };

  // Handle form input changes
  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Open modal for adding new custom input
  const openAddModal = () => {
    setFormData({
      name: '',
      value: '',
      type: 'text',
      category: 'Custom',
      description: ''
    });
    setEditingInput(null);
    setShowAddModal(true);
  };

  // Open modal for editing existing custom input
  const openEditModal = (input: CustomInput) => {
    setFormData({
      name: input.name,
      value: input.value,
      type: input.type,
      category: input.category,
      description: input.description || ''
    });
    setEditingInput(input);
    setShowAddModal(true);
  };

  // Save custom input
  const saveCustomInput = () => {
    if (!formData.name.trim()) {
      toast.error('Please enter a field name');
      return;
    }

    if (editingInput) {
      // Update existing input
      const updatedInputs = customInputs.map(input => 
        input.id === editingInput.id 
          ? { ...input, ...formData }
          : input
      );
      setCustomInputs(updatedInputs);
      saveCustomInputs(updatedInputs);
      toast.success(`Custom input "${formData.name}" updated successfully!`);
    } else {
      // Add new input
      const newInput: CustomInput = {
        id: Date.now().toString(),
        ...formData
      };
      const updatedInputs = [...customInputs, newInput];
      setCustomInputs(updatedInputs);
      saveCustomInputs(updatedInputs);
      toast.success(`Custom input "${formData.name}" added successfully!`);
    }

    // Refresh custom inputs in the form tracking script
    if (typeof window !== 'undefined' && window.refreshCustomFormInputs) {
      window.refreshCustomFormInputs();
      toast.success('Form tracking script updated with new custom inputs!');
    }

    setShowAddModal(false);
  };

  // Delete custom input
  const deleteCustomInput = (id: string) => {
    const inputToDelete = customInputs.find(input => input.id === id);
    if (confirm('Are you sure you want to delete this custom input?')) {
      const updatedInputs = customInputs.filter(input => input.id !== id);
      setCustomInputs(updatedInputs);
      saveCustomInputs(updatedInputs);
      
      // Refresh custom inputs in the form tracking script
      if (typeof window !== 'undefined' && window.refreshCustomFormInputs) {
        window.refreshCustomFormInputs();
        toast.success('Form tracking script updated!');
      }
      
      toast.success(`Custom input "${inputToDelete?.name}" deleted successfully!`);
    }
  };

  // Toggle section expansion
  const toggleSection = (category: string) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(category)) {
        newSet.delete(category);
      } else {
        newSet.add(category);
      }
      return newSet;
    });
  };

  // Check if section is expanded
  const isSectionExpanded = (category: string) => expandedSections.has(category);

  // Expand all sections
  const expandAllSections = () => {
    setExpandedSections(new Set(categories));
  };

  // Collapse all sections
  const collapseAllSections = () => {
    setExpandedSections(new Set());
  };

  // Check if all sections are expanded
  const areAllSectionsExpanded = () => {
    return categories.every(category => expandedSections.has(category));
  };

  // Combine tracking data with custom inputs
  const allTrackingData = {
    ...trackingData,
    ...Object.fromEntries(customInputs.map(input => [input.name, input.value]))
  };

  const categories = ['User Data', 'Form Data', 'Device Info', 'Page Info', 'UTM Parameters', 'Traffic Source', 'User Cookie Data', 'Custom', 'Other'];

  return (
    <div className="space-y-6">
      {/* Header with toggle and add button */}
      <div className="flex items-center justify-between">
        <div>
          {/* <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Form Tracking Data</h2> */}
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            All hidden inputs being tracked by the form tracking script
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowSensitiveData(!showSensitiveData)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            {showSensitiveData ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showSensitiveData ? 'Hide Sensitive Data' : 'Show Sensitive Data'}
          </button>
          <button
            onClick={areAllSectionsExpanded() ? collapseAllSections : expandAllSections}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            {areAllSectionsExpanded() ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            {areAllSectionsExpanded() ? 'Collapse All' : 'Expand All'}
          </button>
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Custom Input
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <Card className="border border-gray-200 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="text-lg">Tracking Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {Object.keys(allTrackingData).length}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Total Fields</div>
            </div>
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {Object.keys(allTrackingData).filter(key => key.includes('utm') || key.includes('clid')).length}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">UTM Parameters</div>
            </div>
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {Object.keys(allTrackingData).filter(key => key.includes('Cookie')).length}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Cookie Data</div>
            </div>
            <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
              <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                {Object.keys(allTrackingData).filter(key => key.includes('email') || key.includes('name') || key.includes('phone')).length}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Form Fields</div>
            </div>
            <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                {customInputs.length}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Custom Fields</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tracking Data Cards */}
      {categories.map((category) => {
        const categoryFields = Object.entries(allTrackingData).filter(([key]) => 
          getFieldCategory(key) === category
        );

        if (categoryFields.length === 0) return null;

        return (
          <Card key={category} className="border border-gray-200 dark:border-gray-700">
            <CardHeader>
              <div 
                className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors p-4 -m-4 rounded-t-lg"
                onClick={() => toggleSection(category)}
              >
                <CardTitle className="flex items-center justify-between text-lg">
                  <div className="flex items-center gap-2">
                    {getFieldIcon(categoryFields[0][0])}
                    {category}
                    <Badge variant="light" color="info" size="sm">
                      {categoryFields.length} fields
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    {isSectionExpanded(category) ? (
                      <ChevronDown className="w-5 h-5 text-gray-500" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-gray-500" />
                    )}
                  </div>
                </CardTitle>
              </div>
            </CardHeader>
            {isSectionExpanded(category) && (
              <CardContent className="animate-in slide-in-from-top-2 duration-200">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categoryFields.map(([key, value]) => {
                  const customInput = customInputs.find(input => input.name === key);
                  return (
                    <div
                      key={key}
                      className="p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {getFieldIcon(key)}
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {key}
                          </span>
                          {customInput && (
                            <Badge variant="light" color="success" size="sm">
                              Custom
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          {customInput && (
                            <>
                              <button
                                onClick={() => openEditModal(customInput)}
                                className="text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                                title="Edit custom input"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => deleteCustomInput(customInput.id)}
                                className="text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                                title="Delete custom input"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => copyToClipboard(value, key)}
                            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                            title="Copy to clipboard"
                          >
                            {copiedField === key ? (
                              <Check className="w-4 h-4 text-green-500" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        {customInput?.description && (
                          <div className="text-xs text-gray-500 dark:text-gray-400 italic">
                            {customInput.description}
                          </div>
                        )}
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          <span className="font-medium">Value:</span>
                          <div className="mt-1 p-2 bg-gray-100 dark:bg-gray-700 rounded text-xs font-mono break-all">
                            {maskSensitiveData(value, key)}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="light" color="light" size="sm">
                            {customInput?.type || getFieldType(key)}
                          </Badge>
                          <Badge variant="light" color="light" size="sm">
                            {typeof value}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
            )}
          </Card>
        );
      })}

      {/* Add/Edit Custom Input Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {editingInput ? 'Edit Custom Input' : 'Add Custom Input'}
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Field Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleFormChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="e.g., custom_field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Value
                </label>
                <input
                  type="text"
                  name="value"
                  value={formData.value}
                  onChange={handleFormChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="e.g., custom_value"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Field Type
                </label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleFormChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="text">Text</option>
                  <option value="email">Email</option>
                  <option value="phone">Phone</option>
                  <option value="url">URL</option>
                  <option value="number">Number</option>
                  <option value="date">Date</option>
                  <option value="hidden">Hidden</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Category
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleFormChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="Custom">Custom</option>
                  <option value="User Data">User Data</option>
                  <option value="Form Data">Form Data</option>
                  <option value="Device Info">Device Info</option>
                  <option value="Page Info">Page Info</option>
                  <option value="UTM Parameters">UTM Parameters</option>
                  <option value="Traffic Source">Traffic Source</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleFormChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Optional description of this field..."
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveCustomInput}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                {editingInput ? 'Update' : 'Add'} Input
              </button>
            </div>
          </div>
                 </div>
       )}
       <Toaster 
         position="top-right" 
         reverseOrder={false}
         toastOptions={{
           duration: 3000,
           style: {
             background: '#363636',
             color: '#fff',
           },
           success: {
             duration: 3000,
             style: {
               background: '#10B981',
             },
           },
           error: {
             duration: 4000,
             style: {
               background: '#EF4444',
             },
           },
         }}
       />
     </div>
   );
 };

export default FormTrackingTable;
