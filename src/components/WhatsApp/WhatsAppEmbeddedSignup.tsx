import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

// Facebook SDK types
declare global {
  interface Window {
    FB: any;
    fbAsyncInit: () => void;
  }
}

interface WhatsAppEmbeddedSignupProps {
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
}

const WhatsAppEmbeddedSignup: React.FC<WhatsAppEmbeddedSignupProps> = ({
  onSuccess,
  onError
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSDKLoaded, setIsSDKLoaded] = useState(false);

  // Load Facebook SDK
  useEffect(() => {
    const loadFacebookSDK = () => {
      if (window.FB) {
        setIsSDKLoaded(true);
        return;
      }

      // Initialize Facebook SDK exactly as Meta provides
      window.fbAsyncInit = () => {
        window.FB.init({
          appId: '756959090659170',
          autoLogAppEvents: true,
          xfbml: true,
          version: 'v24.0'
        });
        
        setIsSDKLoaded(true);
        console.log('Facebook SDK loaded successfully');
      };

      // Load the JavaScript SDK asynchronously (exactly as Meta provides)
      (function (d, s, id) {
        var js: HTMLScriptElement, fjs = d.getElementsByTagName(s)[0] as HTMLScriptElement;
        if (d.getElementById(id)) return;
        js = d.createElement(s) as HTMLScriptElement; 
        js.id = id;
        js.src = "https://connect.facebook.net/en_US/sdk.js";
        js.async = true;
        js.defer = true;
        js.crossOrigin = "anonymous";
        if (fjs && fjs.parentNode) {
          fjs.parentNode.insertBefore(js, fjs);
        }
      }(document, 'script', 'facebook-jssdk'));

      return () => {
        // Cleanup
        const existingScript = document.getElementById('facebook-jssdk');
        if (existingScript && existingScript.parentNode) {
          existingScript.parentNode.removeChild(existingScript);
        }
      };
    };

    loadFacebookSDK();
  }, [onError]);

  const handleEmbeddedSignup = async () => {
    if (!isSDKLoaded) {
      toast.error('Facebook SDK is not loaded yet. Please wait...');
      return;
    }

    setIsLoading(true);

    try {
      // Use Meta's hosted embedded signup page directly
      const metaEmbeddedSignupUrl = 'https://business.facebook.com/messaging/whatsapp/onboard/';
      const params = new URLSearchParams({
        app_id: '756959090659170',
        config_id: '835533898820237',
        extras: JSON.stringify({
          sessionInfoVersion: '3',
          version: 'v3'
        })
      });

      const fullSignupUrl = `${metaEmbeddedSignupUrl}?${params.toString()}`;

      // Open Meta's embedded signup in a popup
      const width = 600;
      const height = 800;
      const left = (window.screen.width - width) / 2;
      const top = (window.screen.height - height) / 2;
      
      const popup = window.open(
        fullSignupUrl,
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
      console.error('Embedded signup error:', error);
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
    <div className="whatsapp-embedded-signup">
      <button
        onClick={handleEmbeddedSignup}
        disabled={isLoading || !isSDKLoaded}
        className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200"
      >
        {isLoading ? 'Connecting...' : 'Continue with Facebook'}
      </button>
      
      {!isSDKLoaded && (
        <p className="text-sm text-gray-500 mt-2">
          Loading Facebook SDK...
        </p>
      )}
    </div>
  );
};

export default WhatsAppEmbeddedSignup;
