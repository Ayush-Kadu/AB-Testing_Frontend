import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle, ExternalLink, Copy, Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import apiCall from '../../utils/apiInterceptor';

interface SetupStep {
  id: number;
  title: string;
  description: string;
  completed: boolean;
}

interface MetaConfig {
  appId: string;
  appSecret: string;
  businessAccountId: string;
  accessToken?: string;
  phoneNumbers?: any[];
}

const MetaWhatsAppSetup: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [config, setConfig] = useState<MetaConfig>({
    appId: '',
    appSecret: '',
    businessAccountId: ''
  });
  const [showSecret, setShowSecret] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [checkingAccess, setCheckingAccess] = useState(true);

  // Check if user can access guided setup
  useEffect(() => {
    const checkSetupAccess = async () => {
      try {
        console.log('🔍 Checking WhatsApp setup access...');
        const response: any = await apiCall.get('/auth/whatsapp/setup-access');
        console.log('🔍 Setup access response:', response);
        
        if (response.success === false && response.isConfigured) {
          console.log('⚠️ WhatsApp already configured, redirecting to settings...');
          toast.info('WhatsApp is already configured! Redirecting to settings page...', {
            position: 'top-center',
            autoClose: 3000,
          });
          // Delay navigation slightly to show the toast
          setTimeout(() => {
            navigate('/settings');
          }, 500);
        } else {
          console.log('✅ User can access guided setup');
          setCheckingAccess(false);
        }
      } catch (error) {
        console.error('❌ Error checking setup access:', error);
        // Allow access by default if check fails
        setCheckingAccess(false);
      }
    };

    checkSetupAccess();
  }, [navigate]);

  // Debug logging for state changes
  useEffect(() => {
    if (error) {
      console.log('🚨 FRONTEND: Error state changed to:', error);
    }
  }, [error]);

  useEffect(() => {
    if (success) {
      console.log('🎉 FRONTEND: Success state changed to:', success);
    }
  }, [success]);
  const [testingMode, setTestingMode] = useState(false);
  const [testingInfo, setTestingInfo] = useState<any>(null);

  const steps: SetupStep[] = [
    { id: 1, title: 'Meta Developer Account', description: 'Create your Meta Developer account', completed: false },
    { id: 2, title: 'WhatsApp Business App', description: 'Create WhatsApp Business application', completed: false },
    { id: 3, title: 'Get Credentials', description: 'Copy your App ID, Secret, and Business Account ID', completed: false },
    { id: 4, title: 'Connect & Test', description: 'Connect to our platform and test messaging', completed: false }
  ];

  const handleInputChange = (field: keyof MetaConfig, value: string) => {
    setConfig(prev => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSetup = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    console.log('🚀 FRONTEND: Starting WhatsApp setup with config:', {
      hasAppId: !!config.appId,
      hasAppSecret: !!config.appSecret,
      hasBusinessAccountId: !!config.businessAccountId,
      appIdLength: config.appId?.length || 0,
      appSecretLength: config.appSecret?.length || 0,
      businessAccountIdLength: config.businessAccountId?.length || 0
    });

    try {
      console.log('📡 FRONTEND: Making API call to /auth/whatsapp/meta-setup');
      const response = await apiCall.post('/auth/whatsapp/meta-setup', config);
      
      console.log('📡 FRONTEND: API response received:', {
        success: response.data.success,
        message: response.data.message,
        hasData: !!response.data.data,
        fullResponse: response.data
      });
      
      // Check if response is successful (handle different response structures)
      // The response structure shows the data is directly in response.data, not nested
      const isSuccess = response.data.success === true || response.data.success === 'true' || response.data.setupComplete === true;
      const message = response.data.message || 'WhatsApp Meta setup completed successfully! (Testing Mode - Add a real phone number for production use)';
      const data = response.data.data || response.data;
      
      console.log('🔍 FRONTEND: Response analysis:', {
        isSuccess,
        message,
        hasData: !!data,
        responseStructure: Object.keys(response.data)
      });
      
      if (isSuccess) {
        console.log('✅ FRONTEND: Setup successful, data:', {
          hasAccessToken: !!data.accessToken,
          hasPhoneNumbers: !!data.phoneNumbers,
          isTestingMode: data.isTestingMode,
          hasTestingInfo: !!data.testingInfo
        });
        
        console.log('🎯 FRONTEND: Setting success state...');
        
        // Clear any existing error first
        setError('');
        
        // Set success state
        setSuccess(message);
        setTestingMode(data.isTestingMode || false);
        setTestingInfo(data.testingInfo);
        setConfig(prev => ({
          ...prev,
          accessToken: data.accessToken,
          phoneNumbers: data.phoneNumbers
        }));
        
        console.log('✅ FRONTEND: Success state set, message:', message);
        
        // Store setup data for auto-fill in settings
        const setupData = {
          phoneNumbers: data.phoneNumbers,
          businessAccountId: config.businessAccountId,
          accessToken: data.accessToken,
          businessName: data.businessName,
          isTestingMode: data.isTestingMode
        };
        
        localStorage.setItem('whatsapp-setup-data', JSON.stringify(setupData));
        console.log('💾 FRONTEND: Setup data stored for auto-fill:', setupData);
        
        // Redirect to settings page after successful setup
        setTimeout(() => {
          console.log('🔄 FRONTEND: Redirecting to settings page...');
          window.location.href = '/settings?from=whatsapp-setup';
        }, 2000); // 2 second delay to show success message
      } else {
        console.log('❌ FRONTEND: Setup failed:', message);
        setError(message || 'Setup failed. Please check your credentials.');
      }
    } catch (error: any) {
      console.log('💥 FRONTEND: API call failed:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        statusText: error.response?.statusText
      });
      setError(error.response?.data?.message || 'Setup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  // Show loading state while checking access
  if (checkingAccess) {
    return (
      <div className="max-w-4xl mx-auto p-6 bg-white">
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600">Checking WhatsApp configuration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">🚀 WhatsApp Meta Setup</h1>
        <p className="text-gray-600">Follow these steps to connect your WhatsApp Business account in just 5 minutes</p>
      </div>

      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex justify-between">
          {steps.map((step) => (
            <div key={step.id} className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep > step.id ? 'bg-green-600 text-white' : 
                currentStep === step.id ? 'bg-blue-600 text-white' : 
                'bg-gray-300 text-gray-600'
              }`}>
                {currentStep > step.id ? <CheckCircle className="w-5 h-5" /> : step.id}
              </div>
              <div className="mt-2 text-center">
                <p className="text-sm font-medium text-gray-900">{step.title}</p>
                <p className="text-xs text-gray-500">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="bg-gray-50 rounded-lg p-6">
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Create Meta Developer Account</h2>
              <p className="text-gray-600">First, you need to create a Meta Developer account</p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-4">Step-by-Step Guide</h3>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">1</span>
                  <div>
                    <p className="font-medium">Go to Meta for Developers</p>
                    <a 
                      href="https://developers.facebook.com" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 inline-flex items-center"
                    >
                      developers.facebook.com <ExternalLink className="w-4 h-4 ml-1" />
                    </a>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">2</span>
                  <div>
                    <p className="font-medium">Click "Get Started"</p>
                    <p className="text-sm text-gray-600">Sign in with your Facebook account</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">3</span>
                  <div>
                    <p className="font-medium">Complete Developer Verification</p>
                    <p className="text-sm text-gray-600">This usually takes 2-3 minutes</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-white rounded border">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium text-gray-700">💡 Pro Tip: Use your business Facebook account for faster approval</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleNext}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
              >
                <span>I've created my account</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Create WhatsApp Business App</h2>
              <p className="text-gray-600">Now create your WhatsApp Business application</p>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-green-900 mb-4">App Creation Steps</h3>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <span className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-medium">1</span>
                  <div>
                    <p className="font-medium">Go to Apps Dashboard</p>
                    <a 
                      href="https://developers.facebook.com/apps" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-green-600 hover:text-green-800 inline-flex items-center"
                    >
                      developers.facebook.com/apps <ExternalLink className="w-4 h-4 ml-1" />
                    </a>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <span className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-medium">2</span>
                  <div>
                    <p className="font-medium">Click "Create App"</p>
                    <p className="text-sm text-gray-600">Select "Business" as the app type</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <span className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-medium">3</span>
                  <div>
                    <p className="font-medium">Add WhatsApp Product</p>
                    <p className="text-sm text-gray-600">In your app dashboard, add the WhatsApp product</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <span className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-medium">4</span>
                  <div>
                    <p className="font-medium">Configure WhatsApp</p>
                    <p className="text-sm text-gray-600">Set up your WhatsApp Business account</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-white rounded border">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium text-gray-700">💡 Use a descriptive name like "My Business WhatsApp"</span>
                </div>
              </div>

              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start space-x-2">
                  <div className="w-5 h-5 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-medium">i</div>
                  <div>
                    <h4 className="font-medium text-blue-900">Testing vs Production</h4>
                    <p className="text-sm text-blue-800 mt-1">
                      <strong>For Testing:</strong> You can use Meta's testing phone numbers to test your setup without adding a real phone number.
                    </p>
                    <p className="text-sm text-blue-800 mt-1">
                      <strong>For Production:</strong> Add a verified phone number to your WhatsApp Business account to send messages to real users.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between">
              <button
                onClick={handlePrevious}
                className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400 flex items-center space-x-2"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
              <button
                onClick={handleNext}
                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2"
              >
                <span>I've created my app</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Get Your App Credentials</h2>
              <p className="text-gray-600">Copy these values from your Meta app dashboard</p>
            </div>

            <div className="space-y-4">
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  App ID
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={config.appId}
                    onChange={(e) => handleInputChange('appId', e.target.value)}
                    placeholder="Enter your App ID (found in app dashboard)"
                    className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    onClick={() => copyToClipboard(config.appId)}
                    className="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-200"
                    title="Copy to clipboard"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">Found in your app dashboard → Settings → Basic</p>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  App Secret
                </label>
                <div className="flex space-x-2">
                  <input
                    type={showSecret ? "text" : "password"}
                    value={config.appSecret}
                    onChange={(e) => handleInputChange('appSecret', e.target.value)}
                    placeholder="Enter your App Secret"
                    className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    onClick={() => setShowSecret(!showSecret)}
                    className="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-200"
                    title="Toggle visibility"
                  >
                    {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => copyToClipboard(config.appSecret)}
                    className="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-200"
                    title="Copy to clipboard"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">Found in Settings → Basic → App Secret</p>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business Account ID
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={config.businessAccountId}
                    onChange={(e) => handleInputChange('businessAccountId', e.target.value)}
                    placeholder="Enter your Business Account ID"
                    className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    onClick={() => copyToClipboard(config.businessAccountId)}
                    className="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-200"
                    title="Copy to clipboard"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">Found in WhatsApp → API Setup → Business Account ID</p>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-yellow-500 text-white rounded-full flex items-center justify-center text-sm font-medium">!</div>
                <div>
                  <h4 className="font-medium text-yellow-900">Important Security Note</h4>
                  <p className="text-sm text-yellow-800 mt-1">
                    Keep your App Secret secure and never share it publicly. These credentials give access to your WhatsApp Business account.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-between">
              <button
                onClick={handlePrevious}
                className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400 flex items-center space-x-2"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
              <button
                onClick={handleNext}
                disabled={!config.appId || !config.appSecret || !config.businessAccountId}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <span>Continue to Test</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Connect & Test</h2>
              <p className="text-gray-600">Let's connect your WhatsApp account and test the setup</p>
            </div>

            {/* Debug State Display */}
            <div className="mb-4 p-3 bg-gray-100 rounded text-xs">
              <strong>Debug State:</strong> Error: "{error}" | Success: "{success}" | Loading: {loading.toString()}
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-sm">!</div>
                  <span className="text-red-800 font-medium">Setup Error</span>
                </div>
                <p className="text-red-700 mt-1">{error}</p>
              </div>
            )}

            {success && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="text-green-800 font-medium">Setup Successful!</span>
                </div>
                <p className="text-green-700 mt-1">{success}</p>
                
                {testingMode && testingInfo && (
                  <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-start space-x-2">
                      <div className="w-5 h-5 bg-yellow-500 text-white rounded-full flex items-center justify-center text-sm font-medium">!</div>
                      <div className="flex-1">
                        <h4 className="font-medium text-yellow-900">Testing Mode Active</h4>
                        <p className="text-sm text-yellow-800 mt-1">{testingInfo.note}</p>
                        
                        <div className="mt-3">
                          <h5 className="font-medium text-yellow-900 text-sm">Next Steps for Production:</h5>
                          <ul className="mt-2 space-y-1">
                            {testingInfo.nextSteps.map((step: string, index: number) => (
                              <li key={index} className="text-sm text-yellow-800 flex items-center">
                                <span className="w-4 h-4 bg-yellow-200 text-yellow-800 rounded-full flex items-center justify-center text-xs font-medium mr-2">
                                  {index + 1}
                                </span>
                                {step}
                              </li>
                            ))}
                          </ul>
                        </div>
                        
                        <div className="mt-3 p-3 bg-white rounded border border-yellow-300">
                          <p className="text-xs text-yellow-700">
                            <strong>Test Number:</strong> {testingInfo.testNumber}
                          </p>
                          <p className="text-xs text-yellow-700 mt-1">
                            You can test WhatsApp functionality with this number, but messages will only be sent to verified test numbers.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-4">Ready to Connect?</h3>
              <p className="text-blue-800 mb-4">
                We'll now connect to your Meta WhatsApp account and verify everything is working correctly.
              </p>
              
              <div className="space-y-2 text-sm text-blue-700">
                <p>✅ We'll generate your access token</p>
                <p>✅ We'll fetch your phone numbers</p>
                <p>✅ We'll test the connection</p>
                <p>✅ You'll be ready to send messages!</p>
              </div>
              
              <div className="mt-4 p-3 bg-white rounded border border-blue-300">
                <p className="text-xs text-blue-600 mb-2">
                  <strong>Debug:</strong> Check browser console and server logs for detailed information
                </p>
                <button
                  onClick={async () => {
                    try {
                      console.log('🧪 Testing API connection...');
                      const testResponse = await apiCall.get('/auth/whatsapp/test');
                      console.log('🧪 Test response:', testResponse.data);
                      alert('API connection test successful! Check console for details.');
                    } catch (error) {
                      console.log('🧪 Test failed:', error);
                      alert('API connection test failed. Check console for details.');
                    }
                  }}
                  className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded hover:bg-blue-200"
                >
                  Test API Connection
                </button>
              </div>
            </div>

            <div className="flex justify-between">
              <button
                onClick={handlePrevious}
                className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400 flex items-center space-x-2"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
              <button
                onClick={handleSetup}
                disabled={loading || !config.appId || !config.appSecret || !config.businessAccountId}
                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Connecting...</span>
                  </>
                ) : (
                  <>
                    <span>Connect WhatsApp</span>
                    <CheckCircle className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MetaWhatsAppSetup;
