import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import apiCall from '../../utils/apiInterceptor';

interface WhatsAppMultiTenantDetailsProps {
  whatsappData: any;
  onRefresh?: () => void;
  onDisconnect?: () => void;
}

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
      const data = await apiCall.get(`/auth/whatsapp/multi-tenant/templates/${whatsappData.phoneNumberId}`);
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
      const response = await apiCall.get(`/auth/whatsapp/multi-tenant/test-phone/${whatsappData.phoneNumberId}`);
      console.log('🧪 DEBUG: Test results:', response);
      
      // Show detailed results in console and toast
      toast.success('Phone API test completed - check console for details');
      console.log('📊 DEBUG: Full test results:', response.results);
      
      // Log each test result with error details
      Object.keys(response.results).forEach((testKey, index) => {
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
      const response = await apiCall.get('/auth/whatsapp/multi-tenant/check-token');
      console.log('🔍 DEBUG: System Token check result:', response);
      
      if (response.success) {
        toast.success('System User Token is valid and working!');
        console.log('✅ DEBUG: Token info:', response.tokenInfo);
        
        // Check business account access
        if (response.tokenInfo.businessAccountTest) {
          if (response.tokenInfo.businessAccountTest.success) {
            console.log('✅ DEBUG: Business Account access successful:', response.tokenInfo.businessAccountTest.data);
            toast.success('Business Account access confirmed!');
          } else {
            console.error('❌ DEBUG: Business Account access failed:', response.tokenInfo.businessAccountTest.error);
            toast.error('Business Account access failed - check permissions');
          }
        }
      } else {
        toast.error(`System User Token issue: ${response.message}`);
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
      const response = await apiCall.get('/auth/whatsapp/multi-tenant/logs?lines=50&level=all');
      console.log('📋 DEBUG: Logs response:', response);
      
      if (response.success) {
        console.log('📋 DEBUG: Recent logs:', response.logs);
        toast.success(`Retrieved ${response.totalLines} log entries - check console for details`);
        
        // Display logs in console
        console.log('📋 ===== MULTI-TENANT WHATSAPP LOGS =====');
        response.logs.forEach((log, index) => {
          console.log(`${index + 1}. ${log}`);
        });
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

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3 mb-6">
        <button
          onClick={() => setShowTemplateCreator(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          Create Template
        </button>
        <button
          onClick={() => setShowTemplateManager(true)}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          Manage Templates
        </button>
        <button
          onClick={() => setShowPhoneNumberManager(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          Add Phone Number
        </button>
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
