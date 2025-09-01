// src/components/common/SubscriptionGate.tsx
import React from "react";
import { useSubscription } from "../../../context/SubscriptionContext";
import { Link, useLocation } from "react-router-dom";

const FullPageBanner: React.FC = () => {
    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-red-600 via-red-700 to-red-900 text-white px-6 text-center">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl p-10 max-w-xl w-full">
                <h1 className="text-3xl font-bold mb-4">Account Suspended</h1>
                <p className="mb-6 text-lg leading-relaxed">
                    Your account has been <strong>suspended</strong>.
                    To continue using our services, please renew your plan.
                </p>
                <Link
                    to="/settings"
                    className="inline-block bg-white text-red-700 font-semibold px-6 py-3 rounded-lg shadow-md hover:bg-gray-100 transition"
                >
                    Renew Plan 🔄
                </Link>
            </div>
        </div>
    );
};

export const SubscriptionGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { status } = useSubscription();
    const location = useLocation();

    // Allowlist for renewal routes
    const allowedPaths = ["/settings", "/pricing"];
    const isAllowedRoute = allowedPaths.some(path => location.pathname.startsWith(path));

    if (status === "suspended" && !isAllowedRoute) {
        return <FullPageBanner />;
    }

    return <>{children}</>;
};
