import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import apiCall from "../../utils/apiInterceptor";
import { ToastContainer, toast } from "react-toastify";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import TemplateCreator from "../WhatsApp/TemplateCreator";
import TemplateManager from "../WhatsApp/TemplateManager";
import PhoneNumberManager from "../WhatsApp/PhoneNumberManager";
import WhatsAppMultiTenant from "../WhatsApp/WhatsAppMultiTenant";
import EmailPlatformSelector from "../UserProfile/UserMailOption";
import SMSPlatformSelector from "../UserProfile/UserSMSOption";

interface ChangePasswordForm {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface WhatsAppConfig {
  phoneNumberId: string;
  accessToken: string;
  businessAccountId?: string;
}


const AccountSettingUI: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [activePlan, setActivePlan] = useState<any>(null);

  // Debug effect to log activePlan changes

  const [showModal, setShowModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [cancellationReason, setCancellationReason] = useState("");
  const [selectedReason, setSelectedReason] = useState("");
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.user.user);
  const [loginType, setLoginType] = useState(user?.authProvider);

  // WhatsApp Configuration State
  const [whatsappConfig, setWhatsappConfig] = useState<WhatsAppConfig>({
    phoneNumberId: "",
    accessToken: "",
    businessAccountId: "",
  });
  const [isWhatsAppConfigured, setIsWhatsAppConfigured] = useState(false);
  const [whatsappLoading, setWhatsappLoading] = useState(false);
  const [showWhatsAppGuide, setShowWhatsAppGuide] = useState(false);
  const [isGeneratingToken, setIsGeneratingToken] = useState(false);
  const [whatsappDetails, setWhatsappDetails] = useState<any>(null);
  const [whatsappTemplates, setWhatsappTemplates] = useState<any[]>([]);
  const [whatsappRecipients, setWhatsappRecipients] = useState<any[]>([]);
  const [loadingWhatsappDetails, setLoadingWhatsappDetails] = useState(false);
  const [showTemplateCreator, setShowTemplateCreator] = useState(false);
  const [showTemplateManager, setShowTemplateManager] = useState(false);
  const [showPhoneNumberManager, setShowPhoneNumberManager] = useState(false);
  const [expandedTemplate, setExpandedTemplate] = useState<string | null>(null);

  // WhatsApp Test Message State
  const [testPhoneNumber, setTestPhoneNumber] = useState("");
  const [selectedTestTemplate, setSelectedTestTemplate] = useState("");
  const [sendingTestMessage, setSendingTestMessage] = useState(false);
  const [showCurlCommand, setShowCurlCommand] = useState(false);

  // Multi-Tenant WhatsApp State
  const [isMultiTenantConfigured, setIsMultiTenantConfigured] = useState(false);
  const [multiTenantStatus, setMultiTenantStatus] = useState<any>(null);
  const [refreshingStatus, setRefreshingStatus] = useState(false);
  const [lastRefreshTime, setLastRefreshTime] = useState<Date | null>(null);
  const [setupGuidanceUrl, setSetupGuidanceUrl] = useState<string | null>(null);
  const [loadingSetupGuidanceUrl, setLoadingSetupGuidanceUrl] = useState(false);
  const [subscribingApp, setSubscribingApp] = useState(false);
  const previousStatusRef = useRef<string | null>(null); // Track previous status to prevent unnecessary updates
  // Note: WhatsAppMultiTenant component manages its own state internally

  // Third-Party WhatsApp Integrations State
  // const [selectedIntegration, setSelectedIntegration] = useState<string | null>(
  //   null
  // );

  // WATI WhatsApp State
  const [watiConfig, setWatiConfig] = useState({
    apiKey: "",
    instanceId: "",
    baseUrl: "https://live-server-100100.wati.io",
  });
  const [isWatiConfigured, setIsWatiConfigured] = useState(false);
  const [watiLoading, setWatiLoading] = useState(false);
  const [showWatiGuide, setShowWatiGuide] = useState(false);

  // Twilio WhatsApp State
  const [twilioConfig, setTwilioConfig] = useState({
    accountSid: "",
    authToken: "",
    fromNumber: "",
  });
  const [isTwilioConfigured, setIsTwilioConfigured] = useState(false);
  const [twilioLoading, setTwilioLoading] = useState(false);
  const [showTwilioGuide, setShowTwilioGuide] = useState(false);


  useEffect(() => {
    setLoginType(user?.authProvider);
    console.log("User authProvider:", user?.authProvider);
    //     console.log("Active plan changed:", activePlan);
  }, [activePlan]);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordForm>();

  const newPassword = watch("newPassword");

  // State Variables to Add to Your Component

  const [selectedIntegration, setSelectedIntegration] = useState<string | null>(
    null
  );

  // Email & SMS Credentials Section State
  const [selectedCredentialSection, setSelectedCredentialSection] = useState<
    "email" | "sms" | null
  >(null);

  // Direct WhatsApp State (for future use)
  // Note: Using isWhatsAppConfigured instead of isDirectWhatsAppConfigured
  // const [isMultiTenantConfigured, setIsMultiTenantConfigured] = useState(false);
  // const [multiTenantLoading, setMultiTenantLoading] = useState(false);
  // const [showMultiTenantGuide, setShowMultiTenantGuide] = useState(false);

  // Function to refresh subscription data
  const refreshSubscriptionData = async () => {
    try {
      const subscriptions: any = await apiCall.get(
        "/subscription/user-subscription"
      );
      console.log("Refreshed subscriptions:", subscriptions);

      if (Array.isArray(subscriptions) && subscriptions.length > 0) {
        const activeSubscription = subscriptions.find(
          (sub: any) => sub.status === "active"
        );

        if (activeSubscription) {
          if (activeSubscription.cancelledAt) {
            const formattedPlan = {
              subCriptionType: activeSubscription.subCriptionType,
              price: activeSubscription.price,
              duration: activeSubscription.duration,
              packageDetails: {
                noOfCampaign: activeSubscription.remainCampaign || 0,
                noOfVisitors: activeSubscription.remainVisitors || 0,
              },
              status: "active",
              cancelledAt: activeSubscription.cancelledAt,
              endDate: activeSubscription.endDate,
              userCancellationReason: activeSubscription.userCancellationReason,
              isCancelled: true,
            };
            setActivePlan(formattedPlan);
          } else {
            const formattedPlan = {
              subCriptionType: activeSubscription.subCriptionType,
              price: activeSubscription.price,
              duration: activeSubscription.duration,
              packageDetails: {
                noOfCampaign: activeSubscription.remainCampaign || 0,
                noOfVisitors: activeSubscription.remainVisitors || 0,
              },
              status: "active",
              endDate: activeSubscription.endDate,
              startDate: activeSubscription.startDate,
            };
            setActivePlan(formattedPlan);
          }
        } else {
          const freePlan = {
            subCriptionType: "Free",
            price: 0,
            duration: "monthly",
            packageDetails: {
              noOfCampaign: 1,
              noOfVisitors: 1000,
            },
            status: "active",
            isFreePlan: true,
          };
          setActivePlan(freePlan);
        }
      } else {
        const freePlan = {
          subCriptionType: "Free",
          price: 0,
          duration: "monthly",
          packageDetails: {
            noOfCampaign: 1,
            noOfVisitors: 1000,
          },
          status: "active",
          isFreePlan: true,
        };
        setActivePlan(freePlan);
      }
    } catch (error) {
      console.error("Error refreshing subscription data:", error);
    }
  };

  useEffect(() => {
    const checkSubscriptionStatus = async () => {
      try {
        // Fetch user subscriptions from the subscription API
        const subscriptions: any = await apiCall.get(
          "/subscription/user-subscription"
        );
        console.log("All subscriptions:", subscriptions);

        if (Array.isArray(subscriptions) && subscriptions.length > 0) {
          // Find the active subscription
          const activeSubscription = subscriptions.find(
            (sub: any) => sub.status === "active"
          );

          if (activeSubscription) {
            console.log("Setting active plan:", activeSubscription);

            // Check if subscription is cancelled but still active (graceful cancellation)
            if (activeSubscription.cancelledAt) {
              const formattedPlan = {
                subCriptionType: activeSubscription.subCriptionType,
                price: activeSubscription.price,
                duration: activeSubscription.duration,
                packageDetails: {
                  noOfCampaign: activeSubscription.remainCampaign || 0,
                  noOfVisitors: activeSubscription.remainVisitors || 0,
                },
                status: "active", // Still active until end date
                cancelledAt: activeSubscription.cancelledAt,
                endDate: activeSubscription.endDate,
                userCancellationReason:
                  activeSubscription.userCancellationReason,
                isCancelled: true,
              };
              setActivePlan(formattedPlan);
            } else {
              // Normal active subscription
              const formattedPlan = {
                subCriptionType: activeSubscription.subCriptionType,
                price: activeSubscription.price,
                duration: activeSubscription.duration,
                packageDetails: {
                  noOfCampaign: activeSubscription.remainCampaign || 0,
                  noOfVisitors: activeSubscription.remainVisitors || 0,
                },
                status: "active",
                endDate: activeSubscription.endDate,
                startDate: activeSubscription.startDate,
              };
              setActivePlan(formattedPlan);
            }
          } else {
            // No active subscription - set free plan for new users
            console.log("No active subscription found, setting free plan");
            const freePlan = {
              subCriptionType: "Free",
              price: 0,
              duration: "monthly",
              packageDetails: {
                noOfCampaign: 1,
                noOfVisitors: 1000,
              },
              status: "active",
              isFreePlan: true,
            };
            setActivePlan(freePlan);
          }
        } else {
          // No subscriptions at all - set free plan for new users
          console.log("No subscriptions found, setting free plan");
          const freePlan = {
            subCriptionType: "Free",
            price: 0,
            duration: "monthly",
            packageDetails: {
              noOfCampaign: 1,
              noOfVisitors: 1000,
            },
            status: "active",
            isFreePlan: true,
          };
          setActivePlan(freePlan);
        }
      } catch (error) {
        console.error("Error checking subscription status:", error);
        // Set free plan as fallback
        const freePlan = {
          subCriptionType: "Free",
          price: 0,
          duration: "monthly",
          packageDetails: {
            noOfCampaign: 1,
            noOfVisitors: 1000,
          },
          status: "active",
          isFreePlan: true,
        };
        setActivePlan(freePlan);
      }
    };

    checkSubscriptionStatus();
  }, []);

