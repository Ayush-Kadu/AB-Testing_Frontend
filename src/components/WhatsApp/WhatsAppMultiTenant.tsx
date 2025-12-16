import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import WhatsAppEmbeddedSignup from './WhatsAppEmbeddedSignup';
import WhatsAppMultiTenantDetails from './WhatsAppMultiTenantDetails';
import apiCall from '../../utils/apiInterceptor';

interface WhatsAppMultiTenantProps {
  onStatusChange?: (status: any) => void;
}

const WHATSAPP_STATUS_STORAGE_KEY = 'urlpt_whatsapp_multi_tenant_status';

const WhatsAppMultiTenant: React.FC<WhatsAppMultiTenantProps> = ({ onStatusChange }) => {
  const [whatsappStatus, setWhatsappStatus] = useState<any>(null);

  // Load status from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(WHATSAPP_STATUS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.isConfigured) {
          console.log('📦 [WHATSAPP_MULTI_TENANT] Loaded status from localStorage:', parsed);
          setWhatsappStatus(parsed);
          onStatusChange?.(parsed);
        }
      }
    } catch (error) {
      console.warn('⚠️ [WHATSAPP_MULTI_TENANT] Error loading from localStorage:', error);
    }
  }, []);

  // Save status to localStorage whenever it changes
  useEffect(() => {
    if (whatsappStatus && whatsappStatus.isConfigured) {
      try {
        localStorage.setItem(WHATSAPP_STATUS_STORAGE_KEY, JSON.stringify(whatsappStatus));
        console.log('💾 [WHATSAPP_MULTI_TENANT] Saved status to localStorage');
      } catch (error) {
        console.warn('⚠️ [WHATSAPP_MULTI_TENANT] Error saving to localStorage:', error);
      }
    }
  }, [whatsappStatus]);

  // Fetch WhatsApp status
  const fetchWhatsAppStatus = async () => {
    try {
      console.log('🔄 [WHATSAPP_MULTI_TENANT] Fetching WhatsApp status...');
      const response = await apiCall.get('/auth/whatsapp/multi-tenant/status');
      console.log('📥 [WHATSAPP_MULTI_TENANT] Status response:', response);
      
      // Handle different response structures
      // Backend returns: { success: true, whatsapp: { phoneNumberId, wabaId, displayNumber, verifiedName, ... }, isConfigured: true }
      const data = response.data || response;
      
      console.log('📥 [WHATSAPP_MULTI_TENANT] Raw response data:', {
        hasData: !!data,
        hasWhatsapp: !!data.whatsapp,
        isConfigured: data.isConfigured,
        success: data.success,
        whatsappKeys: data.whatsapp ? Object.keys(data.whatsapp) : [],
        displayNumber: data.whatsapp?.displayNumber,
        verifiedName: data.whatsapp?.verifiedName
      });
      
      const statusData = {
        isConfigured: data.isConfigured || (data.success === true && !!data.whatsapp),
        whatsapp: data.whatsapp || null
      };
      
      console.log('✅ [WHATSAPP_MULTI_TENANT] Status data processed:', {
        isConfigured: statusData.isConfigured,
        hasWhatsapp: !!statusData.whatsapp,
        displayNumber: statusData.whatsapp?.displayNumber,
        verifiedName: statusData.whatsapp?.verifiedName,
        phoneNumberId: statusData.whatsapp?.phoneNumberId
      });
      
      setWhatsappStatus(statusData);
      onStatusChange?.(statusData);
    } catch (error: any) {
      console.error('❌ [WHATSAPP_MULTI_TENANT] Error fetching status:', error);
      
      // If API fails, try to use cached data from localStorage
      try {
        const stored = localStorage.getItem(WHATSAPP_STATUS_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed && parsed.isConfigured) {
            console.log('📦 [WHATSAPP_MULTI_TENANT] Using cached status from localStorage due to API error');
            setWhatsappStatus(parsed);
            onStatusChange?.(parsed);
            // Don't show error if we have cached data
            return;
          }
        }
      } catch (storageError) {
        console.warn('⚠️ [WHATSAPP_MULTI_TENANT] Error reading from localStorage:', storageError);
      }
      
      // Only show error if we don't have cached data
      if (error.response?.status === 401) {
        console.error('🔒 [WHATSAPP_MULTI_TENANT] Authentication error');
        toast.error('Authentication required. Please log in again.');
      } else if (whatsappStatus === null) {
        // Silently fail on initial load if no cached data
        console.warn('⚠️ [WHATSAPP_MULTI_TENANT] Initial load failed, no cached data available');
      } else {
        // Show error on subsequent failures (user-initiated refresh)
        toast.error('Failed to fetch WhatsApp status. Using cached data.');
      }
    }
  };

  useEffect(() => {
    fetchWhatsAppStatus();
  }, []);

  const handleSignupSuccess = (data: any) => {
    console.log('✅ [WHATSAPP_MULTI_TENANT] Signup success received:', data);
    toast.success('WhatsApp connected successfully!');
    
    // Handle different response structures
    // Backend returns: { success: true, whatsapp: { phoneNumberId, wabaId, displayNumber, verifiedName, ... } }
    const whatsappData = data.whatsapp || data.data?.whatsapp || data;
    
    console.log('📦 [WHATSAPP_MULTI_TENANT] Extracted whatsapp data:', {
      hasWhatsapp: !!whatsappData,
      phoneNumberId: whatsappData?.phoneNumberId,
      displayNumber: whatsappData?.displayNumber,
      verifiedName: whatsappData?.verifiedName,
      status: whatsappData?.status,
      allKeys: whatsappData ? Object.keys(whatsappData) : []
    });
    
    const statusData = {
      isConfigured: true,
      whatsapp: whatsappData
    };
    
    console.log('📦 [WHATSAPP_MULTI_TENANT] Setting status data:', statusData);
    
    setWhatsappStatus(statusData);
    onStatusChange?.(statusData);
    
    // No need to refresh - phone details are already included in the signup response
    // The backend now waits up to 2 seconds for the background job to complete
    // and includes phone details in the initial response if available
    console.log('✅ [WHATSAPP_MULTI_TENANT] Signup complete, phone details included in response');
  };

  const handleSignupError = (error: string) => {
    toast.error(error);
  };

  const handleDisconnect = async () => {
    try {
      const data = await apiCall.delete('/auth/whatsapp/multi-tenant/disconnect');
      
      if (data.data?.success) {
        toast.success('WhatsApp disconnected successfully');
        // Clear localStorage and reset status
        localStorage.removeItem(WHATSAPP_STATUS_STORAGE_KEY);
        setWhatsappStatus(null);
        onStatusChange?.({ isConfigured: false, whatsapp: null });
      } else {
        throw new Error(data.data?.message || 'Failed to disconnect WhatsApp');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to disconnect WhatsApp');
    }
  };

  return (
    <div className="whatsapp-multi-tenant p-6 bg-white rounded-lg">
      <h3 className="text-lg font-semibold mb-4">One-Tap WhatsApp Connect
</h3>
      
      {whatsappStatus?.isConfigured ? (
        <WhatsAppMultiTenantDetails
          whatsappData={whatsappStatus.whatsapp}
          onRefresh={fetchWhatsAppStatus}
          onDisconnect={handleDisconnect}
        />
      ) : (
        <div className="not-connected-state">
          <div className="flex items-center mb-4">
            <div className="w-3 h-3 bg-red-400 rounded-full mr-2"></div>
            <span className="text-gray-600">WhatsApp Not Connected</span>
          </div>
          
          <p className="text-gray-600 mb-4">
            Connect your WhatsApp Business account to start sending messages through our multi-tenant system.
          </p>
          
          <WhatsAppEmbeddedSignup
            onSuccess={handleSignupSuccess}
            onError={handleSignupError}
          />
        </div>
      )}
    </div>
  );
};

export default WhatsAppMultiTenant;
