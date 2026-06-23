import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store/store';
import { toast } from 'react-toastify';
import WhatsAppEmbeddedSignup from './WhatsAppEmbeddedSignup';
import WhatsAppMultiTenantDetails from './WhatsAppMultiTenantDetails';
import apiCall from '../../utils/apiInterceptor';
import Me from '../../services/authServices';
import { setUser } from '../../slices/userSlice';
// 1. Import your custom theme hook
import { useTheme } from "../../context/ThemeContext";

interface WhatsAppMultiTenantProps {
  onStatusChange?: (status: any) => void;
}

const WhatsAppMultiTenant: React.FC<WhatsAppMultiTenantProps> = ({ onStatusChange }) => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user.user);
  const previousStatusRef = useRef<string | null>(null);
  const onStatusChangeRef = useRef(onStatusChange);
  
  // 2. Consume Theme Hook state configurations
  const { theme } = useTheme();
  
  // Keep the callback ref updated
  useEffect(() => {
    onStatusChangeRef.current = onStatusChange;
  }, [onStatusChange]);
  
  // Extract WhatsApp status directly from user object (from /auth/me endpoint)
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
    const statusKey = whatsappStatus?.isConfigured 
      ? `${whatsappStatus?.whatsapp?.phoneNumberId}-${whatsappStatus?.whatsapp?.status}-${whatsappStatus?.whatsapp?.displayNumber}`
      : 'not-configured';
    
    if (previousStatusRef.current !== statusKey) {
      previousStatusRef.current = statusKey;
      if (whatsappStatus) {
        onStatusChangeRef.current?.(whatsappStatus);
      } else {
        onStatusChangeRef.current?.({ isConfigured: false, whatsapp: null });
      }
    }
  }, [whatsappStatus]);

  // Refresh user data from backend
  const refreshUserData = async () => {
    try {
      const response = await Me();
      if (response?.user) {
        dispatch(setUser(response.user));
        console.log('✅ [WHATSAPP_MULTI_TENANT] User data refreshed from /auth/me');
      }
    } catch (error) {
      console.error('❌ [WHATSAPP_MULTI_TENANT] Error refreshing user data:', error);
    }
  };

  const handleSignupSuccess = async (data: any) => {
    console.log('✅ [WHATSAPP_MULTI_TENANT] Signup success received:', data);
    toast.success('WhatsApp connected successfully!');
    await refreshUserData();
  };

  const handleSignupError = (error: string) => {
    toast.error(error);
  };

  const handleDisconnect = async () => {
    try {
      const response = await apiCall.delete('/auth/whatsapp/multi-tenant/disconnect');
      
      if (response?.success) {
        toast.success('WhatsApp disconnected successfully');
        await refreshUserData();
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
    // 3. Replaced fixed background layouts with dynamic theme styles
    <div 
      style={{
        backgroundColor: theme === 'dark' ? '#101828' : '#fff',
        color: theme === 'dark' ? '#fff' : '#000',
      }}
      className="whatsapp-multi-tenant p-6 rounded-lg transition-colors duration-200"
    >
      <h3 className="text-lg font-semibold mb-4">One-Tap WhatsApp Connect</h3>
      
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
            <span style={{ color: theme === 'dark' ? '#a3b1cc' : '#4b5563' }}>
              WhatsApp Not Connected
            </span>
          </div>
          
          <p style={{ color: theme === 'dark' ? '#cbd5e1' : '#4b5563' }} className="mb-4 text-sm">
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