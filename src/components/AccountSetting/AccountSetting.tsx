import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Me from "../../services/authServices";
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
    const [activePlan, setActivePlan] = useState<any>(null);

    // Debug effect to log activePlan changes
    useEffect(() => {
        console.log("Active plan changed:", activePlan);
    }, [activePlan]);
    const [showModal, setShowModal] = useState(false);
    const [deleteModal, setDeleteModal] = useState(false);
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

    useEffect(() => {
        const checkSubscriptionStatus = async () => {
            try {
                const user: any = await Me();
                console.log("Full user response:", user?.user?.subscription);

                if (user?.user?.subscription && user?.user?.subscription?.status === "active") {
                    console.log("Setting active plan:", user.user.subscription);
                    setActivePlan(user?.user?.subscription);
                } else {
                    // No active subscription - just set activePlan to null
                    console.log("No active subscription found, setting activePlan to null");
                    setActivePlan(null);
                }
            } catch (error) {
                console.error("Error checking subscription status:", error);
                setActivePlan(null);
            }
        };

        checkSubscriptionStatus();
    }, []);

    const processSubscriptionCancellation = async () => {
        try {
            setLoading(true);
            console.log("Starting subscription cancellation process...");
            const response: any = await apiCall.post(`/subscription/cancel`);
            console.log("Cancel Response:", response);

            if (response.success) {
                if (response.redirectToPricing) {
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
                    // Successfully switched to free plan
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
                    {/* Change Password - col-span-6 for regular users, col-span-12 for template managers */}
                    <div className={`${user?.role === 'template_manager' ? 'col-span-12' : 'col-span-12 md:col-span-6'}`}>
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
                                            {activePlan ? `$ ${activePlan.price} ${activePlan.duration} billed` : "No active subscription"}
                                        </p>
                                    </div>

                                    {activePlan?.status === "active" && (
                                        <div className="flex justify-between mb-2">
                                            <h5 className="text-sm font-medium text-black dark:text-white">Next Billing Date</h5>
                                            <span className="text-sm text-body">
                                                {activePlan?.endDate ? new Date(activePlan.endDate).toDateString() : "N/A"}
                                            </span>
                                        </div>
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
                                        <button
                                            onClick={() => navigate("/pricing")}
                                            className="inline-flex items-center justify-center rounded bg-blue-600 py-2 px-6 font-medium text-white hover:bg-blue-700"
                                        >
                                            {activePlan?.status === "active" ? "Upgrade Plan" : "Purchase Plan"}
                                        </button>
                                        {activePlan?.status === "active" && (
                                            <>
                                                <button
                                                    onClick={handleCancelClick}
                                                    disabled={loading}
                                                    className="inline-flex items-center justify-center rounded border border-stroke py-2 px-6 font-medium text-black hover:text-danger hover:border-danger dark:border-strokedark dark:text-white disabled:opacity-50 disabled:cursor-not-allowed">
                                                    {loading ? "Cancelling..." : "Cancel Subscription"}
                                                </button>

                                                {/* <button
                                                    onClick={() => downloadInvoice(activePlan?.subCriptionId)}
                                                    className="inline-flex items-center justify-center rounded border border-blue-600 py-2 px-6 font-medium text-blue-600 hover:bg-blue-50">
                                                    Download Invoice
                                                </button> */}
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Confirmation Modal */}
                    {showModal && (
                        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-md bg-white/30 dark:bg-gray-900/30 z-50">
                            <div className="bg-white dark:bg-boxdark p-6 rounded-lg shadow-lg max-w-md w-full mx-4">
                                <h3 className="text-lg font-medium text-black dark:text-white mb-4">Cancel Subscription</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
                                    Are you sure you want to cancel your subscription? You can also upgrade to a better plan instead.
                                </p>
                                <div className="flex flex-col space-y-3">
                                    <button
                                        onClick={confirmCancelSubscription}
                                        className="w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                                    >
                                        Yes, Cancel Subscription
                                    </button>
                                    <button
                                        onClick={() => {
                                            setShowModal(false);
                                            navigate('/pricing');
                                        }}
                                        className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                                    >
                                        Upgrade Plan Instead
                                    </button>
                                    <button
                                        onClick={() => setShowModal(false)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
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
        </>
    );

};

export default AccountSettingUI;