  const processSubscriptionCancellation = async () => {
    try {
      setLoading(true);
      console.log("Starting subscription cancellation process...");
      const response: any = await apiCall.post(`/subscription/cancel`, {
        userCancellationReason: cancellationReason || selectedReason,
      });
      console.log("Cancel Response:", response);

      if (response.success) {
        if (response.gracefulCancellation) {
          // Graceful cancellation - services continue until end date
          toast.success(response.message);

          // Refresh subscription data to get the updated cancellation status
          await refreshSubscriptionData();
        } else if (response.redirectToPricing) {
          // Free plan limits exhausted - redirect to pricing
          toast.error(response.message);

          // Clear the active plan since subscription is cancelled
          console.log(
            "Free plan limits exhausted, clearing activePlan and redirecting to pricing"
          );
          setActivePlan(null);

          // Redirect to pricing after showing the error message
          setTimeout(() => {
            navigate("/pricing");
          }, 2000);
        } else {
          // Successfully switched to free plan (legacy flow)
          toast.success(response.message);

          // Update the active plan to show free plan
          const formattedPlan = {
            subCriptionType: response.freePlan.name,
            price: 0,
            duration: "monthly",
            packageDetails: {
              noOfCampaign: response.freePlan.noOfCampaign,
              noOfVisitors: response.freePlan.noOfVisitors,
            },
            status: "active",
          };

          setActivePlan(formattedPlan);

          // Refresh the page to update subscription context
          setTimeout(() => {
            window.location.reload();
          }, 1500);
        }
      } else {
        toast.error(response.message || "Failed to cancel subscription");
      }
    } catch (error: any) {
      console.error("Error canceling subscription:", error);
      toast.error(
        error.response?.data?.message || "Error canceling subscription"
      );
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: ChangePasswordForm) => {
    try {
      setLoading(true);
      const response: any = await apiCall.post("/auth/change-password", {
        oldPassword: data.oldPassword,
        newPassword: data.newPassword,
      });

      toast.success(response.message);
      reset();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
      setLoginType(user?.authProvider); // Update loginType after password change
    }
  };

  // Fetch WhatsApp Configuration
  const fetchWhatsAppConfig = async () => {
    try {
      const response: any = await apiCall.get("/auth/whatsapp/config");
      if (response.success && response.config.isConfigured) {
        setWhatsappConfig({
          phoneNumberId: response.config.phoneNumberId || "",
          accessToken: "", // Don't store access token in frontend
          businessAccountId: response.config.businessAccountId || "",
        });
        setIsWhatsAppConfigured(true);

        // Also fetch detailed WhatsApp information
        await fetchWhatsAppDetails();
      }
    } catch (error: any) {
      console.error("Error fetching WhatsApp config:", error);
    }
  };

  // Check for auto-fill from WhatsApp setup
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const fromSetup = urlParams.get("from") === "whatsapp-setup";

    if (fromSetup) {
      // Auto-fill from setup data stored in localStorage or sessionStorage
      const setupData = localStorage.getItem("whatsapp-setup-data");
      if (setupData) {
        try {
          const data = JSON.parse(setupData);
          console.log(
            "🔄 ACCOUNT_SETTING: Auto-filling from setup data:",
            data
          );

          setWhatsappConfig({
            phoneNumberId: data.phoneNumbers?.[0]?.id || "",
            accessToken: data.accessToken || "", // Show the access token from setup
            businessAccountId: data.businessAccountId || "",
          });

          // Mark as configured if we have the required data
          if (data.phoneNumbers?.[0]?.id && data.businessAccountId) {
            setIsWhatsAppConfigured(true);
            toast.success("WhatsApp configuration loaded from setup!");
          }

          // Clean up the stored data
          localStorage.removeItem("whatsapp-setup-data");
        } catch (error) {
          console.error("Error parsing setup data:", error);
        }
      }
    }
  }, []);

  // Save WhatsApp Configuration
  const handleWhatsAppConfigSave = async () => {
    try {
      if (!whatsappConfig.phoneNumberId || !whatsappConfig.accessToken) {
        toast.error("Phone Number ID and Access Token are required");
        return;
      }

      setWhatsappLoading(true);
      const response: any = await apiCall.post(
        "/auth/whatsapp/configure",
        whatsappConfig
      );

      if (response.success) {
        toast.success("WhatsApp configured successfully!");
        setIsWhatsAppConfigured(true);

        // Store the WhatsApp details from the response
        if (response.whatsappDetails) {
          setWhatsappDetails({
            phoneNumber: response.whatsappDetails.id,
            businessAccountId: whatsappConfig.businessAccountId,
            displayPhoneNumber: response.whatsappDetails.display_phone_number,
            verifiedName: response.whatsappDetails.verified_name,
            businessName:
              response.whatsappDetails.businessName || "Not available",
            testNumbers: response.whatsappDetails.testNumbers || [],
            qualityRating: response.whatsappDetails.quality_rating,
            status: response.whatsappDetails.status || "CONNECTED",
            phoneNumbers: [response.whatsappDetails],
          });
        }

        // Clear access token from local state for security
        setWhatsappConfig((prev) => ({ ...prev, accessToken: "" }));
        await fetchWhatsAppConfig();
      }
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to configure WhatsApp"
      );
    } finally {
      setWhatsappLoading(false);
    }
  };

  // Remove WhatsApp Configuration
  const handleWhatsAppConfigRemove = async () => {
    try {
      setWhatsappLoading(true);
      const response: any = await apiCall.delete("/auth/whatsapp/config");

      if (response.success) {
        toast.success("WhatsApp configuration removed");
        setWhatsappConfig({
          phoneNumberId: "",
          accessToken: "",
          businessAccountId: "",
        });
        setIsWhatsAppConfigured(false);
      }
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to remove configuration"
      );
    } finally {
      setWhatsappLoading(false);
    }
  };

  // Generate new access token
  const handleGenerateToken = async () => {
    try {
      setIsGeneratingToken(true);
      const response: any = await apiCall.post("/auth/whatsapp/generate-token");

      if (response.success) {
        toast.success("New access token generated successfully!");
        setWhatsappConfig((prev) => ({
          ...prev,
          accessToken: response.data.accessToken,
        }));
      }
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to generate access token"
      );
    } finally {
      setIsGeneratingToken(false);
    }
  };

  // Fetch WhatsApp configuration details
  const fetchWhatsAppDetails = async () => {
    if (!isWhatsAppConfigured) return;

    setLoadingWhatsappDetails(true);
    try {
      // Try to get WhatsApp details from backend first
      try {
        const detailsResponse: any = await apiCall.get("/auth/whatsapp/config");
        console.log("🔍 WhatsApp Details Response:", detailsResponse);
        if (detailsResponse.success && detailsResponse.whatsappDetails) {
          const details = detailsResponse.whatsappDetails;
          console.log("🔍 WhatsApp Details from backend:", details);
          setWhatsappDetails({
            phoneNumber: details.id,
            businessAccountId:
              details.businessAccountId || whatsappConfig.businessAccountId,
            displayPhoneNumber: details.display_phone_number,
            verifiedName: details.verified_name,
            businessName: details.businessName || "Not available",
            testNumbers: details.testPhoneNumbers || [],
            qualityRating: details.quality_rating,
            status: details.status || "CONNECTED",
            phoneNumbers: [details],
            defaultTemplates: details.defaultTemplates || [],
            approvedTemplates: details.approvedTemplates || [],
            setupDate: details.setupDate,
            lastUpdated: details.lastUpdated,
          });
        } else {
          console.log(
            "🔍 No WhatsApp details in response, trying user data..."
          );
        }
      } catch (detailsError) {
        console.log(
          "Could not fetch WhatsApp details from backend, trying user data...",
          detailsError
        );
      }

      // Fetch templates
      try {
        const templatesResponse: any = await apiCall.get(
          "/auth/whatsapp/templates-enhanced"
        );
        console.log("📋 Templates Response:", templatesResponse);
        if (templatesResponse.success) {
          setWhatsappTemplates(templatesResponse.templates || []);
          console.log("📋 Templates set:", templatesResponse.templates);
        } else {
          console.log("📋 Templates failed:", templatesResponse.message);
        }
      } catch (templatesError) {
        console.error("📋 Templates error:", templatesError);
      }

      // Fetch recipients
      try {
        const recipientsResponse: any = await apiCall.get(
          "/auth/whatsapp/recipients"
        );
        console.log("📞 Recipients Response:", recipientsResponse);
        if (recipientsResponse.success) {
          setWhatsappRecipients(recipientsResponse.recipients || []);
          console.log("📞 Recipients set:", recipientsResponse.recipients);
        } else {
          console.log("📞 Recipients failed:", recipientsResponse.message);
        }
      } catch (recipientsError) {
        console.error("📞 Recipients error:", recipientsError);
      }

      // Fallback: Set basic details from user's WhatsApp config if backend didn't provide details
      if (!whatsappDetails) {
        const userData = user as any;
        if (userData?.whatsappConfig) {
          const phoneNumbers = userData.whatsappConfig.phoneNumbers || [];
          const firstPhone = phoneNumbers[0] || {};

          setWhatsappDetails({
            phoneNumber: firstPhone.id,
            businessAccountId: userData.whatsappConfig.businessAccountId,
            displayPhoneNumber: firstPhone.display_phone_number,
            verifiedName: firstPhone.verified_name,
            businessName: userData.whatsappConfig.businessName,
            testNumbers: userData.whatsappConfig.testNumbers || [],
            qualityRating: firstPhone.quality_rating,
            status: firstPhone.status,
            phoneNumbers: phoneNumbers,
          });
        } else if (userData?.whatsapp) {
          // Fallback to old structure
          setWhatsappDetails({
            phoneNumber: userData.whatsapp.phoneNumberId,
            businessAccountId: userData.whatsapp.businessAccountId,
            displayPhoneNumber: userData.whatsapp.displayPhoneNumber,
            verifiedName: userData.whatsapp.verifiedName,
            businessName: userData.whatsapp.businessName,
            testNumbers: userData.whatsapp.testNumbers || [],
            qualityRating: userData.whatsapp.qualityRating,
            status: userData.whatsapp.status,
          });
        }
      }
    } catch (error) {
      console.error("Error fetching WhatsApp details:", error);
    } finally {
      setLoadingWhatsappDetails(false);
    }
  };

  // Note: checkWhatsAppSetupAccess and updateWhatsAppData functions removed as they were unused

  // Fetch WhatsApp config on mount
  useEffect(() => {
    fetchWhatsAppConfig();
  }, []);

  // Fetch Setup Guidance URL from backend
  const fetchSetupGuidanceUrl = async () => {
    if (!isMultiTenantConfigured || !multiTenantStatus?.wabaId || !multiTenantStatus?.phoneNumberId) {
      return;
    }
    
    try {
      setLoadingSetupGuidanceUrl(true);
      const response: any = await apiCall.get('/auth/whatsapp/multi-tenant/setup-guidance-url');
      if (response?.success && response?.setupGuidanceUrl) {
        setSetupGuidanceUrl(response.setupGuidanceUrl);
      } else {
        console.warn('Failed to fetch Setup Guidance URL:', response?.message);
      }
    } catch (error: any) {
      console.error('Error fetching Setup Guidance URL:', error);
      // Don't show error toast - this is not critical
    } finally {
      setLoadingSetupGuidanceUrl(false);
    }
  };

  // Check initial multi-tenant WhatsApp configuration from user state
  useEffect(() => {
    const userData = user as any;
    if (userData?.multiTenantWhatsApp?.isConfigured) {
      setIsMultiTenantConfigured(true);
      // Extract status information
      const multiTenant = userData.multiTenantWhatsApp;
      setMultiTenantStatus({
        isConfigured: true,
        phoneNumberId: multiTenant.phoneNumberId,
        wabaId: multiTenant.wabaId,
        displayNumber: multiTenant.displayNumber || 'Loading...',
        verifiedName: multiTenant.verifiedName || 'Loading...',
        status: multiTenant.status || 'PENDING',
        codeVerificationStatus: multiTenant.codeVerificationStatus || null,
        qualityRating: multiTenant.qualityRating || null,
        setupDate: multiTenant.setupDate,
        lastUpdated: multiTenant.lastUpdated
      });
    } else {
      setIsMultiTenantConfigured(false);
      setMultiTenantStatus(null);
      setSetupGuidanceUrl(null);
    }
  }, [user]);

  // Fetch Setup Guidance URL when multi-tenant status is available
  useEffect(() => {
    if (isMultiTenantConfigured && multiTenantStatus?.wabaId && multiTenantStatus?.phoneNumberId) {
      fetchSetupGuidanceUrl();
    }
  }, [isMultiTenantConfigured, multiTenantStatus?.wabaId, multiTenantStatus?.phoneNumberId]);

  // Refresh multi-tenant WhatsApp status from Meta API
  const refreshMultiTenantStatus = async () => {
    try {
      setRefreshingStatus(true);
      
      // First, get user data to find phone number ID
      const userResponse: any = await apiCall.get('/auth/me');
      const phoneNumberId = userResponse?.user?.multiTenantWhatsApp?.phoneNumberId;
      
      if (!phoneNumberId) {
        toast.error('Phone number ID not found');
        return;
      }
      
      // Call backend endpoint to refresh phone details from Meta API
      const refreshResponse: any = await apiCall.post(
        `/auth/whatsapp/multi-tenant/refresh-phone/${phoneNumberId}`
      );
      
      if (refreshResponse?.success) {
        // Now get updated user data from database
        const updatedUserResponse: any = await apiCall.get('/auth/me');
        if (updatedUserResponse?.user?.multiTenantWhatsApp) {
          const multiTenant = updatedUserResponse.user.multiTenantWhatsApp;
          if (multiTenant.isConfigured) {
            setMultiTenantStatus({
              isConfigured: true,
              phoneNumberId: multiTenant.phoneNumberId,
              wabaId: multiTenant.wabaId,
              displayNumber: multiTenant.displayNumber || 'Loading...',
              verifiedName: multiTenant.verifiedName || 'Loading...',
              status: multiTenant.status || 'PENDING',
              codeVerificationStatus: multiTenant.codeVerificationStatus || null,
              qualityRating: multiTenant.qualityRating || null,
              setupDate: multiTenant.setupDate,
              lastUpdated: multiTenant.lastUpdated
            });
            setIsMultiTenantConfigured(true);
          } else {
            setMultiTenantStatus(null);
            setIsMultiTenantConfigured(false);
          }
        }
        setLastRefreshTime(new Date());
        toast.success('Status refreshed from Meta API successfully');
      } else {
        throw new Error(refreshResponse?.message || 'Failed to refresh status');
      }
    } catch (error: any) {
      console.error('Error refreshing status:', error);
      toast.error(error?.response?.data?.message || 'Failed to refresh status from Meta API');
    } finally {
      setRefreshingStatus(false);
    }
  };

  // Subscribe app to phone number
  const handleSubscribeApp = async () => {
    if (!multiTenantStatus?.phoneNumberId) {
      toast.error('Phone number ID not available');
      return;
    }
    
    setSubscribingApp(true);
    try {
      console.log('📱 [SUBSCRIBE_APP] Subscribing app to phone number:', multiTenantStatus.phoneNumberId);
      const response: any = await apiCall.post('/auth/whatsapp/multi-tenant/subscribe-app', {
        phoneNumberId: multiTenantStatus.phoneNumberId
      });
      
      if (response.success) {
        toast.success('App subscribed to phone number successfully! Webhooks and messaging features are now enabled.');
        console.log('✅ [SUBSCRIBE_APP] App subscription response:', response.data);
      } else {
        throw new Error(response.message || 'Failed to subscribe app');
      }
    } catch (error: any) {
      console.error('❌ [SUBSCRIBE_APP] Error subscribing app:', error);
      toast.error(error.response?.data?.message || 'Failed to subscribe app to phone number');
    } finally {
      setSubscribingApp(false);
    }
  };

  // Handle status change from WhatsAppMultiTenant component
  const handleMultiTenantStatusChange = useCallback((status: any) => {
    // Create a unique key from status to check if it actually changed
    const statusKey = status?.isConfigured 
      ? `${status?.whatsapp?.phoneNumberId}-${status?.whatsapp?.status}-${status?.whatsapp?.displayNumber}`
      : 'not-configured';
    
    // Only update if status actually changed
    if (previousStatusRef.current === statusKey) {
      return; // Skip update if status hasn't changed
    }
    
    previousStatusRef.current = statusKey;
    
    setIsMultiTenantConfigured(status?.isConfigured || false);
    
    // Update status when component notifies
    if (status?.isConfigured && status?.whatsapp) {
      setMultiTenantStatus({
        isConfigured: true,
        phoneNumberId: status.whatsapp.phoneNumberId,
        wabaId: status.whatsapp.wabaId,
        displayNumber: status.whatsapp.displayNumber || 'Loading...',
        verifiedName: status.whatsapp.verifiedName || 'Loading...',
        status: status.whatsapp.status || 'PENDING',
        codeVerificationStatus: status.whatsapp.codeVerificationStatus || null,
        qualityRating: status.whatsapp.qualityRating || null,
        setupDate: status.whatsapp.setupDate,
        lastUpdated: status.whatsapp.lastUpdated
      });
    } else {
      setMultiTenantStatus(null);
    }
  }, []);

  // Fetch WhatsApp details when configured
  useEffect(() => {
    if (isWhatsAppConfigured) {
      fetchWhatsAppDetails();
    }
  }, [isWhatsAppConfigured]);


  // Auto-expand configured section - keep it expanded when configured
  useEffect(() => {
    // Priority: Advanced Meta WhatsApp API Setup first, then One-Tap WhatsApp Connect
    if (isWhatsAppConfigured) {
      setSelectedIntegration("direct-whatsapp");
    } else if (isMultiTenantConfigured) {
      setSelectedIntegration("multitenant-saas");
    }
  }, [isWhatsAppConfigured, isMultiTenantConfigured]);

  // Note: Multi-tenant WhatsApp is now handled by WhatsAppMultiTenant component
  // WATI and Twilio configurations are handled by their respective components

  // Toggle template expansion
  const toggleTemplateExpansion = (templateId: string) => {
    setExpandedTemplate(expandedTemplate === templateId ? null : templateId);
  };

  // Handle integration selection with validation
  const handleIntegrationSelection = (integrationType: "direct-whatsapp" | "multitenant-saas") => {
    // Prevent collapsing if the section is configured
    if (selectedIntegration === integrationType) {
      // Don't allow collapsing configured sections
      if (
        (integrationType === "direct-whatsapp" && isWhatsAppConfigured) ||
        (integrationType === "multitenant-saas" && isMultiTenantConfigured)
      ) {
        return; // Keep it expanded
      }
      // Allow collapsing if not configured
      setSelectedIntegration(null);
      return;
    }

    // Check if the other integration is already configured
    if (integrationType === "direct-whatsapp" && isMultiTenantConfigured) {
      toast.warn(
        "One-Tap WhatsApp Connect is already configured. Please remove the current configuration to access Advanced Meta WhatsApp API Setup."
      );
      return;
    }

    if (integrationType === "multitenant-saas" && isWhatsAppConfigured) {
      toast.warn(
        "Advanced Meta WhatsApp API Setup is already configured. Please remove the current configuration to access One-Tap WhatsApp Connect."
      );
      return;
    }

    // If no conflicts, allow selection
    setSelectedIntegration(integrationType);
  };

  // Note: Multi-tenant WhatsApp functions (fetchMultiTenantWhatsApp, handleEmbeddedSignup, handleMultiTenantDisconnect)
  // are handled internally by the WhatsAppMultiTenant component via its callbacks

  // WATI WhatsApp Functions
  const fetchWatiConfig = async () => {
    try {
      setWatiLoading(true);
      const response: any = await apiCall.get("/auth/whatsapp/wati/config");

      if (response.success && response.config.isConfigured) {
        setWatiConfig({
          apiKey: response.config.apiKey || "",
          instanceId: response.config.instanceId || "",
          baseUrl:
            response.config.baseUrl || "https://live-server-100100.wati.io",
        });
        setIsWatiConfigured(true);
      }
    } catch (error: any) {
      console.error("Error fetching WATI config:", error);
    } finally {
      setWatiLoading(false);
    }
  };

  const handleWatiConfigSave = async () => {
    try {
      if (!watiConfig.apiKey || !watiConfig.instanceId) {
        toast.error("API Key and Instance ID are required");
        return;
      }

      setWatiLoading(true);
      const response: any = await apiCall.post(
        "/auth/whatsapp/wati/configure",
        watiConfig
      );

      if (response.success) {
        toast.success("WATI WhatsApp configured successfully!");
        setIsWatiConfigured(true);
        await fetchWatiConfig();
      }
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to configure WATI WhatsApp"
      );
    } finally {
      setWatiLoading(false);
    }
  };

  const handleWatiConfigRemove = async () => {
    try {
      setWatiLoading(true);
      const response: any = await apiCall.delete("/auth/whatsapp/wati/config");

      if (response.success) {
        toast.success("WATI WhatsApp configuration removed");
        setWatiConfig({
          apiKey: "",
          instanceId: "",
          baseUrl: "https://live-server-100100.wati.io",
        });
        setIsWatiConfigured(false);
      }
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to remove WATI configuration"
      );
    } finally {
      setWatiLoading(false);
    }
  };

  // Twilio WhatsApp Functions
  const fetchTwilioConfig = async () => {
    try {
      setTwilioLoading(true);
      const response: any = await apiCall.get("/auth/whatsapp/twilio/config");

      if (response.success && response.config.isConfigured) {
        setTwilioConfig({
          accountSid: response.config.accountSid || "",
          authToken: "", // Don't store auth token in frontend
          fromNumber: response.config.fromNumber || "",
        });
        setIsTwilioConfigured(true);
      }
    } catch (error: any) {
      console.error("Error fetching Twilio config:", error);
    } finally {
      setTwilioLoading(false);
    }
  };

  const handleTwilioConfigSave = async () => {
    try {
      if (
        !twilioConfig.accountSid ||
        !twilioConfig.authToken ||
        !twilioConfig.fromNumber
      ) {
        toast.error("Account SID, Auth Token, and From Number are required");
        return;
      }

      setTwilioLoading(true);
      const response: any = await apiCall.post(
        "/auth/whatsapp/twilio/configure",
        twilioConfig
      );

      if (response.success) {
        toast.success("Twilio WhatsApp configured successfully!");
        setIsTwilioConfigured(true);

        // Clear auth token from local state for security
        setTwilioConfig((prev) => ({ ...prev, authToken: "" }));
        await fetchTwilioConfig();
      }
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to configure Twilio WhatsApp"
      );
    } finally {
      setTwilioLoading(false);
    }
  };

  const handleTwilioConfigRemove = async () => {
    try {
      setTwilioLoading(true);
      const response: any = await apiCall.delete(
        "/auth/whatsapp/twilio/config"
      );

      if (response.success) {
        toast.success("Twilio WhatsApp configuration removed");
        setTwilioConfig({
          accountSid: "",
          authToken: "",
          fromNumber: "",
        });
        setIsTwilioConfigured(false);
      }
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to remove Twilio configuration"
      );
    } finally {
      setTwilioLoading(false);
    }
  };

  const handleCancelClick = () => {
    setShowModal(true);
  };

  const confirmCancelSubscription = async () => {
    setShowModal(false);
    await processSubscriptionCancellation();
    // Reset form
    setCancellationReason("");
    setSelectedReason("");
  };

  const handleDeleteAccount = async () => {
    try {
      const response: any = await apiCall.post(`/auth/delete-account`);
      if (response.success) {
        toast.success("Account deleted successfully");
        localStorage.clear();
        navigate("/");
      }
    } catch (error: any) {
      toast.error(error.response.data.message);
    }
  };

  const handleDeleteClick = () => {
    setDeleteModal(true);
  };


  const confirmDeleteAccount = async () => {
    setDeleteModal(false);
    await handleDeleteAccount();
  };

  const handleUpgradeClick = () => {
    // Navigate to pricing page with upgrade context
    navigate("/pricing?action=upgrade", {
      state: {
        isUpgrade: true,
        currentPlan: activePlan?.subCriptionType,
        currentPrice: activePlan?.price,
      },
    });
  };

  // const downloadInvoice = (subscriptionId: any) => {
  //     console.log('subscriptionId: ', subscriptionId);
  //     const link = document.createElement("a");
  //     link.href = `https://urlpt-api.onrender.comE_BACKEND_URL}/api/subscription/download-invoice/${subscriptionId}`;
  //     link.setAttribute("download", `invoice-${subscriptionId}.pdf`);
  //     document.body.appendChild(link);
  //     link.click();
  //     document.body.removeChild(link);
  // };

  return (
    <>
      <ToastContainer />
      <div className="mx-auto max-w-270 bg-white dark:bg-gray-900 min-h-screen p-6">
        {/* Grid layout */}
        <div className="grid grid-cols-12 gap-8">
          {/* Change Password */}
          <div className="col-span-12 md:col-span-6">
            <div className="rounded-sm border border-stroke bg-white shadow-default dark:bg-boxdark dark:border-gray-700 ">
              <div className="p-7 bg-white dark:bg-gray-900">
                <div className="border-b border-stroke px-7 py-4 dark:border-gray-700 bg-white dark:bg-gray-900">
                  <h3 className="font-bold text-black dark:text-white text-center text-xl">
                    Change Password
                  </h3>
                </div>
                <form onSubmit={handleSubmit(onSubmit)}>
                  {/* Current Password */}
                  {loginType === "form" || loginType === "form+google" ? (
                    <div className="mb-5.5">
                      <label className="mb-3 block text-sm font-medium text-black dark:text-white">
                        Current Password
                      </label>
                      <input
                        className="w-full rounded border border-stroke bg-gray px-4.5 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-primary"
                        type="password"
                        placeholder="Enter your current password"
                        {...register("oldPassword", {
                          required: "Current password is required",
                        })}
                      />
                      {errors.oldPassword && (
                        <p className="text-red-500 text-sm">
                          {errors.oldPassword.message}
                        </p>
                      )}
                    </div>
                  ) : (
                    <>
                      <p className="text-sm md:text-base text-gray-500 dark:text-gray-400">
                        You currently use Google to sign in. Add a password if
                        you’d like to log in with email as well.
                      </p>
                    </>
                  )}
                  {/* New Password */}
                  <div className="mb-4.5 mt-4">
                    <label className="mb-3 block text-sm font-medium text-black dark:text-white">
                      New Password
                    </label>
                    <input
                      type="password"
                      placeholder="Enter your passcode"
                      className="w-full rounded border border-stroke bg-gray px-4.5 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                      {...register("newPassword", {
                        required: "New password is required",
                        minLength: {
                          value: 6,
                          message: "Password must be at least 6 characters",
                        },
                      })}
                    />
                    {errors.newPassword && (
                      <p className="text-red-500 text-sm">
                        {errors.newPassword.message}
                      </p>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div className="mb-5.5">
                    <label className="mb-3 block text-sm font-medium text-black dark:text-white">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      placeholder="Re-enter password"
                      className="w-full rounded border border-stroke bg-gray px-4.5 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                      {...register("confirmPassword", {
                        required: "Confirm password is required",
                        validate: (value) =>
                          value === newPassword || "Passwords must match",
                      })}
                    />
                    {errors.confirmPassword && (
                      <p className="text-red-500 text-sm">
                        {errors.confirmPassword.message}
                      </p>
                    )}
                  </div>

                  {/* Buttons */}
                  <div className="flex justify-end gap-4.5">
                    <button
                      type="button"
                      className="flex justify-center rounded border border-stroke px-6 py-2 font-medium text-black hover:shadow-1 dark:border-strokedark dark:text-white"
                      onClick={() => reset()}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex justify-center rounded bg-blue-600 px-6 py-2 font-medium text-white hover:bg-blue-700"
                      disabled={loading}
                    >
                      {loading ? "Updating..." : "Update"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* Subscription Details - Only show for non-template-manager users */}
          {user?.role !== "template_manager" && (
            <div className="col-span-12 md:col-span-6">
              <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-gray-700 dark:bg-gray-900 mb-8">
                <div className="border-b border-stroke dark:border-gray-700 px-7 py-4">
                  <h3 className="font-medium text-lg text-gray-900 dark:text-gray-100">
                    Subscription Details
                  </h3>
                </div>
                <div className="p-7">
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-black dark:text-white">
                        Current Plan
                      </span>
                      <span
                        className={`inline-flex items-center justify-center rounded-full py-1 px-3 text-sm font-medium 
                                ${
                                  activePlan?.status === "active"
                                    ? "bg-green-100 text-green-800"
                                    : "bg-red-100 text-red-800"
                                }`}
                      >
                        {activePlan?.status === "active" ? "Active" : "No Plan"}
                      </span>
                    </div>
                    <h4 className="text-xl font-semibold text-black dark:text-white">
                      {activePlan?.subCriptionType || "No Active Plan"}
                    </h4>
                    <p className="text-sm text-body mt-1 dark:text-gray-300">
                      {activePlan
                        ? activePlan.isFreePlan
                          ? "Free plan - No billing"
                          : `$ ${activePlan.price} ${activePlan.duration} billed`
                        : "No active subscription"}
                    </p>
                  </div>

                  {activePlan?.status === "active" && (
                    <>
                      {!activePlan?.isFreePlan && (
                        <>
                          <div className="flex justify-between mb-2">
                            <h5 className="text-sm font-medium text-black dark:text-white">
                              {activePlan?.isCancelled
                                ? "Billing Start Date"
                                : "Billing Start Date"}
                            </h5>
                            <span className="text-sm text-body mt-1 dark:text-gray-300">
                              {activePlan?.isCancelled
                                ? "N/A"
                                : activePlan?.startDate
                                ? new Date(activePlan.startDate).toDateString()
                                : "N/A"}
                            </span>
                          </div>
                          <div className="flex justify-between mb-2">
                            <h5 className="text-sm font-medium text-black dark:text-white">
                              {activePlan?.isCancelled
                                ? "Access Until"
                                : "Next Billing Date"}
                            </h5>
                            <span className="text-sm text-body mt-1 dark:text-gray-300">
                              {activePlan?.isCancelled
                                ? activePlan?.endDate
                                  ? new Date(activePlan.endDate).toDateString()
                                  : "N/A"
                                : activePlan?.endDate &&
                                  activePlan.endDate !== "Never"
                                ? new Date(activePlan.endDate).toDateString()
                                : "You are on free plan"}
                            </span>
                          </div>
                        </>
                      )}

                      {activePlan?.isCancelled && (
                        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                          <div className="flex items-center mb-2">
                            <svg
                              className="w-4 h-4 text-yellow-600 mr-2"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                                clipRule="evenodd"
                              />
                            </svg>
                            <span className="text-sm font-medium text-yellow-800">
                              Subscription Cancelled
                            </span>
                          </div>
                          <p className="text-xs text-yellow-700">
                            Your subscription has been cancelled. You will
                            retain access to all features until{" "}
                            {activePlan?.endDate
                              ? new Date(activePlan.endDate).toDateString()
                              : "the end of your billing period"}
                            .
                            {activePlan?.remainingDays &&
                              activePlan.remainingDays > 0 && (
                                <span className="block mt-1 font-medium">
                                  {activePlan.remainingDays} days remaining
                                </span>
                              )}
                          </p>

                          {/* Display Cancellation Reason */}
                          {activePlan?.userCancellationReason && (
                            <div className="mt-3 pt-3 border-t border-yellow-300">
                              <div className="flex items-start">
                                <svg
                                  className="w-4 h-4 text-yellow-600 mr-2 mt-0.5 flex-shrink-0"
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                                <div>
                                  <p className="text-xs font-medium text-yellow-800">
                                    Cancellation Reason:
                                  </p>
                                  <p className="text-xs text-yellow-700 mt-1 italic">
                                    "{activePlan.userCancellationReason}"
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Display Upgrade Information */}
                      {activePlan?.isUpgraded && activePlan?.upgradeDetails && (
                        <div className="mt-3 pt-3 border-t border-green-300">
                          <div className="flex items-start">
                            <svg
                              className="w-4 h-4 text-green-600 mr-2 mt-0.5 flex-shrink-0"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                clipRule="evenodd"
                              />
                            </svg>
                            <div className="flex-1">
                              <p className="text-xs font-medium text-green-800">
                                Recently Upgraded:
                              </p>
                              <p className="text-xs text-green-700 mt-1">
                                From{" "}
                                {activePlan.upgradeDetails.fromPackage.name} to{" "}
                                {activePlan.upgradeDetails.toPackage.name}
                              </p>
                              <p className="text-xs text-green-600 mt-1">
                                Upgrade cost: $
                                {
                                  activePlan.upgradeDetails.calculation
                                    .upgradeCost
                                }
                              </p>
                              <p className="text-xs text-green-600 mt-1">
                                New billing cycle:{" "}
                                {
                                  activePlan.upgradeDetails.calculation
                                    .totalNewDays
                                }{" "}
                                days
                              </p>

                              {/* Detailed Upgrade Calculation */}
                              <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                                <h4 className="text-xs font-semibold text-green-800 mb-2">
                                  Upgrade Calculation Details:
                                </h4>
                                <div className="space-y-1 text-xs text-green-700">
                                  <div className="flex justify-between">
                                    <span>Previous Plan Used:</span>
                                    <span>
                                      {
                                        activePlan.upgradeDetails.fromPackage
                                          .daysUsed
                                      }{" "}
                                      days
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Remaining Days:</span>
                                    <span>
                                      {
                                        activePlan.upgradeDetails.fromPackage
                                          .remainingDays
                                      }{" "}
                                      days
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Amount Left:</span>
                                    <span>
                                      $
                                      {activePlan.upgradeDetails.fromPackage.amountLeft.toFixed(
                                        2
                                      )}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>New Plan Per Day:</span>
                                    <span>
                                      $
                                      {activePlan.upgradeDetails.toPackage.perDayCost.toFixed(
                                        2
                                      )}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Days Covered by Upgrade:</span>
                                    <span>
                                      {
                                        activePlan.upgradeDetails.calculation
                                          .daysCoveredByUpgrade
                                      }{" "}
                                      days
                                    </span>
                                  </div>
                                  <div className="flex justify-between font-semibold border-t border-green-300 pt-1">
                                    <span>New Billing Cycle:</span>
                                    <span>
                                      {
                                        activePlan.upgradeDetails.calculation
                                          .totalNewDays
                                      }{" "}
                                      days (30 +{" "}
                                      {
                                        activePlan.upgradeDetails.calculation
                                          .daysCoveredByUpgrade
                                      }
                                      )
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {activePlan ? (
                    <>
                      <div className="flex justify-between mb-2">
                        <h5 className="text-sm font-medium text-black dark:text-white">
                          No Of Campaign
                        </h5>
                        <span className="text-sm text-body mt-1 dark:text-gray-300">
                          {activePlan.packageDetails?.noOfCampaign ?? "N/A"}
                        </span>
                      </div>

                      <div className="flex justify-between mb-2">
                        <h5 className="text-sm font-medium text-black dark:text-white">
                          No Of Visitors
                        </h5>
                        <span className="text-sm text-body mt-1 dark:text-gray-300">
                          {activePlan.packageDetails?.noOfVisitors ?? "N/A"}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-700">
                        Your subscription has been cancelled. Free plan limits
                        are exhausted. Please purchase a new plan to continue
                        using the service.
                      </p>
                    </div>
                  )}

                  <div className="flex flex-col gap-2">
                    {activePlan?.status === "active" &&
                    !activePlan?.isCancelled &&
                    !activePlan?.isFreePlan &&
                    activePlan?.price > 0 ? (
                      <>
                        <button
                          onClick={handleUpgradeClick}
                          className="inline-flex items-center justify-center rounded bg-green-600 py-2 px-6 font-medium text-white hover:bg-green-700"
                        >
                          Upgrade Plan
                        </button>
                        <button
                          onClick={() => {
                            // Navigate to pricing page with downgrade context
                            const navigationState = {
                              isDowngrade: true,
                              currentPlan: activePlan?.subCriptionType,
                              currentPrice: activePlan?.price,
                            };
                            console.log("=== ACCOUNT SETTING NAVIGATION ===");
                            console.log("activePlan:", activePlan);
                            console.log(
                              "activePlan?.subCriptionType:",
                              activePlan?.subCriptionType
                            );
                            console.log(
                              "activePlan?.price:",
                              activePlan?.price
                            );
                            console.log("navigationState:", navigationState);
                            console.log(
                              "=== END ACCOUNT SETTING NAVIGATION ==="
                            );
                            navigate("/pricing?action=downgrade", {
                              state: navigationState,
                            });
                          }}
                          className="inline-flex items-center justify-center rounded bg-blue-600 py-2 px-6 font-medium text-white hover:bg-blue-700"
                        >
                          Downgrade Plan
                        </button>
                        <button
                          onClick={handleCancelClick}
                          disabled={loading}
                          className="inline-flex items-center justify-center rounded border border-stroke py-2 px-6 font-medium text-black hover:text-danger hover:border-danger dark:border-strokedark dark:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {loading ? "Cancelling..." : "Cancel Subscription"}
                        </button>
                      </>
                    ) : activePlan?.isFreePlan ? (
                      <button
                        onClick={() => navigate("/pricing")}
                        className="inline-flex items-center justify-center rounded bg-blue-600 py-2 px-6 font-medium text-white hover:bg-blue-700"
                      >
                        Upgrade to Premium
                      </button>
                    ) : (
                      <button
                        onClick={() => navigate("/pricing")}
                        className="inline-flex items-center justify-center rounded bg-blue-600 py-2 px-6 font-medium text-white hover:bg-blue-700"
                      >
                        Purchase Plan
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Plan History Section - Only show for non-template-manager users */}
          {user?.role !== "template_manager" && (
            <div className="col-span-12 md:w-full">
              <div className="rounded-sm border border-stroke dark:border-gray-700 bg-white dark:bg-gray-900 shadow-default mb-8">
                <div className="border-b border-stroke dark:border-gray-700 px-7 py-4">
                  <h3 className="font-medium text-lg text-gray-900 dark:text-gray-100">
                    Plan History
                  </h3>
                </div>
                <div className="p-7">
                  <div className="text-center py-6">
                    <div className="mb-4">
                      <svg
                        className="mx-auto h-12 w-12 text-blue-500"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                      View Your Plan History
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                      See all your subscription plans, upgrades, cancellations,
                      and detailed information in one place.
                    </p>
                    <button
                      onClick={() => navigate("/plan-history")}
                      className="w-1/2 inline-flex items-center justify-center rounded bg-blue-600 py-3 px-6 font-medium text-white hover:bg-blue-700 transition-colors"
                    >
                      <svg
                        className="w-5 h-5 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                        />
                      </svg>
                      Check Plan History
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Beautiful Cancellation Reason Modal */}
          {showModal && (
            <div className="fixed inset-0 flex items-start justify-center backdrop-blur-md bg-white/30 dark:bg-gray-900/30 z-[999999] pt-24 pb-8">
              <div className="bg-white dark:bg-gray-900 p-8 rounded-xl shadow-2xl max-w-lg w-full mx-4 border border-gray-200 dark:border-gray-700 max-h-[calc(100vh-10rem)] overflow-y-auto mt-8 relative">
                {/* Close Button */}
                <button
                  onClick={() => {
                    setShowModal(false);
                    setCancellationReason("");
                    setSelectedReason("");
                  }}
                  className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors"
                  aria-label="Close modal"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>

                {/* Header */}
                <div className="text-center mb-6">
                  <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/20 mb-4">
                    <svg
                      className="h-6 w-6 text-red-600 dark:text-red-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    Cancel Subscription
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    We're sorry to see you go! Help us improve by telling us why
                    you're cancelling.
                  </p>
                </div>

                {/* Cancellation Reason Selection */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Why are you cancelling? (Optional)
                  </label>
                  <div className="space-y-2">
                    {[
                      "Too expensive",
                      "Found a better alternative",
                      "Not using the service enough",
                      "Technical issues",
                      "Missing features I need",
                      "Poor customer support",
                      "Just testing the service",
                      "Other",
                    ].map((reason) => (
                      <label
                        key={reason}
                        className="flex items-center p-3 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                      >
                        <input
                          type="radio"
                          name="cancellationReason"
                          value={reason}
                          checked={selectedReason === reason}
                          onChange={(e) => setSelectedReason(e.target.value)}
                          className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 dark:border-gray-600"
                        />
                        <span className="ml-3 text-sm text-gray-700 dark:text-gray-300">
                          {reason}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Additional Comments */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Additional comments (Optional)
                  </label>
                  <textarea
                    value={cancellationReason}
                    onChange={(e) => setCancellationReason(e.target.value)}
                    placeholder="Tell us more about your experience..."
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 dark:bg-gray-700 dark:text-white resize-none"
                    rows={3}
                  />
                </div>

                {/* Important Notice */}
                <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <div className="flex items-start">
                    <svg
                      className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 mr-3 flex-shrink-0"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <div>
                      <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200">
                        Important Notice
                      </h4>
                      <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                        Your subscription will remain active until the end of
                        your current billing period. You'll retain access to all
                        features until then.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col space-y-3">
                  <button
                    onClick={confirmCancelSubscription}
                    disabled={loading}
                    className="w-full px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  >
                    {loading ? "Cancelling..." : "Yes, Cancel Subscription"}
                  </button>
                  <button
                    onClick={() => {
                      setShowModal(false);
                      navigate("/pricing");
                    }}
                    className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors font-medium"
                  >
                    Change Plan Instead
                  </button>
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setCancellationReason("");
                      setSelectedReason("");
                    }}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors font-medium"
                  >
                    No, Keep Current Plan
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ----- */}

          <div className="col-span-12">
            <div className="w-full rounded-sm border border-stroke dark:border-gray-700 bg-white dark:bg-gray-900 shadow-default">
              <div className="border-b border-stroke dark:border-gray-700 px-7 py-4 flex justify-between items-center">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center mr-3">
                    <svg
                      className="w-8 h-8 text-white"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-medium text-lg text-gray-900 dark:text-gray-100">
                      WhatsApp Business API Configuration
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Configure WhatsApp to send campaign messages
                    </p>
                  </div>
                </div>
                {/* <div className="flex space-x-2">
                  <button
                    onClick={() => navigate("/whatsapp-setup")}
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <svg
                      className="w-4 h-4 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                      />
                    </svg>
                    Guided Setup
                  </button>
                </div> */}
              </div>
              <div className="p-7">
                {/* Integration Options Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  {/* Option 1: Direct WhatsApp Business API */}
                  <div
                    className={`relative p-6 rounded-lg border-2 cursor-pointer transition-all duration-200 hover:shadow-lg ${
                      selectedIntegration === "direct-whatsapp"
                        ? "border-green-500 bg-green-50 dark:bg-green-900/20"
                        : "border-gray-200 dark:border-gray-700 hover:border-green-300 dark:hover:border-green-600"
                    }`}
                    onClick={() => handleIntegrationSelection("direct-whatsapp")}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center">
                        <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-teal-500 rounded-lg flex items-center justify-center mr-4">
                          <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"> <path d="M21 16V8a2 2 0 0 0-1-1.732l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.732l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16zM12 3.1l6 3.43V11l-6 3.43L6 11V6.53L12 3.1z" /> </svg>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 dark:text-white">
                            Advanced Meta WhatsApp API Setup
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Self-managed Meta integration
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {isWhatsAppConfigured && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                            <svg
                              className="w-3 h-3 mr-1"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                clipRule="evenodd"
                              />
                            </svg>
                            Configured
                          </span>
                        )}
                        <svg
                          className={`w-5 h-5 text-gray-400 transition-transform ${
                            selectedIntegration === "direct-whatsapp"
                              ? "rotate-180"
                              : ""
                          }`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 9l-7 7-7-7"
                          />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Option 2: Multi-Tenant WhatsApp (SaaS) */}
                  <div
                    className={`relative p-6 rounded-lg border-2 cursor-pointer transition-all duration-200 hover:shadow-lg ${
                      selectedIntegration === "multitenant-saas"
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                        : "border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600"
                    }`}
                    onClick={() => handleIntegrationSelection("multitenant-saas")}
                  >
                    {/* Recommended pill (only for multitenant card) */}
                    <div className="absolute top-0 right-1">
                      <button
                        type="button"
                        className="inline-flex items-center px-2 py-0 p-1 bg-red-600 text-white text-xs font-medium rounded-sm
                         shadow-sm hover:bg-red-700 focus:outline-none"
                        aria-label="Recommended"
                      >
                        Recommended
                      </button>
                    </div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center">
                        <div className="w-12 h-12 bg-gradient-to-r from-[#1877f2] to-[#0f5bd8] rounded-lg flex items-center justify-center mr-4">
                          <svg
                            className="w-6 h-6 text-white"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                          >
                            <path d="M22 12c0-5.522-4.477-10-10-10S2 6.478 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.99H7.898v-2.888h2.54V9.845c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562v1.875h2.773l-.443 2.888h-2.33v6.99C18.343 21.128 22 16.991 22 12z" />
                          </svg>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 dark:text-white">
                           One-Tap WhatsApp Connect

                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Instant WhatsApp connection 
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {isMultiTenantConfigured && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                            <svg
                              className="w-3 h-3 mr-1"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                clipRule="evenodd"
                              />
                            </svg>
                            Configured
                          </span>
                        )}
                        <svg
                          className={`w-5 h-5 text-gray-400 transition-transform ${
                            selectedIntegration === "multitenant-saas"
                              ? "rotate-180"
                              : ""
                          }`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 9l-7 7-7-7"
                          />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Direct WhatsApp Configuration Panel card */}
                {selectedIntegration === "direct-whatsapp" && (
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                    <div className="flex items-center mb-6">
                      <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-teal-500 rounded-lg flex items-center justify-center mr-3">
                        <svg
                          className="w-4 h-4 text-white"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path d="M21 16V8a2 2 0 0 0-1-1.732l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.732l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16zM12 3.1l6 3.43V11l-6 3.43L6 11V6.53L12 3.1z" />
                        </svg>
                      </div>
                      <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Use your existing Meta configuration to link WhatsApp with URLPT
                      </h4>
                    </div>

                    <div className="p-7">
                      {!isWhatsAppConfigured ? (
                        /* Setup Required State */
                        <>
                          {/* Info Banner */}
                          <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                            <div className="flex items-start">
                              <svg
                                className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 mr-3 flex-shrink-0"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              <div className="flex-1">
                                <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200">
                                  Setup Required
                                </h4>
                                <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                                  You need a Meta WhatsApp Business Account to
                                  use this feature.
                                  <button
                                    onClick={() =>
                                      setShowWhatsAppGuide(!showWhatsAppGuide)
                                    }
                                    className="underline ml-1 font-medium hover:text-blue-900"
                                  >
                                    {showWhatsAppGuide ? "Hide" : "View"} setup
                                    guide
                                  </button>
                                </p>
                              </div>
                            </div>
                          </div>
                        </>
                      ) : (
                        /* Configured State - Show Detailed Information */
                        <>
                          {/* Success Status */}
                          <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                            <div className="flex items-start">
                              <svg
                                className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5 mr-3 flex-shrink-0"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              <div className="flex-1">
                                <h4 className="text-sm font-medium text-green-800 dark:text-green-200">
                                  WhatsApp Successfully Configured
                                </h4>
                                <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                                  Your WhatsApp Business API is connected and
                                  ready to send campaign messages.
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* WhatsApp Details Grid */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            {/* Phone Number Details */}
                            <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                              <div className="flex items-center mb-3">
                                <svg
                                  className="h-5 w-5 text-green-600 dark:text-green-400 mr-2"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                                  />
                                </svg>
                                <h5 className="font-medium text-gray-900 dark:text-white">
                                  Phone Number
                                </h5>
                              </div>
                              <div className="space-y-2">
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600 dark:text-gray-400">
                                    Display Number:
                                  </span>
                                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                                    {loadingWhatsappDetails
                                      ? "Loading..."
                                      : whatsappDetails?.displayPhoneNumber ||
                                        "Not available"}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600 dark:text-gray-400">
                                    Verified Name:
                                  </span>
                                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                                    {loadingWhatsappDetails
                                      ? "Loading..."
                                      : whatsappDetails?.verifiedName ||
                                        "Not available"}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600 dark:text-gray-400">
                                    Status:
                                  </span>
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                                    <svg
                                      className="w-3 h-3 mr-1"
                                      fill="currentColor"
                                      viewBox="0 0 20 20"
                                    >
                                      <path
                                        fillRule="evenodd"
                                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                        clipRule="evenodd"
                                      />
                                    </svg>
                                    Connected
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Business Details */}
                            <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                              <div className="flex items-center mb-3">
                                <svg
                                  className="h-5 w-5 text-blue-600 dark:text-blue-400 mr-2"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                                  />
                                </svg>
                                <h5 className="font-medium text-gray-900 dark:text-white">
                                  Business Account
                                </h5>
                              </div>
                              <div className="space-y-2">
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600 dark:text-gray-400">
                                    Business Name:
                                  </span>
                                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                                    {loadingWhatsappDetails
                                      ? "Loading..."
                                      : whatsappDetails?.businessName ||
                                        "Not available"}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600 dark:text-gray-400">
                                    Account ID:
                                  </span>
                                  <span className="text-sm font-mono text-gray-900 dark:text-white">
                                    {loadingWhatsappDetails
                                      ? "Loading..."
                                      : whatsappConfig.businessAccountId ||
                                        "Not configured"}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600 dark:text-gray-400">
                                    Phone Number ID:
                                  </span>
                                  <span className="text-sm font-mono text-gray-900 dark:text-white">
                                    {loadingWhatsappDetails
                                      ? "Loading..."
                                      : whatsappConfig.phoneNumberId ||
                                        "Not configured"}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Templates Section */}
                          <div className="mb-6">
                            <div className="flex items-center justify-between mb-4">
                              <h5 className="font-medium text-gray-900 dark:text-white flex items-center">
                                <svg
                                  className="h-5 w-5 text-purple-600 dark:text-purple-400 mr-2"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                  />
                                </svg>
                                Message Templates
                              </h5>
                              <button
                                onClick={fetchWhatsAppDetails}
                                disabled={loadingWhatsappDetails}
                                className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {loadingWhatsappDetails
                                  ? "Refreshing..."
                                  : "Refresh Templates"}
                              </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {/* Default Templates */}
                              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                                <h6 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
                                  Default Templates
                                </h6>
                                {loadingWhatsappDetails ? (
                                  <div className="text-center py-2">
                                    <p className="text-sm text-blue-600 dark:text-blue-400">
                                      Loading templates...
                                    </p>
                                  </div>
                                ) : whatsappTemplates.filter(
                                    (t) => t.status !== "APPROVED"
                                  ).length > 0 ? (
                                  <div className="space-y-2">
                                    {whatsappTemplates
                                      .filter((t) => t.status !== "APPROVED")
                                      .slice(0, 3)
                                      .map((template, index) => (
                                        <div
                                          key={index}
                                          className="border border-blue-200 dark:border-blue-700 rounded-lg p-3 bg-white dark:bg-gray-900"
                                        >
                                          <div
                                            className="flex items-center justify-between cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900/10 rounded p-2 -m-2"
                                            onClick={() =>
                                              toggleTemplateExpansion(
                                                template.id || template.name
                                              )
                                            }
                                          >
                                            <div className="flex items-center space-x-2">
                                              <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                                                {template.name}
                                              </span>
                                              <span className="text-xs text-blue-600 dark:text-blue-400">
                                                ({template.category})
                                              </span>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                                                {template.status}
                                              </span>
                                              <svg
                                                className={`w-4 h-4 text-blue-600 dark:text-blue-400 transition-transform ${
                                                  expandedTemplate ===
                                                  (template.id || template.name)
                                                    ? "rotate-180"
                                                    : ""
                                                }`}
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                              >
                                                <path
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                  strokeWidth={2}
                                                  d="M19 9l-7 7-7-7"
                                                />
                                              </svg>
                                            </div>
                                          </div>

                                          {/* Expanded Template Details */}
                                          {expandedTemplate ===
                                            (template.id || template.name) && (
                                            <div className="mt-3 pt-3 border-t border-blue-200 dark:border-blue-700">
                                              <div className="space-y-3">
                                                {/* Template Info */}
                                                <div className="grid grid-cols-2 gap-4 text-xs">
                                                  <div>
                                                    <span className="font-medium text-blue-800 dark:text-blue-200">
                                                      Language:
                                                    </span>
                                                    <span className="ml-2 text-blue-700 dark:text-blue-300">
                                                      {template.language ||
                                                        "en"}
                                                    </span>
                                                  </div>
                                                  <div>
                                                    <span className="font-medium text-blue-800 dark:text-blue-200">
                                                      Category:
                                                    </span>
                                                    <span className="ml-2 text-blue-700 dark:text-blue-300">
                                                      {template.category ||
                                                        "N/A"}
                                                    </span>
                                                  </div>
                                                  <div>
                                                    <span className="font-medium text-blue-800 dark:text-blue-200">
                                                      Sub Category:
                                                    </span>
                                                    <span className="ml-2 text-blue-700 dark:text-blue-300">
                                                      {template.sub_category ||
                                                        "N/A"}
                                                    </span>
                                                  </div>
                                                  <div>
                                                    <span className="font-medium text-blue-800 dark:text-blue-200">
                                                      Format:
                                                    </span>
                                                    <span className="ml-2 text-blue-700 dark:text-blue-300">
                                                      {template.parameter_format ||
                                                        "N/A"}
                                                    </span>
                                                  </div>
                                                </div>

                                                {/* Template Components */}
                                                {template.components &&
                                                  template.components.length >
                                                    0 && (
                                                    <div>
                                                      <h6 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
                                                        Template Components:
                                                      </h6>
                                                      <div className="space-y-2">
                                                        {template.components.map(
                                                          (
                                                            component: any,
                                                            compIndex: number
                                                          ) => (
                                                            <div
                                                              key={compIndex}
                                                              className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-700"
                                                            >
                                                              <div className="flex items-center justify-between mb-2">
                                                                <span className="text-xs font-medium text-blue-800 dark:text-blue-200 uppercase tracking-wide">
                                                                  {
                                                                    component.type
                                                                  }
                                                                </span>
                                                                {component.format && (
                                                                  <span className="text-xs text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-800 px-2 py-1 rounded">
                                                                    {
                                                                      component.format
                                                                    }
                                                                  </span>
                                                                )}
                                                              </div>

                                                              {component.text && (
                                                                <div className="text-sm text-blue-700 dark:text-blue-300 whitespace-pre-wrap">
                                                                  {
                                                                    component.text
                                                                  }
                                                                </div>
                                                              )}

                                                              {component.buttons &&
                                                                component
                                                                  .buttons
                                                                  .length >
                                                                  0 && (
                                                                  <div className="mt-2">
                                                                    <div className="text-xs font-medium text-blue-800 dark:text-blue-200 mb-1">
                                                                      Buttons:
                                                                    </div>
                                                                    <div className="space-y-1">
                                                                      {component.buttons.map(
                                                                        (
                                                                          button: any,
                                                                          btnIndex: number
                                                                        ) => (
                                                                          <div
                                                                            key={
                                                                              btnIndex
                                                                            }
                                                                            className="flex items-center space-x-2 text-xs"
                                                                          >
                                                                            <span className="text-blue-600 dark:text-blue-400">
                                                                              •
                                                                            </span>
                                                                            <span className="text-blue-700 dark:text-blue-300">
                                                                              {
                                                                                button.text
                                                                              }
                                                                            </span>
                                                                            <span className="text-blue-600 dark:text-blue-400">
                                                                              (
                                                                              {
                                                                                button.type
                                                                              }
                                                                              )
                                                                            </span>
                                                                            {button.url && (
                                                                              <span className="text-blue-500 dark:text-blue-500">
                                                                                →{" "}
                                                                                {
                                                                                  button.url
                                                                                }
                                                                              </span>
                                                                            )}
                                                                          </div>
                                                                        )
                                                                      )}
                                                                    </div>
                                                                  </div>
                                                                )}
                                                            </div>
                                                          )
                                                        )}
                                                      </div>
                                                    </div>
                                                  )}
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      ))}
                                  </div>
                                ) : (
                                  <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                      <span className="text-sm text-blue-700 dark:text-blue-300">
                                        hello_world
                                      </span>
                                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                                        Available
                                      </span>
                                    </div>
                                    <p className="text-xs text-blue-600 dark:text-blue-400">
                                      Simple greeting template for testing
                                    </p>
                                  </div>
                                )}
                              </div>

                              {/* Approved Templates */}
                              <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
                                <h6 className="font-medium text-green-800 dark:text-green-200 mb-2">
                                  Approved Templates
                                </h6>
                                {loadingWhatsappDetails ? (
                                  <div className="text-center py-2">
                                    <p className="text-sm text-green-600 dark:text-green-400">
                                      Loading templates...
                                    </p>
                                  </div>
                                ) : whatsappTemplates.filter(
                                    (t) => t.status === "APPROVED"
                                  ).length > 0 ? (
                                  <div className="space-y-2">
                                    {whatsappTemplates
                                      .filter((t) => t.status === "APPROVED")
                                      .slice(0, 3)
                                      .map((template, index) => (
                                        <div
                                          key={index}
                                          className="border border-green-200 dark:border-green-700 rounded-lg p-3 bg-white dark:bg-gray-900"
                                        >
                                          <div
                                            className="flex items-center justify-between cursor-pointer hover:bg-green-50 dark:hover:bg-green-900/10 rounded p-2 -m-2"
                                            onClick={() =>
                                              toggleTemplateExpansion(
                                                template.id || template.name
                                              )
                                            }
                                          >
                                            <div className="flex items-center space-x-2">
                                              <span className="text-sm font-medium text-green-700 dark:text-green-300">
                                                {template.name}
                                              </span>
                                              <span className="text-xs text-green-600 dark:text-green-400">
                                                ({template.category})
                                              </span>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                                                Approved
                                              </span>
                                              <svg
                                                className={`w-4 h-4 text-green-600 dark:text-green-400 transition-transform ${
                                                  expandedTemplate ===
                                                  (template.id || template.name)
                                                    ? "rotate-180"
                                                    : ""
                                                }`}
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                              >
                                                <path
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                  strokeWidth={2}
                                                  d="M19 9l-7 7-7-7"
                                                />
                                              </svg>
                                            </div>
                                          </div>

                                          {/* Expanded Template Details */}
                                          {expandedTemplate ===
                                            (template.id || template.name) && (
                                            <div className="mt-3 pt-3 border-t border-green-200 dark:border-green-700">
                                              <div className="space-y-3">
                                                {/* Template Info */}
                                                <div className="grid grid-cols-2 gap-4 text-xs">
                                                  <div>
                                                    <span className="font-medium text-green-800 dark:text-green-200">
                                                      Language:
                                                    </span>
                                                    <span className="ml-2 text-green-700 dark:text-green-300">
                                                      {template.language ||
                                                        "en"}
                                                    </span>
                                                  </div>
                                                  <div>
                                                    <span className="font-medium text-green-800 dark:text-green-200">
                                                      Category:
                                                    </span>
                                                    <span className="ml-2 text-green-700 dark:text-green-300">
                                                      {template.category ||
                                                        "N/A"}
                                                    </span>
                                                  </div>
                                                  <div>
                                                    <span className="font-medium text-green-800 dark:text-green-200">
                                                      Sub Category:
                                                    </span>
                                                    <span className="ml-2 text-green-700 dark:text-green-300">
                                                      {template.sub_category ||
                                                        "N/A"}
                                                    </span>
                                                  </div>
                                                  <div>
                                                    <span className="font-medium text-green-800 dark:text-green-200">
                                                      Format:
                                                    </span>
                                                    <span className="ml-2 text-green-700 dark:text-green-300">
                                                      {template.parameter_format ||
                                                        "N/A"}
                                                    </span>
                                                  </div>
                                                </div>

                                                {/* Template Components */}
                                                {template.components &&
                                                  template.components.length >
                                                    0 && (
                                                    <div>
                                                      <h6 className="font-medium text-green-800 dark:text-green-200 mb-2">
                                                        Template Components:
                                                      </h6>
                                                      <div className="space-y-2">
                                                        {template.components.map(
                                                          (
                                                            component: any,
                                                            compIndex: number
                                                          ) => (
                                                            <div
                                                              key={compIndex}
                                                              className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg border border-green-200 dark:border-green-700"
                                                            >
                                                              <div className="flex items-center justify-between mb-2">
                                                                <span className="text-xs font-medium text-green-800 dark:text-green-200 uppercase tracking-wide">
                                                                  {
                                                                    component.type
                                                                  }
                                                                </span>
                                                                {component.format && (
                                                                  <span className="text-xs text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-800 px-2 py-1 rounded">
                                                                    {
                                                                      component.format
                                                                    }
                                                                  </span>
                                                                )}
                                                              </div>

                                                              {component.text && (
                                                                <div className="text-sm text-green-700 dark:text-green-300 whitespace-pre-wrap">
                                                                  {
                                                                    component.text
                                                                  }
                                                                </div>
                                                              )}

                                                              {component.buttons &&
                                                                component
                                                                  .buttons
                                                                  .length >
                                                                  0 && (
                                                                  <div className="mt-2">
                                                                    <div className="text-xs font-medium text-green-800 dark:text-green-200 mb-1">
                                                                      Buttons:
                                                                    </div>
                                                                    <div className="space-y-1">
                                                                      {component.buttons.map(
                                                                        (
                                                                          button: any,
                                                                          btnIndex: number
                                                                        ) => (
                                                                          <div
                                                                            key={
                                                                              btnIndex
                                                                            }
                                                                            className="flex items-center space-x-2 text-xs"
                                                                          >
                                                                            <span className="text-green-600 dark:text-green-400">
                                                                              •
                                                                            </span>
                                                                            <span className="text-green-700 dark:text-green-300">
                                                                              {
                                                                                button.text
                                                                              }
                                                                            </span>
                                                                            <span className="text-green-600 dark:text-green-400">
                                                                              (
                                                                              {
                                                                                button.type
                                                                              }
                                                                              )
                                                                            </span>
                                                                            {button.url && (
                                                                              <span className="text-green-500 dark:text-green-500">
                                                                                →{" "}
                                                                                {
                                                                                  button.url
                                                                                }
                                                                              </span>
                                                                            )}
                                                                          </div>
                                                                        )
                                                                      )}
                                                                    </div>
                                                                  </div>
                                                                )}
                                                            </div>
                                                          )
                                                        )}
                                                      </div>
                                                    </div>
                                                  )}
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      ))}
                                  </div>
                                ) : (
                                  <div className="text-center py-2">
                                    <p className="text-sm text-green-700 dark:text-green-300">
                                      No custom templates approved yet
                                    </p>
                                    <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                                      Submit templates for approval in Meta
                                      Business Manager
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Testing Information */}
                          <div className="mb-6">
                            <h5 className="font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                              <svg
                                className="h-5 w-5 text-orange-600 dark:text-orange-400 mr-2"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                                />
                              </svg>
                              Testing Information
                            </h5>
                            <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg border border-orange-200 dark:border-orange-800">
                              <div className="space-y-3">
                                <div>
                                  <h6 className="font-medium text-orange-800 dark:text-orange-200 mb-2">
                                    Test Phone Numbers
                                  </h6>
                                  {loadingWhatsappDetails ? (
                                    <div className="text-center py-2">
                                      <p className="text-sm text-orange-600 dark:text-orange-400">
                                        Loading test numbers...
                                      </p>
                                    </div>
                                  ) : whatsappRecipients.length > 0 ? (
                                    <div className="space-y-1">
                                      {whatsappRecipients
                                        .slice(0, 3)
                                        .map((recipient, index) => (
                                          <div
                                            key={index}
                                            className="flex items-center justify-between"
                                          >
                                            <span className="text-sm text-orange-700 dark:text-orange-300">
                                              {recipient.phone_number}
                                            </span>
                                            <span className="text-xs text-orange-600 dark:text-orange-400">
                                              {recipient.name || "Test Number"}
                                            </span>
                                          </div>
                                        ))}
                                    </div>
                                  ) : (
                                    <div className="space-y-1">
                                      {/* Show actual phone numbers from WhatsApp config */}
                                      {whatsappDetails?.phoneNumbers?.map(
                                        (phoneNumber: any, index: number) => (
                                          <div
                                            key={index}
                                            className="flex items-center justify-between"
                                          >
                                            <span className="text-sm text-orange-700 dark:text-orange-300">
                                              {phoneNumber.display_phone_number}
                                            </span>
                                            <span className="text-xs text-orange-600 dark:text-orange-400">
                                              {phoneNumber.is_test_number
                                                ? "Meta Test Number"
                                                : "Your Number"}
                                            </span>
                                          </div>
                                        )
                                      ) || (
                                        <>
                                          <div className="flex items-center justify-between">
                                            <span className="text-sm text-orange-700 dark:text-orange-300">
                                              {whatsappDetails?.displayPhoneNumber ||
                                                "Not available"}
                                            </span>
                                            <span className="text-xs text-orange-600 dark:text-orange-400">
                                              WhatsApp Number
                                            </span>
                                          </div>
                                          {/* Show test numbers from recipients if available */}
                                          {whatsappRecipients.length > 0 && (
                                            <>
                                              {whatsappRecipients
                                                .slice(0, 2)
                                                .map(
                                                  (
                                                    recipient: any,
                                                    index: number
                                                  ) => (
                                                    <div
                                                      key={`recipient-${index}`}
                                                      className="flex items-center justify-between"
                                                    >
                                                      <span className="text-sm text-orange-700 dark:text-orange-300">
                                                        {recipient.phone_number}
                                                      </span>
                                                      <span className="text-xs text-orange-600 dark:text-orange-400">
                                                        {recipient.name ||
                                                          "Test Number"}
                                                      </span>
                                                    </div>
                                                  )
                                                )}
                                            </>
                                          )}
                                        </>
                                      )}
                                    </div>
                                  )}
                                </div>
                                <div className="text-xs text-orange-600 dark:text-orange-400">
                                  💡 Use these numbers to test your WhatsApp
                                  campaigns before going live
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Send Test Message Section - For App Review */}
                          <div className="mb-6">
                            <h5 className="font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                              <svg
                                className="h-5 w-5 text-green-600 dark:text-green-400 mr-2"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
                                />
                              </svg>
                              Send Test Message (For App Review)
                            </h5>
                            <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-lg border border-green-200 dark:border-green-800">
                              <div className="space-y-4">
                                {/* Info Banner */}
                                <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-800">
                                  <p className="text-sm text-blue-800 dark:text-blue-200">
                                    💡 <strong>For App Review:</strong> Use this feature to send test WhatsApp messages. 
                                    Select a template and enter a phone number to send a message for video demonstration purposes.
                                  </p>
                                </div>

                                {/* Template Selection */}
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Select Template <span className="text-red-500">*</span>
                                  </label>
                                  <select
                                    value={selectedTestTemplate}
                                    onChange={(e) => setSelectedTestTemplate(e.target.value)}
                                    className="w-full rounded border border-stroke bg-gray px-4 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                                  >
                                    <option value="">-- Select a template --</option>
                                    {/* Default Templates */}
                                    {whatsappTemplates
                                      .filter((t) => t.status !== "APPROVED")
                                      .map((template, index) => (
                                        <option key={`default-${index}`} value={template.name}>
                                          {template.name} ({template.category}) - Default
                                        </option>
                                      ))}
                                    {/* Approved Templates */}
                                    {whatsappTemplates
                                      .filter((t) => t.status === "APPROVED")
                                      .map((template, index) => (
                                        <option key={`approved-${index}`} value={template.name}>
                                          {template.name} ({template.category}) - Approved
                                        </option>
                                      ))}
                                    {/* Fallback if no templates */}
                                    {whatsappTemplates.length === 0 && (
                                      <option value="hello_world">hello_world (Default Meta Template)</option>
                                    )}
                                  </select>
                                  <p className="text-xs text-gray-500 mt-1">
                                    Choose from your available templates (default and approved)
                                  </p>
                                </div>

                                {/* Template Details Preview */}
                                {selectedTestTemplate && (() => {
                                  const selectedTemplate = whatsappTemplates.find(
                                    (t) => t.name === selectedTestTemplate
                                  );
                                  
                                  if (!selectedTemplate) {
                                    // Fallback for hello_world or templates not in list
                                    return (
                                      <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                                        <div className="flex items-center justify-between mb-2">
                                          <h6 className="font-medium text-gray-900 dark:text-white">
                                            Template: {selectedTestTemplate}
                                          </h6>
                                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                                            Default Template
                                          </span>
                                        </div>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                          This is a default Meta template. Full details will be shown when the message is sent.
                                        </p>
                                      </div>
                                    );
                                  }

                                  return (
                                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                                      <div className="flex items-center justify-between mb-3">
                                        <h6 className="font-medium text-gray-900 dark:text-white">
                                          Template Preview: {selectedTemplate.name}
                                        </h6>
                                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                          selectedTemplate.status === "APPROVED"
                                            ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
                                            : "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400"
                                        }`}>
                                          {selectedTemplate.status || "Default"}
                                        </span>
                                      </div>

                                      {/* Template Info */}
                                      <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                                        <div>
                                          <span className="font-medium text-gray-700 dark:text-gray-300">Category:</span>
                                          <span className="ml-2 text-gray-600 dark:text-gray-400">
                                            {selectedTemplate.category || "N/A"}
                                          </span>
                                        </div>
                                        <div>
                                          <span className="font-medium text-gray-700 dark:text-gray-300">Language:</span>
                                          <span className="ml-2 text-gray-600 dark:text-gray-400">
                                            {selectedTemplate.language || "en"}
                                          </span>
                                        </div>
                                        {selectedTemplate.sub_category && (
                                          <div>
                                            <span className="font-medium text-gray-700 dark:text-gray-300">Sub Category:</span>
                                            <span className="ml-2 text-gray-600 dark:text-gray-400">
                                              {selectedTemplate.sub_category}
                                            </span>
                                          </div>
                                        )}
                                        {selectedTemplate.parameter_format && (
                                          <div>
                                            <span className="font-medium text-gray-700 dark:text-gray-300">Format:</span>
                                            <span className="ml-2 text-gray-600 dark:text-gray-400">
                                              {selectedTemplate.parameter_format}
                                            </span>
                                          </div>
                                        )}
                                      </div>

                                      {/* Template Components */}
                                      {selectedTemplate.components && selectedTemplate.components.length > 0 && (
                                        <div className="space-y-3">
                                          <h6 className="font-medium text-gray-800 dark:text-gray-200 text-sm mb-2">
                                            Template Components:
                                          </h6>
                                          {selectedTemplate.components.map((component: any, compIndex: number) => (
                                            <div
                                              key={compIndex}
                                              className="bg-white dark:bg-gray-900 p-3 rounded-lg border border-gray-200 dark:border-gray-700"
                                            >
                                              <div className="flex items-center justify-between mb-2">
                                                <span className="text-xs font-medium text-gray-800 dark:text-gray-200 uppercase tracking-wide">
                                                  {component.type}
                                                </span>
                                                {component.format && (
                                                  <span className="text-xs text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                                                    {component.format}
                                                  </span>
                                                )}
                                              </div>

                                              {component.text && (
                                                <div className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap mt-2 p-2 bg-gray-50 dark:bg-gray-800 rounded">
                                                  {component.text}
                                                </div>
                                              )}

                                              {component.buttons && component.buttons.length > 0 && (
                                                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                                                  <div className="text-xs font-medium text-gray-800 dark:text-gray-200 mb-2">
                                                    Buttons:
                                                  </div>
                                                  <div className="space-y-1">
                                                    {component.buttons.map((button: any, btnIndex: number) => (
                                                      <div
                                                        key={btnIndex}
                                                        className="flex items-center space-x-2 text-xs"
                                                      >
                                                        <span className="text-gray-600 dark:text-gray-400">•</span>
                                                        <span className="text-gray-700 dark:text-gray-300">
                                                          {button.text}
                                                        </span>
                                                        <span className="text-gray-500 dark:text-gray-500">
                                                          ({button.type})
                                                        </span>
                                                        {button.url && (
                                                          <span className="text-blue-500 dark:text-blue-400">
                                                            → {button.url}
                                                          </span>
                                                        )}
                                                      </div>
                                                    ))}
                                                  </div>
                                                </div>
                                              )}

                                              {component.example && (
                                                <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                                                  <div className="text-xs font-medium text-gray-800 dark:text-gray-200 mb-1">
                                                    Example:
                                                  </div>
                                                  <div className="text-xs text-gray-600 dark:text-gray-400">
                                                    {JSON.stringify(component.example, null, 2)}
                                                  </div>
                                                </div>
                                              )}
                                            </div>
                                          ))}
                                        </div>
                                      )}

                                      {(!selectedTemplate.components || selectedTemplate.components.length === 0) && (
                                        <p className="text-sm text-gray-500 dark:text-gray-400 italic">
                                          No component details available for this template.
                                        </p>
                                      )}
                                    </div>
                                  );
                                })()}

                                {/* Phone Number Input */}
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Phone Number <span className="text-red-500">*</span>
                                  </label>
                                  <input
                                    type="tel"
                                    value={testPhoneNumber}
                                    onChange={(e) => setTestPhoneNumber(e.target.value)}
                                    placeholder="e.g., 919876543210 (with country code, no +)"
                                    className="w-full rounded border border-stroke bg-gray px-4 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                                  />
                                  <p className="text-xs text-gray-500 mt-1">
                                    Enter phone number with country code (e.g., 919876543210 for India)
                                  </p>
                                </div>

                                {/* Send Button */}
                                <div className="flex gap-3">
                                  <button
                                    onClick={async () => {
                                      if (!selectedTestTemplate) {
                                        toast.error("Please select a template");
                                        return;
                                      }
                                      if (!testPhoneNumber) {
                                        toast.error("Please enter a phone number");
                                        return;
                                      }

                                      setSendingTestMessage(true);
                                      try {
                                        const response: any = await apiCall.post(
                                          "/auth/whatsapp/send-test-message",
                                          {
                                            phoneNumber: testPhoneNumber,
                                            templateName: selectedTestTemplate,
                                            templateLanguage: whatsappTemplates.find(
                                              (t) => t.name === selectedTestTemplate
                                            )?.language || "en_US"
                                          }
                                        );

                                        if (response.success) {
                                          toast.success(
                                            `WhatsApp message sent successfully! Message ID: ${response.messageId}`
                                          );
                                          setTestPhoneNumber("");
                                          setSelectedTestTemplate("");
                                        } else {
                                          toast.error(response.message || "Failed to send message");
                                        }
                                      } catch (error: any) {
                                        console.error("Error sending test message:", error);
                                        toast.error(
                                          error.response?.data?.message ||
                                            error.message ||
                                            "Failed to send WhatsApp message"
                                        );
                                      } finally {
                                        setSendingTestMessage(false);
                                      }
                                    }}
                                    disabled={sendingTestMessage || !selectedTestTemplate || !testPhoneNumber}
                                    className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                  >
                                    {sendingTestMessage ? (
                                      <>
                                        <svg
                                          className="animate-spin h-5 w-5 text-white"
                                          xmlns="http://www.w3.org/2000/svg"
                                          fill="none"
                                          viewBox="0 0 24 24"
                                        >
                                          <circle
                                            className="opacity-25"
                                            cx="12"
                                            cy="12"
                                            r="10"
                                            stroke="currentColor"
                                            strokeWidth="4"
                                          ></circle>
                                          <path
                                            className="opacity-75"
                                            fill="currentColor"
                                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                          ></path>
                                        </svg>
                                        Sending...
                                      </>
                                    ) : (
                                      <>
                                        <svg
                                          className="w-5 h-5"
                                          fill="none"
                                          stroke="currentColor"
                                          viewBox="0 0 24 24"
                                        >
                                          <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                                          />
                                        </svg>
                                        Send Message
                                      </>
                                    )}
                                  </button>
                                  <button
                                    onClick={() => setShowCurlCommand(!showCurlCommand)}
                                    className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 font-medium flex items-center gap-2"
                                  >
                                    <svg
                                      className="w-5 h-5"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                                      />
                                    </svg>
                                    {showCurlCommand ? "Hide" : "Show"} cURL
                                  </button>
                                </div>

                                {/* cURL Command Display */}
                                {showCurlCommand && (
                                  <div className="bg-gray-900 dark:bg-gray-800 p-4 rounded-lg border border-gray-700">
                                    <div className="flex items-center justify-between mb-2">
                                      <h6 className="text-sm font-medium text-gray-300">cURL Command</h6>
                                      <button
                                        onClick={() => {
                                          const curlCommand = `curl -X POST 'https://urlpt-api.onrender.comE_BACKEND_URL}/api/auth/whatsapp/send-test-message' \\
  -H 'Authorization: Bearer YOUR_TOKEN' \\
  -H 'Content-Type: application/json' \\
  -d '{
    "phoneNumber": "${testPhoneNumber || "919876543210"}",
    "templateName": "${selectedTestTemplate || "hello_world"}",
    "templateLanguage": "en_US"
  }'`;
                                          navigator.clipboard.writeText(curlCommand);
                                          toast.success("cURL command copied to clipboard!");
                                        }}
                                        className="text-xs text-blue-400 hover:text-blue-300"
                                      >
                                        Copy
                                      </button>
                                    </div>
                                    <pre className="text-xs text-green-400 overflow-x-auto">
                                      <code>{`curl -X POST 'https://urlpt-api.onrender.comE_BACKEND_URL}/api/auth/whatsapp/send-test-message' \\
  -H 'Authorization: Bearer YOUR_TOKEN' \\
  -H 'Content-Type: application/json' \\
  -d '{
    "phoneNumber": "${testPhoneNumber || "919876543210"}",
    "templateName": "${selectedTestTemplate || "hello_world"}",
    "templateLanguage": "en_US"
  }'`}</code>
                                    </pre>
                                    <p className="text-xs text-gray-400 mt-2">
                                      Replace YOUR_TOKEN with your actual authentication token
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Template & Phone Number Management */}
                          <div className="space-y-6 mt-6">
                            {/* Action Buttons */}
                            <div className="flex gap-3">
                              <button
                                onClick={() =>
                                  setShowTemplateCreator(!showTemplateCreator)
                                }
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                              >
                                {showTemplateCreator
                                  ? "Hide"
                                  : "Create Template"}
                              </button>
                              <button
                                onClick={() =>
                                  setShowTemplateManager(!showTemplateManager)
                                }
                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
                              >
                                {showTemplateManager
                                  ? "Hide"
                                  : "Manage Templates"}
                              </button>
                              <button
                                onClick={() =>
                                  setShowPhoneNumberManager(
                                    !showPhoneNumberManager
                                  )
                                }
                                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium"
                              >
                                {showPhoneNumberManager
                                  ? "Hide"
                                  : "Add Phone Number"}
                              </button>
                            </div>

                            {/* Template Creator */}
                            {showTemplateCreator && (
                              <TemplateCreator
                                onSuccess={() => {
                                  setShowTemplateCreator(false);
                                  fetchWhatsAppDetails();
                                }}
                                onClose={() => setShowTemplateCreator(false)}
                              />
                            )}

                            {/* Template Manager */}
                            {showTemplateManager && (
                              <TemplateManager
                                onRefresh={() => fetchWhatsAppDetails()}
                              />
                            )}

                            {/* Phone Number Manager */}
                            {showPhoneNumberManager && (
                              <PhoneNumberManager
                                onSuccess={() => {
                                  setShowPhoneNumberManager(false);
                                  fetchWhatsAppDetails();
                                }}
                              />
                            )}
                          </div>
                        </>
                      )}

                      {/* Setup Guide */}
                      {showWhatsAppGuide && (
                        <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg">
                          <h4 className="font-medium text-black dark:text-white mb-3">
                            How to Get Your WhatsApp Credentials:
                          </h4>
                          <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700 dark:text-gray-300">
                            <li>
                              Go to{" "}
                              <a
                                href="https://developers.facebook.com/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:underline"
                              >
                                Meta for Developers
                              </a>
                            </li>
                            <li>Create or select your WhatsApp Business App</li>
                            <li>Navigate to WhatsApp → Getting Started</li>
                            <li>
                              Find your <strong>Phone Number ID</strong> in the
                              "From" field
                            </li>
                            <li>
                              Generate a permanent <strong>Access Token</strong>{" "}
                              under "Temporary access token"
                            </li>
                            <li>
                              (Optional) Find your{" "}
                              <strong>Business Account ID</strong> (WABA ID) in
                              Settings
                            </li>
                          </ol>
                        </div>
                      )}

                      {/* Configuration Form */}
                      <div className="space-y-4">
                        <div>
                          <label className="mb-2 block text-sm font-medium text-black dark:text-white">
                            Phone Number ID{" "}
                            <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            placeholder="Enter your WhatsApp Phone Number ID"
                            className="w-full rounded border border-stroke bg-gray px-4 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                            value={whatsappConfig.phoneNumberId}
                            onChange={(e) =>
                              setWhatsappConfig({
                                ...whatsappConfig,
                                phoneNumberId: e.target.value,
                              })
                            }
                            disabled={isWhatsAppConfigured}
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            Example: 123456789012345
                          </p>
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-medium text-black dark:text-white">
                            Access Token <span className="text-red-500">*</span>
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="password"
                              placeholder={
                                whatsappConfig.accessToken
                                  ? "Token is configured"
                                  : "Generate a new access token"
                              }
                              className="flex-1 rounded border border-stroke bg-gray px-4 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                              value={whatsappConfig.accessToken}
                              onChange={(e) =>
                                setWhatsappConfig({
                                  ...whatsappConfig,
                                  accessToken: e.target.value,
                                })
                              }
                              disabled={isWhatsAppConfigured}
                            />
                            <button
                              type="button"
                              onClick={handleGenerateToken}
                              disabled={
                                isGeneratingToken || isWhatsAppConfigured
                              }
                              className="px-4 py-3 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                            >
                              {isGeneratingToken
                                ? "Generating..."
                                : "Generate Token"}
                            </button>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            {whatsappConfig.accessToken
                              ? "Access token is configured and ready to use"
                              : "Click 'Generate Token' to create a new access token from Meta"}
                          </p>
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-medium text-black dark:text-white">
                            Business Account ID (Optional)
                          </label>
                          <input
                            type="text"
                            placeholder="Enter your WhatsApp Business Account ID"
                            className="w-full rounded border border-stroke bg-gray px-4 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                            value={whatsappConfig.businessAccountId}
                            onChange={(e) =>
                              setWhatsappConfig({
                                ...whatsappConfig,
                                businessAccountId: e.target.value,
                              })
                            }
                            disabled={isWhatsAppConfigured}
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            Your WABA ID for advanced features
                          </p>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-3 mt-6">
                        {!isWhatsAppConfigured ? (
                          <button
                            onClick={handleWhatsAppConfigSave}
                            disabled={whatsappLoading}
                            className="inline-flex items-center justify-center rounded-md bg-green-600 px-6 py-3 text-center font-medium text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {whatsappLoading
                              ? "Configuring..."
                              : "Save Configuration"}
                          </button>
                        ) : (
                          <>
                            <button
                              onClick={() => setIsWhatsAppConfigured(false)}
                              className="inline-flex items-center justify-center rounded-md bg-blue-600 px-6 py-3 text-center font-medium text-white hover:bg-blue-700"
                            >
                              Update Configuration
                            </button>
                            <button
                              onClick={handleWhatsAppConfigRemove}
                              disabled={whatsappLoading}
                              className="inline-flex items-center justify-center rounded-md border border-red-600 px-6 py-3 text-center font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {whatsappLoading
                                ? "Removing..."
                                : "Remove Configuration"}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Multi-Tenant WhatsApp Configuration Panel card*/}
                {selectedIntegration === "multitenant-saas" && (
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                    <div className="flex items-center mb-6">
                      <div className="w-8 h-8 bg-gradient-to-r from-[#1877f2] to-[#0f5bd8] rounded-lg flex items-center justify-center mr-3">
                      <svg
                            className="w-6 h-6 text-white"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                          >
                            <path d="M22 12c0-5.522-4.477-10-10-10S2 6.478 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.99H7.898v-2.888h2.54V9.845c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562v1.875h2.773l-.443 2.888h-2.33v6.99C18.343 21.128 22 16.991 22 12z" />
                          </svg>
                      </div>
                      <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Connect your WhatsApp in one click everything else runs automatically.

                      </h4>
                    </div>

                    <div className="col-span-12">
                      <div className="w-full p-4 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
                        <div className="flex items-start mb-4">
                          {/* <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center mr-3">
                            <svg
                              className="w-4 h-4 text-white"
                              fill="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                          </div> */}
                          {/* <div>
                            <h5 className="text-sm font-medium text-gray-900 dark:text-white">
                              One-Tap WhatsApp Connect

                            </h5>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Connect to our managed WhatsApp SaaS platform.
                            </p>
                          </div> */}
                        </div>

                        {/* Real-Time Status Section */}
                        {isMultiTenantConfigured && multiTenantStatus && (
                          <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center">
                                <div className={`w-3 h-3 rounded-full mr-2 ${
                                  multiTenantStatus.status === 'CONNECTED' 
                                    ? 'bg-green-500 animate-pulse' 
                                    : multiTenantStatus.status === 'PENDING'
                                    ? 'bg-yellow-500 animate-pulse'
                                    : 'bg-red-500'
                                }`}></div>
                                <h5 className="text-sm font-semibold text-gray-900 dark:text-white">
                                  Real-Time Connection Status
                                </h5>
                              </div>
                              <div className="flex items-center gap-2">
                                {multiTenantStatus.status === 'CONNECTED' && (
                                  <button
                                    onClick={handleSubscribeApp}
                                    disabled={subscribingApp}
                                    className="text-xs text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                                  >
                                    <svg
                                      className={`w-4 h-4 ${subscribingApp ? 'animate-spin' : ''}`}
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                      />
                                    </svg>
                                    {subscribingApp ? 'Subscribing...' : 'Subscribe App'}
                                  </button>
                                )}
                                <button
                                  onClick={refreshMultiTenantStatus}
                                  disabled={refreshingStatus}
                                  className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                                >
                                  <svg
                                    className={`w-4 h-4 ${refreshingStatus ? 'animate-spin' : ''}`}
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                    />
                                  </svg>
                                  {refreshingStatus ? 'Refreshing...' : 'Refresh Status'}
                                </button>
                              </div>
                            </div>

                            {/* Status Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                              {/* Connection Status */}
                              <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                                    Connection Status
                                  </span>
                                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                    multiTenantStatus.status === 'CONNECTED'
                                      ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                                      : multiTenantStatus.status === 'PENDING'
                                      ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                                      : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
                                  }`}>
                                    {multiTenantStatus.status === 'CONNECTED' && (
                                      <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                      </svg>
                                    )}
                                    {multiTenantStatus.status || 'UNKNOWN'}
                                  </span>
                                </div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  {multiTenantStatus.status === 'CONNECTED'
                                    ? 'Your WhatsApp is fully connected and ready to send messages'
                                    : multiTenantStatus.status === 'PENDING'
                                    ? 'Connection is being established. This usually takes 1-2 seconds.'
                                    : 'Connection issue detected. Please check your setup.'}
                                </p>
                              </div>

                              {/* Phone Number */}
                              <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                                    Phone Number
                                  </span>
                                </div>
                                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                  {multiTenantStatus.displayNumber !== 'Loading...'
                                    ? multiTenantStatus.displayNumber
                                    : 'Setting up...'}
                                </p>
                                {multiTenantStatus.verifiedName && multiTenantStatus.verifiedName !== 'Loading...' && (
                                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    Verified as: {multiTenantStatus.verifiedName}
                                  </p>
                                )}
                              </div>

                              {/* Code Verification Status */}
                              {multiTenantStatus.codeVerificationStatus && (
                                <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                                      Verification Status
                                    </span>
                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                      multiTenantStatus.codeVerificationStatus === 'VERIFIED'
                                        ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                                        : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                                    }`}>
                                      {multiTenantStatus.codeVerificationStatus}
                                    </span>
                                  </div>
                                  <p className="text-xs text-gray-500 dark:text-gray-400">
                                    {multiTenantStatus.codeVerificationStatus === 'VERIFIED'
                                      ? 'Phone number is verified by Meta'
                                      : 'Verification in progress'}
                                  </p>
                                </div>
                              )}

                              {/* Last Updated */}
                              {multiTenantStatus.lastUpdated && (
                                <div className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                                      Last Updated
                                    </span>
                                  </div>
                                  <p className="text-sm text-gray-900 dark:text-white">
                                    {new Date(multiTenantStatus.lastUpdated).toLocaleString()}
                                  </p>
                                  {lastRefreshTime && (
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                      Status refreshed: {lastRefreshTime.toLocaleTimeString()}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>

                            {/* Setup Steps & Guidance */}
                            <div className="mt-4 space-y-3">
                              {/* Setup Steps Checklist */}
                              <div className="p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
                                <h6 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
                                  <svg
                                    className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-2"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                                    />
                                  </svg>
                                  WhatsApp Setup Steps
                                </h6>
                                <div className="space-y-2">
                                  {/* Step 1: Account Connected */}
                                  <div className="flex items-center">
                                    <div className="flex-shrink-0 w-5 h-5 mr-3">
                                      <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                      </svg>
                                    </div>
                                    <span className="text-sm text-gray-700 dark:text-gray-300">Account connected to Nians</span>
                                  </div>
                                  
                                  {/* Step 2: Phone Number Connected */}
                                  <div className="flex items-center">
                                    <div className="flex-shrink-0 w-5 h-5 mr-3">
                                      {multiTenantStatus.status === 'CONNECTED' ? (
                                        <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                      ) : (
                                        <div className="w-5 h-5 border-2 border-yellow-500 rounded-full"></div>
                                      )}
                                    </div>
                                    <span className={`text-sm ${multiTenantStatus.status === 'CONNECTED' ? 'text-gray-700 dark:text-gray-300' : 'text-yellow-600 dark:text-yellow-400'}`}>
                                      Phone number connected
                                      {multiTenantStatus.status === 'PENDING' && (
                                        <span className="ml-2 text-xs">(In progress...)</span>
                                      )}
                                    </span>
                                  </div>
                                  
                                  {/* Step 3: Account Active */}
                                  <div className="flex items-center">
                                    <div className="flex-shrink-0 w-5 h-5 mr-3">
                                      {multiTenantStatus.status === 'CONNECTED' ? (
                                        <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                      ) : (
                                        <div className="w-5 h-5 border-2 border-gray-300 dark:border-gray-600 rounded-full"></div>
                                      )}
                                    </div>
                                    <span className={`text-sm ${multiTenantStatus.status === 'CONNECTED' ? 'text-gray-700 dark:text-gray-300' : 'text-gray-500 dark:text-gray-400'}`}>
                                      Your account is active
                                    </span>
                                  </div>
                                  
                                  {/* Step 4: Send First Message */}
                                  <div className="flex items-center">
                                    <div className="flex-shrink-0 w-5 h-5 mr-3">
                                      <div className="w-5 h-5 border-2 border-gray-300 dark:border-gray-600 rounded-full"></div>
                                    </div>
                                    <span className="text-sm text-gray-500 dark:text-gray-400">
                                      Send first message with {multiTenantStatus.displayNumber !== 'Loading...' ? multiTenantStatus.displayNumber : 'your number'}
                                    </span>
                                  </div>
                                  
                                  {/* Step 5: Add Payment */}
                                  <div className="flex items-center">
                                    <div className="flex-shrink-0 w-5 h-5 mr-3">
                                      <div className="w-5 h-5 border-2 border-gray-300 dark:border-gray-600 rounded-full"></div>
                                    </div>
                                    <span className="text-sm text-gray-500 dark:text-gray-400">
                                      Add payment method to send template messages
                                    </span>
                                  </div>
                                </div>
                                
                                {/* Progress Indicator */}
                                <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
                                  <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-400 mb-2">
                                    <span>Progress</span>
                                    <span>
                                      {multiTenantStatus.status === 'CONNECTED' ? '3 of 5' : '2 of 5'} steps completed
                                    </span>
                                  </div>
                                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                    <div
                                      className={`h-2 rounded-full transition-all duration-300 ${
                                        multiTenantStatus.status === 'CONNECTED' ? 'bg-green-500' : 'bg-yellow-500'
                                      }`}
                                      style={{ width: multiTenantStatus.status === 'CONNECTED' ? '60%' : '40%' }}
                                    ></div>
                                  </div>
                                </div>
                              </div>

                              {/* Setup Guidance Link (Optional) */}
                              {multiTenantStatus.wabaId && multiTenantStatus.phoneNumberId && (
                                <div className="flex items-center justify-center">
                                  {loadingSetupGuidanceUrl ? (
                                    <button
                                      disabled
                                      className="inline-flex items-center justify-center px-4 py-2 text-sm bg-gray-400 text-white font-medium rounded-lg cursor-not-allowed"
                                    >
                                      <svg
                                        className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                      >
                                        <circle
                                          className="opacity-25"
                                          cx="12"
                                          cy="12"
                                          r="10"
                                          stroke="currentColor"
                                          strokeWidth="4"
                                        ></circle>
                                        <path
                                          className="opacity-75"
                                          fill="currentColor"
                                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                        ></path>
                                      </svg>
                                      Loading...
                                    </button>
                                  ) : setupGuidanceUrl ? (
                                    <a
                                      href={setupGuidanceUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center justify-center px-4 py-2 text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                                      onClick={() => {
                                        // Try to open, but show helpful message if it fails
                                        console.log('Opening Meta Setup Guidance:', setupGuidanceUrl);
                                      }}
                                    >
                                      <svg
                                        className="w-4 h-4 mr-2"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2}
                                          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                        />
                                      </svg>
                                      Open Meta Setup Guidance (Optional)
                                    </a>
                                  ) : (
                                    <button
                                      onClick={fetchSetupGuidanceUrl}
                                      className="inline-flex items-center justify-center px-4 py-2 text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                                    >
                                      <svg
                                        className="w-4 h-4 mr-2"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2}
                                          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                        />
                                      </svg>
                                      Try Meta Setup Guidance Link
                                    </button>
                                  )}
                                </div>
                              )}

                              {/* Setup Guidance Information */}
                              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                                <div className="flex items-start">
                                  <svg
                                    className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 mr-2 flex-shrink-0"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                  <div className="flex-1">
                                    <h6 className="text-xs font-semibold text-blue-800 dark:text-blue-200 mb-1">
                                      About Meta Setup Guidance
                                    </h6>
                                    <div className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
                                      {multiTenantStatus.status === 'CONNECTED' ? (
                                        <>
                                          <p>✅ Your phone number is connected and registered automatically.</p>
                                          <p>📋 Click "Open Meta Setup Guidance" above to complete the remaining setup steps.</p>
                                          <p>⚡ Setup Guidance will show "Phone number connected" as completed.</p>
                                          <p>🎯 Complete the remaining tasks like sending your first message and adding payment method.</p>
                                        </>
                                      ) : (
                                        <>
                                          <p>⏳ Your phone number is being registered automatically (usually takes 1-2 seconds).</p>
                                          <p>📋 After registration completes, click "Open Meta Setup Guidance" to continue setup.</p>
                                          <p>🔄 If Setup Guidance still shows pending, refresh the page after 2-3 seconds.</p>
                                          <p>💡 Our system automatically registers your phone number, so no manual action is needed.</p>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Manual refresh reminder for PENDING status */}
                            {multiTenantStatus.status === 'PENDING' && (
                              <div className="mt-3 p-2 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                                <div className="flex items-center text-xs text-yellow-700 dark:text-yellow-300">
                                  <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                  </svg>
                                  <span>Status is PENDING. Click "Refresh Status" button above to check the latest connection status.</span>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        <div className="mt-2">
                          <WhatsAppMultiTenant
                            onStatusChange={handleMultiTenantStatusChange}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Email & SMS Credentials Section - col-span-12 */}
          <div className="col-span-12">
            <div className="w-full rounded-sm border border-stroke bg-white shadow-default dark:border-gray-700 dark:bg-gray-900">
              <div className="border-b border-stroke dark:border-gray-700 px-7 py-4">
                <h3 className="font-medium text-lg text-gray-900 dark:text-gray-100">
                  Email & SMS Credentials
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Configure email and SMS credentials for sending campaign messages
                </p>
              </div>
              <div className="p-7">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Email Credentials Section */}
                  <div
                    className={`relative rounded-lg border-2 transition-all duration-200 hover:shadow-lg overflow-hidden ${
                      selectedCredentialSection === "email"
                        ? "border-blue-500"
                        : "border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 bg-gray-50 dark:bg-gray-800/50 self-start"
                    }`}
                  >
                    <div
                      className={`p-6 cursor-pointer ${
                        selectedCredentialSection === "email"
                          ? "bg-blue-50 dark:bg-blue-900/20"
                          : ""
                      }`}
                      onClick={() =>
                        setSelectedCredentialSection(
                          selectedCredentialSection === "email" ? null : "email"
                        )
                      }
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
                            <svg
                              className="w-6 h-6 text-white"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                              />
                            </svg>
                          </div>
                          <div>
                            <h4 className="font-semibold text-lg text-gray-900 dark:text-white">
                              Email Credentials
                            </h4>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              SendGrid, Custom SMTP
                            </p>
                          </div>
                        </div>
                        <svg
                          className={`w-5 h-5 text-gray-400 transition-transform ${
                            selectedCredentialSection === "email"
                              ? "rotate-180"
                              : ""
                          }`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 9l-7 7-7-7"
                          />
                        </svg>
                      </div>
                    </div>
                    {selectedCredentialSection === "email" && (
                      <div className="px-6 pb-6 border-t border-gray-200 dark:border-gray-700 pt-6 bg-white dark:bg-gray-900">
                        <EmailPlatformSelector />
                      </div>
                    )}
                  </div>

                  {/* SMS Credentials Section */}
                  <div
                    className={`relative rounded-lg border-2 transition-all duration-200 hover:shadow-lg overflow-hidden ${
                      selectedCredentialSection === "sms"
                        ? "border-green-500"
                        : "border-gray-200 dark:border-gray-700 hover:border-green-300 dark:hover:border-green-600 bg-gray-50 dark:bg-gray-800/50 self-start"
                    }`}
                  >
                    <div
                      className={`p-6 cursor-pointer ${
                        selectedCredentialSection === "sms"
                          ? "bg-green-50 dark:bg-green-900/20"
                          : ""
                      }`}
                      onClick={() =>
                        setSelectedCredentialSection(
                          selectedCredentialSection === "sms" ? null : "sms"
                        )
                      }
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center mr-3">
                            <svg
                              className="w-6 h-6 text-white"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                              />
                            </svg>
                          </div>
                          <div>
                            <h4 className="font-semibold text-lg text-gray-900 dark:text-white">
                              SMS Credentials
                            </h4>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              Twilio, MSG91, Custom API
                            </p>
                          </div>
                        </div>
                        <svg
                          className={`w-5 h-5 text-gray-400 transition-transform ${
                            selectedCredentialSection === "sms"
                              ? "rotate-180"
                              : ""
                          }`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 9l-7 7-7-7"
                          />
                        </svg>
                      </div>
                    </div>
                    {selectedCredentialSection === "sms" && (
                      <div className="px-6 pb-6 border-t border-gray-200 dark:border-gray-700 pt-6 bg-white dark:bg-gray-900">
                        <SMSPlatformSelector />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* WhatsApp Configuration - col-span-12 */}
          {false && (<div className="col-span-12">
            <div className="w-full rounded-sm border border-stroke bg-white shadow-default dark:border-gray-700 dark:bg-gray-900">
              <div className="border-b border-gray-300 dark:border-gray-700 px-7 py-4 flex justify-between items-center">
                <div>
                  <h3 className="font-medium text-lg text-gray-900 dark:text-gray-100">
                    WhatsApp Business API Configuration
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Configure WhatsApp to send campaign messages
                  </p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => navigate("/whatsapp-setup")}
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <svg
                      className="w-4 h-4 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                      />
                    </svg>
                    Guided Setup
                  </button>
                </div>
                {isWhatsAppConfigured && (
                  <span className="inline-flex items-center justify-center rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-800">
                    <svg
                      className="mr-1.5 h-4 w-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Configured
                  </span>
                )}
              </div>
              <div className="p-7">
                {!isWhatsAppConfigured ? (
                  /* Setup Required State */
                  <>
                    {/* Info Banner */}
                    <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                      <div className="flex items-start">
                        <svg
                          className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 mr-3 flex-shrink-0"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <div className="flex-1">
                          <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200">
                            Setup Required
                          </h4>
                          <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                            You need a Meta WhatsApp Business Account to use
                            this feature.
                            <button
                              onClick={() =>
                                setShowWhatsAppGuide(!showWhatsAppGuide)
                              }
                              className="underline ml-1 font-medium hover:text-blue-900"
                            >
                              {showWhatsAppGuide ? "Hide" : "View"} setup guide
                            </button>
                          </p>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  /* Configured State - Show Detailed Information */
                  <>
                    {/* Success Status */}
                    <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                      <div className="flex items-start">
                        <svg
                          className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5 mr-3 flex-shrink-0"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <div className="flex-1">
                          <h4 className="text-sm font-medium text-green-800 dark:text-green-200">
                            WhatsApp Successfully Configured
                          </h4>
                          <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                            Your WhatsApp Business API is connected and ready to
                            send campaign messages.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* WhatsApp Details Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      {/* Phone Number Details */}
                      <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center mb-3">
                          <svg
                            className="h-5 w-5 text-green-600 dark:text-green-400 mr-2"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                            />
                          </svg>
                          <h5 className="font-medium text-gray-900 dark:text-white">
                            Phone Number
                          </h5>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              Display Number:
                            </span>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {loadingWhatsappDetails
                                ? "Loading..."
                                : whatsappDetails?.displayPhoneNumber ||
                                  "Not available"}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              Verified Name:
                            </span>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {loadingWhatsappDetails
                                ? "Loading..."
                                : whatsappDetails?.verifiedName ||
                                  "Not available"}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              Status:
                            </span>
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                              <svg
                                className="w-3 h-3 mr-1"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              Connected
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Business Details */}
                      <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center mb-3">
                          <svg
                            className="h-5 w-5 text-blue-600 dark:text-blue-400 mr-2"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                            />
                          </svg>
                          <h5 className="font-medium text-gray-900 dark:text-white">
                            Business Account
                          </h5>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              Business Name:
                            </span>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {loadingWhatsappDetails
                                ? "Loading..."
                                : whatsappDetails?.businessName ||
                                  "Not available"}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              Account ID:
                            </span>
                            <span className="text-sm font-mono text-gray-900 dark:text-white">
                              {loadingWhatsappDetails
                                ? "Loading..."
                                : whatsappConfig.businessAccountId ||
                                  "Not configured"}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              Phone Number ID:
                            </span>
                            <span className="text-sm font-mono text-gray-900 dark:text-white">
                              {loadingWhatsappDetails
                                ? "Loading..."
                                : whatsappConfig.phoneNumberId ||
                                  "Not configured"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Templates Section */}
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-4">
                        <h5 className="font-medium text-gray-900 dark:text-white flex items-center">
                          <svg
                            className="h-5 w-5 text-purple-600 dark:text-purple-400 mr-2"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                          </svg>
                          Message Templates
                        </h5>
                        <button
                          onClick={fetchWhatsAppDetails}
                          disabled={loadingWhatsappDetails}
                          className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {loadingWhatsappDetails
                            ? "Refreshing..."
                            : "Refresh Templates"}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Default Templates */}
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                          <h6 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
                            Default Templates
                          </h6>
                          {loadingWhatsappDetails ? (
                            <div className="text-center py-2">
                              <p className="text-sm text-blue-600 dark:text-blue-400">
                                Loading templates...
                              </p>
                            </div>
                          ) : whatsappTemplates.length > 0 ? (
                            <div className="space-y-2">
                              {whatsappTemplates
                                .slice(0, 3)
                                .map((template, index) => (
                                  <div
                                    key={index}
                                    className="border border-blue-200 dark:border-blue-700 rounded-lg p-3 bg-white dark:bg-gray-900"
                                  >
                                    <div
                                      className="flex items-center justify-between cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900/10 rounded p-2 -m-2"
                                      onClick={() =>
                                        toggleTemplateExpansion(
                                          template.id || template.name
                                        )
                                      }
                                    >
                                      <div className="flex items-center space-x-2">
                                        <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                                          {template.name}
                                        </span>
                                        <span className="text-xs text-blue-600 dark:text-blue-400">
                                          ({template.category})
                                        </span>
                                      </div>
                                      <div className="flex items-center space-x-2">
                                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                                          {template.status}
                                        </span>
                                        <svg
                                          className={`w-4 h-4 text-blue-600 dark:text-blue-400 transition-transform ${
                                            expandedTemplate ===
                                            (template.id || template.name)
                                              ? "rotate-180"
                                              : ""
                                          }`}
                                          fill="none"
                                          stroke="currentColor"
                                          viewBox="0 0 24 24"
                                        >
                                          <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M19 9l-7 7-7-7"
                                          />
                                        </svg>
                                      </div>
                                    </div>

                                    {/* Expanded Template Details */}
                                    {expandedTemplate ===
                                      (template.id || template.name) && (
                                      <div className="mt-3 pt-3 border-t border-blue-200 dark:border-blue-700">
                                        <div className="space-y-3">
                                          {/* Template Info */}
                                          <div className="grid grid-cols-2 gap-4 text-xs">
                                            <div>
                                              <span className="font-medium text-blue-800 dark:text-blue-200">
                                                Language:
                                              </span>
                                              <span className="ml-2 text-blue-700 dark:text-blue-300">
                                                {template.language || "en"}
                                              </span>
                                            </div>
                                            <div>
                                              <span className="font-medium text-blue-800 dark:text-blue-200">
                                                Category:
                                              </span>
                                              <span className="ml-2 text-blue-700 dark:text-blue-300">
                                                {template.category || "N/A"}
                                              </span>
                                            </div>
                                            <div>
                                              <span className="font-medium text-blue-800 dark:text-blue-200">
                                                Sub Category:
                                              </span>
                                              <span className="ml-2 text-blue-700 dark:text-blue-300">
                                                {template.sub_category || "N/A"}
                                              </span>
                                            </div>
                                            <div>
                                              <span className="font-medium text-blue-800 dark:text-blue-200">
                                                Format:
                                              </span>
                                              <span className="ml-2 text-blue-700 dark:text-blue-300">
                                                {template.parameter_format ||
                                                  "N/A"}
                                              </span>
                                            </div>
                                          </div>

                                          {/* Template Components */}
                                          {template.components &&
                                            template.components.length > 0 && (
                                              <div>
                                                <h6 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
                                                  Template Components:
                                                </h6>
                                                <div className="space-y-2">
                                                  {template.components.map(
                                                    (
                                                      component: any,
                                                      compIndex: number
                                                    ) => (
                                                      <div
                                                        key={compIndex}
                                                        className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-700"
                                                      >
                                                        <div className="flex items-center justify-between mb-2">
                                                          <span className="text-xs font-medium text-blue-800 dark:text-blue-200 uppercase tracking-wide">
                                                            {component.type}
                                                          </span>
                                                          {component.format && (
                                                            <span className="text-xs text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-800 px-2 py-1 rounded">
                                                              {component.format}
                                                            </span>
                                                          )}
                                                        </div>

                                                        {component.text && (
                                                          <div className="text-sm text-blue-700 dark:text-blue-300 whitespace-pre-wrap">
                                                            {component.text}
                                                          </div>
                                                        )}

                                                        {component.buttons &&
                                                          component.buttons
                                                            .length > 0 && (
                                                            <div className="mt-2">
                                                              <div className="text-xs font-medium text-blue-800 dark:text-blue-200 mb-1">
                                                                Buttons:
                                                              </div>
                                                              <div className="space-y-1">
                                                                {component.buttons.map(
                                                                  (
                                                                    button: any,
                                                                    btnIndex: number
                                                                  ) => (
                                                                    <div
                                                                      key={
                                                                        btnIndex
                                                                      }
                                                                      className="flex items-center space-x-2 text-xs"
                                                                    >
                                                                      <span className="text-blue-600 dark:text-blue-400">
                                                                        •
                                                                      </span>
                                                                      <span className="text-blue-700 dark:text-blue-300">
                                                                        {
                                                                          button.text
                                                                        }
                                                                      </span>
                                                                      <span className="text-blue-600 dark:text-blue-400">
                                                                        (
                                                                        {
                                                                          button.type
                                                                        }
                                                                        )
                                                                      </span>
                                                                      {button.url && (
                                                                        <span className="text-blue-500 dark:text-blue-500">
                                                                          →{" "}
                                                                          {
                                                                            button.url
                                                                          }
                                                                        </span>
                                                                      )}
                                                                    </div>
                                                                  )
                                                                )}
                                                              </div>
                                                            </div>
                                                          )}
                                                      </div>
                                                    )
                                                  )}
                                                </div>
                                              </div>
                                            )}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                ))}
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-blue-700 dark:text-blue-300">
                                  hello_world
                                </span>
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                                  Available
                                </span>
                              </div>
                              <p className="text-xs text-blue-600 dark:text-blue-400">
                                Simple greeting template for testing
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Approved Templates */}
                        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
                          <h6 className="font-medium text-green-800 dark:text-green-200 mb-2">
                            Approved Templates
                          </h6>
                          {loadingWhatsappDetails ? (
                            <div className="text-center py-2">
                              <p className="text-sm text-green-600 dark:text-green-400">
                                Loading templates...
                              </p>
                            </div>
                          ) : whatsappTemplates.filter(
                              (t) => t.status === "APPROVED"
                            ).length > 0 ? (
                            <div className="space-y-2">
                              {whatsappTemplates
                                .filter((t) => t.status === "APPROVED")
                                .slice(0, 3)
                                .map((template, index) => (
                                  <div
                                    key={index}
                                    className="border border-green-200 dark:border-green-700 rounded-lg p-3 bg-white dark:bg-gray-900"
                                  >
                                    <div
                                      className="flex items-center justify-between cursor-pointer hover:bg-green-50 dark:hover:bg-green-900/10 rounded p-2 -m-2"
                                      onClick={() =>
                                        toggleTemplateExpansion(
                                          template.id || template.name
                                        )
                                      }
                                    >
                                      <div className="flex items-center space-x-2">
                                        <span className="text-sm font-medium text-green-700 dark:text-green-300">
                                          {template.name}
                                        </span>
                                        <span className="text-xs text-green-600 dark:text-green-400">
                                          ({template.category})
                                        </span>
                                      </div>
                                      <div className="flex items-center space-x-2">
                                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                                          Approved
                                        </span>
                                        <svg
                                          className={`w-4 h-4 text-green-600 dark:text-green-400 transition-transform ${
                                            expandedTemplate ===
                                            (template.id || template.name)
                                              ? "rotate-180"
                                              : ""
                                          }`}
                                          fill="none"
                                          stroke="currentColor"
                                          viewBox="0 0 24 24"
                                        >
                                          <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M19 9l-7 7-7-7"
                                          />
                                        </svg>
                                      </div>
                                    </div>

                                    {/* Expanded Template Details */}
                                    {expandedTemplate ===
                                      (template.id || template.name) && (
                                      <div className="mt-3 pt-3 border-t border-green-200 dark:border-green-700">
                                        <div className="space-y-3">
                                          {/* Template Info */}
                                          <div className="grid grid-cols-2 gap-4 text-xs">
                                            <div>
                                              <span className="font-medium text-green-800 dark:text-green-200">
                                                Language:
                                              </span>
                                              <span className="ml-2 text-green-700 dark:text-green-300">
                                                {template.language || "en"}
                                              </span>
                                            </div>
                                            <div>
                                              <span className="font-medium text-green-800 dark:text-green-200">
                                                Category:
                                              </span>
                                              <span className="ml-2 text-green-700 dark:text-green-300">
                                                {template.category || "N/A"}
                                              </span>
                                            </div>
                                            <div>
                                              <span className="font-medium text-green-800 dark:text-green-200">
                                                Sub Category:
                                              </span>
                                              <span className="ml-2 text-green-700 dark:text-green-300">
                                                {template.sub_category || "N/A"}
                                              </span>
                                            </div>
                                            <div>
                                              <span className="font-medium text-green-800 dark:text-green-200">
                                                Format:
                                              </span>
                                              <span className="ml-2 text-green-700 dark:text-green-300">
                                                {template.parameter_format ||
                                                  "N/A"}
                                              </span>
                                            </div>
                                          </div>

                                          {/* Template Components */}
                                          {template.components &&
                                            template.components.length > 0 && (
                                              <div>
                                                <h6 className="font-medium text-green-800 dark:text-green-200 mb-2">
                                                  Template Components:
                                                </h6>
                                                <div className="space-y-2">
                                                  {template.components.map(
                                                    (
                                                      component: any,
                                                      compIndex: number
                                                    ) => (
                                                      <div
                                                        key={compIndex}
                                                        className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg border border-green-200 dark:border-green-700"
                                                      >
                                                        <div className="flex items-center justify-between mb-2">
                                                          <span className="text-xs font-medium text-green-800 dark:text-green-200 uppercase tracking-wide">
                                                            {component.type}
                                                          </span>
                                                          {component.format && (
                                                            <span className="text-xs text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-800 px-2 py-1 rounded">
                                                              {component.format}
                                                            </span>
                                                          )}
                                                        </div>

                                                        {component.text && (
                                                          <div className="text-sm text-green-700 dark:text-green-300 whitespace-pre-wrap">
                                                            {component.text}
                                                          </div>
                                                        )}

                                                        {component.buttons &&
                                                          component.buttons
                                                            .length > 0 && (
                                                            <div className="mt-2">
                                                              <div className="text-xs font-medium text-green-800 dark:text-green-200 mb-1">
                                                                Buttons:
                                                              </div>
                                                              <div className="space-y-1">
                                                                {component.buttons.map(
                                                                  (
                                                                    button: any,
                                                                    btnIndex: number
                                                                  ) => (
                                                                    <div
                                                                      key={
                                                                        btnIndex
                                                                      }
                                                                      className="flex items-center space-x-2 text-xs"
                                                                    >
                                                                      <span className="text-green-600 dark:text-green-400">
                                                                        •
                                                                      </span>
                                                                      <span className="text-green-700 dark:text-green-300">
                                                                        {
                                                                          button.text
                                                                        }
                                                                      </span>
                                                                      <span className="text-green-600 dark:text-green-400">
                                                                        (
                                                                        {
                                                                          button.type
                                                                        }
                                                                        )
                                                                      </span>
                                                                      {button.url && (
                                                                        <span className="text-green-500 dark:text-green-500">
                                                                          →{" "}
                                                                          {
                                                                            button.url
                                                                          }
                                                                        </span>
                                                                      )}
                                                                    </div>
                                                                  )
                                                                )}
                                                              </div>
                                                            </div>
                                                          )}
                                                      </div>
                                                    )
                                                  )}
                                                </div>
                                              </div>
                                            )}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                ))}
                            </div>
                          ) : (
                            <div className="text-center py-2">
                              <p className="text-sm text-green-700 dark:text-green-300">
                                No custom templates approved yet
                              </p>
                              <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                                Submit templates for approval in Meta Business
                                Manager
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Testing Information */}
                    <div className="mb-6">
                      <h5 className="font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                        <svg
                          className="h-5 w-5 text-orange-600 dark:text-orange-400 mr-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                          />
                        </svg>
                        Testing Information
                      </h5>
                      <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg border border-orange-200 dark:border-orange-800">
                        <div className="space-y-3">
                          <div>
                            <h6 className="font-medium text-orange-800 dark:text-orange-200 mb-2">
                              Test Phone Numbers
                            </h6>
                            {loadingWhatsappDetails ? (
                              <div className="text-center py-2">
                                <p className="text-sm text-orange-600 dark:text-orange-400">
                                  Loading test numbers...
                                </p>
                              </div>
                            ) : whatsappRecipients.length > 0 ? (
                              <div className="space-y-1">
                                {whatsappRecipients
                                  .slice(0, 3)
                                  .map((recipient, index) => (
                                    <div
                                      key={index}
                                      className="flex items-center justify-between"
                                    >
                                      <span className="text-sm text-orange-700 dark:text-orange-300">
                                        {recipient.phone_number}
                                      </span>
                                      <span className="text-xs text-orange-600 dark:text-orange-400">
                                        {recipient.name || "Test Number"}
                                      </span>
                                    </div>
                                  ))}
                              </div>
                            ) : (
                              <div className="space-y-1">
                                {/* Show actual phone numbers from WhatsApp config */}
                                {whatsappDetails?.phoneNumbers?.map(
                                  (phoneNumber: any, index: number) => (
                                    <div
                                      key={index}
                                      className="flex items-center justify-between"
                                    >
                                      <span className="text-sm text-orange-700 dark:text-orange-300">
                                        {phoneNumber.display_phone_number}
                                      </span>
                                      <span className="text-xs text-orange-600 dark:text-orange-400">
                                        {phoneNumber.is_test_number
                                          ? "Meta Test Number"
                                          : "Your Number"}
                                      </span>
                                    </div>
                                  )
                                ) || (
                                  <>
                                    <div className="flex items-center justify-between">
                                      <span className="text-sm text-orange-700 dark:text-orange-300">
                                        {whatsappDetails?.displayPhoneNumber ||
                                          "Not available"}
                                      </span>
                                      <span className="text-xs text-orange-600 dark:text-orange-400">
                                        WhatsApp Number
                                      </span>
                                    </div>
                                    {/* Show test numbers from recipients if available */}
                                    {whatsappRecipients.length > 0 && (
                                      <>
                                        {whatsappRecipients
                                          .slice(0, 2)
                                          .map(
                                            (recipient: any, index: number) => (
                                              <div
                                                key={`recipient-${index}`}
                                                className="flex items-center justify-between"
                                              >
                                                <span className="text-sm text-orange-700 dark:text-orange-300">
                                                  {recipient.phone_number}
                                                </span>
                                                <span className="text-xs text-orange-600 dark:text-orange-400">
                                                  {recipient.name ||
                                                    "Test Number"}
                                                </span>
                                              </div>
                                            )
                                          )}
                                      </>
                                    )}
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                          <div className="text-xs text-orange-600 dark:text-orange-400">
                            💡 Use these numbers to test your WhatsApp campaigns
                            before going live
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Template & Phone Number Management */}
                    <div className="space-y-6 mt-6">
                      {/* Action Buttons */}
                      <div className="flex gap-3">
                        <button
                          onClick={() =>
                            setShowTemplateCreator(!showTemplateCreator)
                          }
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                        >
                          {showTemplateCreator ? "Hide" : "Create Template"}
                        </button>
                        <button
                          onClick={() =>
                            setShowTemplateManager(!showTemplateManager)
                          }
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
                        >
                          {showTemplateManager ? "Hide" : "Manage Templates"}
                        </button>
                        <button
                          onClick={() =>
                            setShowPhoneNumberManager(!showPhoneNumberManager)
                          }
                          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium"
                        >
                          {showPhoneNumberManager ? "Hide" : "Add Phone Number"}
                        </button>
                      </div>

                      {/* Template Creator */}
                      {showTemplateCreator && (
                        <TemplateCreator
                          onSuccess={() => {
                            setShowTemplateCreator(false);
                            fetchWhatsAppDetails();
                          }}
                          onClose={() => setShowTemplateCreator(false)}
                        />
                      )}

                      {/* Template Manager */}
                      {showTemplateManager && (
                        <TemplateManager
                          onRefresh={() => fetchWhatsAppDetails()}
                        />
                      )}

                      {/* Phone Number Manager */}
                      {showPhoneNumberManager && (
                        <PhoneNumberManager
                          onSuccess={() => {
                            setShowPhoneNumberManager(false);
                            fetchWhatsAppDetails();
                          }}
                        />
                      )}
                    </div>
                  </>
                )}

                {/* Setup Guide */}
                {showWhatsAppGuide && (
                  <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <h4 className="font-medium text-black dark:text-white mb-3">
                      How to Get Your WhatsApp Credentials:
                    </h4>
                    <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700 dark:text-gray-300">
                      <li>
                        Go to{" "}
                        <a
                          href="https://developers.facebook.com/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          Meta for Developers
                        </a>
                      </li>
                      <li>Create or select your WhatsApp Business App</li>
                      <li>Navigate to WhatsApp → Getting Started</li>
                      <li>
                        Find your <strong>Phone Number ID</strong> in the "From"
                        field
                      </li>
                      <li>
                        Generate a permanent <strong>Access Token</strong> under
                        "Temporary access token"
                      </li>
                      <li>
                        (Optional) Find your{" "}
                        <strong>Business Account ID</strong> (WABA ID) in
                        Settings
                      </li>
                    </ol>
                  </div>
                )}

                {/* Configuration Form */}
                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-black dark:text-white">
                      Phone Number ID <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Enter your WhatsApp Phone Number ID"
                      className="w-full rounded border border-stroke bg-gray px-4 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                      value={whatsappConfig.phoneNumberId}
                      onChange={(e) =>
                        setWhatsappConfig({
                          ...whatsappConfig,
                          phoneNumberId: e.target.value,
                        })
                      }
                      disabled={isWhatsAppConfigured}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Example: 123456789012345
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-black dark:text-white">
                      Access Token <span className="text-red-500">*</span>
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="password"
                        placeholder={
                          whatsappConfig.accessToken
                            ? "Token is configured"
                            : "Generate a new access token"
                        }
                        className="flex-1 rounded border border-stroke bg-gray px-4 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                        value={whatsappConfig.accessToken}
                        onChange={(e) =>
                          setWhatsappConfig({
                            ...whatsappConfig,
                            accessToken: e.target.value,
                          })
                        }
                        disabled={isWhatsAppConfigured}
                      />
                      <button
                        type="button"
                        onClick={handleGenerateToken}
                        disabled={isGeneratingToken || isWhatsAppConfigured}
                        className="px-4 py-3 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                      >
                        {isGeneratingToken ? "Generating..." : "Generate Token"}
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {whatsappConfig.accessToken
                        ? "Access token is configured and ready to use"
                        : "Click 'Generate Token' to create a new access token from Meta"}
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-black dark:text-white">
                      Business Account ID (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="Enter your WhatsApp Business Account ID"
                      className="w-full rounded border border-stroke bg-gray px-4 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                      value={whatsappConfig.businessAccountId}
                      onChange={(e) =>
                        setWhatsappConfig({
                          ...whatsappConfig,
                          businessAccountId: e.target.value,
                        })
                      }
                      disabled={isWhatsAppConfigured}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Your WABA ID for advanced features
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 mt-6">
                  {!isWhatsAppConfigured ? (
                    <button
                      onClick={handleWhatsAppConfigSave}
                      disabled={whatsappLoading}
                      className="inline-flex items-center justify-center rounded-md bg-green-600 px-6 py-3 text-center font-medium text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {whatsappLoading
                        ? "Configuring..."
                        : "Save Configuration"}
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => setIsWhatsAppConfigured(false)}
                        className="inline-flex items-center justify-center rounded-md bg-blue-600 px-6 py-3 text-center font-medium text-white hover:bg-blue-700"
                      >
                        Update Configuration
                      </button>
                      <button
                        onClick={handleWhatsAppConfigRemove}
                        disabled={whatsappLoading}
                        className="inline-flex items-center justify-center rounded-md border border-red-600 px-6 py-3 text-center font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {whatsappLoading
                          ? "Removing..."
                          : "Remove Configuration"}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>)}
          

          {/* Multi-Tenant WhatsApp Configuration - col-span-12 */}
          {false && ( <div className="col-span-12">
            <WhatsAppMultiTenant
              onStatusChange={(status) => {
                console.log("WhatsApp status:", status);
                setIsMultiTenantConfigured(status?.isConfigured || false);
              }}
            />
          </div>)}

          {/* Third-Party WhatsApp Integrations - col-span-12 */}
          {false && (
            <div className="col-span-1">
              <div className="w-full rounded-sm border border-stroke dark:border-gray-700 bg-white dark:bg-gray-900 shadow-default">
                <div className="border-b border-stroke dark:border-gray-700 px-7 py-4">
                  <h3 className="font-medium text-lg text-gray-900 dark:text-gray-100">
                    Third-Party WhatsApp Integrations
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Connect with popular WhatsApp service providers for advanced
                    messaging features
                  </p>
                </div>
                <div className="p-7">
                  {/* Integration Options Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    {/* WATI Integration Card */}
                    <div
                      className={`relative p-6 rounded-lg border-2 cursor-pointer transition-all duration-200 hover:shadow-lg ${
                        selectedIntegration === "wati"
                          ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20"
                          : "border-gray-200 dark:border-gray-700 hover:border-purple-300 dark:hover:border-purple-600"
                      }`}
                      onClick={() =>
                        setSelectedIntegration(
                          selectedIntegration === "wati" ? null : "wati"
                        )
                      }
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center">
                          <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center mr-4">
                            <svg
                              className="w-6 h-6 text-white"
                              fill="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488" />
                            </svg>
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900 dark:text-white">
                              WATI WhatsApp
                            </h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Advanced messaging platform
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {isWatiConfigured && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                              <svg
                                className="w-3 h-3 mr-1"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              Connected
                            </span>
                          )}
                          <svg
                            className={`w-5 h-5 text-gray-400 transition-transform ${
                              selectedIntegration === "wati" ? "rotate-180" : ""
                            }`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 9l-7 7-7-7"
                            />
                          </svg>
                        </div>
                      </div>
                    </div>

                    {/* Twilio Integration Card */}
                    <div
                      className={`relative p-6 rounded-lg border-2 cursor-pointer transition-all duration-200 hover:shadow-lg ${
                        selectedIntegration === "twilio"
                          ? "border-red-500 bg-red-50 dark:bg-red-900/20"
                          : "border-gray-200 dark:border-gray-700 hover:border-red-300 dark:hover:border-red-600"
                      }`}
                      onClick={() =>
                        setSelectedIntegration(
                          selectedIntegration === "twilio" ? null : "twilio"
                        )
                      }
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center">
                          <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-orange-500 rounded-lg flex items-center justify-center mr-4">
                            <svg
                              className="w-6 h-6 text-white"
                              fill="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.568 8.16c-.169 1.858-.896 3.46-2.127 4.637-.98.93-2.148 1.538-3.441 1.538-.169 0-.338-.008-.507-.023-.169.015-.338.023-.507.023-1.293 0-2.461-.608-3.441-1.538-1.231-1.177-1.958-2.779-2.127-4.637-.015-.169-.023-.338-.023-.507s.008-.338.023-.507c.169-1.858.896-3.46 2.127-4.637.98-.93 2.148-1.538 3.441-1.538.169 0 .338.008.507.023.169-.015.338-.023.507-.023 1.293 0 2.461.608 3.441 1.538 1.231 1.177 1.958 2.779 2.127 4.637.015.169.023.338.023.507s-.008.338-.023.507z" />
                            </svg>
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900 dark:text-white">
                              Twilio WhatsApp
                            </h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Enterprise messaging platform
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {isTwilioConfigured && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                              <svg
                                className="w-3 h-3 mr-1"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              Connected
                            </span>
                          )}
                          <svg
                            className={`w-5 h-5 text-gray-400 transition-transform ${
                              selectedIntegration === "twilio"
                                ? "rotate-180"
                                : ""
                            }`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 9l-7 7-7-7"
                            />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* WATI Configuration Panel */}
                  {selectedIntegration === "wati" && (
                    <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                      <div className="flex items-center mb-6">
                        <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center mr-3">
                          <svg
                            className="w-4 h-4 text-white"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488" />
                          </svg>
                        </div>
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                          WATI WhatsApp Configuration
                        </h4>
                      </div>

                      {!isWatiConfigured ? (
                        /* WATI Setup Form */
                        <>
                          {/* Info Banner */}
                          <div className="mb-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border border-purple-200 dark:border-purple-800 rounded-lg">
                            <div className="flex items-start">
                              <svg
                                className="h-5 w-5 text-purple-600 dark:text-purple-400 mt-0.5 mr-3 flex-shrink-0"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              <div className="flex-1">
                                <h5 className="text-sm font-medium text-purple-800 dark:text-purple-200">
                                  WATI WhatsApp Setup
                                </h5>
                                <p className="text-xs text-purple-700 dark:text-purple-300 mt-1">
                                  Connect your WATI WhatsApp Business account
                                  for advanced messaging features.
                                  <button
                                    onClick={() =>
                                      setShowWatiGuide(!showWatiGuide)
                                    }
                                    className="underline ml-1 font-medium hover:text-purple-900"
                                  >
                                    {showWatiGuide ? "Hide" : "View"} setup
                                    guide
                                  </button>
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Setup Guide */}
                          {showWatiGuide && (
                            <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg">
                              <h5 className="font-medium text-black dark:text-white mb-3">
                                How to Get Your WATI Credentials:
                              </h5>
                              <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700 dark:text-gray-300">
                                <li>
                                  Go to{" "}
                                  <a
                                    href="https://app.wati.io/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-purple-600 hover:underline"
                                  >
                                    WATI Dashboard
                                  </a>
                                </li>
                                <li>Sign up or log in to your WATI account</li>
                                <li>
                                  Navigate to Settings → API Configuration
                                </li>
                                <li>
                                  Copy your <strong>API Key</strong> and{" "}
                                  <strong>Instance ID</strong>
                                </li>
                                <li>
                                  Note your <strong>Base URL</strong> (usually
                                  provided by WATI)
                                </li>
                              </ol>
                              <div className="mt-4 p-3 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg">
                                <p className="text-xs text-purple-800 dark:text-purple-300">
                                  <strong>Benefits:</strong> Advanced messaging
                                  features, template management, analytics, and
                                  easy integration with WATI's platform.
                                </p>
                              </div>
                            </div>
                          )}

                          {/* Configuration Form */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="mb-2 block text-sm font-medium text-black dark:text-white">
                                API Key <span className="text-red-500">*</span>
                              </label>
                              <input
                                type="password"
                                placeholder="Enter your WATI API Key"
                                className="w-full rounded border border-stroke bg-gray px-4 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                                value={watiConfig.apiKey}
                                onChange={(e) =>
                                  setWatiConfig({
                                    ...watiConfig,
                                    apiKey: e.target.value,
                                  })
                                }
                              />
                            </div>
                            <div>
                              <label className="mb-2 block text-sm font-medium text-black dark:text-white">
                                Instance ID{" "}
                                <span className="text-red-500">*</span>
                              </label>
                              <input
                                type="text"
                                placeholder="Enter your WATI Instance ID"
                                className="w-full rounded border border-stroke bg-gray px-4 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                                value={watiConfig.instanceId}
                                onChange={(e) =>
                                  setWatiConfig({
                                    ...watiConfig,
                                    instanceId: e.target.value,
                                  })
                                }
                              />
                            </div>
                          </div>
                          <div className="mt-4">
                            <label className="mb-2 block text-sm font-medium text-black dark:text-white">
                              Base URL
                            </label>
                            <input
                              type="url"
                              placeholder="https://live-server-100100.wati.io"
                              className="w-full rounded border border-stroke bg-gray px-4 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                              value={watiConfig.baseUrl}
                              onChange={(e) =>
                                setWatiConfig({
                                  ...watiConfig,
                                  baseUrl: e.target.value,
                                })
                              }
                            />
                          </div>

                          {/* Action Buttons */}
                          <div className="flex gap-3 mt-6">
                            <button
                              onClick={handleWatiConfigSave}
                              disabled={watiLoading}
                              className="inline-flex items-center justify-center rounded-md bg-purple-600 px-6 py-3 text-center font-medium text-white hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {watiLoading
                                ? "Configuring..."
                                : "Save WATI Configuration"}
                            </button>
                            <button
                              onClick={() => setSelectedIntegration(null)}
                              className="inline-flex items-center justify-center rounded-md border border-gray-300 px-6 py-3 text-center font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                            >
                              Cancel
                            </button>
                          </div>
                        </>
                      ) : (
                        /* WATI Configured State */
                        <>
                          {/* Success Status */}
                          <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                            <div className="flex items-start">
                              <svg
                                className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5 mr-3 flex-shrink-0"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              <div className="flex-1">
                                <h5 className="text-sm font-medium text-green-800 dark:text-green-200">
                                  WATI WhatsApp Successfully Connected
                                </h5>
                                <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                                  Your WATI WhatsApp Business account is
                                  connected and ready to send messages.
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* WATI Details */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                              <h6 className="font-medium text-gray-900 dark:text-white mb-3">
                                Configuration Details
                              </h6>
                              <div className="space-y-2">
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600 dark:text-gray-400">
                                    Instance ID:
                                  </span>
                                  <span className="text-sm font-medium text-gray-900 dark:text-white font-mono">
                                    {watiConfig.instanceId || "Not available"}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600 dark:text-gray-400">
                                    Base URL:
                                  </span>
                                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                                    {watiConfig.baseUrl || "Not available"}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600 dark:text-gray-400">
                                    Status:
                                  </span>
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                                    Connected
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex gap-3">
                            <button
                              onClick={() => setIsWatiConfigured(false)}
                              className="inline-flex items-center justify-center rounded-md bg-blue-600 px-6 py-3 text-center font-medium text-white hover:bg-blue-700"
                            >
                              Update Configuration
                            </button>
                            <button
                              onClick={handleWatiConfigRemove}
                              disabled={watiLoading}
                              className="inline-flex items-center justify-center rounded-md border border-red-600 px-6 py-3 text-center font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {watiLoading
                                ? "Removing..."
                                : "Remove Configuration"}
                            </button>
                            <button
                              onClick={() => setSelectedIntegration(null)}
                              className="inline-flex items-center justify-center rounded-md border border-gray-300 px-6 py-3 text-center font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                            >
                              Close
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* Twilio Configuration Panel */}
                  {selectedIntegration === "twilio" && (
                    <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                      <div className="flex items-center mb-6">
                        <div className="w-8 h-8 bg-gradient-to-r from-red-500 to-orange-500 rounded-lg flex items-center justify-center mr-3">
                          <svg
                            className="w-4 h-4 text-white"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.568 8.16c-.169 1.858-.896 3.46-2.127 4.637-.98.93-2.148 1.538-3.441 1.538-.169 0-.338-.008-.507-.023-.169.015-.338.023-.507.023-1.293 0-2.461-.608-3.441-1.538-1.231-1.177-1.958-2.779-2.127-4.637-.015-.169-.023-.338-.023-.507s.008-.338.023-.507c.169-1.858.896-3.46 2.127-4.637.98-.93 2.148-1.538 3.441-1.538.169 0 .338.008.507.023.169-.015.338-.023.507-.023 1.293 0 2.461.608 3.441 1.538 1.231 1.177 1.958 2.779 2.127 4.637.015.169.023.338.023.507s-.008.338-.023.507z" />
                          </svg>
                        </div>
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                          Twilio WhatsApp Configuration
                        </h4>
                      </div>

                      {!isTwilioConfigured ? (
                        /* Twilio Setup Form */
                        <>
                          {/* Info Banner */}
                          <div className="mb-6 p-4 bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                            <div className="flex items-start">
                              <svg
                                className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5 mr-3 flex-shrink-0"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              <div className="flex-1">
                                <h5 className="text-sm font-medium text-red-800 dark:text-red-200">
                                  Twilio WhatsApp Setup
                                </h5>
                                <p className="text-xs text-red-700 dark:text-red-300 mt-1">
                                  Connect your Twilio WhatsApp Business account
                                  for reliable messaging infrastructure.
                                  <button
                                    onClick={() =>
                                      setShowTwilioGuide(!showTwilioGuide)
                                    }
                                    className="underline ml-1 font-medium hover:text-red-900"
                                  >
                                    {showTwilioGuide ? "Hide" : "View"} setup
                                    guide
                                  </button>
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Setup Guide */}
                          {showTwilioGuide && (
                            <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg">
                              <h5 className="font-medium text-black dark:text-white mb-3">
                                How to Get Your Twilio Credentials:
                              </h5>
                              <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700 dark:text-gray-300">
                                <li>
                                  Go to{" "}
                                  <a
                                    href="https://console.twilio.com/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-red-600 hover:underline"
                                  >
                                    Twilio Console
                                  </a>
                                </li>
                                <li>
                                  Sign up or log in to your Twilio account
                                </li>
                                <li>Navigate to Account → API Keys & Tokens</li>
                                <li>
                                  Copy your <strong>Account SID</strong> and{" "}
                                  <strong>Auth Token</strong>
                                </li>
                                <li>
                                  Get your WhatsApp <strong>From Number</strong>{" "}
                                  from Messaging → Senders
                                </li>
                              </ol>
                              <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                                <p className="text-xs text-red-800 dark:text-red-300">
                                  <strong>Benefits:</strong> Enterprise-grade
                                  reliability, global reach, advanced features,
                                  and 24/7 support from Twilio.
                                </p>
                              </div>
                            </div>
                          )}

                          {/* Configuration Form */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="mb-2 block text-sm font-medium text-black dark:text-white">
                                Account SID{" "}
                                <span className="text-red-500">*</span>
                              </label>
                              <input
                                type="text"
                                placeholder="Enter your Twilio Account SID"
                                className="w-full rounded border border-stroke bg-gray px-4 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                                value={twilioConfig.accountSid}
                                onChange={(e) =>
                                  setTwilioConfig({
                                    ...twilioConfig,
                                    accountSid: e.target.value,
                                  })
                                }
                              />
                            </div>
                            <div>
                              <label className="mb-2 block text-sm font-medium text-black dark:text-white">
                                Auth Token{" "}
                                <span className="text-red-500">*</span>
                              </label>
                              <input
                                type="password"
                                placeholder="Enter your Twilio Auth Token"
                                className="w-full rounded border border-stroke bg-gray px-4 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                                value={twilioConfig.authToken}
                                onChange={(e) =>
                                  setTwilioConfig({
                                    ...twilioConfig,
                                    authToken: e.target.value,
                                  })
                                }
                              />
                            </div>
                          </div>
                          <div className="mt-4">
                            <label className="mb-2 block text-sm font-medium text-black dark:text-white">
                              From Number{" "}
                              <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              placeholder="whatsapp:+1234567890"
                              className="w-full rounded border border-stroke bg-gray px-4 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                              value={twilioConfig.fromNumber}
                              onChange={(e) =>
                                setTwilioConfig({
                                  ...twilioConfig,
                                  fromNumber: e.target.value,
                                })
                              }
                            />
                          </div>

                          {/* Action Buttons */}
                          <div className="flex gap-3 mt-6">
                            <button
                              onClick={handleTwilioConfigSave}
                              disabled={twilioLoading}
                              className="inline-flex items-center justify-center rounded-md bg-red-600 px-6 py-3 text-center font-medium text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {twilioLoading
                                ? "Configuring..."
                                : "Save Twilio Configuration"}
                            </button>
                            <button
                              onClick={() => setSelectedIntegration(null)}
                              className="inline-flex items-center justify-center rounded-md border border-gray-300 px-6 py-3 text-center font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                            >
                              Cancel
                            </button>
                          </div>
                        </>
                      ) : (
                        /* Twilio Configured State */
                        <>
                          {/* Success Status */}
                          <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                            <div className="flex items-start">
                              <svg
                                className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5 mr-3 flex-shrink-0"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              <div className="flex-1">
                                <h5 className="text-sm font-medium text-green-800 dark:text-green-200">
                                  Twilio WhatsApp Successfully Connected
                                </h5>
                                <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                                  Your Twilio WhatsApp Business account is
                                  connected and ready to send messages.
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Twilio Details */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                              <h6 className="font-medium text-gray-900 dark:text-white mb-3">
                                Configuration Details
                              </h6>
                              <div className="space-y-2">
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600 dark:text-gray-400">
                                    Account SID:
                                  </span>
                                  <span className="text-sm font-medium text-gray-900 dark:text-white font-mono">
                                    {twilioConfig.accountSid || "Not available"}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600 dark:text-gray-400">
                                    From Number:
                                  </span>
                                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                                    {twilioConfig.fromNumber || "Not available"}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600 dark:text-gray-400">
                                    Status:
                                  </span>
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                                    Connected
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex gap-3">
                            <button
                              onClick={() => setIsTwilioConfigured(false)}
                              className="inline-flex items-center justify-center rounded-md bg-blue-600 px-6 py-3 text-center font-medium text-white hover:bg-blue-700"
                            >
                              Update Configuration
                            </button>
                            <button
                              onClick={handleTwilioConfigRemove}
                              disabled={twilioLoading}
                              className="inline-flex items-center justify-center rounded-md border border-red-600 px-6 py-3 text-center font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {twilioLoading
                                ? "Removing..."
                                : "Remove Configuration"}
                            </button>
                            <button
                              onClick={() => setSelectedIntegration(null)}
                              className="inline-flex items-center justify-center rounded-md border border-gray-300 px-6 py-3 text-center font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                            >
                              Close
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          
          {/* Delete Account - col-span-12 */}
          <div className="col-span-12">
            <div className="w-full rounded-sm border border-red-600 dark:border-red-500 bg-white dark:bg-gray-900 shadow-default">
              <div className="border-b border-red-600 px-7 py-4 dark:border-red-500">
                <h3 className="font-medium text-lg text-gray-900 dark:text-gray-100">
                  Delete Account
                </h3>
              </div>
              <div className="p-7 bg-white dark:bg-gray-900">
                <p className="mb-4 text-gray-700 dark:text-gray-300">
                  Once your account is deleted, all of its resources and data
                  will be permanently deleted. Before deleting your account,
                  please download any data or information that you wish to
                  retain
                </p>
                <button
                  onClick={handleDeleteClick}
                  className="inline-flex items-center justify-center rounded-md bg-red-600 px-10 py-3 text-center font-medium text-white hover:bg-red-700 dark:hover:bg-red-600"
                >
                  Delete Account
                </button>
              </div>
            </div>
          </div>

          {deleteModal && (
            <div className="fixed inset-0 flex items-center justify-center backdrop-blur-md bg-white/30 dark:bg-gray-900/30">
              <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow-lg">
                <h3 className="text-lg font-medium text-black dark:text-white">
                  Delete Account
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
                  Are you sure you want to delete your account?
                </p>
                <div className="flex justify-end mt-4">
                  <button
                    onClick={() => setDeleteModal(false)}
                    className="mr-2 px-4 py-2 border rounded text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    No, Keep It
                  </button>
                  <button
                    onClick={confirmDeleteAccount}
                    className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                  >
                    Yes, Delete
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default AccountSettingUI;
