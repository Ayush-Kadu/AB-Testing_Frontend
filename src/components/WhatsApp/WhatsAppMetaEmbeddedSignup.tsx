import React, { useState } from 'react';
import { toast } from 'react-toastify';

interface WhatsAppMetaEmbeddedSignupProps {
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
}

const WhatsAppMetaEmbeddedSignup: React.FC<WhatsAppMetaEmbeddedSignupProps> = ({
  onSuccess,
  onError
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleMetaEmbeddedSignup = async () => {
    setIsLoading(true);

    try {
      // Use the exact Meta-hosted embedded signup URL from your dashboard
      const metaSignupUrl = 'https://business.facebook.com/messaging/whatsapp/onboard/?app_id=756959090659170&config_id=835533898820237&extras=%7B%22sessionInfoVersion%22%3A%223%22%2C%22version%22%3A%22v3%22%7D';

      // Open Meta's embedded signup in a popup
      const width = 600;
      const height = 800;
      const left = (window.screen.width - width) / 2;
      const top = (window.screen.height - height) / 2;
      
      const popup = window.open(
        metaSignupUrl,
        'WhatsApp Signup',
        `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`
      );
      
      if (!popup) {
        toast.error('Please allow popups for this site');
        setIsLoading(false);
        return;
      }

      // Monitor popup for completion
      const checkPopup = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkPopup);
          setIsLoading(false);
          
          // Check if signup was successful by fetching status
          setTimeout(() => {
            checkSignupStatus();
          }, 2000);
        }
      }, 1000);

    } catch (error: any) {
      console.error('Meta embedded signup error:', error);
      toast.error(error.message || 'Failed to start WhatsApp signup');
      onError?.(error.message || 'Failed to start WhatsApp signup');
      setIsLoading(false);
    }
  };

  const checkSignupStatus = async () => {
    try {
      const response = await fetch('/api/auth/whatsapp/multi-tenant/status', {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.isConfigured) {
          toast.success('WhatsApp connected successfully!');
          onSuccess?.(data);
        }
      }
    } catch (error) {
      console.error('Error checking signup status:', error);
    }
  };

  return (
    <div className="whatsapp-meta-embedded-signup">
      <button
        onClick={handleMetaEmbeddedSignup}
        disabled={isLoading}
        className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200"
      >
        {isLoading ? 'Opening WhatsApp Signup...' : 'Continue with Facebook'}
      </button>
      
      <p className="text-sm text-gray-500 mt-2">
        This will open Meta's official WhatsApp Business signup page
      </p>
    </div>
  );
};

export default WhatsAppMetaEmbeddedSignup;
