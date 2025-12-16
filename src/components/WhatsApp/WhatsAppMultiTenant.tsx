import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import WhatsAppEmbeddedSignup from './WhatsAppEmbeddedSignup';
import WhatsAppMultiTenantDetails from './WhatsAppMultiTenantDetails';
import apiCall from '../../utils/apiInterceptor';

interface WhatsAppMultiTenantProps {
  onStatusChange?: (status: any) => void;
}

const WhatsAppMultiTenant: React.FC<WhatsAppMultiTenantProps> = ({ onStatusChange }) => {
  const [whatsappStatus, setWhatsappStatus] = useState<any>(null);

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
      
      // Check if it's a CORS error
      if (error.message?.includes('CORS') || error.message?.includes('blocked')) {
        console.error('🚫 [WHATSAPP_MULTI_TENANT] CORS error detected');
        toast.error('CORS error: Unable to fetch WhatsApp status. Please check backend CORS configuration.');
      } else if (error.response?.status === 401) {
        console.error('🔒 [WHATSAPP_MULTI_TENANT] Authentication error');
        toast.error('Authentication required. Please log in again.');
      } else {
        // Silently fail on initial load, show error on subsequent failures
        if (whatsappStatus !== null) {
          toast.error('Failed to fetch WhatsApp status');
        }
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
    
    // Refresh status multiple times to get phone details (background job takes ~1-2 seconds)
    // Try at 2s, 4s, and 6s to catch the phone details update
    setTimeout(() => {
      console.log('🔄 [WHATSAPP_MULTI_TENANT] First refresh attempt (2s delay)...');
      fetchWhatsAppStatus().catch(err => {
        console.warn('⚠️ [WHATSAPP_MULTI_TENANT] First refresh failed (CORS/timeout), will retry...');
      });
    }, 2000);
    
    setTimeout(() => {
      console.log('🔄 [WHATSAPP_MULTI_TENANT] Second refresh attempt (4s delay)...');
      fetchWhatsAppStatus().catch(err => {
        console.warn('⚠️ [WHATSAPP_MULTI_TENANT] Second refresh failed (CORS/timeout), will retry...');
      });
    }, 4000);
    
    setTimeout(() => {
      console.log('🔄 [WHATSAPP_MULTI_TENANT] Third refresh attempt (6s delay)...');
      fetchWhatsAppStatus().catch(err => {
        console.warn('⚠️ [WHATSAPP_MULTI_TENANT] Third refresh failed (CORS/timeout). Phone details may not be available due to CORS issue.');
      });
    }, 6000);
  };

  const handleSignupError = (error: string) => {
    toast.error(error);
  };

  const handleDisconnect = async () => {
    try {
      const data = await apiCall.delete('/auth/whatsapp/multi-tenant/disconnect');
      
      if (data.data?.success) {
        toast.success('WhatsApp disconnected successfully');
        fetchWhatsAppStatus();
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
