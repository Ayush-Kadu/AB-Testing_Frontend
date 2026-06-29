import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useSubscription } from "../../../context/SubscriptionContext";
import { X } from "lucide-react";

const SubscriptionBanner: React.FC = () => {
  const { subscription, status, endDate } = useSubscription();
  const [dismissed, setDismissed] = useState(false);

  // Debug logging
  console.log("🎯 SubscriptionBanner - Current status:", status);
  console.log("🎯 SubscriptionBanner - Subscription:", subscription);
  console.log("🎯 SubscriptionBanner - End date:", endDate);

  // Check if dismissed in this session
  useEffect(() => {
    const dismissedFlag = sessionStorage.getItem("subscriptionBannerDismissed");
    if (dismissedFlag === "true") {
      setDismissed(true);
    }
  }, []);

  const location = window.location.pathname;
  if (location.includes('/preview')) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    sessionStorage.setItem("subscriptionBannerDismissed", "true");
  };

  if (dismissed) {
    console.log("🚫 SubscriptionBanner - Dismissed, not showing");
    return null;
  }

  /* LAYOUT ARCHITECTURE CHANGES:
    - Container base set to `sticky top-0` and `z-10` to sit cleanly beneath the sidebar layer
    - `w-full` background ensures the color gradient flows smoothly underneath the sidebar
    - Content inner wrapper handles desktop structural indentation via `lg:pl-[260px]`
    - Right padding `pr-14` leaves a safety margin for the absolute close button
  */
  const containerBase = "sticky top-0 w-full z-10 shadow-md transition-all duration-300";
  
  const innerContentBase = "w-full flex flex-col md:flex-row items-center justify-center gap-3 md:gap-6 px-4 pr-14 lg:pl-[260px] py-3 text-sm md:text-base font-semibold text-center md:text-left relative box-border";

  console.log("🎨 SubscriptionBanner - Rendering banner for status:", status);

  if (status === "free") {
    console.log("🆓 Showing FREE plan banner");
    return (
      <div className={`${containerBase} bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700`}>
        <div className={innerContentBase}>
          <span className="text-white">
            Welcome! You’re on the <strong>Free Plan</strong>.{" "}
            {subscription?.subCriptionType ? (
              <span>Your {subscription.subCriptionType} plan has expired.</span>
            ) : (
              <span>Upgrade anytime to unlock premium features.</span>
            )}
          </span>
          <Link
            to="/pricing"
            className="shrink-0 bg-white text-blue-600 font-bold px-4 py-1.5 rounded-lg shadow hover:bg-gray-100 transition text-xs md:text-sm"
          >
            Upgrade Now
          </Link>
          <button
            onClick={handleDismiss}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white transition"
          >
            <X size={20} />
          </button>
        </div>
      </div>
    );
  }

  if (status === "active") {
    return (
      <div className={`${containerBase} bg-gradient-to-r from-green-500 via-green-600 to-green-700`}>
        <div className={innerContentBase}>
          <span className="text-white">
            Your <strong>{subscription?.subCriptionType}</strong> plan is active
            until <strong>{endDate}</strong>. Enjoy all features.
          </span>
          <button
            onClick={handleDismiss}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white transition"
          >
            <X size={20} />
          </button>
        </div>
      </div>
    );
  }

  if (status === "cancelled") {
    return (
      <div className={`${containerBase} bg-gradient-to-r from-yellow-500 via-yellow-600 to-yellow-700`}>
        <div className={innerContentBase}>
          <span className="text-black">
            Your <strong>{subscription?.subCriptionType}</strong> plan is cancelled but you still have access
            until <strong>{endDate}</strong>. Enjoy all features until then.
          </span>
          <button
            onClick={handleDismiss}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-black/80 hover:text-black transition"
          >
            <X size={20} />
          </button>
        </div>
      </div>
    );
  }

  if (status === "grace") {
    return (
      <div className={`${containerBase} bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600`}>
        <div className={innerContentBase}>
          <span className="text-black">
            Your subscription has expired, but you’re in a{" "}
            <strong>7-day Grace Period</strong>. Renew now to avoid losing access.
          </span>
          <Link
            to="/pricing"
            className="shrink-0 bg-black text-yellow-300 font-bold px-4 py-1.5 rounded-lg hover:bg-gray-800 transition text-xs md:text-sm shadow-sm"
          >
            Renew Now
          </Link>
          <button
            onClick={handleDismiss}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-black/80 hover:text-black transition"
          >
            <X size={20} />
          </button>
        </div>
      </div>
    );
  }

  if (status === "limited") {
    return (
      <div className={`${containerBase} bg-gradient-to-r from-orange-500 via-orange-600 to-orange-700`}>
        <div className={innerContentBase}>
          <span className="text-white">
            You’re on <strong>Limited Access</strong>. Some features are locked.
            Please renew to continue enjoying full benefits.
          </span>
          <Link
            to="/pricing"
            className="shrink-0 bg-white text-orange-600 font-bold px-4 py-1.5 rounded-lg hover:bg-gray-100 transition text-xs md:text-sm"
          >
            Renew Plan
          </Link>
          <button
            onClick={handleDismiss}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white transition"
          >
            <X size={20} />
          </button>
        </div>
      </div>
    );
  }

  if (status === "suspended") {
    return (
      <div className={`${containerBase} bg-gradient-to-r from-red-600 via-red-700 to-red-800`}>
        <div className={innerContentBase}>
          <span className="text-white font-bold">
            Your subscription has been <strong>suspended</strong>. Please renew to
            restore full access.
          </span>
          <Link
            to="/pricing"
            className="shrink-0 bg-white text-red-700 font-bold px-4 py-1.5 rounded-lg hover:bg-gray-100 transition text-xs md:text-sm"
          >
            Renew to Continue
          </Link>
          <button
            onClick={handleDismiss}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white transition"
          >
            <X size={20} />
          </button>
        </div>
      </div>
    );
  }

  if (status === "visitor_limit_exhausted") {
    return (
      <div className={`${containerBase} bg-gradient-to-r from-red-500 via-red-600 to-red-700`}>
        <div className={innerContentBase}>
          <span className="text-white font-bold">
            You have exhausted your visitor limit. Please upgrade your plan to continue services.
          </span>
          <Link
            to="/pricing"
            className="shrink-0 bg-white text-red-600 font-bold px-4 py-1.5 rounded-lg hover:bg-gray-100 transition text-xs md:text-sm"
          >
            Upgrade Plan
          </Link>
          <button
            onClick={handleDismiss}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white transition"
          >
            <X size={20} />
          </button>
        </div>
      </div>
    );
  }

  console.log("❌ SubscriptionBanner - No matching status, returning null");
  return null;
};

export default SubscriptionBanner;