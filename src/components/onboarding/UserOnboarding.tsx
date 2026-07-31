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
  ChevronRight,
  Plus
} from 'lucide-react';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import apiCall from '../../utils/apiInterceptor';
import AddWebsiteModal from './AddWebsiteModal';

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
  // Removed showConfirmation state since we're not using the confirmation popup anymore
  const [isUpdatingOnboarding, setIsUpdatingOnboarding] = useState(false);
  const [isStepsExpanded, setIsStepsExpanded] = useState(true);
  const [isVerified, setIsVerified] = useState(() => {
    // Load verification state from localStorage on component mount
    const saved = localStorage.getItem('urlpt_verification_completed');
    return saved === 'true';
  });
  const [showAddWebsiteModal, setShowAddWebsiteModal] = useState(false);

  // Check if user has any active website
  const hasActiveWebsite = user?.websites?.some((website: any) => website.isActive);

  // Generate script
  const mainScript = `<script src="https://urlpt-api.onrender.comE_BACKEND_URL}/api/script?clientId=${user?._id}"></script>`;

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedScript('main');
      setScriptsCopied(true);
      localStorage.setItem('urlpt_scripts_copied', 'true');
      toast.success('Script copied to clipboard! You can now proceed to verification.');
      
      setTimeout(() => {
        setCopiedScript(null);
      }, 2000);
    } catch (err) {
      toast.error('Failed to copy to clipboard');
    }
  };

  // Get all active websites for display
  const activeWebsites = user?.websites?.filter((w: any) => w.isActive) || [];
  
  const getWebsiteDescription = () => {
    if (activeWebsites.length === 0) {
      return 'Add your website to start tracking';
    } else if (activeWebsites.length === 1) {
      return `Your website: ${activeWebsites[0].website} (Click to add more websites)`;
    } else {
      return `${activeWebsites.length} websites added (Click to add more websites)`;
    }
  };

  const steps: OnboardingStep[] = [
    {
      id: 1,
      title: 'Add Website & Let\'s Start Tracking',
      description: getWebsiteDescription(),
      icon: <Globe className="w-5 h-5" />,
      status: hasActiveWebsite ? 'completed' : 'current',
      action: () => setShowAddWebsiteModal(true),
      actionText: hasActiveWebsite ? 'Add More Websites' : 'Add Website',
      actionIcon: <Plus className="w-4 h-4" />
    },
    {
      id: 2,
      title: 'Copy Script & Paste in Website',
      description: 'Copy the script and paste it in your website header',
      icon: <Copy className="w-5 h-5" />,
      status: scriptsCopied ? 'completed' : hasActiveWebsite ? 'current' : 'pending',
      actionText: 'View Script',
      actionIcon: <CopyIcon className="w-4 h-4" />
    },
    {
      id: 3,
      title: 'Verify All',
      description: 'Verify that everything is set up correctly',
      icon: <CheckCircle className="w-5 h-5" />,
      status: isVerified ? 'completed' : (hasActiveWebsite ? 'current' : 'pending'),
      actionText: 'Verify',
      actionIcon: <Check className="w-4 h-4" />
    }
  ];

  // Calculate progress: Step 1 (33%), Step 2 (33%), Step 3 (34%)
  const step1Completed = steps[0].status === 'completed';
  const step2Completed = steps[1].status === 'completed';
  const step3Completed = steps[2].status === 'completed';
  const progressPercentage = (step1Completed ? 33 : 0) + (step2Completed ? 33 : 0) + (step3Completed ? 34 : 0);
  
  // Show completed steps count (all 3 steps)
  const finalCompletedSteps = (step1Completed ? 1 : 0) + (step2Completed ? 1 : 0) + (step3Completed ? 1 : 0);

  const handleStepAction = (step: OnboardingStep) => {
    if (step.id === 1) {
      step.action?.();
    } else if (step.id === 2) {
      // The script is already visible in the UI, no need to copy automatically
      // Users can copy it using the copy button
      toast.info('Use the copy button below to copy the script');
    } else if (step.id === 3) {
      // Call the verification function directly
      handleVerify();
    }
  };

  const handleWebsiteAdded = () => {
    // Refresh the component to update the step status
    // The user state will be updated by the modal component
  };

  const handleVerify = async () => {
    // Show confirmation popup first
    const result = await Swal.fire({
      title: "Are you sure you're done?",
      text: "Have you completed all the steps? Added your website and pasted the tracking script in your website?",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#059669",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, I'm Done!",
      cancelButtonText: "Not Yet",
      width: 500,
      padding: "2em",
      background: "#fff",
      backdrop: `
        rgba(0,0,0,0.4)
        url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cdefs%3E%3CradialGradient id='a' cx='50%25' cy='50%25' r='50%25'%3E%3Cstop offset='0%25' stop-color='%23ffffff' stop-opacity='0.1'/%3E%3Cstop offset='100%25' stop-color='%23ffffff' stop-opacity='0'/%3E%3C/radialGradient%3E%3C/defs%3E%3Ccircle cx='50' cy='50' r='40' fill='url(%23a)'/%3E%3C/svg%3E")
        center top
        no-repeat
      `,
      showClass: {
        popup: 'animate__animated animate__fadeInDown'
      },
      hideClass: {
        popup: 'animate__animated animate__fadeOutUp'
      }
    });

    // If user cancels, don't proceed
    if (!result.isConfirmed) {
      return;
    }

    try {
      setIsUpdatingOnboarding(true);
      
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
        localStorage.removeItem('urlpt_verification_completed');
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
            localStorage.removeItem('urlpt_verification_completed');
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
          localStorage.removeItem('urlpt_verification_completed');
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

  // Removed handleAllDone since we're not using the confirmation popup anymore

  const handleConfirmCompletion = async () => {
         try {
       setIsUpdatingOnboarding(true);
      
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
          localStorage.removeItem('urlpt_verification_completed');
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
          localStorage.removeItem('urlpt_verification_completed');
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

  // Removed handleCancelCompletion since we're not using the confirmation popup anymore

  const toggleSteps = () => {
    setIsStepsExpanded(!isStepsExpanded);
  };

  // Hide onboarding if all steps are completed or user has completed onboarding
  if (user?.onboardingCompleted) {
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
            
            <div className="flex items-center gap-4">
              {/* Add Website Button - Only show if no active website */}
              {!hasActiveWebsite && (
                <button
                  onClick={() => setShowAddWebsiteModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-xl text-white hover:bg-white/30 transition-all duration-300 border border-white/20 hover:border-white/30"
                >
                  <Plus className="w-4 h-4" />
                  <span className="text-sm font-medium">Add Website</span>
                </button>
              )}
              
              <div className="text-right">
                <div className="text-3xl font-bold text-white" style={{ textRendering: 'optimizeLegibility' }}>{finalCompletedSteps}/2</div>
                <div className="text-blue-100 text-xs" style={{ textRendering: 'optimizeLegibility' }}>Steps Completed</div>
              </div>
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
                       
                       {/* Website List for Step 1 when multiple websites exist */}
                       {step.id === 1 && activeWebsites.length > 1 && (
                         <div className="mt-3 space-y-1">
                           {activeWebsites.map((website: any, index: number) => (
                             <div key={index} className="flex items-center gap-2 text-xs">
                               <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                               <span className={`${
                                 step.status === 'completed'
                                   ? 'text-green-700'
                                   : step.status === 'current'
                                   ? 'text-blue-700'
                                   : 'text-gray-600'
                               }`}>
                                 {website.website}
                                 {website.isPrimary && (
                                   <span className="ml-1 px-1.5 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                                     Primary
                                   </span>
                                 )}
                               </span>
                             </div>
                           ))}
                         </div>
                       )}
                       
                                               {/* Script Section for Step 2 */}
                        {step.id === 2 && (step.status === 'current' || step.status === 'completed') && (
                          <div className="mt-4">
                            {/* Main Script */}
                            <div>
                              <div className="flex items-center gap-2">
                                <code className="flex-1 p-3 bg-gradient-to-br from-gray-900 to-black text-xs rounded-lg border border-gray-700 font-mono shadow-inner text-green-400"
                                      style={{ 
                                        boxShadow: 'inset 0 2px 8px rgba(0, 0, 0, 0.3)',
                                        textRendering: 'optimizeLegibility'
                                      }}>
                                  {mainScript}
                                </code>
                                <button
                                  onClick={() => copyToClipboard(mainScript)}
                                  className="px-3 py-3 bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-lg transition-all duration-300 shadow-md"
                                  style={{ 
                                    boxShadow: '0 4px 15px rgba(59, 130, 246, 0.3)',
                                    textRendering: 'optimizeLegibility'
                                  }}
                                >
                                  {copiedScript === 'main' ? <Check className="w-4 h-4" /> : <CopyIcon className="w-4 h-4" />}
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                       
                                               {/* Action Button - Show for step 1 (Add Website) regardless of status, and for other current steps */}
                        {((step.id === 1 && step.actionText) || (step.status === 'current' && step.actionText && step.id !== 2)) && (
                          <button
                            onClick={() => handleStepAction(step)}
                            disabled={isUpdatingOnboarding}
                            className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg transition-all duration-300 shadow-md text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                            style={{ 
                              textRendering: 'optimizeLegibility'
                            }}
                          >
                            {step.actionIcon}
                            {isUpdatingOnboarding ? 'Completing...' : step.actionText}
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        )}
                     </div>
                   </div>
                </div>
                             ))}
             </div>
          </div>
        </div>
      </div>

             {/* Removed Confirmation Popup since we're not using it anymore */}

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

      {/* Add Website Modal */}
      <AddWebsiteModal
        isOpen={showAddWebsiteModal}
        onClose={() => setShowAddWebsiteModal(false)}
        onWebsiteAdded={handleWebsiteAdded}
      />
    </div>
  );
};

export default UserOnboarding;
