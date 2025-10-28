import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import WhatsAppEmbeddedSignup from './WhatsAppEmbeddedSignup';
import WhatsAppTemplateManager from './WhatsAppTemplateManager';
import WhatsAppMultiTenantDetails from './WhatsAppMultiTenantDetails';
import apiCall from '../../utils/apiInterceptor';

interface WhatsAppMultiTenantProps {
  onStatusChange?: (status: any) => void;
}

const WhatsAppMultiTenant: React.FC<WhatsAppMultiTenantProps> = ({ onStatusChange }) => {
  const [whatsappStatus, setWhatsappStatus] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Fetch WhatsApp status
  const fetchWhatsAppStatus = async () => {
    console.log('🔍 DEBUG: Fetching WhatsApp status via apiCall');
    
    try {
      setLoading(true);
      console.log('📡 DEBUG: Making API call to: /auth/whatsapp/multi-tenant/status');
      
      const data = await apiCall.get('/auth/whatsapp/multi-tenant/status');
      
      console.log('📡 DEBUG: API Response data:', data);
      
      // Handle the correct data structure from backend
      const statusData = {
        isConfigured: data.isConfigured,
        whatsapp: data.whatsapp
      };
      
      console.log('📡 DEBUG: Processed status data:', statusData);
      
      setWhatsappStatus(statusData);
      onStatusChange?.(statusData);
      
      // Show success message if we just connected
      if (statusData.isConfigured && !loading) {
        console.log('✅ DEBUG: WhatsApp status updated successfully');
      }
    } catch (error: any) {
      console.error('❌ DEBUG: Error fetching WhatsApp status:', error);
      console.error('❌ DEBUG: Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name,
        response: error.response?.data
      });
      // Don't show error toast on initial load
      if (whatsappStatus !== null) {
        toast.error('Failed to fetch WhatsApp status');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWhatsAppStatus();
  }, []);

  const handleSignupSuccess = (data: any) => {
    console.log('🎉 DEBUG: WhatsApp signup successful:', data);
    toast.success('WhatsApp connected successfully!');
    
    // Update status immediately with the data we received
    const statusData = {
      isConfigured: true,
      whatsapp: data.whatsapp
    };
    
    console.log('🔄 DEBUG: Setting status immediately:', statusData);
    setWhatsappStatus(statusData);
    onStatusChange?.(statusData);
    
    // Also refresh from backend to get complete data
    console.log('🔄 DEBUG: Refreshing status from backend...');
    fetchWhatsAppStatus();
  };

  const handleSignupError = (error: string) => {
    console.error('WhatsApp signup error:', error);
    toast.error(error);
  };

  const handleDisconnect = async () => {
    console.log('🔍 DEBUG: Disconnecting WhatsApp via apiCall');
    
    try {
      setLoading(true);
      console.log('📡 DEBUG: Making DELETE API call to: /auth/whatsapp/multi-tenant/disconnect');
      
      const data = await apiCall.delete('/auth/whatsapp/multi-tenant/disconnect');
      
      console.log('📡 DEBUG: Disconnect API Response data:', data);
      
      if (data.success) {
        toast.success('WhatsApp disconnected successfully');
        fetchWhatsAppStatus();
      } else {
        throw new Error(data.message || 'Failed to disconnect WhatsApp');
      }
    } catch (error: any) {
      console.error('❌ DEBUG: Error disconnecting WhatsApp:', error);
      console.error('❌ DEBUG: Disconnect error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name,
        response: error.response?.data
      });
      toast.error(error.message || 'Failed to disconnect WhatsApp');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !whatsappStatus) {
    return (
      <div className="flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
        <span className="ml-2">Loading WhatsApp status...</span>
      </div>
    );
  }

  return (
    <div className="whatsapp-multi-tenant p-6 bg-white rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4">Multi-Tenant WhatsApp (SaaS)</h3>
      
      {whatsappStatus?.isConfigured ? (
        <WhatsAppMultiTenantDetails
          whatsappData={whatsappStatus.whatsapp}
          onRefresh={fetchWhatsAppStatus}
          onDisconnect={handleDisconnect}
        />
      ) : (
        <div className="not-connected-state">
          <div className="flex items-center mb-4">
            <div className="w-3 h-3 bg-gray-400 rounded-full mr-2"></div>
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
