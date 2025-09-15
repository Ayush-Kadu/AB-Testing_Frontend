import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import apiCall from "../../utils/apiInterceptor";
import { ToastContainer, toast } from "react-toastify";

interface Subscription {
    _id: string;
    subCriptionId?: string;
    subCriptionType: string;
    price: number;
    duration: string;
    startDate: string;
    endDate: string;
    status: string;
    remainCampaign: number;
    remainVisitors: number;
    remainEmail: number;
    remainSMS: number;
    cancelledAt?: string;
    userCancellationReason?: string;
    upgradedAt?: string;
    upgradeReason?: string;
    upgradedFrom?: string;
    upgradeCost?: number;
    proratedDays?: number;
    isFreePlan?: boolean;
    // Downgrade fields
    downgradedAt?: string;
    downgradeReason?: string;
    downgradedTo?: string;
    downgradedFrom?: string;
    creditAmount?: number;
    createdAt: string;
    updatedAt: string;
}

const PlanHistory: React.FC = () => {
    const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'all' | 'active' | 'cancelled' | 'upgraded' | 'downgraded'>('all');
    const navigate = useNavigate();

    useEffect(() => {
        fetchPlanHistory();
    }, []);

    const fetchPlanHistory = async () => {
        try {
            setLoading(true);
            const response: any = await apiCall.get("/subscription/user-subscription");
            console.log("Plan history data:", response);
            
            if (Array.isArray(response)) {
                setSubscriptions(response);
            }
        } catch (error) {
            console.error("Error fetching plan history:", error);
            toast.error("Failed to load plan history");
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (subscription: Subscription) => {
        // Check if this subscription was upgraded from (by checking if any other subscription has upgradedFrom pointing to this one)
        const wasUpgradedFrom = subscriptions.some(sub => 
            sub.upgradedFrom && sub.upgradedFrom.toString() === subscription.subCriptionId?.toString()
        );
        
        // Check if this subscription was downgraded to (by checking if any other subscription has downgradedTo pointing to this one)
        const wasDowngradedTo = subscriptions.some(sub => 
            sub.downgradedTo && sub.downgradedTo.toString() === subscription.subCriptionId?.toString()
        );
        
        // Check if this subscription was downgraded from (by checking if any other subscription has downgradedFrom pointing to this one)
        const wasDowngradedFrom = subscriptions.some(sub => 
            sub.downgradedFrom && sub.downgradedFrom.toString() === subscription.subCriptionId?.toString()
        );
        
        // Additional check: if this is a deactive subscription and there's a newer active subscription with higher price, it might be an upgrade
        const isLikelyUpgrade = subscription.status === "deactive" && !subscription.cancelledAt && !subscription.upgradedAt && !subscription.downgradedAt && !wasDowngradedTo && 
            subscriptions.some(sub => 
                sub.status === "active" && 
                sub.price > subscription.price && 
                new Date(sub.createdAt) > new Date(subscription.createdAt)
            );
        
        // Check if this is a downgrade (active subscription with proratedDays and creditAmount)
        const isDowngrade = subscription.status === "active" && subscription.proratedDays && subscription.creditAmount;
        
        if (subscription.status === "active" && !subscription.cancelledAt) {
            if (isDowngrade) {
                return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">Downgraded</span>;
            }
            return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Active</span>;
        } else if (subscription.cancelledAt) {
            return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">Cancelled</span>;
        } else if (subscription.upgradedAt || wasUpgradedFrom || isLikelyUpgrade) {
            return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">Upgraded</span>;
        } else if (subscription.downgradedAt || wasDowngradedTo || wasDowngradedFrom) {
            return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">Downgraded</span>;
        } else if (subscription.status === "deactive") {
            return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">Deactivated</span>;
        }
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">Unknown</span>;
    };

    const filteredSubscriptions = subscriptions.filter(subscription => {
        // Check if this subscription was upgraded from (by checking if any other subscription has upgradedFrom pointing to this one)
        const wasUpgradedFrom = subscriptions.some(sub => 
            sub.upgradedFrom && sub.upgradedFrom.toString() === subscription.subCriptionId?.toString()
        );
        
        // Check if this subscription was downgraded to (by checking if any other subscription has downgradedTo pointing to this one)
        const wasDowngradedTo = subscriptions.some(sub => 
            sub.downgradedTo && sub.downgradedTo.toString() === subscription.subCriptionId?.toString()
        );
        
        // Check if this subscription was downgraded from (by checking if any other subscription has downgradedFrom pointing to this one)
        const wasDowngradedFrom = subscriptions.some(sub => 
            sub.downgradedFrom && sub.downgradedFrom.toString() === subscription.subCriptionId?.toString()
        );
        
        // Additional check: if this is a deactive subscription and there's a newer active subscription with higher price, it might be an upgrade
        const isLikelyUpgrade = subscription.status === "deactive" && !subscription.cancelledAt && !subscription.upgradedAt && !subscription.downgradedAt && !wasDowngradedTo && 
            subscriptions.some(sub => 
                sub.status === "active" && 
                sub.price > subscription.price && 
                new Date(sub.createdAt) > new Date(subscription.createdAt)
            );
        
        // Check if this is a downgrade (active subscription with proratedDays and creditAmount)
        const isDowngrade = subscription.status === "active" && subscription.proratedDays && subscription.creditAmount;
        
        switch (activeTab) {
            case 'active':
                return subscription.status === "active" && !subscription.cancelledAt;
            case 'cancelled':
                return subscription.cancelledAt;
            case 'upgraded':
                return subscription.upgradedAt || wasUpgradedFrom || isLikelyUpgrade;
            case 'downgraded':
                // Check if this subscription was downgraded to (by checking if any other subscription has downgradedTo pointing to this one)
                const wasDowngradedTo = subscriptions.some(sub => 
                    sub.downgradedTo && sub.downgradedTo.toString() === subscription.subCriptionId?.toString()
                );
                return subscription.downgradedAt || wasDowngradedTo || wasDowngradedFrom || isDowngrade;
            default:
                return true;
        }
    });

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <>
            <ToastContainer />
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Plan History</h1>
                            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                View all your subscription plans and their details
                            </p>
                        </div>
                        <button
                            onClick={() => navigate("/settings")}
                            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 dark:bg-gray-800 dark:text-white dark:border-gray-600 dark:hover:bg-gray-700"
                        >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            Back to Settings
                        </button>
                    </div>
                </div>

                {/* Tabs */}
                <div className="mb-6">
                    <div className="border-b border-gray-200 dark:border-gray-700">
                        <nav className="-mb-px flex space-x-8">
                            {[
                                { key: 'all', label: 'All Plans', count: subscriptions.length },
                                { key: 'active', label: 'Active', count: subscriptions.filter(s => s.status === "active" && !s.cancelledAt).length },
                                { key: 'cancelled', label: 'Cancelled', count: subscriptions.filter(s => s.cancelledAt).length },
                                { key: 'upgraded', label: 'Upgraded', count: subscriptions.filter(s => {
                                    const wasUpgradedFrom = subscriptions.some(sub => 
                                        sub.upgradedFrom && sub.upgradedFrom.toString() === s.subCriptionId?.toString()
                                    );
                                    const isLikelyUpgrade = s.status === "deactive" && !s.cancelledAt && !s.upgradedAt && !s.downgradedAt && 
                                        subscriptions.some(sub => 
                                            sub.status === "active" && 
                                            sub.price > s.price && 
                                            new Date(sub.createdAt) > new Date(s.createdAt)
                                        );
                                    return s.upgradedAt || wasUpgradedFrom || isLikelyUpgrade;
                                }).length },
                                { key: 'downgraded', label: 'Downgraded', count: subscriptions.filter(s => {
                                    // Check if this subscription was downgraded to (by checking if any other subscription has downgradedTo pointing to this one)
                                    const wasDowngradedTo = subscriptions.some(sub => 
                                        sub.downgradedTo && sub.downgradedTo.toString() === s.subCriptionId?.toString()
                                    );
                                    // Check if this subscription was downgraded from (by checking if any other subscription has downgradedFrom pointing to this one)
                                    const wasDowngradedFrom = subscriptions.some(sub => 
                                        sub.downgradedFrom && sub.downgradedFrom.toString() === s.subCriptionId?.toString()
                                    );
                                    // Check if this is a downgrade (active subscription with proratedDays and creditAmount)
                                    const isDowngrade = s.status === "active" && s.proratedDays && s.creditAmount;
                                    return s.downgradedAt || wasDowngradedTo || wasDowngradedFrom || isDowngrade;
                                }).length },
                            ].map((tab) => (
                                <button
                                    key={tab.key}
                                    onClick={() => setActiveTab(tab.key as any)}
                                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                                        activeTab === tab.key
                                            ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                                    }`}
                                >
                                    {tab.label}
                                    <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
                                        activeTab === tab.key
                                            ? 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300'
                                            : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                                    }`}>
                                        {tab.count}
                                    </span>
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>

                {/* Plan Cards */}
                {filteredSubscriptions.length === 0 ? (
                    <div className="text-center py-12">
                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No plans found</h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            {activeTab === 'all' 
                                ? "You don't have any subscription plans yet."
                                : `No ${activeTab} plans found.`
                            }
                        </p>
                        <div className="mt-6">
                            <button
                                onClick={() => navigate("/pricing")}
                                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                            >
                                View Available Plans
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {filteredSubscriptions.map((subscription) => (
                            <div key={subscription._id} className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg border border-gray-200 dark:border-gray-700">
                                <div className="px-4 py-5 sm:p-6">
                                    {/* Header */}
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                                            {subscription.subCriptionType}
                                        </h3>
                                        {getStatusBadge(subscription)}
                                    </div>

                                    {/* Price */}
                                    <div className="mb-4">
                                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {subscription.isFreePlan ? 'Free' : formatCurrency(subscription.price)}
                                        </p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            {subscription.isFreePlan ? 'Lifetime access' : `${subscription.duration} billing`}
                                        </p>
                                    </div>

                                    {/* Dates */}
                                    <div className="space-y-2 mb-4">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500 dark:text-gray-400">Start Date:</span>
                                            <span className="text-gray-900 dark:text-white">{formatDate(subscription.startDate)}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500 dark:text-gray-400">End Date:</span>
                                            <span className="text-gray-900 dark:text-white">
                                                {subscription.isFreePlan ? 'Never' : formatDate(subscription.endDate)}
                                            </span>
                                        </div>
                                        {subscription.cancelledAt && (
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-500 dark:text-gray-400">Cancelled:</span>
                                                <span className="text-gray-900 dark:text-white">{formatDate(subscription.cancelledAt)}</span>
                                            </div>
                                        )}
                                        {subscription.upgradedAt && (
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-500 dark:text-gray-400">Upgraded:</span>
                                                <span className="text-gray-900 dark:text-white">{formatDate(subscription.upgradedAt)}</span>
                                            </div>
                                        )}
                                        {subscription.downgradedAt && (
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-500 dark:text-gray-400">Downgraded:</span>
                                                <span className="text-gray-900 dark:text-white">{formatDate(subscription.downgradedAt)}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Package Details */}
                                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 mb-4">
                                        <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Package Details:</h4>
                                        <div className="grid grid-cols-2 gap-2 text-xs">
                                            <div>
                                                <span className="text-gray-500 dark:text-gray-400">Campaigns:</span>
                                                <span className="ml-1 font-medium text-gray-900 dark:text-white">{subscription.remainCampaign}</span>
                                            </div>
                                            <div>
                                                <span className="text-gray-500 dark:text-gray-400">Visitors:</span>
                                                <span className="ml-1 font-medium text-gray-900 dark:text-white">{subscription.remainVisitors}</span>
                                            </div>
                                            <div>
                                                <span className="text-gray-500 dark:text-gray-400">Emails:</span>
                                                <span className="ml-1 font-medium text-gray-900 dark:text-white">{subscription.remainEmail}</span>
                                            </div>
                                            <div>
                                                <span className="text-gray-500 dark:text-gray-400">SMS:</span>
                                                <span className="ml-1 font-medium text-gray-900 dark:text-white">{subscription.remainSMS}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Special Information */}
                                    {subscription.isFreePlan && subscription.status === "active" && !subscription.cancelledAt && (
                                        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3 mb-4">
                                            <h4 className="text-sm font-medium text-green-800 dark:text-green-200 mb-1">Free Plan</h4>
                                            <p className="text-xs text-green-700 dark:text-green-300">
                                                You're currently using our free plan with basic features. Upgrade to unlock more capabilities!
                                            </p>
                                        </div>
                                    )}

                                    {subscription.userCancellationReason && (
                                        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3 mb-4">
                                            <h4 className="text-sm font-medium text-yellow-800 dark:text-yellow-200 mb-1">Cancellation Reason:</h4>
                                            <p className="text-xs text-yellow-700 dark:text-yellow-300 italic">
                                                "{subscription.userCancellationReason}"
                                            </p>
                                        </div>
                                    )}

                                    {subscription.upgradeCost && (
                                        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mb-4">
                                            <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-1">Upgrade Details:</h4>
                                            <div className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
                                                <div>Upgrade Cost: {formatCurrency(subscription.upgradeCost)}</div>
                                                {subscription.proratedDays && (
                                                    <div>Prorated Days: {subscription.proratedDays}</div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {(subscription.creditAmount && subscription.proratedDays) && (
                                        <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-3 mb-4">
                                            <h4 className="text-sm font-medium text-orange-800 dark:text-orange-200 mb-1">Downgrade Details:</h4>
                                            <div className="text-xs text-orange-700 dark:text-orange-300 space-y-1">
                                                <div>Credit Amount: {formatCurrency(subscription.creditAmount)}</div>
                                                <div>Adjusted Days: {subscription.proratedDays} days</div>
                                                <div>Total Billing Period: {30 + subscription.proratedDays} days</div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Actions */}
                                    <div className="flex space-x-2">
                                        {subscription.isFreePlan && subscription.status === "active" && !subscription.cancelledAt ? (
                                            <button
                                                onClick={() => navigate("/pricing")}
                                                className="flex-1 bg-blue-600 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-blue-700"
                                            >
                                                Upgrade to Premium
                                            </button>
                                        ) : subscription.status === "active" && !subscription.cancelledAt ? (
                                            <button
                                                onClick={() => navigate("/pricing")}
                                                className="flex-1 bg-blue-600 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-blue-700"
                                            >
                                                Upgrade Plan
                                            </button>
                                        ) : subscription.status === "deactive" && !subscription.cancelledAt && !subscription.upgradedAt ? (
                                            <button
                                                onClick={() => navigate("/pricing")}
                                                className="flex-1 bg-green-600 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-green-700"
                                            >
                                                Reactivate Plan
                                            </button>
                                        ) : null}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
};

export default PlanHistory;
