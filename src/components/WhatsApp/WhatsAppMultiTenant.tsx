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
      const response = await apiCall.get('/auth/whatsapp/multi-tenant/status');
      const data = response.data;
      
      const statusData = {
        isConfigured: data.isConfigured,
        whatsapp: data.whatsapp
      };
      
      setWhatsappStatus(statusData);
      onStatusChange?.(statusData);
    } catch (error: any) {
      // Silently fail on initial load
      if (whatsappStatus !== null) {
        toast.error('Failed to fetch WhatsApp status');
      }
    }
  };

  useEffect(() => {
    fetchWhatsAppStatus();
  }, []);

  const handleSignupSuccess = (data: any) => {
    toast.success('WhatsApp connected successfully!');
    
    const statusData = {
      isConfigured: true,
      whatsapp: data.whatsapp
    };
    
    setWhatsappStatus(statusData);
    onStatusChange?.(statusData);
    fetchWhatsAppStatus();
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
