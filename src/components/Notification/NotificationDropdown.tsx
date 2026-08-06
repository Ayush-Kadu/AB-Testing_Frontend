import React, { useEffect, useState } from "react";
import {
  Notification,
  notificationService,
} from "../../services/notification.service";

interface NotificationDropdownProps {
  isOpen: boolean;
}

const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  isOpen,
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const data = await notificationService.list();
      setNotifications(data);
    } catch (err) {
      console.error("Failed to load notifications", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadNotifications();
    }
  }, [isOpen]);

  const handleNotificationClick = async (notification: Notification) => {
    try {
      if (!notification.isRead) {
        await notificationService.markAsRead(notification._id);

        setNotifications((prev) =>
          prev.map((item) =>
            item._id === notification._id
              ? { ...item, isRead: true }
              : item
          )
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="absolute right-0 mt-3 w-96 rounded-lg border border-gray-200 bg-white shadow-xl z-50">

      {/* Header */}

      <div className="flex items-center justify-between border-b px-4 py-3">
        <h3 className="font-semibold text-gray-800">
          Notifications
        </h3>

        <button
          className="text-sm text-blue-600 hover:text-blue-700"
          onClick={() => notificationService.markAllAsRead()}
        >
          Mark all as read
        </button>
      </div>

      {/* Body */}

      <div className="max-h-96 overflow-y-auto">

        {loading && (
          <div className="p-6 text-center text-gray-500">
            Loading...
          </div>
        )}

        {!loading && notifications.length === 0 && (
          <div className="p-6 text-center text-gray-500">
            No notifications
          </div>
        )}

        {!loading &&
          notifications.map((notification) => (
            <button
              key={notification._id}
              onClick={() =>
                handleNotificationClick(notification)
              }
              className={`w-full border-b px-4 py-3 text-left transition hover:bg-gray-50 ${
                !notification.isRead
                  ? "bg-blue-50"
                  : "bg-white"
              }`}
            >
              <div className="flex items-center justify-between">

                <p className="font-medium text-gray-800">
                  {notification.title}
                </p>

                {!notification.isRead && (
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                )}
              </div>

              <p className="mt-1 text-sm text-gray-600">
                {notification.message}
              </p>

              <p className="mt-2 text-xs text-gray-400">
                {new Date(
                  notification.createdAt
                ).toLocaleString()}
              </p>
            </button>
          ))}
      </div>
    </div>
  );
};

export default NotificationDropdown;