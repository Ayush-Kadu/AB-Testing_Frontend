import React, { useEffect, useState } from 'react';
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
  const [isLoading, setIsLoading] = useState(false);
  const [isSDKLoaded, setIsSDKLoaded] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false); // Prevent duplicate API calls

  // Load Facebook SDK exactly as per setup.txt
  useEffect(() => {
    const loadFacebookSDK = () => {
      if (window.FB) {
        setIsSDKLoaded(true);
        return;
      }

      // Initialize Facebook SDK exactly as Meta provides in setup.txt
      window.fbAsyncInit = () => {
        console.log('🔍 DEBUG: Initializing Facebook SDK with appId: 756959090659170');
        window.FB.init({
          appId: '756959090659170',
          autoLogAppEvents: true,
          xfbml: true,
          version: 'v24.0'
        });
        
        setIsSDKLoaded(true);
        console.log('✅ DEBUG: Facebook SDK loaded successfully');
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

  // Set up message listener for Embedded Signup events (as per setup.txt)
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Only accept messages from Facebook domains
      if (event.origin !== "https://www.facebook.com" && event.origin !== "https://web.facebook.com") {
        return;
      }
      
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'WA_EMBEDDED_SIGNUP') {
          // if user finishes the Embedded Signup flow
          if (data.event === 'FINISH') {
            const {phone_number_id, waba_id} = data.data;
            console.log("✅ EMBEDDED SIGNUP: Phone number ID ", phone_number_id, " WhatsApp business account ID ", waba_id);
            
            // Send the data to backend for processing - this is the primary flow
            if (!isProcessing) {
              console.log('✅ EMBEDDED SIGNUP: Setting processing flag to true');
              setIsProcessing(true);
              handleSignupSuccess({ phone_number_id, waba_id });
            } else {
              console.log('⏭️ EMBEDDED SIGNUP: Skipping - already processing');
            }
          } else if (data.event === 'CANCEL') {
            const {current_step} = data.data;
            console.warn("❌ EMBEDDED SIGNUP: Cancel at ", current_step);
            toast.error('WhatsApp signup was cancelled');
            onError?.('Signup was cancelled');
          } else if (data.event === 'ERROR') {
            const {error_message} = data.data;
            console.error("❌ EMBEDDED SIGNUP: error ", error_message);
            toast.error(error_message || 'WhatsApp signup failed');
            onError?.(error_message || 'WhatsApp signup failed');
          }
        }
      } catch {
        console.log('Non JSON Responses', event.data);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onError]);

  // Facebook login callback as per setup.txt
  const fbLoginCallback = (response: any) => {
    console.log('🔍 DEBUG: Facebook login callback received:', response);
    
    if (response.authResponse) {
      const code = response.authResponse.code;
      console.log('✅ DEBUG: Facebook login successful, code received:', code);
      console.log('🔍 DEBUG: Full authResponse:', response.authResponse);
      
      // DISABLE Facebook SDK flow - we only want embedded signup
      console.log('⏭️ DEBUG: SKIPPING Facebook SDK flow - using embedded signup only');
      console.log('⏭️ DEBUG: Embedded signup is the primary flow');
    } else {
      console.log('❌ DEBUG: Facebook login cancelled or failed');
      console.log('❌ DEBUG: Response details:', response);
      toast.error('WhatsApp signup was cancelled');
      onError?.('Signup was cancelled');
    }
    setIsLoading(false);
  };

  // Launch WhatsApp signup as per setup.txt
  const launchWhatsAppSignup = () => {
    console.log('🔍 DEBUG: Launching WhatsApp signup with Facebook SDK');
    console.log('🔍 DEBUG: Using config_id: 835533898820237');
    
    // Launch Facebook login with Embedded Signup configuration
    window.FB.login(fbLoginCallback, {
      config_id: '835533898820237', // configuration ID from setup.txt
      response_type: 'code', // must be set to 'code' for System User access token
      override_default_response_type: true, // when true, any response types passed in the "response_type" will take precedence over the default types
      extras: {"version":"v3"}
    });
    
    console.log('📡 DEBUG: Facebook login initiated with embedded signup configuration');
  };

  const handleEmbeddedSignup = async () => {
    console.log('🚀 DEBUG: Starting embedded signup process');
    console.log('🔍 DEBUG: SDK loaded:', isSDKLoaded);
    console.log('🔍 DEBUG: Currently processing:', isProcessing);
    
    if (!isSDKLoaded) {
      console.error('❌ DEBUG: Facebook SDK not loaded yet');
      toast.error('Facebook SDK is not loaded yet. Please wait...');
      return;
    }

    if (isProcessing) {
      console.warn('⚠️ DEBUG: Already processing a signup request');
      return;
    }

    setIsLoading(true);
    console.log('🔄 DEBUG: Loading state set to true');
    
    try {
      // Use the Facebook SDK embedded signup flow
      console.log('📡 DEBUG: Launching WhatsApp signup with Facebook SDK');
      launchWhatsAppSignup();
    } catch (error: any) {
      console.error('❌ DEBUG: Embedded signup error:', error);
      console.error('❌ DEBUG: Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      toast.error(error.message || 'Failed to start WhatsApp signup');
      onError?.(error.message || 'Failed to start WhatsApp signup');
      setIsLoading(false);
    }
  };

  const handleSignupSuccess = async (data: any) => {
    console.log('🎯 DEBUG: ===== EMBEDDED SIGNUP SUCCESS =====');
    console.log('🔍 DEBUG: Data received:', data);
    
    // Simple processing flag check
    if (isProcessing) {
      console.log('⚠️ DEBUG: Already processing - skipping');
      return;
    }
    
    setIsProcessing(true);
    console.log('✅ DEBUG: Processing embedded signup data...');
    
    try {
      // Simple API call without health check
      console.log('📡 DEBUG: Sending to backend...');
      const result: any = await apiCall.post('/auth/whatsapp/multi-tenant/callback', data);
      
      console.log('✅ DEBUG: Backend response:', result);
      
      if (result.success) {
        console.log('🎉 DEBUG: WhatsApp connected successfully!');
        toast.success('WhatsApp connected successfully!');
        onSuccess?.(result);
      } else {
        throw new Error(result.message || 'WhatsApp setup failed');
      }

    } catch (error: any) {
      console.error('❌ DEBUG: Error:', error.message);
      toast.error(error.message || 'WhatsApp setup failed');
      onError?.(error.message || 'WhatsApp setup failed');
    } finally {
      setIsProcessing(false);
      setIsLoading(false);
      console.log('✅ DEBUG: Cleanup complete');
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
