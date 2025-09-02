// src/components/common/SubscriptionGate.tsx
import React from "react";
import { useSubscription } from "../../../context/SubscriptionContext";
import {  useLocation } from "react-router-dom";

const FullPageBanner: React.FC = () => {
    return (
        <>
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700 px-6">
  <div className="bg-white rounded-3xl shadow-2xl p-10 max-w-md w-full text-center">
    {/* Branding */}
    <img
      src="https://technians.com/wp-content/uploads/2021/09/main-logo.webp"
      alt="URLPT.Technians Logo"
      className="h-20 mx-auto mb-6"
    />

    {/* Suspended Message */}
    <h1 className="text-2xl font-bold text-gray-800 mb-4">Account Suspended</h1>
    <p className="text-gray-600 mb-6 leading-relaxed">
      Your account has been temporarily <strong>suspended</strong>.  
      Please renew your plan to continue using our services.
    </p>

    {/* CTA */}
    <a
      href="/settings"
      className="inline-block bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-transform transform hover:-translate-y-0.5"
    >
      Renew Plan 🔄
    </a>

    {/* Footer */}
    <div className="mt-8 text-xs text-gray-500">
      For support, contact: <a href="mailto:support@urlpt.technians.com" className="underline">support@urlpt.technians.com</a>
    </div>
  </div>
</div>



        </>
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
