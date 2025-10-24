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
      
      // Only process if we haven't already processed the embedded signup
      if (!isProcessing) {
        console.log('🔄 DEBUG: Processing Facebook SDK flow as fallback');
        console.log('🔄 DEBUG: Setting processing flag to true for SDK flow');
        setIsProcessing(true);
        handleSignupSuccess({ code });
      } else {
        console.log('⏭️ DEBUG: Skipping Facebook SDK flow - already processing embedded signup');
        console.log('⏭️ DEBUG: Current processing state:', isProcessing);
      }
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
    console.log('🎯 DEBUG: ===== SIGNUP SUCCESS HANDLER START =====');
    console.log('🔍 DEBUG: Processing signup success with data:', data);
    console.log('🔍 DEBUG: Data type:', typeof data);
    console.log('🔍 DEBUG: Data keys:', Object.keys(data));
    console.log('🔍 DEBUG: Current processing state:', isProcessing);
    console.log('🔍 DEBUG: Current loading state:', isLoading);
    
    // Double-check processing state to prevent duplicate calls
    if (isProcessing) {
      console.log('⚠️ DEBUG: Already processing - skipping duplicate call');
      return;
    }
    
    console.log('✅ DEBUG: Setting processing flag to true');
    setIsProcessing(true);
    
    try {
      console.log('📡 DEBUG: Making POST API call to: /auth/whatsapp/multi-tenant/callback');
      console.log('📡 DEBUG: Request body:', JSON.stringify(data, null, 2));
      console.log('📡 DEBUG: Request timestamp:', new Date().toISOString());
      
      // First, let's test if the backend is reachable
      console.log('🔍 DEBUG: Testing backend connectivity...');
      try {
        const healthCheck = await apiCall.get('/auth/whatsapp/test');
        console.log('✅ DEBUG: Backend health check successful:', healthCheck);
      } catch (healthError) {
        console.error('❌ DEBUG: Backend health check failed:', healthError);
        throw new Error('Backend server is not reachable');
      }
      
      // Send the data to backend for processing using apiCall with timeout
      console.log('📡 DEBUG: Making callback API call with 30 second timeout...');
      const result: any = await apiCall.post('/auth/whatsapp/multi-tenant/callback', data, {
        timeout: 30000 // 30 second timeout
      });
      
      console.log('📡 DEBUG: ===== API RESPONSE RECEIVED =====');
      console.log('📡 DEBUG: Response status: SUCCESS');
      console.log('📡 DEBUG: Response data:', result);
      console.log('📡 DEBUG: Response timestamp:', new Date().toISOString());
      
      if (result.success) {
        console.log('✅ DEBUG: ===== WHATSAPP CONNECTION SUCCESSFUL =====');
        console.log('✅ DEBUG: Success message:', result.message);
        console.log('✅ DEBUG: WhatsApp data:', result.whatsapp);
        toast.success('WhatsApp connected successfully!');
        onSuccess?.(result);
      } else {
        console.error('❌ DEBUG: Backend returned success: false');
        console.error('❌ DEBUG: Error message:', result.message);
        throw new Error(result.message || 'Failed to complete WhatsApp setup');
      }

    } catch (error: any) {
      console.error('❌ DEBUG: ===== SIGNUP SUCCESS HANDLER ERROR =====');
      console.error('❌ DEBUG: Error type:', error.constructor.name);
      console.error('❌ DEBUG: Error message:', error.message);
      console.error('❌ DEBUG: Error stack:', error.stack);
      console.error('❌ DEBUG: Error name:', error.name);
      console.error('❌ DEBUG: Error response:', error.response?.data);
      console.error('❌ DEBUG: Error status:', error.response?.status);
      console.error('❌ DEBUG: Error headers:', error.response?.headers);
      console.error('❌ DEBUG: Full error object:', error);
      
      toast.error(error.message || 'Failed to complete WhatsApp setup');
      onError?.(error.message || 'Failed to complete WhatsApp setup');
    } finally {
      console.log('🔄 DEBUG: ===== CLEANUP PHASE =====');
      console.log('🔄 DEBUG: Resetting processing flag from:', isProcessing, 'to false');
      console.log('🔄 DEBUG: Resetting loading flag from:', isLoading, 'to false');
      
      // Reset processing flag
      setIsProcessing(false);
      setIsLoading(false);
      
      console.log('✅ DEBUG: ===== SIGNUP SUCCESS HANDLER COMPLETE =====');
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
