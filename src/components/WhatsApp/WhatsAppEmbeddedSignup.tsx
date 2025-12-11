import React, { useEffect, useCallback, useState } from 'react';
import { toast } from 'react-toastify';
import apiCall from '../../utils/apiInterceptor';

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
  // Handle signup success - combines code from FB.login and phone_number_id/waba_id from message event
  const handleSignupSuccess = useCallback(async (data: any) => {
    try {
      // data should contain: { code?, phone_number_id, waba_id }
      const result: any = await apiCall.post('/auth/whatsapp/multi-tenant/callback', data);
      
      if (result.success) {
        toast.success('WhatsApp connected successfully!');
        onSuccess?.(result);
      } else {
        throw new Error(result.message || 'WhatsApp setup failed');
      }
    } catch (error: any) {
      toast.error(error.message || 'WhatsApp setup failed');
      onError?.(error.message || 'WhatsApp setup failed');
    }
  }, [onSuccess, onError]);

  // Load Facebook SDK
  useEffect(() => {
    const loadFacebookSDK = () => {
      if (window.FB) {
        return;
      }

      // Initialize Facebook SDK
      window.fbAsyncInit = () => {
        window.FB.init({
          appId: '756959090659170', // Meta App ID
          autoLogAppEvents: true,
          xfbml: true,
          version: 'v24.0' // Using v24.0 as per Meta's latest recommendations
        });
      };

      // Load the JavaScript SDK asynchronously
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
    };

    loadFacebookSDK();
  }, []);

  // Store the code from FB.login callback to combine with message event data
  const [pendingCode, setPendingCode] = useState<string | null>(null);

  // Set up message listener for Embedded Signup events
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Only accept messages from Facebook domains
      if (event.origin !== "https://www.facebook.com" && 
          event.origin !== "https://web.facebook.com" &&
          event.origin !== "https://business.facebook.com") {
        return;
      }
      
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'WA_EMBEDDED_SIGNUP') {
          if (data.event === 'FINISH') {
            const {phone_number_id, waba_id} = data.data;
            // Combine with code if available
            handleSignupSuccess({ 
              phone_number_id, 
              waba_id,
              code: pendingCode || undefined
            });
            setPendingCode(null);
          } else if (data.event === 'CANCEL') {
            toast.error('WhatsApp signup was cancelled');
            onError?.('Signup was cancelled');
            setPendingCode(null);
          } else if (data.event === 'ERROR') {
            const {error_message} = data.data;
            toast.error(error_message || 'WhatsApp signup failed');
            onError?.(error_message || 'WhatsApp signup failed');
            setPendingCode(null);
          }
        }
      } catch {
        // Ignore non-JSON messages
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [handleSignupSuccess, onError, pendingCode]);

  // FB.login callback to capture the code
  const fbLoginCallback = useCallback((response: any) => {
    if (response.authResponse?.code) {
      // Store the code - will be sent along with phone_number_id and waba_id from message event
      setPendingCode(response.authResponse.code);
      console.log('✅ FB.login callback received code');
    } else if (response.error) {
      toast.error(response.error || 'Facebook login failed');
      onError?.(response.error || 'Facebook login failed');
    }
  }, [onError]);

  // Launch WhatsApp signup using FB.login with explicit popup mode
  const launchWhatsAppSignup = () => {
    if (!window.FB) {
      toast.error('Facebook SDK is not loaded yet. Please refresh the page.');
      return;
    }
    
    // Check if popups are blocked by attempting to open a test popup
    const testPopup = window.open('', '_blank', 'width=1,height=1');
    if (!testPopup || testPopup.closed || typeof testPopup.closed === 'undefined') {
      toast.error('Popups are blocked. Please allow popups for this site to complete WhatsApp signup.');
      onError?.('Popup blocked. Please allow popups and try again.');
      if (testPopup) testPopup.close();
      return;
    }
    testPopup.close();
    
    // Launch Facebook login with Embedded Signup configuration
    // FB.login with config_id should automatically open in a popup window
    // If popups are blocked, it may fall back to redirect mode (new page)
    window.FB.login(fbLoginCallback, {
      config_id: '835533898820237',
      response_type: 'code',
      override_default_response_type: true,
      extras: {"version":"v3"}
    });
  };

  const handleEmbeddedSignup = () => {
    launchWhatsAppSignup();
  };



  return (
    <div className="whatsapp-embedded-signup">
      <button
        onClick={handleEmbeddedSignup}
        className="flex items-center justify-center gap-2 bg-[#1877F2] hover:bg-[#166FE5] text-white font-semibold py-2.5 px-6 rounded-lg transition-colors duration-200 shadow-sm hover:shadow-md"
        style={{
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
        }}
      >
        <svg 
          width="20" 
          height="20" 
          viewBox="0 0 24 24" 
          fill="currentColor"
          className="w-5 h-5"
        >
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
        </svg>
        Continue with Facebook
      </button>
    </div>
  );
};

export default WhatsAppEmbeddedSignup;
