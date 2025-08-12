import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store/store';
import { updateUser } from '../../slices/userSlice';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { 
  Globe, 
  Copy, 
  Code, 
  CheckCircle, 
  Circle, 
  ArrowRight,
  ExternalLink,
  Copy as CopyIcon,
  Check,
  X,
  Rocket,
  ChevronRight
} from 'lucide-react';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import apiCall from '../../utils/apiInterceptor';

interface OnboardingStep {
  id: number;
  title: string;
  description: string;
  icon: React.ReactNode;
  status: 'pending' | 'completed' | 'current';
  action?: () => void;
  actionText?: string;
  actionIcon?: React.ReactNode;
}

const UserOnboarding: React.FC = () => {
  const user = useSelector((state: RootState) => state.user.user);
  const dispatch = useDispatch();
  const [copiedScript, setCopiedScript] = useState<string | null>(null);
  const [scriptsCopied, setScriptsCopied] = useState(() => {
    // Load scripts copied state from localStorage on component mount
    const saved = localStorage.getItem('urlpt_scripts_copied');
    return saved === 'true';
  });
  const [showCelebration, setShowCelebration] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isUpdatingOnboarding, setIsUpdatingOnboarding] = useState(false);
  const [isStepsExpanded, setIsStepsExpanded] = useState(true);

  // Check if user has primary website
  const hasPrimaryWebsite = user?.websites?.some((website: any) => website.isPrimary && website.isActive);

  // Generate script
  const mainScript = `<script src="https://urlptapi.technians.in/api/script?clientId=${user?._id}"></script>`;

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedScript('main');
      setScriptsCopied(true);
      localStorage.setItem('urlpt_scripts_copied', 'true');
      toast.success('Script copied to clipboard! You can now proceed to step 3.');
      
      setTimeout(() => {
        setCopiedScript(null);
      }, 2000);
    } catch (err) {
      toast.error('Failed to copy to clipboard');
    }
  };

  const steps: OnboardingStep[] = [
    {
      id: 1,
      title: 'Add Website & Set as Primary',
      description: hasPrimaryWebsite ? `Your website: ${user?.websites?.find((w: any) => w.isPrimary)?.website}` : 'Add your website in profile and mark it as primary to start tracking',
      icon: <Globe className="w-5 h-5" />,
      status: hasPrimaryWebsite ? 'completed' : 'current',
      action: () => window.location.href = '/profile',
      actionText: 'Go to Profile',
      actionIcon: <ExternalLink className="w-4 h-4" />
    },
    {
      id: 2,
      title: 'Copy Script',
      description: 'Copy the main script to your website',
      icon: <Copy className="w-5 h-5" />,
      status: hasPrimaryWebsite && scriptsCopied ? 'completed' : hasPrimaryWebsite ? 'current' : 'pending',
      actionText: 'View Script',
      actionIcon: <CopyIcon className="w-4 h-4" />
    },
    {
      id: 3,
      title: 'Paste in Website',
      description: 'Paste the script in your website header',
      icon: <Code className="w-5 h-5" />,
      status: hasPrimaryWebsite && scriptsCopied ? 'current' : 'pending',
      actionText: 'View Instructions',
      actionIcon: <ExternalLink className="w-4 h-4" />
    }
  ];

  // Calculate progress: only step 1 and step 3 count (50-50)
  const step1Completed = steps[0].status === 'completed';
  const step3Completed = steps[2].status === 'completed';
  const completedSteps = (step1Completed ? 1 : 0) + (step3Completed ? 1 : 0);
  const progressPercentage = (completedSteps / 2) * 100; // Only 2 steps count for progress

  const handleStepAction = (step: OnboardingStep) => {
    if (step.id === 1) {
      step.action?.();
    } else if (step.id === 2) {
      // The script is already visible in the UI, no need to copy automatically
      // Users can copy it using the copy button
      toast.info('Use the copy button below to copy the script');
    } else if (step.id === 3) {
      // Scroll to installation section
      const installationSection = document.getElementById('installation-section');
      if (installationSection) {
        installationSection.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleAllDone = () => {
    setShowConfirmation(true);
  };

  const handleConfirmCompletion = async () => {
    try {
      setIsUpdatingOnboarding(true);
      setShowConfirmation(false);
      
      // Call API to update onboarding status
      const response: any = await apiCall.post('/auth/complete-onboarding');
      
      console.log('API Response:', response);
      console.log('Response data:', response?.data);
      
      // Handle different possible response structures
      const isSuccess = response?.success === true || response?.status === 200;
      const userData = response?.user;
      
      console.log('isSuccess:', isSuccess);
      console.log('userData:', userData);
      
      if (isSuccess && userData) {
        console.log('Success path - updating user with:', userData);
        // Update user state in Redux
        dispatch(updateUser(userData));
        
                 setShowCelebration(true);
         // Clear localStorage and hide celebration after 3 seconds
         localStorage.removeItem('urlpt_scripts_copied');
         setTimeout(() => {
           setShowCelebration(false);
         }, 3000);
         
         // Show celebrative SweetAlert
         Swal.fire({
           title: "🎉 Welcome to URLPT!",
           text: "Your website is now set up with URLPT tracking. Start creating campaigns and watch your conversions grow!",
           icon: "success",
           width: 600,
           padding: "3em",
           color: "#1e40af",
           background: "#fff",
           backdrop: `
             rgba(0,0,0,0.4)
             url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cdefs%3E%3CradialGradient id='a' cx='50%25' cy='50%25' r='50%25'%3E%3Cstop offset='0%25' stop-color='%23ffffff' stop-opacity='0.1'/%3E%3Cstop offset='100%25' stop-color='%23ffffff' stop-opacity='0'/%3E%3C/radialGradient%3E%3C/defs%3E%3Ccircle cx='50' cy='50' r='40' fill='url(%23a)'/%3E%3C/svg%3E")
             center top
             no-repeat
           `,
           confirmButtonText: "Let's Start Tracking!",
           confirmButtonColor: "#059669",
           showClass: {
             popup: 'animate__animated animate__fadeInDown'
           },
           hideClass: {
             popup: 'animate__animated animate__fadeOutUp'
           }
         });
      } else {
        console.warn('Unexpected response structure:', response);
        // Even if response structure is unexpected, if we got a 200 status, assume success
        if (response?.status === 200) {
          console.log('Fallback success path - marking onboarding as completed');
          // Update user state to mark onboarding as completed
          if (user) {
            const updatedUser = { ...user, onboardingCompleted: true };
            dispatch(updateUser(updatedUser));
            
            setShowCelebration(true);
            localStorage.removeItem('urlpt_scripts_copied');
            setTimeout(() => {
              setShowCelebration(false);
            }, 3000);
            
            // Show celebrative SweetAlert
            Swal.fire({
              title: "🎉 Welcome to URLPT!",
              text: "Your website is now set up with URLPT tracking. Start creating campaigns and watch your conversions grow!",
              icon: "success",
              width: 600,
              padding: "3em",
              color: "#1e40af",
              background: "#fff",
              backdrop: `
                rgba(0,0,0,0.4)
                url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cdefs%3E%3CradialGradient id='a' cx='50%25' cy='50%25' r='50%25'%3E%3Cstop offset='0%25' stop-color='%23ffffff' stop-opacity='0.1'/%3E%3Cstop offset='100%25' stop-color='%23ffffff' stop-opacity='0'/%3E%3C/radialGradient%3E%3C/defs%3E%3Ccircle cx='50' cy='50' r='40' fill='url(%23a)'/%3E%3C/svg%3E")
                center top
                no-repeat
              `,
              confirmButtonText: "Let's Start Tracking!",
              confirmButtonColor: "#059669",
              showClass: {
                popup: 'animate__animated animate__fadeInDown'
              },
              hideClass: {
                popup: 'animate__animated animate__fadeOutUp'
              }
            });
          }
        } else {
          toast.error('Failed to complete onboarding. Please try again.');
        }
      }
    } catch (error: any) {
      console.error('Error completing onboarding:', error);
      console.log('Error response:', error?.response);
      
      // If the API call failed but we want to mark as completed anyway
      // (since you mentioned the database was updated successfully)
      if (error?.response?.status === 200 || error?.status === 200) {
        console.log('Error recovery path - marking onboarding as completed');
        if (user) {
          const updatedUser = { ...user, onboardingCompleted: true };
          dispatch(updateUser(updatedUser));
          
          setShowCelebration(true);
          localStorage.removeItem('urlpt_scripts_copied');
          setTimeout(() => {
            setShowCelebration(false);
          }, 3000);
          
          // Show celebrative SweetAlert
          Swal.fire({
            title: "🎉 Welcome to URLPT!",
            text: "Your website is now set up with URLPT tracking. Start creating campaigns and watch your conversions grow!",
            icon: "success",
            width: 600,
            padding: "3em",
            color: "#1e40af",
            background: "#fff",
            backdrop: `
              rgba(0,0,0,0.4)
              url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cdefs%3E%3CradialGradient id='a' cx='50%25' cy='50%25' r='50%25'%3E%3Cstop offset='0%25' stop-color='%23ffffff' stop-opacity='0.1'/%3E%3Cstop offset='100%25' stop-color='%23ffffff' stop-opacity='0'/%3E%3C/radialGradient%3E%3C/defs%3E%3Ccircle cx='50' cy='50' r='40' fill='url(%23a)'/%3E%3C/svg%3E")
              center top
              no-repeat
            `,
            confirmButtonText: "Let's Start Tracking!",
            confirmButtonColor: "#059669",
            showClass: {
              popup: 'animate__animated animate__fadeInDown'
            },
            hideClass: {
              popup: 'animate__animated animate__fadeOutUp'
            }
          });
        }
      } else {
        toast.error('Failed to complete onboarding. Please try again.');
      }
    } finally {
      setIsUpdatingOnboarding(false);
    }
  };

  const handleCancelCompletion = () => {
    setShowConfirmation(false);
  };

  const toggleSteps = () => {
    setIsStepsExpanded(!isStepsExpanded);
  };

  // Hide onboarding if all steps are completed or user has completed onboarding
  if (completedSteps === steps.length || user?.onboardingCompleted) {
    return null;
  }

  return (
    <div className="flex justify-center items-start p-6" style={{ textRendering: 'optimizeLegibility' }}>
      {/* Compact Onboarding Card */}
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden transition-all duration-500 ease-out" 
           style={{
             boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.1)',
             textRendering: 'optimizeLegibility',
           }}>
        
        {/* Header with Clean Gradient */}
        <div className="relative bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 px-6 py-4 overflow-hidden">
          {/* Simple Background Pattern */}
          <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent"></div>
          
          <div className="relative flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button 
                onClick={toggleSteps}
                className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center shadow-md transition-all duration-300 hover:bg-white/30 hover:scale-105 active:scale-95 cursor-pointer group"
              >
                <Rocket className={`w-6 h-6 text-white transition-transform duration-300 ${isStepsExpanded ? 'rotate-0' : 'rotate-180'}`} />
              </button>
              <div>
                <h2 className="text-xl font-bold text-white" style={{ textRendering: 'optimizeLegibility' }}>Welcome to URLPT!</h2>
                <p className="text-blue-100 text-sm" style={{ textRendering: 'optimizeLegibility' }}>Let's get you started with tracking</p>
              </div>
            </div>
                         <div className="text-right">
               <div className="text-3xl font-bold text-white" style={{ textRendering: 'optimizeLegibility' }}>{completedSteps}/2</div>
               <div className="text-blue-100 text-xs" style={{ textRendering: 'optimizeLegibility' }}>Steps Completed</div>
             </div>
          </div>
          
          {/* Clean Progress Bar */}
          <div className="relative mt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-blue-100" style={{ textRendering: 'optimizeLegibility' }}>Progress</span>
              <span className="text-sm font-medium text-white" style={{ textRendering: 'optimizeLegibility' }}>{Math.round(progressPercentage)}%</span>
            </div>
            <div className="relative w-full bg-white/20 rounded-full h-3 overflow-hidden">
              <div 
                className="relative bg-gradient-to-r from-white to-blue-100 h-3 rounded-full transition-all duration-700 ease-out"
                style={{ 
                  width: `${progressPercentage}%`
                }}
              ></div>
            </div>
          </div>
        </div>

                 {/* Toggleable Steps Section */}
         <div className={`overflow-hidden transition-all duration-500 ease-in-out ${isStepsExpanded ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'}`}>
           <div className="p-6 bg-gradient-to-br from-gray-50 to-white">
             <div className="max-h-96 overflow-y-auto pr-2 space-y-4 max-w-2xl mx-auto scrollbar-thin scrollbar-track-slate-100 scrollbar-thumb-slate-300 hover:scrollbar-thumb-slate-400"
                  style={{
                    scrollbarWidth: 'thin',
                    scrollbarColor: '#cbd5e1 #f1f5f9'
                  }}>
              {steps.map((step, index) => (
                <div key={step.id} className="relative group">
                  {/* Simple Connection Line */}
                  {index < steps.length - 1 && (
                    <div className="absolute left-6 top-16 w-1 h-12 bg-gray-300"></div>
                  )}
                  
                  <div className={`relative flex items-start space-x-4 p-4 rounded-xl transition-all duration-300 ${
                    step.status === 'completed' 
                      ? 'bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 shadow-md' 
                      : step.status === 'current'
                      ? 'bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 shadow-lg'
                      : 'bg-gradient-to-br from-gray-50 to-slate-50 border border-gray-200 shadow-sm'
                  }`}
                  style={{
                    textRendering: 'optimizeLegibility'
                  }}>
                    
                    {/* Compact Step Icon */}
                    <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center shadow-md transition-all duration-300 ${
                      step.status === 'completed'
                        ? 'bg-gradient-to-br from-green-500 to-emerald-600 text-white'
                        : step.status === 'current'
                        ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white'
                        : 'bg-gradient-to-br from-gray-300 to-gray-400 text-gray-500'
                    }`}>
                      {step.status === 'completed' ? (
                        <CheckCircle className="w-6 h-6" />
                      ) : (
                        <div className="w-5 h-5">{step.icon}</div>
                      )}
                    </div>

                    {/* Step Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className={`text-base font-semibold ${
                          step.status === 'completed'
                            ? 'text-green-800'
                            : step.status === 'current'
                            ? 'text-blue-800'
                            : 'text-gray-700'
                        }`} style={{ textRendering: 'optimizeLegibility' }}>
                          {step.title}
                        </h3>
                        {step.status === 'completed' && (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        )}
                      </div>
                      <p className={`mt-1 text-xs ${
                        step.status === 'completed'
                          ? 'text-green-600'
                          : step.status === 'current'
                          ? 'text-blue-600'
                          : 'text-gray-500'
                      }`} style={{ textRendering: 'optimizeLegibility' }}>
                        {step.description}
                      </p>
                      
                      {/* Compact Action Button */}
                      {step.status === 'current' && step.actionText && (
                        <button
                          onClick={() => handleStepAction(step)}
                          className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg transition-all duration-300 shadow-md text-sm"
                          style={{ 
                            textRendering: 'optimizeLegibility'
                          }}
                        >
                          {step.actionIcon}
                          {step.actionText}
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  
                  {/* Copy Script Section - Show right after step 2 */}
                  {step.id === 2 && step.status === 'current' && (
                    <div className="mt-4 p-6 bg-gradient-to-br from-gray-50 to-white rounded-2xl border border-gray-200 shadow-xl transition-all duration-300"
                         style={{ 
                           boxShadow: '0 20px 40px -12px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0, 0, 0, 0.05)',
                           textRendering: 'optimizeLegibility'
                         }}>
                      <h4 className="font-semibold text-gray-900 mb-5 flex items-center gap-3" style={{ textRendering: 'optimizeLegibility' }}>
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg">
                          <Copy className="w-4 h-4 text-white" />
                        </div>
                        Copy Script
                      </h4>
                      
                      {/* Main Script */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3" style={{ textRendering: 'optimizeLegibility' }}>Main Script (Paste in &lt;head&gt;)</label>
                        <div className="flex items-center gap-3">
                          <code className="flex-1 p-4 bg-gradient-to-br from-gray-900 to-black text-sm rounded-xl border border-gray-700 font-mono shadow-inner text-green-400"
                                style={{ 
                                  boxShadow: 'inset 0 4px 12px rgba(0, 0, 0, 0.3)',
                                  textRendering: 'optimizeLegibility'
                                }}>
                            {mainScript}
                          </code>
                          <button
                            onClick={() => copyToClipboard(mainScript)}
                            className="px-5 py-4 bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-xl transition-all duration-300 shadow-lg"
                            style={{ 
                              boxShadow: '0 8px 25px rgba(59, 130, 246, 0.3)',
                              textRendering: 'optimizeLegibility'
                            }}
                          >
                            {copiedScript === 'main' ? <Check className="w-5 h-5" /> : <CopyIcon className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                             ))}
               
               {/* Installation Section */}
               {steps[2].status === 'current' && (
                 <div id="installation-section" className="mt-8 p-6 bg-gradient-to-br from-gray-50 to-white rounded-2xl border border-gray-200 shadow-xl transition-all duration-300"
                      style={{ 
                        boxShadow: '0 20px 40px -12px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0, 0, 0, 0.05)',
                        textRendering: 'optimizeLegibility'
                      }}>
                   <h4 className="font-semibold text-gray-900 mb-5 flex items-center gap-3" style={{ textRendering: 'optimizeLegibility' }}>
                     <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center shadow-lg">
                       <Code className="w-4 h-4 text-white" />
                     </div>
                     Quick Installation
                   </h4>
                   
                                    <div className="bg-gradient-to-br from-gray-900 to-black text-green-400 p-5 rounded-xl font-mono text-xs overflow-x-auto shadow-inner mb-5"
                         style={{ 
                           boxShadow: 'inset 0 4px 12px rgba(0, 0, 0, 0.3)',
                           textRendering: 'optimizeLegibility'
                         }}>
                      <pre>{`<head>
     ${mainScript}
   </head>

   <body>
     <!-- Your website content -->
   </body>`}</pre>
                    </div>
                    
                    <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl shadow-sm">
                      <p className="text-sm text-blue-800" style={{ textRendering: 'optimizeLegibility' }}>
                        <strong>💡 Tip:</strong> Paste the script in your website's &lt;head&gt; section
                      </p>
                    </div>
                   
                   <div className="mt-8 text-center">
                     <button
                       onClick={handleAllDone}
                       className="inline-flex items-center gap-3 px-10 py-4 bg-gradient-to-br from-green-600 to-emerald-600 text-white rounded-2xl transition-all duration-300 font-medium text-lg shadow-2xl"
                       style={{ 
                         boxShadow: '0 15px 35px rgba(34, 197, 94, 0.4)',
                         textRendering: 'optimizeLegibility'
                       }}
                     >
                       <CheckCircle className="w-6 h-6" />
                       All Done!
                     </button>
                   </div>
                 </div>
               )}
             </div>
          </div>
        </div>
      </div>

      {/* Confirmation Popup - Simplified */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 text-center max-w-md mx-4 shadow-2xl animate-in zoom-in-95 duration-300"
               style={{ 
                 boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.1)',
                 textRendering: 'optimizeLegibility'
               }}>
            <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-200 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
              <div className="text-3xl">🤔</div>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-4" style={{ textRendering: 'optimizeLegibility' }}>Are you sure you're done?</h3>
            <p className="text-gray-600 mb-8 leading-relaxed" style={{ textRendering: 'optimizeLegibility' }}>
              Have you completed all the steps? Added your website, copied the scripts, and pasted them in your website?
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={handleCancelCompletion}
                className="px-6 py-3 bg-gradient-to-br from-gray-200 to-gray-300 text-gray-700 rounded-xl transition-all duration-300 font-medium shadow-lg"
                style={{ textRendering: 'optimizeLegibility' }}
              >
                Not Yet
              </button>
              <button
                onClick={handleConfirmCompletion}
                disabled={isUpdatingOnboarding}
                className="px-6 py-3 bg-gradient-to-br from-green-600 to-emerald-600 text-white rounded-xl transition-all duration-300 font-medium shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ 
                  boxShadow: '0 8px 25px rgba(34, 197, 94, 0.3)',
                  textRendering: 'optimizeLegibility'
                }}
              >
                {isUpdatingOnboarding ? 'Updating...' : 'Yes, I\'m Done!'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Celebration Popup - Simplified */}
      {showCelebration && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 text-center max-w-md mx-4 shadow-2xl animate-in zoom-in-95 duration-300"
               style={{ 
                 boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.1)',
                 textRendering: 'optimizeLegibility'
               }}>
            <div className="w-24 h-24 bg-gradient-to-br from-green-100 to-emerald-200 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
              <div className="text-5xl">🎉</div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4" style={{ textRendering: 'optimizeLegibility' }}>You're Ready to Track!</h3>
            <p className="text-gray-600 mb-8 leading-relaxed" style={{ textRendering: 'optimizeLegibility' }}>
              Your website is now set up with URLPT tracking. Start creating campaigns and watch your conversions grow!
            </p>
            <div className="flex justify-center space-x-3">
              <div className="w-4 h-4 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full animate-bounce shadow-lg"></div>
              <div className="w-4 h-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full animate-bounce shadow-lg" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-4 h-4 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full animate-bounce shadow-lg" style={{ animationDelay: '0.2s' }}></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserOnboarding;
