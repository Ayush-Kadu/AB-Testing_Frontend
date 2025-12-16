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
    console.log('🚀 [EMBEDDED_SIGNUP] Starting signup success handler');
    console.log('📦 [EMBEDDED_SIGNUP] Received data:', {
      hasCode: !!data.code,
      codeLength: data.code?.length || 0,
      phone_number_id: data.phone_number_id,
      waba_id: data.waba_id,
      timestamp: new Date().toISOString()
    });
    
    try {
      // data should contain: { code?, phone_number_id, waba_id }
      console.log('📤 [EMBEDDED_SIGNUP] Sending callback request to backend...');
      const result: any = await apiCall.post('/auth/whatsapp/multi-tenant/callback', data);
      
      console.log('📥 [EMBEDDED_SIGNUP] Backend response received:', {
        success: result.success,
        hasWhatsapp: !!result.whatsapp,
        message: result.message,
        timestamp: new Date().toISOString()
      });
      
      if (result.success) {
        console.log('✅ [EMBEDDED_SIGNUP] Signup successful!', {
          phoneNumberId: result.whatsapp?.phoneNumberId,
          wabaId: result.whatsapp?.wabaId,
          status: result.whatsapp?.status
        });
        toast.success('WhatsApp connected successfully!');
        onSuccess?.(result);
      } else {
        console.error('❌ [EMBEDDED_SIGNUP] Backend returned failure:', {
          message: result.message,
          error: result.error
        });
        throw new Error(result.message || 'WhatsApp setup failed');
      }
    } catch (error: any) {
      console.error('❌ [EMBEDDED_SIGNUP] Error in signup success handler:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        stack: error.stack,
        timestamp: new Date().toISOString()
      });
      toast.error(error.message || 'WhatsApp setup failed');
      onError?.(error.message || 'WhatsApp setup failed');
    }
  }, [onSuccess, onError]);

  // Load Facebook SDK
  useEffect(() => {
    const loadFacebookSDK = () => {
      console.log('📚 [EMBEDDED_SIGNUP] Loading Facebook SDK...');
      
      if (window.FB) {
        console.log('✅ [EMBEDDED_SIGNUP] Facebook SDK already loaded');
        return;
      }

      // Initialize Facebook SDK
      window.fbAsyncInit = () => {
        console.log('🔧 [EMBEDDED_SIGNUP] Initializing Facebook SDK...', {
          appId: '756959090659170',
          version: 'v24.0',
          timestamp: new Date().toISOString()
        });
        
        window.FB.init({
          appId: '756959090659170', // Meta App ID
          autoLogAppEvents: true,
          xfbml: true,
          version: 'v24.0' // Using v24.0 as per Meta's latest recommendations
        });
        
        console.log('✅ [EMBEDDED_SIGNUP] Facebook SDK initialized successfully');
      };

      // Load the JavaScript SDK asynchronously
      (function (d, s, id) {
        var js: HTMLScriptElement, fjs = d.getElementsByTagName(s)[0] as HTMLScriptElement;
        if (d.getElementById(id)) {
          console.log('⚠️ [EMBEDDED_SIGNUP] Facebook SDK script already exists');
          return;
        }
        
        console.log('📥 [EMBEDDED_SIGNUP] Creating Facebook SDK script element...');
        js = d.createElement(s) as HTMLScriptElement; 
        js.id = id;
        js.src = "https://connect.facebook.net/en_US/sdk.js";
        js.async = true;
        js.defer = true;
        js.crossOrigin = "anonymous";
        
        js.onload = () => {
          console.log('✅ [EMBEDDED_SIGNUP] Facebook SDK script loaded successfully');
        };
        
        js.onerror = (error) => {
          console.error('❌ [EMBEDDED_SIGNUP] Failed to load Facebook SDK script:', error);
        };
        
        if (fjs && fjs.parentNode) {
          fjs.parentNode.insertBefore(js, fjs);
          console.log('📝 [EMBEDDED_SIGNUP] Facebook SDK script inserted into DOM');
        }
      }(document, 'script', 'facebook-jssdk'));
    };

    loadFacebookSDK();
  }, []);

  // Store the code from FB.login callback to combine with message event data
  const [pendingCode, setPendingCode] = useState<string | null>(null);
  // Use ref to ensure code is available even if state hasn't updated yet
  const pendingCodeRef = React.useRef<string | null>(null);

  // Set up message listener for Embedded Signup events
  useEffect(() => {
    const handleMessage = async (event: MessageEvent) => {
      console.log('📨 [EMBEDDED_SIGNUP] Message event received:', {
        origin: event.origin,
        data: event.data,
        timestamp: new Date().toISOString()
      });
      
      // Only accept messages from Facebook domains
      if (event.origin !== "https://www.facebook.com" && 
          event.origin !== "https://web.facebook.com" &&
          event.origin !== "https://business.facebook.com") {
        console.log('⚠️ [EMBEDDED_SIGNUP] Message ignored - origin not from Facebook:', event.origin);
        return;
      }
      
      try {
        const data = JSON.parse(event.data);
        console.log('📦 [EMBEDDED_SIGNUP] Parsed message data:', {
          type: data.type,
          event: data.event,
          hasData: !!data.data,
          timestamp: new Date().toISOString()
        });
        
        if (data.type === 'WA_EMBEDDED_SIGNUP') {
          if (data.event === 'FINISH') {
            // Log the full data structure to see what Meta is sending
            console.log('📦 [EMBEDDED_SIGNUP] Full FINISH event data:', JSON.stringify(data, null, 2));
            console.log('📦 [EMBEDDED_SIGNUP] data.data object:', JSON.stringify(data.data, null, 2));
            
            const {phone_number_id, waba_id} = data.data || {};
            console.log('✅ [EMBEDDED_SIGNUP] FINISH event received:', {
              phone_number_id: phone_number_id || 'MISSING',
              waba_id: waba_id || 'MISSING',
              hasPendingCode: !!pendingCode,
              dataKeys: data.data ? Object.keys(data.data) : [],
              fullDataData: data.data,
              timestamp: new Date().toISOString()
            });
            
            // Check if phone_number_id is missing
            if (!phone_number_id) {
              console.error('❌ [EMBEDDED_SIGNUP] phone_number_id is missing from Meta message event!');
              console.error('❌ [EMBEDDED_SIGNUP] Available fields in data.data:', data.data ? Object.keys(data.data) : 'data.data is null/undefined');
              toast.error('Phone number ID not received from Meta. Please try again.');
              onError?.('Phone number ID missing from signup response');
              setPendingCode(null);
              pendingCodeRef.current = null;
              return;
            }
            
            // Wait for code if not available yet (FB.login callback may arrive after FINISH event)
            // Maximum wait time: 3 seconds (increased from 2 to handle slower responses)
            let codeToSend = pendingCodeRef.current || pendingCode;
            const maxWaitTime = 3000; // 3 seconds
            const checkInterval = 50; // Check every 50ms for faster detection
            let waitedTime = 0;
            
            console.log('⏳ [EMBEDDED_SIGNUP] Checking for authorization code...', {
              hasPendingCodeState: !!pendingCode,
              hasPendingCodeRef: !!pendingCodeRef.current,
              timestamp: new Date().toISOString()
            });
            
            // Wait for code if not immediately available
            // Use ref primarily since it updates synchronously
            while (!codeToSend && waitedTime < maxWaitTime) {
              await new Promise(resolve => setTimeout(resolve, checkInterval));
              waitedTime += checkInterval;
              // Always check ref first (synchronous update), then state (may be delayed)
              codeToSend = pendingCodeRef.current || pendingCode;
              
              if (codeToSend) {
                console.log('✅ [EMBEDDED_SIGNUP] Code received after waiting:', {
                  waitedTime,
                  codeLength: codeToSend.length,
                  codeSource: pendingCodeRef.current ? 'ref' : 'state',
                  timestamp: new Date().toISOString()
                });
                break;
              }
            }
            
            if (!codeToSend && waitedTime >= maxWaitTime) {
              console.warn('⚠️ [EMBEDDED_SIGNUP] Code not received within timeout, proceeding without code', {
                waitedTime,
                maxWaitTime,
                timestamp: new Date().toISOString()
              });
            }
            
            console.log('📤 [EMBEDDED_SIGNUP] Preparing callback data:', {
              phone_number_id,
              waba_id,
              hasCode: !!codeToSend,
              codeLength: codeToSend?.length || 0,
              codePreview: codeToSend ? codeToSend.substring(0, 20) + '...' : 'none',
              waitedTime,
              timestamp: new Date().toISOString()
            });
            
            handleSignupSuccess({ 
              phone_number_id, 
              waba_id,
              code: codeToSend || undefined  // Explicitly pass code or undefined
            });
            setPendingCode(null);
            pendingCodeRef.current = null;
          } else if (data.event === 'CANCEL') {
            console.log('❌ [EMBEDDED_SIGNUP] CANCEL event received');
            toast.error('WhatsApp signup was cancelled');
            onError?.('Signup was cancelled');
            setPendingCode(null);
            pendingCodeRef.current = null;
          } else if (data.event === 'ERROR') {
            const {error_message} = data.data;
            console.error('❌ [EMBEDDED_SIGNUP] ERROR event received:', {
              error_message,
              timestamp: new Date().toISOString()
            });
            toast.error(error_message || 'WhatsApp signup failed');
            onError?.(error_message || 'WhatsApp signup failed');
            setPendingCode(null);
            pendingCodeRef.current = null;
          } else {
            console.log('ℹ️ [EMBEDDED_SIGNUP] Unknown event type:', data.event);
          }
        } else {
          console.log('ℹ️ [EMBEDDED_SIGNUP] Message type not WA_EMBEDDED_SIGNUP:', data.type);
        }
      } catch (error) {
        // Ignore non-JSON messages
        console.log('⚠️ [EMBEDDED_SIGNUP] Failed to parse message as JSON (this is normal for non-signup messages):', error);
      }
    };

    console.log('👂 [EMBEDDED_SIGNUP] Setting up message event listener');
    window.addEventListener('message', handleMessage);
    return () => {
      console.log('🔇 [EMBEDDED_SIGNUP] Removing message event listener');
      window.removeEventListener('message', handleMessage);
    };
  }, [handleSignupSuccess, onError, pendingCode]);

  // FB.login callback to capture the code
  const fbLoginCallback = useCallback((response: any) => {
    console.log('🔐 [EMBEDDED_SIGNUP] FB.login callback received:', {
      hasAuthResponse: !!response.authResponse,
      hasCode: !!response.authResponse?.code,
      codeLength: response.authResponse?.code?.length || 0,
      hasError: !!response.error,
      error: response.error,
      timestamp: new Date().toISOString()
    });
    
    if (response.authResponse?.code) {
      // Store the code - will be sent along with phone_number_id and waba_id from message event
      const code = response.authResponse.code;
      console.log('✅ [EMBEDDED_SIGNUP] Storing authorization code:', {
        codeLength: code.length,
        codePreview: code.substring(0, 20) + '...',
        timestamp: new Date().toISOString()
      });
      // Store in both state and ref for immediate access
      setPendingCode(code);
      pendingCodeRef.current = code;
    } else if (response.error) {
      console.error('❌ [EMBEDDED_SIGNUP] FB.login error:', {
        error: response.error,
        errorDescription: response.errorDescription,
        timestamp: new Date().toISOString()
      });
      toast.error(response.error || 'Facebook login failed');
      onError?.(response.error || 'Facebook login failed');
    } else {
      console.warn('⚠️ [EMBEDDED_SIGNUP] FB.login response has no code or error:', response);
    }
  }, [onError]);

  // Launch WhatsApp signup using FB.login with explicit popup mode
  const launchWhatsAppSignup = () => {
    console.log('🚀 [EMBEDDED_SIGNUP] Launching WhatsApp signup...', {
      hasFB: !!window.FB,
      timestamp: new Date().toISOString()
    });
    
    if (!window.FB) {
      console.error('❌ [EMBEDDED_SIGNUP] Facebook SDK not loaded');
      toast.error('Facebook SDK is not loaded yet. Please refresh the page.');
      return;
    }
    
    // Check if popups are blocked by attempting to open a test popup
    console.log('🔍 [EMBEDDED_SIGNUP] Checking if popups are allowed...');
    const testPopup = window.open('', '_blank', 'width=1,height=1');
    if (!testPopup || testPopup.closed || typeof testPopup.closed === 'undefined') {
      console.error('❌ [EMBEDDED_SIGNUP] Popups are blocked by browser');
      toast.error('Popups are blocked. Please allow popups for this site to complete WhatsApp signup.');
      onError?.('Popup blocked. Please allow popups and try again.');
      if (testPopup) testPopup.close();
      return;
    }
    testPopup.close();
    console.log('✅ [EMBEDDED_SIGNUP] Popups are allowed');
    
    // Launch Facebook login with Embedded Signup configuration
    // FB.login with config_id should automatically open in a popup window
    // If popups are blocked, it may fall back to redirect mode (new page)
    console.log('📞 [EMBEDDED_SIGNUP] Calling FB.login with config:', {
      config_id: '835533898820237',
      response_type: 'code',
      override_default_response_type: true,
      extras: {"version":"v3"},
      timestamp: new Date().toISOString()
    });
    
    window.FB.login(fbLoginCallback, {
      config_id: '835533898820237',
      response_type: 'code',
      override_default_response_type: true,
      extras: {"version":"v3"}
    });
    
    console.log('✅ [EMBEDDED_SIGNUP] FB.login called successfully');
  };

  const handleEmbeddedSignup = () => {
    console.log('👆 [EMBEDDED_SIGNUP] Button clicked - starting embedded signup flow', {
      timestamp: new Date().toISOString()
    });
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
