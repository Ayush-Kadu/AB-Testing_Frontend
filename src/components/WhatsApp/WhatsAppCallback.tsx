import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const WhatsAppCallback: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Get URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const success = urlParams.get('whatsapp_success');
    const error = urlParams.get('whatsapp_error');

    console.log('🔄 WhatsApp Callback - Processing redirect:', { success, error });

    if (success === 'true') {
      console.log('✅ WhatsApp connection successful');
      toast.success('🎉 WhatsApp connected successfully!', {
        position: 'top-center',
        autoClose: 5000,
      });
      navigate('/settings?whatsapp_success=true');
    } else if (error) {
      console.log('❌ WhatsApp connection failed:', error);
      toast.error(`WhatsApp connection failed: ${decodeURIComponent(error)}`, {
        position: 'top-center',
        autoClose: 5000,
      });
      navigate(`/settings?whatsapp_error=${error}`);
    } else {
      console.log('⚠️ No success or error parameter found, redirecting to settings');
      navigate('/settings');
    }
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Processing WhatsApp Connection</h2>
        <p className="text-gray-600">Please wait while we complete your WhatsApp setup...</p>
      </div>
    </div>
  );
};

export default WhatsAppCallback;
