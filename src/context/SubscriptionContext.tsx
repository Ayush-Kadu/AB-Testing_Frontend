import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import Me from "../services/authServices"; // API for current user
import apiCall from "../utils/apiInterceptor";
import { useLocation } from "react-router-dom";

interface Subscription {
    [key: string]: any;
}

type SubscriptionStatus =
    | "free"
    | "active"
    | "cancelled"
    | "grace"
    | "limited"
    | "suspended"
    | "visitor_limit_exhausted"
    | "none"; // none = not logged in / no info yet

interface SubscriptionContextType {
    subscription: Subscription | null;
    status: SubscriptionStatus;
    startDate: string | null;
    endDate: string | null;
    setSubscription: React.Dispatch<React.SetStateAction<Subscription | null>>;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export const SubscriptionProvider = ({ children }: { children: ReactNode }) => {
    const location = useLocation(); // detects route changes
    const [subscription, setSubscription] = useState<Subscription | null>(null);
    const [status, setStatus] = useState<SubscriptionStatus>("none");
    const [startDate, setStartDate] = useState<string | null>(null);
    const [endDate, setEndDate] = useState<string | null>(null);

    const formatDate = (date: Date | null) => {
        return date ? date.toLocaleDateString("en-GB") : "-";
    };

    useEffect(() => {
        const checkSubscriptionStatus = async () => {
            // Check if user is authenticated before making API calls
            const authToken = localStorage.getItem('authToken');
            if (!authToken) {
                console.log('🔒 No auth token found, skipping subscription check');
                setStatus("none");
                setStartDate(null);
                setEndDate(null);
                return;
            }

            try {
                const user: any = await Me();
                //   console.log("Full user response:", user?.user?.createdAt);
                const sub = user?.user?.subscription;
                const userRole = user?.user?.role || 'user'; // default to 'user' if role is undefined
                 console.log("Fetched subscription:", userRole);
                if (userRole ==='user'){ 

                    if (!sub) {
                        const createdAt = user?.user?.createdAt
                            ? new Date(user.user.createdAt)
                            : null;

                        if (!createdAt) {
                            setStatus("free"); // fallback
                            // Don't return here - continue to visitor limit check
                        } else {
                            const now = new Date();
                            const daysSinceSignup = Math.floor(
                                (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24)
                            );

                            if (daysSinceSignup <= 7) {
                                setStatus("free"); // full free plan
                            } else if (daysSinceSignup <= 10) {
                                setStatus("limited"); // limited free access
                            } else {
                                setStatus("suspended"); // completely blocked until they buy
                            }
                            // Don't return here - continue to visitor limit check
                        }
                    } else {
                        setSubscription(sub);

                        // set activation and ending dates
                        const start = sub.startDate ? new Date(sub.startDate) : null;
                        const end = sub.endDate ? new Date(sub.endDate) : null;

                        setStartDate(formatDate(start));
                        setEndDate(formatDate(end));

                        if (sub.status === "active" && end) {
                            const now = new Date();

                            // Check if subscription is cancelled but still active (graceful cancellation)
                            if (sub.cancelledAt) {
                                setStatus("cancelled");
                                // Don't return here - continue to visitor limit check
                            }

                            if (now <= end) {
                                setStatus("active");
                                // Don't return here - continue to visitor limit check
                            } else {
                                const daysSinceExpiry = Math.floor(
                                    (now.getTime() - end.getTime()) / (1000 * 60 * 60 * 24)
                                );

                                if (daysSinceExpiry <= 7) {
                                    setStatus("grace");
                                } else if (daysSinceExpiry <= 10) {
                                    setStatus("limited");
                                } else {
                                    setStatus("suspended");
                                }
                            }
                        } else if (sub.status === "deactive") {
                            if (sub.updatedAt) {
                                const graceStart = new Date(sub.updatedAt);
                                const now = new Date();

                                const daysSinceGraceStart = Math.floor(
                                    (now.getTime() - graceStart.getTime()) / (1000 * 60 * 60 * 24)
                                );

                                if (daysSinceGraceStart <= 7) {
                                    setStatus("grace");
                                } else if (daysSinceGraceStart <= 10) {
                                    setStatus("limited");
                                } else {
                                    setStatus("suspended");
                                }
                            } else {
                                setStatus("suspended");
                            }
                        } else {
                            setStatus("suspended");
                        }
                    }

                    // Check visitor limit after determining subscription status
                    console.log("🎯 About to check visitor limit for subscription status");
                    try {
                        console.log("🔍 Checking visitor limit...");
                        console.log("🔍 Current status before visitor check:", status);
                        const visitorLimitResponse = await apiCall.get('/visitors/get-visitor-limit');
                        console.log("📊 Visitor limit response:", visitorLimitResponse);
                        console.log("📊 Response data:", visitorLimitResponse.data);
                        console.log("📊 Success status:", visitorLimitResponse.data?.success);
                        console.log("📊 Full response structure:", JSON.stringify(visitorLimitResponse.data, null, 2));

                        // Check if the response has the expected structure
                        if (visitorLimitResponse.data && typeof visitorLimitResponse.data.success === 'boolean') {
                            if (visitorLimitResponse.data.success === false) {
                                // Visitor limit exhausted - override current status
                                console.log("🚨 Visitor limit exhausted! Setting status to visitor_limit_exhausted");
                                console.log("🚨 Previous status was:", status);
                                setStatus("visitor_limit_exhausted");
                                console.log("🚨 Status set to visitor_limit_exhausted");
                            } else {
                                console.log("✅ Visitor limit check passed, keeping current status:", status);
                                console.log("✅ Success status was:", visitorLimitResponse.data.success);
                            }
                        } else if (visitorLimitResponse.data && visitorLimitResponse.data.maxVisitors && visitorLimitResponse.data.currentVisitorCount) {
                            // Handle the current response format: check if limit is reached
                            const { maxVisitors, currentVisitorCount } = visitorLimitResponse.data;
                            console.log("📊 Checking limit from response data:", `${currentVisitorCount}/${maxVisitors}`);

                            if (currentVisitorCount >= maxVisitors) {
                                console.log("🚨 Visitor limit reached based on count! Setting status to visitor_limit_exhausted");
                                console.log("🚨 Previous status was:", status);
                                setStatus("visitor_limit_exhausted");
                                console.log("🚨 Status set to visitor_limit_exhausted");
                            } else {
                                console.log("✅ Visitor limit not reached, keeping current status:", status);
                            }
                        } else {
                            console.log("⚠️ Unexpected API response structure, keeping current status:", status);
                            console.log("⚠️ Response data:", visitorLimitResponse.data);
                        }
                    } catch (visitorError: any) {
                        console.error("❌ Error checking visitor limit:", visitorError);
                        console.error("❌ Error details:", visitorError.response?.data || visitorError.message);
                        // Don't override subscription status if visitor limit check fails
                    }
                }
            } catch (error) {
                console.error("Error checking subscription status:", error);
                // Only set status to "none" if we have an auth token but the API call failed
                const authToken = localStorage.getItem('authToken');
                if (authToken) {
                    setStatus("none");
                    setStartDate(null);
                    setEndDate(null);
                }
            }

        };

        checkSubscriptionStatus();
    }, [location.pathname]); // Re-run when route changes


    return (
        <SubscriptionContext.Provider
            value={{ subscription, status, startDate, endDate, setSubscription }}
        >
            {children}
        </SubscriptionContext.Provider>
    );
};

export const useSubscription = () => {
    const context = useContext(SubscriptionContext);
    if (!context) throw new Error("useSubscription must be used within SubscriptionProvider");
    return context;
};
