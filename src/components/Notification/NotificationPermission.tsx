import { useState } from "react";
import { pushNotificationService } from "../../services/pushNotification.service";

const NotificationPermission = () => {
  const [loading, setLoading] = useState(false);
  const [enabled, setEnabled] = useState(
    Notification.permission === "granted"
  );

  const enableNotifications = async () => {
    try {
      setLoading(true);

      await pushNotificationService.initialize();

      setEnabled(true);
    } catch (error) {
      console.error("Unable to enable notifications", error);
    } finally {
      setLoading(false);
    }
  };

  if (enabled) return null;

  return (
    <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 mb-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-blue-900">
            Enable Browser Notifications
          </h3>

          <p className="text-sm text-blue-700 mt-1">
            Get reminded 5 minutes before your scheduled campaigns go live.
          </p>
        </div>

        <button
          onClick={enableNotifications}
          disabled={loading}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Enabling..." : "Enable"}
        </button>
      </div>
    </div>
  );
};

export default NotificationPermission;