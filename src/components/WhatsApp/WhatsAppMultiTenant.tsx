import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import WhatsAppEmbeddedSignup from './WhatsAppEmbeddedSignup';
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
      
      setWhatsappStatus(data);
      onStatusChange?.(data);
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
    console.log('WhatsApp signup successful:', data);
    toast.success('WhatsApp connected successfully!');
    // Refresh status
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
        <span className="ml-2">Loading...</span>
      </div>
    );
  }

  return (
    <div className="whatsapp-multi-tenant p-6 bg-white rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4">Multi-Tenant WhatsApp (SaaS)</h3>
      
      {whatsappStatus?.isConfigured ? (
        <div className="connected-state">
          <div className="flex items-center mb-4">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
            <span className="text-green-600 font-medium">WhatsApp Connected</span>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-lg mb-4">
            <h4 className="font-medium mb-2">Connection Details:</h4>
            <div className="space-y-1 text-sm">
              <p><strong>Phone Number:</strong> {whatsappStatus.whatsapp?.displayNumber}</p>
              <p><strong>Verified Name:</strong> {whatsappStatus.whatsapp?.verifiedName}</p>
              <p><strong>Status:</strong> {whatsappStatus.whatsapp?.status}</p>
              <p><strong>Quality Rating:</strong> {whatsappStatus.whatsapp?.qualityRating}</p>
            </div>
          </div>
          
          <button
            onClick={handleDisconnect}
            disabled={loading}
            className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200"
          >
            {loading ? 'Disconnecting...' : 'Disconnect WhatsApp'}
          </button>
        </div>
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
