import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
    Card,
    CardContent,
    Typography,
    Box,
    Tabs,
    Tab,
    Button
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import apiCall from "../../utils/apiInterceptor";
import { ToastContainer } from "react-toastify";
import Me from "../../services/authServices";

const PricingUI: React.FC = () => {
    const [activeTab, setActiveTab] = useState<"monthly" | "yearly">("monthly");
    const [pricingPlans, setPricingPlans] = useState<{ monthly: any[]; yearly: any[] }>({ monthly: [], yearly: [] });
    const [activeSubscription, setActiveSubscription] = useState<string | null>(null);
    const [activeDuration, setActiveDuration] = useState<string | null>(null);
    const [endDate, setEndDate] = useState<string>("");
    const [startDate, setStartDate] = useState<string>("");
    const [remainPriceSoFar, setRemainPriceSoFar] = useState(0);
    const [loading] = useState(false);

    const navigate = useNavigate();
    const location = useLocation();
    const [upgradeContext, setUpgradeContext] = useState(location.state || {});
    
    // Get action from URL query parameters
    const urlParams = new URLSearchParams(location.search);
    const action = urlParams.get('action'); // 'upgrade' or 'downgrade'
    
    console.log("=== NAVIGATION STATE DEBUG ===");
    console.log("location.state:", location.state);
    console.log("location.search:", location.search);
    console.log("action from URL:", action);
    console.log("upgradeContext:", upgradeContext);
    console.log("=== END NAVIGATION STATE DEBUG ===");
    
    // Auto-detect upgrade scenario if user has active subscription
    const [isAutoUpgrade, setIsAutoUpgrade] = useState(false);

    // Update upgrade context when location state changes
    useEffect(() => {
        if (location.state) {
            setUpgradeContext(location.state);
        }
    }, [location.state]);

    useEffect(() => {
        const fetchPlansAndSubscription = async () => {
            try {
                const response: any = await apiCall.get("/pricing/get-packages");
                const monthlyPlans = response.monthly || [];
                const yearlyPlans = response.yearly || [];

                setPricingPlans({
                    monthly: monthlyPlans,
                    yearly: yearlyPlans,
                });

                const user: any = await Me();
                console.log("=== USER SUBSCRIPTION DATA ===");
                console.log("User subscription:", user?.user?.subscription);
                if (user?.user?.subscription && user.user.subscription.status === "active" && !user.user.subscription.cancelledAt) {
                    const { price, startDate, endDate, subCriptionType, duration } = user.user.subscription;
                    console.log("Active subscription details:", { price, startDate, endDate, subCriptionType, duration });

                    setActiveSubscription(subCriptionType);
                    setActiveDuration(duration);
                    setStartDate(startDate);
                    setEndDate(endDate);

                    const start = new Date(startDate);
                    const end = new Date(endDate);
                    const today = new Date();

                    const totalSubscriptionDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
                    const perDayPrice: any = price / totalSubscriptionDays;

                    const daysPassed = Math.ceil((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
                    const totalPriceUsedSoFar: any = daysPassed * perDayPrice;
                    setRemainPriceSoFar(price - totalPriceUsedSoFar.toFixed(2));
                    
                    // Auto-detect upgrade scenario if no explicit upgrade context is provided
                    if (!upgradeContext.isUpgrade && price > 0) {
                        console.log("=== AUTO-DETECTING UPGRADE SCENARIO ===");
                        console.log("Setting isAutoUpgrade to true");
                        console.log("Populating upgradeContext with:", {
                            isUpgrade: true,
                            currentPrice: price,
                            currentPlan: subCriptionType
                        });
                        setIsAutoUpgrade(true);
                        // Populate upgrade context with current subscription data
                        setUpgradeContext((prev: any) => ({
                            ...prev,
                            isUpgrade: true,
                            currentPrice: price,
                            currentPlan: subCriptionType
                        }));
                    }
                    
                    // If we have upgrade context from settings, ensure we have the current plan data
                    if (upgradeContext.isUpgrade && !upgradeContext.currentPrice) {
                        // Update the context with current subscription data
                        setUpgradeContext((prev: any) => ({
                            ...prev,
                            currentPrice: price,
                            currentPlan: subCriptionType
                        }));
                    }
                } else {
                    const defaultPlan = monthlyPlans.find((plan: any) => plan.isDefault == true);
                    if (defaultPlan) {
                        setActiveSubscription(defaultPlan.name);
                        setActiveDuration(defaultPlan.billingCycle);
                    }
                }
            } catch (error) {
                console.error("Error fetching plans or subscription:", error);
            }
        };

        fetchPlansAndSubscription();
    }, []);

    const handleSubscribe = async (packageId: string, packageName: string, price: number, noOfCampaign: number, noOfVisitors: number, emailLimit: number, SMSLimit: number) => {
        // Determine if this is an upgrade or downgrade scenario
        const currentPlanPrice = upgradeContext.currentPrice || 0;
        const currentPlanName = upgradeContext.currentPlan || activeSubscription;
        const isUpgradeScenario = upgradeContext.isUpgrade || (isAutoUpgrade && price > 0 && activeSubscription && price > currentPlanPrice);
        const isDowngradeScenario = (upgradeContext.isUpgrade || isAutoUpgrade) && price > 0 && activeSubscription && price < currentPlanPrice;
        
        console.log("=== PRICING UI DEBUG ===");
        console.log("upgradeContext:", upgradeContext);
        console.log("isAutoUpgrade:", isAutoUpgrade);
        console.log("activeSubscription:", activeSubscription);
        console.log("currentPlanPrice:", currentPlanPrice);
        console.log("currentPlanName:", currentPlanName);
        console.log("newPlanPrice:", price);
        console.log("isUpgradeScenario:", isUpgradeScenario);
        console.log("isDowngradeScenario:", isDowngradeScenario);
        console.log("=== END PRICING UI DEBUG ===");
        
        // Check downgrade eligibility if it's a downgrade scenario
        let downgradeEligibilityData = null;
        if (isDowngradeScenario) {
            try {
                console.log("=== CHECKING DOWNGRADE ELIGIBILITY ===");
                console.log("Current Plan:", currentPlanName, "- Price:", currentPlanPrice);
                console.log("New Plan:", packageName, "- Price:", price);
                
                console.log("Sending packageId to backend:", packageId);
                const eligibilityResponse: any = await apiCall.post("/subscription/check-downgrade-eligibility", {
                    newPackageId: packageId
                });
                
                if (!eligibilityResponse.eligible) {
                    // Show error message and return early
                    alert(eligibilityResponse.message);
                    return;
                }
                
                console.log("Downgrade eligible:", eligibilityResponse.details);
                console.log("Storing eligibility data:", eligibilityResponse.details);
                downgradeEligibilityData = eligibilityResponse.details;
            } catch (error: any) {
                console.error("Error checking downgrade eligibility:", error);
                console.error("Error response:", error.response?.data);
                console.error("Error status:", error.response?.status);
                if (error.response?.data?.message) {
                    alert(error.response.data.message);
                } else {
                    alert("Error checking downgrade eligibility. Please try again.");
                }
                return;
            }
        }
        
        // Always go through checkout flow for both purchases and upgrades to ensure GST calculation
        const checkoutData = {
            plan: packageName,
            price: price,
            package_id: packageId,
            duration: activeTab,
            startDate: startDate,
            endDate: endDate,
            totalPayPrice: price,  // Always use full plan price for display
            upgradePrice: isUpgradeScenario && price > currentPlanPrice
                ? (() => {
                    // Calculate remaining days in current cycle
                    const start = new Date(startDate);
                    const end = new Date(endDate);
                    const today = new Date();
                    
                    // Normalize dates to remove time component for accurate day calculation
                    const startDateOnly = new Date(start.getFullYear(), start.getMonth(), start.getDate());
                    const endDateOnly = new Date(end.getFullYear(), end.getMonth(), end.getDate());
                    const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
                    
                    const daysPassed = Math.floor((todayOnly.getTime() - startDateOnly.getTime()) / (1000 * 60 * 60 * 24));
                    const totalDays = Math.ceil((endDateOnly.getTime() - startDateOnly.getTime()) / (1000 * 60 * 60 * 24));
                    const remainingDays = totalDays - daysPassed;
                    
                    // Calculate new plan per day cost (use totalDays for consistency with backend)
                    const newPlanPerDayCost = price / totalDays;
                    
                    // Calculate upgrade cost: remaining days × new plan per day cost
                    const upgradeCost = remainingDays * newPlanPerDayCost;
                    
                    console.log("=== FRONTEND UPGRADE CALCULATION DEBUG ===");
                    console.log("Frontend - Original Start Date:", start.toISOString());
                    console.log("Frontend - Original End Date:", end.toISOString());
                    console.log("Frontend - Original Today:", today.toISOString());
                    console.log("Frontend - Normalized Start Date:", startDateOnly.toISOString());
                    console.log("Frontend - Normalized End Date:", endDateOnly.toISOString());
                    console.log("Frontend - Normalized Today:", todayOnly.toISOString());
                    console.log("Frontend - Days Passed:", daysPassed);
                    console.log("Frontend - Total Days:", totalDays);
                    console.log("Frontend - Remaining Days:", remainingDays);
                    console.log("Frontend - New Plan Price:", price);
                    console.log("Frontend - New Plan Per Day Cost:", newPlanPerDayCost);
                    console.log("Frontend - Upgrade Cost:", upgradeCost);
                    console.log("=== END FRONTEND UPGRADE CALCULATION DEBUG ===");
                    
                    return parseFloat(upgradeCost.toFixed(2));
                })()
                : price,  // For new purchases, use full price
            no_of_campaign: noOfCampaign,
            no_of_visitors: noOfVisitors,
            email_limit: emailLimit,
            SMS_limit: SMSLimit,
            isUpgrade: isUpgradeScenario && price > currentPlanPrice,
            isDowngrade: isDowngradeScenario,
            // Upgrade breakdown details
            upgradeDetails: isUpgradeScenario && price > currentPlanPrice ? (() => {
                const start = new Date(startDate);
                const end = new Date(endDate);
                const today = new Date();
                
                // Normalize dates to remove time component for accurate day calculation
                const startDateOnly = new Date(start.getFullYear(), start.getMonth(), start.getDate());
                const endDateOnly = new Date(end.getFullYear(), end.getMonth(), end.getDate());
                const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
                
                const daysPassed = Math.floor((todayOnly.getTime() - startDateOnly.getTime()) / (1000 * 60 * 60 * 24));
                const totalDays = Math.ceil((endDateOnly.getTime() - startDateOnly.getTime()) / (1000 * 60 * 60 * 24));
                const remainingDays = totalDays - daysPassed;
                const newPlanPerDayCost = price / totalDays;
                const upgradeCost = remainingDays * newPlanPerDayCost;
                
                console.log("=== FRONTEND UPGRADE DETAILS DEBUG ===");
                console.log("Frontend Details - Current Plan:", currentPlanName, "- Price:", currentPlanPrice);
                console.log("Frontend Details - New Plan:", packageName, "- Price:", price);
                console.log("Frontend Details - Remaining Days:", remainingDays);
                console.log("Frontend Details - New Plan Per Day Cost:", newPlanPerDayCost);
                console.log("Frontend Details - Upgrade Cost:", upgradeCost);
                console.log("=== END FRONTEND UPGRADE DETAILS DEBUG ===");
                
                return {
                    currentPlan: currentPlanName,
                    currentPrice: currentPlanPrice,
                    newPlan: packageName,
                    newPrice: price,
                    remainingDays: remainingDays,
                    newPlanPerDayCost: newPlanPerDayCost,
                    remainingValue: parseFloat(upgradeCost.toFixed(2)),
                    upgradeDiscount: parseFloat(upgradeCost.toFixed(2))
                };
            })() : null,
            // Downgrade breakdown details
            downgradeDetails: isDowngradeScenario ? {
                currentPlan: currentPlanName,
                currentPrice: currentPlanPrice,
                newPlan: packageName,
                newPrice: price,
                remainingValue: parseFloat(remainPriceSoFar.toFixed(2)),
                creditAmount: currentPlanPrice - price,
                // Include eligibility data for proper payment calculation
                eligibilityData: downgradeEligibilityData
            } : null
        };

        console.log("Final checkout data being sent:", checkoutData);
        navigate("/pricing/checkout", { state: checkoutData });
    };

    const filteredPlans = pricingPlans[activeTab].filter(plan => {
        // Always exclude Free plan from yearly tab
        if (activeTab === "yearly" && plan.name === "Free") return false;
        
        // Get current plan price for filtering
        const currentPlanPrice = upgradeContext.currentPrice || 0;
        
        // If we have an action from URL query parameters, filter accordingly
        if (action === 'upgrade') {
            // Show only plans with higher price than current plan
            return plan.price > currentPlanPrice;
        } else if (action === 'downgrade') {
            // Show only plans with lower price than current plan
            return plan.price < currentPlanPrice && plan.price > 0; // Exclude free plan from downgrade
        }
        
        // Default behavior - show all plans
        return true;
    });


    return (
        <>
            <ToastContainer />
            <div className="px-4 md:px-6">
                {/* Upgrade/Downgrade Information Banner */}
                {(upgradeContext.isUpgrade || isAutoUpgrade || action) && (
                    <div className={`mb-6 p-4 border rounded-lg ${
                        action === 'upgrade' ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' :
                        action === 'downgrade' ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800' :
                        'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                    }`}>
                        <div className="flex items-start">
                            <svg className={`h-5 w-5 mt-0.5 mr-3 flex-shrink-0 ${
                                action === 'upgrade' ? 'text-green-600 dark:text-green-400' :
                                action === 'downgrade' ? 'text-orange-600 dark:text-orange-400' :
                                'text-blue-600 dark:text-blue-400'
                            }`} fill="currentColor" viewBox="0 0 20 20">
                                {action === 'upgrade' ? (
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                ) : action === 'downgrade' ? (
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3.586L7.707 9.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 10.586V7z" clipRule="evenodd" />
                                ) : (
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                )}
                            </svg>
                            <div>
                                <h4 className={`text-sm font-medium ${
                                    action === 'upgrade' ? 'text-green-800 dark:text-green-200' :
                                    action === 'downgrade' ? 'text-orange-800 dark:text-orange-200' :
                                    'text-blue-800 dark:text-blue-200'
                                }`}>
                                    {action === 'upgrade' ? 'Upgrade Your Plan' :
                                     action === 'downgrade' ? 'Downgrade Your Plan' :
                                     'Change Your Plan'}
                                </h4>
                                <p className={`text-xs mt-1 ${
                                    action === 'upgrade' ? 'text-green-700 dark:text-green-300' :
                                    action === 'downgrade' ? 'text-orange-700 dark:text-orange-300' :
                                    'text-blue-700 dark:text-blue-300'
                                }`}>
                                    {action === 'upgrade' ? (
                                        <>You're currently on the <strong>{upgradeContext.currentPlan || activeSubscription}</strong> plan. 
                                        Choose a higher plan below to unlock more features. Upgrade costs will be prorated based on your remaining billing period.</>
                                    ) : action === 'downgrade' ? (
                                        <>You're currently on the <strong>{upgradeContext.currentPlan || activeSubscription}</strong> plan. 
                                        Choose a lower plan below. You'll receive credits for the remaining value of your current plan.</>
                                    ) : (
                                        <>You're currently on the <strong>{upgradeContext.currentPlan || activeSubscription}</strong> plan. 
                                        Choose a different plan below. Higher plans will be prorated with upgrade discounts, while lower plans will provide credits for the remaining value.</>
                                    )}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
                
                <Box sx={{ width: "100%", mb: 4 }}>
                    <Tabs
                        value={activeTab === "monthly" ? 0 : 1}
                        onChange={(_, value) => setActiveTab(value === 0 ? "monthly" : "yearly")}
                    >
                        <Tab label="Monthly" />
                        <Tab label="Yearly" />
                    </Tabs>
                </Box>

                <div className="grid gap-y-10 lg:grid-cols-3 lg:gap-x-6">
                    {filteredPlans.map((plan: any) => {
                        const isActive =
                            plan.name === activeSubscription &&
                            plan.billingCycle === activeDuration;

                        return (
                            <Card
                                key={plan._id}
                                className={`p-6 min-h-[400px] shadow-lg border rounded-xl transition-all ${isActive ? "border-2 border-indigo-700 bg-blue-100" : ""
                                    }`}
                            >
                                <CardContent>
                                    <Typography variant="h6" className="font-bold">
                                        <span className="text-lg">{plan.name}</span>
                                    </Typography>
                                    <Typography variant="h4" className="font-bold">
                                        $ {plan.price}{" "}
                                        <span className="ml-1 text-sm text-gray-500">
                                            / {activeTab === "monthly" ? "month" : "year"}
                                        </span>
                                    </Typography>
                                    <Button
                                        variant="contained"
                                        fullWidth
                                        className={`mt-4 ${isActive ? "bg-green-600" : 
                                            action === 'upgrade' ? "bg-green-600" :
                                            action === 'downgrade' ? "bg-orange-600" :
                                            upgradeContext.isUpgrade && plan.price > upgradeContext.currentPrice ? "bg-green-600" : "bg-indigo-700"
                                            } text-white`}
                                        onClick={() =>
                                            handleSubscribe(plan._id, plan.name, plan.price, plan.noOfCampaign, plan.noOfVisitors, plan.emailLimit, plan.SMSLimit)
                                        }
                                        disabled={isActive || loading}
                                    >
                                        {loading ? "Processing..." :
                                         isActive ? "Current Plan" : 
                                         action === 'upgrade' ? "Upgrade Plan" :
                                         action === 'downgrade' ? "Downgrade Plan" :
                                         upgradeContext.isUpgrade && plan.price > upgradeContext.currentPrice ? "Upgrade Plan" : 
                                         isAutoUpgrade && plan.price < (upgradeContext.currentPrice || 0) ? "Downgrade Plan" :
                                         "Choose Plan"}
                                    </Button>
                                    <div className="mt-6">
                                        <Typography variant="subtitle1" className="font-bold mb-2">
                                            Features:
                                        </Typography>

                                        <div className="grid gap-3 text-sm bg-gray-50 p-4 rounded-lg shadow-sm border">
                                            {/* Core Limits */}
                                            <div className="flex items-center gap-3">
                                                <CheckCircleIcon className="text-green-600" fontSize="small" />
                                                <span>Campaigns: <strong>{plan.noOfCampaign}</strong></span>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <CheckCircleIcon className="text-green-600" fontSize="small" />
                                                <span>Visitors: <strong>{plan.noOfVisitors}</strong></span>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <CheckCircleIcon className="text-green-600" fontSize="small" />
                                                <span>Email Limit: <strong>{plan.emailLimit}</strong></span>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <CheckCircleIcon className="text-green-600" fontSize="small" />
                                                <span>SMS Limit: <strong>{plan.SMSLimit}</strong></span>
                                            </div>

                                            {/* Additional Features */}
                                            {/* {plan.features?.length > 0 && (
                                                <>
                                                    <hr className="my-2 border-gray-300" />
                                                    {plan.features.map((feature: string, i: number) => (
                                                        <div key={i} className="flex items-center gap-3">
                                                            <CheckCircleIcon className="text-green-600" fontSize="small" />
                                                            <span>{feature}</span>
                                                        </div>
                                                    ))}
                                                </>
                                            )} */}
                                        </div>
                                    </div>

                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            </div>
        </>
    );
};

export default PricingUI;