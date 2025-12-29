import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store/store';
import { toast } from 'react-toastify';
import WhatsAppEmbeddedSignup from './WhatsAppEmbeddedSignup';
import WhatsAppMultiTenantDetails from './WhatsAppMultiTenantDetails';
import apiCall from '../../utils/apiInterceptor';
import Me from '../../services/authServices';
import { setUser } from '../../slices/userSlice';

interface WhatsAppMultiTenantProps {
  onStatusChange?: (status: any) => void;
}

const WhatsAppMultiTenant: React.FC<WhatsAppMultiTenantProps> = ({ onStatusChange }) => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user.user);
  const previousStatusRef = useRef<string | null>(null);
  const onStatusChangeRef = useRef(onStatusChange);
  
  // Keep the callback ref updated
  useEffect(() => {
    onStatusChangeRef.current = onStatusChange;
  }, [onStatusChange]);
  
  // Extract WhatsApp status directly from user object (from /auth/me endpoint)
  // No separate API call needed - data comes from user profile
  const whatsappStatus = useMemo(() => {
    if (!user?.multiTenantWhatsApp) {
      return null;
    }
    
    const multiTenant = user.multiTenantWhatsApp;
    
    return {
      isConfigured: multiTenant.isConfigured || false,
      whatsapp: multiTenant.isConfigured ? {
        phoneNumberId: multiTenant.phoneNumberId,
        wabaId: multiTenant.wabaId,
        displayNumber: multiTenant.displayNumber || 'Loading...',
        verifiedName: multiTenant.verifiedName || 'Loading...',
        businessName: multiTenant.verifiedName || 'Loading...',
        qualityRating: multiTenant.qualityRating || null,
        status: multiTenant.status || 'CONNECTED',
        setupDate: multiTenant.setupDate,
        lastUpdated: multiTenant.lastUpdated,
        codeVerificationStatus: multiTenant.codeVerificationStatus || null
      } : null
    };
  }, [user?.multiTenantWhatsApp]);

  // Notify parent when status changes (only when status actually changes)
  useEffect(() => {
    // Create a unique key from status to check if it actually changed
    const statusKey = whatsappStatus?.isConfigured 
      ? `${whatsappStatus?.whatsapp?.phoneNumberId}-${whatsappStatus?.whatsapp?.status}-${whatsappStatus?.whatsapp?.displayNumber}`
      : 'not-configured';
    
    // Only call onStatusChange if status actually changed
    if (previousStatusRef.current !== statusKey) {
      previousStatusRef.current = statusKey;
      if (whatsappStatus) {
        onStatusChangeRef.current?.(whatsappStatus);
      } else {
        onStatusChangeRef.current?.({ isConfigured: false, whatsapp: null });
      }
    }
  }, [whatsappStatus]);

  // Refresh user data from backend (updates Redux with latest data)
  const refreshUserData = async () => {
    try {
      const response = await Me();
      if (response?.user) {
        dispatch(setUser(response.user));
        console.log('✅ [WHATSAPP_MULTI_TENANT] User data refreshed from /auth/me');
      }
    } catch (error) {
      console.error('❌ [WHATSAPP_MULTI_TENANT] Error refreshing user data:', error);
      // Don't show error - user data might still be valid in Redux
    }
  };

  const handleSignupSuccess = async (data: any) => {
    console.log('✅ [WHATSAPP_MULTI_TENANT] Signup success received:', data);
    toast.success('WhatsApp connected successfully!');
    
    // Refresh user data from /auth/me to get the latest WhatsApp status
    // This is simpler and more reliable than making a separate API call
    await refreshUserData();
    
    console.log('✅ [WHATSAPP_MULTI_TENANT] Signup complete, user data refreshed');
  };

  const handleSignupError = (error: string) => {
    toast.error(error);
  };

  const handleDisconnect = async () => {
    try {
      const response = await apiCall.delete('/auth/whatsapp/multi-tenant/disconnect');
      
      if (response?.success) {
        toast.success('WhatsApp disconnected successfully');
        // Refresh user data to get updated status (will show as disconnected)
        await refreshUserData();
        // Explicitly notify parent that configuration is removed
        onStatusChange?.({ isConfigured: false, whatsapp: null });
      } else {
        throw new Error(response?.message || 'Failed to disconnect WhatsApp');
      }
    } catch (error: any) {
      console.error('❌ [WHATSAPP_MULTI_TENANT] Disconnect error:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to disconnect WhatsApp';
      toast.error(errorMessage);
    }
  };

  return (
    <div className="whatsapp-multi-tenant p-6 bg-white rounded-lg">
      <h3 className="text-lg font-semibold mb-4">One-Tap WhatsApp Connect
</h3>
      
      {whatsappStatus?.isConfigured ? (
        <WhatsAppMultiTenantDetails
          whatsappData={whatsappStatus.whatsapp}
          onRefresh={refreshUserData}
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
