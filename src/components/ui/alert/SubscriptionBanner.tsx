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

  const handleDismiss = () => {
    setDismissed(true);
    sessionStorage.setItem("subscriptionBannerDismissed", "true");
  };

  if (dismissed) {
    console.log("🚫 SubscriptionBanner - Dismissed, not showing");
    return null;
  }

  const bannerBase =
    "relative w-full flex flex-col md:flex-row items-center justify-center gap-3 md:gap-6 px-4 md:px-8 py-3 md:py-4 text-base md:text-lg font-medium shadow-lg rounded-b-lg text-center md:text-left";

  console.log("🎨 SubscriptionBanner - Rendering banner for status:", status);

  if (status === "free") {
    console.log("🆓 Showing FREE plan banner");
    return (
      <div
        className={`${bannerBase} bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 text-white`}
      >
        <span>
          Welcome! You’re on the <strong>Free Plan</strong>.{" "}
          {subscription?.subCriptionType ? (
            <span>Your {subscription.subCriptionType} plan has expired.</span>
          ) : (
            <span>Upgrade anytime to unlock premium features.</span>
          )}
        </span>
        <Link
          to="/pricing"
          className="bg-white text-blue-600 font-bold px-4 py-2 rounded-lg shadow hover:bg-gray-200 transition"
        >
          Upgrade Now
        </Link>
        <button
          onClick={handleDismiss}
          className="absolute right-3 top-3 text-white hover:text-gray-200"
        >
          <X size={22} />
        </button>
      </div>
    );
  }

  if (status === "active") {
    return (
      <div
        className={`${bannerBase} bg-gradient-to-r from-green-500 via-green-600 to-green-700 text-white`}
      >
        <span>
          Your <strong>{subscription?.subCriptionType}</strong> plan is active
          until <strong>{endDate}</strong>. Enjoy all features.
        </span>
        <button
          onClick={handleDismiss}
          className="absolute right-3 top-3 text-white hover:text-gray-200"
        >
          <X size={22} />
        </button>
      </div>
    );
  }

  if (status === "cancelled") {
    return (
      <div
        className={`${bannerBase} bg-gradient-to-r from-yellow-500 via-yellow-600 to-yellow-700 text-black`}
      >
        <span>
          Your <strong>{subscription?.subCriptionType}</strong> plan is cancelled but you still have access
          until <strong>{endDate}</strong>. Enjoy all features until then.
        </span>
        <button
          onClick={handleDismiss}
          className="absolute right-3 top-3 text-black hover:text-gray-800"
        >
          <X size={22} />
        </button>
      </div>
    );
  }

  if (status === "grace") {
    return (
      <div
        className={`${bannerBase} bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 text-black`}
      >
        <span>
          Your subscription has expired, but you’re in a{" "}
          <strong>7-day Grace Period</strong>. Renew now to avoid losing access.
        </span>
        <Link
          to="/pricing"
          className="bg-black text-yellow-300 font-bold px-4 py-2 rounded-lg hover:bg-gray-800 transition"
        >
          Renew Now
        </Link>
        <button
          onClick={handleDismiss}
          className="absolute right-3 top-3 text-black hover:text-gray-800"
        >
          <X size={22} />
        </button>
      </div>
    );
  }

  if (status === "limited") {
    return (
      <div
        className={`${bannerBase} bg-gradient-to-r from-orange-500 via-orange-600 to-orange-700 text-white`}
      >
        <span>
          You’re on <strong>Limited Access</strong>. Some features are locked.
          Please renew to continue enjoying full benefits.
        </span>
        <Link
          to="/pricing"
          className="bg-white text-orange-600 font-bold px-4 py-2 rounded-lg hover:bg-gray-200 transition"
        >
          Renew Plan
        </Link>
        <button
          onClick={handleDismiss}
          className="absolute right-3 top-3 text-white hover:text-gray-200"
        >
          <X size={22} />
        </button>
      </div>
    );
  }

  if (status === "suspended") {
    return (
      <div
        className={`${bannerBase} bg-gradient-to-r from-red-600 via-red-700 to-red-800 text-white font-bold`}
      >
        <span>
          Your subscription has been <strong>suspended</strong>. Please renew to
          restore full access.
        </span>
        <Link
          to="/pricing"
          className="bg-white text-red-700 font-bold px-4 py-2 rounded-lg hover:bg-gray-200 transition"
        >
          Renew to Continue
        </Link>
        <button
          onClick={handleDismiss}
          className="absolute right-3 top-3 text-white hover:text-gray-200"
        >
          <X size={22} />
        </button>
      </div>
    );
  }

  if (status === "visitor_limit_exhausted") {
    console.log("🚨 Showing VISITOR LIMIT EXHAUSTED banner");
    return (
      <div
        className={`${bannerBase} bg-gradient-to-r from-red-500 via-red-600 to-red-700 text-white font-bold`}
      >
        <span>
          You have exhausted your visitor limit. Please upgrade your plan to continue services.
        </span>
        <Link
          to="/pricing"
          className="bg-white text-red-600 font-bold px-4 py-2 rounded-lg hover:bg-gray-200 transition"
        >
          Upgrade Plan
        </Link>
        <button
          onClick={handleDismiss}
          className="absolute right-3 top-3 text-white hover:text-gray-200"
        >
          <X size={22} />
        </button>
      </div>
    );
  }

  console.log("❌ SubscriptionBanner - No matching status, returning null");
  return null;
};

export default SubscriptionBanner;
