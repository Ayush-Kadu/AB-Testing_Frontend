import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import apiCall from "../../utils/apiInterceptor";
import { ToastContainer, toast } from "react-toastify";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";

interface ChangePasswordForm {
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
}

const AccountSettingUI: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [showDowngradeModal, setShowDowngradeModal] = useState(false);
    const [activePlan, setActivePlan] = useState<any>(null);

    // Debug effect to log activePlan changes
    useEffect(() => {
        console.log("Active plan changed:", activePlan);
    }, [activePlan]);
    const [showModal, setShowModal] = useState(false);
    const [deleteModal, setDeleteModal] = useState(false);
    const [cancellationReason, setCancellationReason] = useState("");
    const [selectedReason, setSelectedReason] = useState("");
    const navigate = useNavigate();
    const user = useSelector((state: RootState) => state.user.user);

    const {
        register,
        handleSubmit,
        watch,
        reset,
        formState: { errors },
    } = useForm<ChangePasswordForm>();

    const newPassword = watch("newPassword");


    // Function to refresh subscription data
    const refreshSubscriptionData = async () => {
        try {
            const subscriptions: any = await apiCall.get("/subscription/user-subscription");
            console.log("Refreshed subscriptions:", subscriptions);

            if (Array.isArray(subscriptions) && subscriptions.length > 0) {
                const activeSubscription = subscriptions.find((sub: any) => sub.status === "active");
                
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
                            isCancelled: true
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
                            startDate: activeSubscription.startDate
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
                        isFreePlan: true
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
                    isFreePlan: true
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
                const subscriptions: any = await apiCall.get("/subscription/user-subscription");
                console.log("All subscriptions:", subscriptions);

                if (Array.isArray(subscriptions) && subscriptions.length > 0) {
                    // Find the active subscription
                    const activeSubscription = subscriptions.find((sub: any) => sub.status === "active");
                    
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
                                userCancellationReason: activeSubscription.userCancellationReason,
                                isCancelled: true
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
                                startDate: activeSubscription.startDate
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
                            isFreePlan: true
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
                        isFreePlan: true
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
                    isFreePlan: true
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
                userCancellationReason: cancellationReason || selectedReason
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
                    console.log("Free plan limits exhausted, clearing activePlan and redirecting to pricing");
                    setActivePlan(null);
                    
                    // Redirect to pricing after showing the error message
                    setTimeout(() => {
                        navigate('/pricing');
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
            toast.error(error.response?.data?.message || "Error canceling subscription");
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
                localStorage.clear()
                navigate("/")
            }
        } catch (error: any) {
            toast.error(error.response.data.message);
        }
    }

    const handleDeleteClick = () => {
        setDeleteModal(true);
    };

    const confirmDeleteAccount = async () => {
        setDeleteModal(false);
        await handleDeleteAccount();
    };

    const handleUpgradeClick = () => {
        // Navigate to pricing page with upgrade context and discount
        navigate("/pricing?discount=upgrade", { 
            state: { 
                isUpgrade: true, 
                currentPlan: activePlan?.subCriptionType,
                currentPrice: activePlan?.price 
            } 
        });
    };

    // const downloadInvoice = (subscriptionId: any) => {
    //     console.log('subscriptionId: ', subscriptionId);
    //     const link = document.createElement("a");
    //     link.href = `https://urlptapi.technians.in/api/subscription/download-invoice/${subscriptionId}`;
    //     link.setAttribute("download", `invoice-${subscriptionId}.pdf`);
    //     document.body.appendChild(link);
    //     link.click();
    //     document.body.removeChild(link);
    // };

    return (
        <>
            <ToastContainer />
            <div className="mx-auto max-w-270">
                {/* Grid layout */}
                <div className="grid grid-cols-12 gap-8">
                    {/* Change Password */}
                    <div className="col-span-12 md:col-span-6">
                        <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
                            <div className="p-7">
                                <div className="border-b border-stroke px-7 py-4 dark:border-strokedark">
                                    <h3 className="font-bold text-black dark:text-white text-center text-xl">
                                        Change Password
                                    </h3>
                                </div>
                                <form onSubmit={handleSubmit(onSubmit)}>
                                    {/* Current Password */}
                                    <div className="mb-5.5">
                                        <label className="mb-3 block text-sm font-medium text-black dark:text-white">
                                            Current Password
                                        </label>
                                        <input
                                            className="w-full rounded border border-stroke bg-gray px-4.5 py-3 text-black focus:border-primary focus-visible:outline-none dark:border-strokedark dark:bg-meta-4 dark:text-white dark:focus:border-primary"
                                            type="password"
                                            placeholder="Enter your current password"
                                            {...register("oldPassword", { required: "Current password is required" })}
                                        />
                                        {errors.oldPassword && <p className="text-red-500 text-sm">{errors.oldPassword.message}</p>}
                                    </div>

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
                                                minLength: { value: 6, message: "Password must be at least 6 characters" },
                                            })}
                                        />
                                        {errors.newPassword && <p className="text-red-500 text-sm">{errors.newPassword.message}</p>}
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
                                                validate: (value) => value === newPassword || "Passwords must match",
                                            })}
                                        />
                                        {errors.confirmPassword && <p className="text-red-500 text-sm">{errors.confirmPassword.message}</p>}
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
                    {user?.role !== 'template_manager' && (
                        <div className="col-span-12 md:col-span-6">
                            <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark mb-8">
                                <div className="border-b border-stroke px-7 py-4 dark:border-strokedark">
                                    <h3 className="font-medium text-lg text-black dark:text-white">Subscription Details</h3>
                                </div>
                                <div className="p-7">
                                    <div className="mb-6">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-sm font-medium text-black dark:text-white">Current Plan</span>
                                            <span className={`inline-flex items-center justify-center rounded-full py-1 px-3 text-sm font-medium 
                                ${activePlan?.status === "active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                                                {activePlan?.status === "active" ? "Active" : "No Plan"}
                                            </span>
                                        </div>
                                        <h4 className="text-xl font-semibold text-black dark:text-white">
                                            {activePlan?.subCriptionType || "No Active Plan"}
                                        </h4>
                                        <p className="text-sm text-body mt-1">
                                            {activePlan ? 
                                                activePlan.isFreePlan ? 
                                                    "Free plan - No billing" : 
                                                    `$ ${activePlan.price} ${activePlan.duration} billed` 
                                                : "No active subscription"}
                                        </p>
                                    </div>

                                    {activePlan?.status === "active" && (
                                        <>
                                            {!activePlan?.isFreePlan && (
                                                <>
                                                    <div className="flex justify-between mb-2">
                                                        <h5 className="text-sm font-medium text-black dark:text-white">
                                                            {activePlan?.isCancelled ? "Billing Start Date" : "Billing Start Date"}
                                                        </h5>
                                                        <span className="text-sm text-body">
                                                            {activePlan?.isCancelled ? "N/A" : 
                                                             activePlan?.startDate ? new Date(activePlan.startDate).toDateString() : "N/A"}
                                                        </span>
                                                    </div>
                                        <div className="flex justify-between mb-2">
                                                        <h5 className="text-sm font-medium text-black dark:text-white">
                                                            {activePlan?.isCancelled ? "Access Until" : "Next Billing Date"}
                                                        </h5>
                                            <span className="text-sm text-body">
                                                            {activePlan?.isCancelled ? 
                                                             (activePlan?.endDate ? new Date(activePlan.endDate).toDateString() : "N/A") :
                                                             (activePlan?.endDate && activePlan.endDate !== 'Never' ? new Date(activePlan.endDate).toDateString() : "You are on free plan")}
                                            </span>
                                        </div>
                                                </>
                                            )}
                                            
                                            {activePlan?.isCancelled && (
                                                <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                                                    <div className="flex items-center mb-2">
                                                        <svg className="w-4 h-4 text-yellow-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                                        </svg>
                                                        <span className="text-sm font-medium text-yellow-800">Subscription Cancelled</span>
                                                    </div>
                                                    <p className="text-xs text-yellow-700">
                                                        Your subscription has been cancelled. You will retain access to all features until {activePlan?.endDate ? new Date(activePlan.endDate).toDateString() : "the end of your billing period"}.
                                                        {activePlan?.remainingDays && activePlan.remainingDays > 0 && (
                                                            <span className="block mt-1 font-medium">
                                                                {activePlan.remainingDays} days remaining
                                                            </span>
                                                        )}
                                                    </p>
                                                    
                                                    {/* Display Cancellation Reason */}
                                                    {activePlan?.userCancellationReason && (
                                                        <div className="mt-3 pt-3 border-t border-yellow-300">
                                                            <div className="flex items-start">
                                                                <svg className="w-4 h-4 text-yellow-600 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                                                </svg>
                                                                <div>
                                                                    <p className="text-xs font-medium text-yellow-800">Cancellation Reason:</p>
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
                                                        <svg className="w-4 h-4 text-green-600 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                        </svg>
                                                        <div className="flex-1">
                                                            <p className="text-xs font-medium text-green-800">Recently Upgraded:</p>
                                                            <p className="text-xs text-green-700 mt-1">
                                                                From {activePlan.upgradeDetails.fromPackage.name} to {activePlan.upgradeDetails.toPackage.name}
                                                            </p>
                                                            <p className="text-xs text-green-600 mt-1">
                                                                Upgrade cost: ${activePlan.upgradeDetails.calculation.upgradeCost}
                                                            </p>
                                                            <p className="text-xs text-green-600 mt-1">
                                                                New billing cycle: {activePlan.upgradeDetails.calculation.totalNewDays} days
                                                            </p>
                                                            
                                                            {/* Detailed Upgrade Calculation */}
                                                            <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                                                                <h4 className="text-xs font-semibold text-green-800 mb-2">Upgrade Calculation Details:</h4>
                                                                <div className="space-y-1 text-xs text-green-700">
                                                                    <div className="flex justify-between">
                                                                        <span>Previous Plan Used:</span>
                                                                        <span>{activePlan.upgradeDetails.fromPackage.daysUsed} days</span>
                                                                    </div>
                                                                    <div className="flex justify-between">
                                                                        <span>Remaining Days:</span>
                                                                        <span>{activePlan.upgradeDetails.fromPackage.remainingDays} days</span>
                                                                    </div>
                                                                    <div className="flex justify-between">
                                                                        <span>Amount Left:</span>
                                                                        <span>${activePlan.upgradeDetails.fromPackage.amountLeft.toFixed(2)}</span>
                                                                    </div>
                                                                    <div className="flex justify-between">
                                                                        <span>New Plan Per Day:</span>
                                                                        <span>${activePlan.upgradeDetails.toPackage.perDayCost.toFixed(2)}</span>
                                                                    </div>
                                                                    <div className="flex justify-between">
                                                                        <span>Days Covered by Upgrade:</span>
                                                                        <span>{activePlan.upgradeDetails.calculation.daysCoveredByUpgrade} days</span>
                                                                    </div>
                                                                    <div className="flex justify-between font-semibold border-t border-green-300 pt-1">
                                                                        <span>New Billing Cycle:</span>
                                                                        <span>{activePlan.upgradeDetails.calculation.totalNewDays} days (30 + {activePlan.upgradeDetails.calculation.daysCoveredByUpgrade})</span>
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
                                                <h5 className="text-sm font-medium text-black dark:text-white">No Of Campaign</h5>
                                                <span className="text-sm text-body">
                                                    {activePlan.packageDetails?.noOfCampaign ?? "N/A"}
                                                </span>
                                            </div>

                                            <div className="flex justify-between mb-2">
                                                <h5 className="text-sm font-medium text-black dark:text-white">No Of Visitors</h5>
                                                <span className="text-sm text-body">
                                                    {activePlan.packageDetails?.noOfVisitors ?? "N/A"}
                                                </span>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                                            <p className="text-sm text-red-700">
                                                Your subscription has been cancelled. Free plan limits are exhausted. Please purchase a new plan to continue using the service.
                                            </p>
                                        </div>
                                    )}

                                    <div className="flex flex-col gap-2">
                                        {activePlan?.status === "active" && !activePlan?.isCancelled && !activePlan?.isFreePlan && activePlan?.price > 0 ? (
                                            <>
                                                <button
                                                    onClick={handleUpgradeClick}
                                                    className="inline-flex items-center justify-center rounded bg-green-600 py-2 px-6 font-medium text-white hover:bg-green-700"
                                                >
                                                    Upgrade Plan
                                                </button>
                                                <button
                                                    onClick={() => setShowDowngradeModal(true)}
                                                    className="inline-flex items-center justify-center rounded bg-blue-600 py-2 px-6 font-medium text-white hover:bg-blue-700"
                                                >
                                                    Downgrade Plan
                                                </button>
                                                <button
                                                    onClick={handleCancelClick}
                                                    disabled={loading}
                                                    className="inline-flex items-center justify-center rounded border border-stroke py-2 px-6 font-medium text-black hover:text-danger hover:border-danger dark:border-strokedark dark:text-white disabled:opacity-50 disabled:cursor-not-allowed">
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
                    {user?.role !== 'template_manager' && (
                        <div className="col-span-12 md:col-span-6">
                            <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark mb-8">
                                <div className="border-b border-stroke px-7 py-4 dark:border-strokedark">
                                    <h3 className="font-medium text-lg text-black dark:text-white">Plan History</h3>
                                </div>
                                <div className="p-7">
                                    <div className="text-center py-6">
                                        <div className="mb-4">
                                            <svg className="mx-auto h-12 w-12 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                        </div>
                                        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">View Your Plan History</h3>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                                            See all your subscription plans, upgrades, cancellations, and detailed information in one place.
                                        </p>
                                        <button
                                            onClick={() => navigate("/plan-history")}
                                            className="w-full inline-flex items-center justify-center rounded bg-blue-600 py-3 px-6 font-medium text-white hover:bg-blue-700 transition-colors"
                                        >
                                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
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
                            <div className="bg-white dark:bg-boxdark p-8 rounded-xl shadow-2xl max-w-lg w-full mx-4 border border-gray-200 dark:border-gray-700 max-h-[calc(100vh-10rem)] overflow-y-auto mt-8 relative">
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
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                                
                                {/* Header */}
                                <div className="text-center mb-6">
                                    <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/20 mb-4">
                                        <svg className="h-6 w-6 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                        </svg>
                                    </div>
                                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Cancel Subscription</h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-300">
                                        We're sorry to see you go! Help us improve by telling us why you're cancelling.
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
                                            "Other"
                                        ].map((reason) => (
                                            <label key={reason} className="flex items-center p-3 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors">
                                                <input
                                                    type="radio"
                                                    name="cancellationReason"
                                                    value={reason}
                                                    checked={selectedReason === reason}
                                                    onChange={(e) => setSelectedReason(e.target.value)}
                                                    className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 dark:border-gray-600"
                                                />
                                                <span className="ml-3 text-sm text-gray-700 dark:text-gray-300">{reason}</span>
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
                                        <svg className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                        </svg>
                                        <div>
                                            <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200">Important Notice</h4>
                                            <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                                                Your subscription will remain active until the end of your current billing period. You'll retain access to all features until then.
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
                                            navigate('/pricing');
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

                    {/* Delete Account - col-span-12 */}
                    <div className="col-span-12">
                        <div className="w-full rounded-sm border border-red-600 bg-white shadow-default dark:border-red-500 dark:bg-boxdark">
                            <div className="border-b border-red-600 px-7 py-4 dark:border-red-500">
                                <h3 className="font-medium text-lg text-black dark:text-white">Delete Account</h3>
                            </div>
                            <div className="p-7 bg-white dark:bg-boxdark">
                                <p className="mb-4">
                                    Once your account is deleted, all of its resources and data will be
                                    permanently deleted. Before deleting your account, please download any
                                    data or information that you wish to retain
                                </p>
                                <button
                                    onClick={handleDeleteClick}
                                    className="inline-flex items-center justify-center rounded-md bg-red-600 px-10 py-3 text-center font-medium text-white hover:bg-red-700">
                                    Delete Account
                                </button>
                            </div>
                        </div>
                    </div>

                    {deleteModal && (
                        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-md bg-white/30 dark:bg-gray-900/30">
                            <div className="bg-white dark:bg-boxdark p-6 rounded-lg shadow-lg">
                                <h3 className="text-lg font-medium text-black dark:text-white">Delete Account</h3>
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

            {/* Downgrade Feature Coming Soon Modal */}
            {showDowngradeModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4 pt-20">
                    <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full mx-4 transform transition-all duration-300 scale-100 max-h-[80vh] overflow-y-auto">
                        {/* Header with gradient background */}
                        <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 p-4 rounded-t-xl text-white relative overflow-hidden">
                            {/* Animated background elements */}
                            <div className="absolute top-0 left-0 w-full h-full">
                                <div className="absolute top-2 left-2 w-12 h-12 bg-white opacity-10 rounded-full animate-pulse"></div>
                                <div className="absolute bottom-2 right-2 w-8 h-8 bg-white opacity-10 rounded-full animate-pulse delay-1000"></div>
                                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-white opacity-5 rounded-full animate-ping"></div>
                            </div>
                            
                            {/* Content */}
                            <div className="relative z-10 text-center">
                                <div className="w-12 h-12 mx-auto mb-3 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-bold mb-1">Feature Coming Soon!</h3>
                                <p className="text-blue-100 text-xs">Downgrade functionality is currently in development</p>
                            </div>
                        </div>

                        {/* Body */}
                        <div className="p-4">
                            <div className="text-center mb-4">
                                <div className="w-16 h-16 mx-auto mb-3 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full flex items-center justify-center">
                                    <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                                    </svg>
                                </div>
                                <h4 className="text-base font-semibold text-gray-800 mb-2">Downgrade Feature</h4>
                                <p className="text-gray-600 text-xs leading-relaxed">
                                    We're working hard to bring you a seamless downgrade experience with credit calculations and prorated billing. 
                                    
                                </p>
                            </div>

                            {/* Feature highlights */}
                            <div className="space-y-2 mb-4">
                                <div className="flex items-center space-x-2">
                                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                                        <svg className="w-3 h-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                    <span className="text-xs text-gray-700">Credit calculation for remaining value</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                                        <svg className="w-3 h-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                    <span className="text-xs text-gray-700">Prorated billing adjustments</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                                        <svg className="w-3 h-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                    <span className="text-xs text-gray-700">Same billing cycle maintenance</span>
                                </div>
                            </div>

                            {/* Progress indicator */}
                            <div className="mb-4">
                                <div className="flex justify-between text-xs text-gray-500 mb-1">
                                    <span>Development Progress</span>
                                    <span>75%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-1.5">
                                    <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-1.5 rounded-full w-3/4 animate-pulse"></div>
                                </div>
                            </div>

                            {/* Action buttons */}
                            <div className="flex space-x-2">
                                <button
                                    onClick={() => setShowDowngradeModal(false)}
                                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 px-3 rounded-lg transition-colors duration-200 text-sm"
                                >
                                    Got it
                                </button>
                                <button
                                    onClick={() => {
                                        setShowDowngradeModal(false);
                                        // You can add a contact support action here
                                    }}
                                    className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-medium py-2 px-3 rounded-lg transition-all duration-200 transform hover:scale-105 text-sm"
                                >
                                    Contact Support
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );

};

export default AccountSettingUI;

