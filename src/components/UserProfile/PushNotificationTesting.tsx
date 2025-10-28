import React, { useState, useEffect } from "react";
import apiCall from "../../utils/apiInterceptor";

import {
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Checkbox,
  ListItemText,
} from "@mui/material";

interface Website {
  _id: string;
  website: string;
  isPrimary: boolean;
  isActive: boolean;
  pushEnabled: boolean;
  pushMessage?: string;
}

interface PushPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  image?: string;
  vibrate?: number[];
  actions?: { action: string; title: string; icon?: string }[];
  tag?: string;
  renotify?: boolean;
  requireInteraction?: boolean;
  silent?: boolean;
  timestamp?: number;
  dir?: "ltr" | "rtl" | "auto";
  lang?: string;
  data?: Record<string, any>;
}

interface PushNotificationFormProps {
  websites: Website[];
}

const PushNotificationForm: React.FC<PushNotificationFormProps> = ({
  websites,
}) => {
  const [selectedWebsiteId, setSelectedWebsiteId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [icon, setIcon] = useState("");
  const [badge, setBadge] = useState("");
  const [image, setImage] = useState("");
  const [visitorIds, setVisitorIds] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [visitorIdOptions, setVisitorIdOptions] = useState<any[]>([]);
  const [selectedVisitorIds, setSelectedVisitorIds] = useState<string[]>([]);
  const [visitorDropdownOpen, setVisitorDropdownOpen] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    const fetchVisitorData = async () => {
      const res = await apiCall.get("v2/visitors/getvisitor", {
        params: { limit: 10000 },
      });
      // Group by visitorId to get unique visitors
      const visitorMap = new Map();
      res.data.forEach((v: any) => {
        if (!visitorMap.has(v.visitorId)) visitorMap.set(v.visitorId, v);
      });
      setVisitorIdOptions(Array.from(visitorMap.values()));
    };
    fetchVisitorData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedWebsiteId) return alert("Please select a website.");
    if (!title || !body) return alert("Title and body are required.");

    setLoading(true);
    setMessage("");

    // ✅ Build full payload
    const payload: PushPayload = {
      title,
      body,
      icon: icon || undefined,
      badge: badge || undefined,
      image: image || undefined,
      vibrate: [100, 50, 100],
      actions: [
        { action: "buy", title: "Buy Now", icon: icon || undefined },
        { action: "later", title: "Remind Me" },
      ],
      tag: "campaign-2025",
      renotify: true,
      requireInteraction: true,
      silent: false,
      timestamp: Date.now(),
      dir: "ltr",
      lang: "en-US",
      data: {
        campaignId: `campaign_${Date.now()}`,
        visitorIds: selectedVisitorIds,
        // visitorIds: visitorIds
        //   ? visitorIds.split(",").map((v) => v.trim())
        //   : [],
      },
    };

    // ✅ Build filters (optional)
    const filters: Record<string, any> = {};
    if (visitorIds)
      filters.visitorIds = visitorIds.split(",").map((v) => v.trim());
    if (fromDate) filters.fromDate = new Date(fromDate).toISOString();
    if (toDate) filters.toDate = new Date(toDate).toISOString();

    try {
      const res = await apiCall.post("/auth/websites/push/send-push", {
        websiteId: selectedWebsiteId,
        filters: Object.keys(filters).length ? filters : undefined,
        payload,
      });

      // Safe access to backend message
      setMessage(res?.data?.data?.message || "Notifications processed");
    } catch (err: any) {
      console.error(err);
      setMessage(
        err?.response?.data?.message ||
          err?.message ||
          "Error sending notifications"
      );
    } finally {
      setLoading(false);
    }

    // ...existing code...
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-100 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-xl w-full bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-8 space-y-8">
        <h2 className="text-3xl font-extrabold text-center text-green-700 dark:text-green-400 mb-2">
          Send Push Notification
        </h2>
        <div className="space-y-2">
          <label className="block font-semibold text-gray-700 dark:text-gray-200">
            Select Website
          </label>
          <select
            className="w-full border border-green-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 dark:border-gray-700 dark:focus:border-green-400 p-2 rounded-lg transition"
            value={selectedWebsiteId}
            onChange={(e) => setSelectedWebsiteId(e.target.value)}
          >
            <option value="">-- Select Website --</option>
            {websites.map((w) => (
              <option key={w._id} value={w._id}>
                {w.website}
              </option>
            ))}
          </select>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="border border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 dark:border-gray-700 dark:focus:border-green-400 p-2 rounded-lg transition"
            required
          />
          <textarea
            placeholder="Body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="border border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 dark:border-gray-700 dark:focus:border-green-400 p-2 rounded-lg transition"
            required
            rows={3}
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Icon URL"
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              className="border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-gray-700 dark:focus:border-blue-400 p-2 rounded-lg transition"
            />
            <input
              type="text"
              placeholder="Badge URL"
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              className="border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-gray-700 dark:focus:border-blue-400 p-2 rounded-lg transition"
            />
            <input
              type="text"
              placeholder="Image URL"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className="border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-gray-700 dark:focus:border-blue-400 p-2 rounded-lg transition"
            />
          </div>
          {/* <input
            type="text"
            placeholder="Visitor IDs (comma separated)"
            value={visitorIds}
            onChange={(e) => setVisitorIds(e.target.value)}
            className="border border-gray-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 dark:border-gray-700 dark:focus:border-purple-400 p-2 rounded-lg transition"
          /> */}

          <div className="space-y-2">
            <InputLabel
              id="visitor-ids-label"
              className="font-semibold text-gray-700 dark:text-gray-200"
            >
              Visitor IDs
            </InputLabel>
            <Select
              labelId="visitor-ids-label"
              multiple
              value={selectedVisitorIds}
              onChange={(e) =>
                setSelectedVisitorIds(e.target.value as string[])
              }
              renderValue={(selected) => selected.join(", ")}
              open={visitorDropdownOpen}
              onOpen={() => setVisitorDropdownOpen(true)}
              onClose={() => setVisitorDropdownOpen(false)}
              style={{ width:"100%" }}
              MenuProps={{
                PaperProps: {
                  style: {
                    maxHeight: 400,
                    minWidth: 500,
                    width: 500,
                    borderRadius: 12,
                    boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
                    padding: 0,
                  },
                },
              }}
            >
              {/* Table header */}
              <MenuItem
                disabled
                sx={{
                  background: "#f3f4f6",
                  fontWeight: "bold",
                  display: "flex",
                  gap: 2,
                  fontSize: "0.95rem",
                  borderBottom: "1px solid #e5e7eb",
                }}
              >
                <span style={{ width: 40 }}>✔</span>
                <span style={{ width: 80 }}>ID</span>
                <span style={{ width: 120 }}>URL</span>
                <span style={{ width: 60 }}>Country</span>
                <span style={{ width: 60 }}>State</span>
                <span style={{ width: 60 }}>City</span>
              </MenuItem>
              {/* Table rows */}
              {visitorIdOptions.map((visitor) => (
                <MenuItem
                  key={visitor.visitorId}
                  value={visitor.visitorId}
                  sx={{
                    display: "flex",
                    gap: 2,
                    alignItems: "center",
                    fontSize: "0.95rem",
                    minWidth: 500,
                    width: 500,
                    borderBottom: "1px solid #f3f4f6",
                    "&:hover": { background: "#f0f9ff" },
                  }}
                >
                  <Checkbox
                    checked={selectedVisitorIds.indexOf(visitor.visitorId) > -1}
                    sx={{ padding: 0, marginRight: 1 }}
                  />
                  <span
                    style={{
                      width: 80,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                    title={visitor.visitorId}
                  >
                    {visitor.visitorId}
                  </span>
                  <span
                    style={{
                      width: 120,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                    title={visitor.urlpt_url}
                  >
                    {visitor.urlpt_url}
                  </span>
                  <span style={{ width: 60 }}>{visitor.country}</span>
                  <span style={{ width: 60 }}>{visitor.state}</span>
                  <span style={{ width: 60 }}>{visitor.city}</span>
                </MenuItem>
              ))}
              {/* Close button */}
              <MenuItem
                disableRipple
                sx={{ justifyContent: "flex-end", pt: 1 }}
              >
                <button
                  type="button"
                  style={{
                    background: "#2563eb",
                    color: "#fff",
                    border: "none",
                    borderRadius: "4px",
                    padding: "6px 16px",
                    cursor: "pointer",
                    fontWeight: 500,
                    fontSize: "0.95rem",
                  }}
                  onClick={() => setVisitorDropdownOpen(false)}
                >
                  Close
                </button>
              </MenuItem>
            </Select>
          </div>

          <div className="flex gap-3">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="border border-gray-300 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 dark:border-gray-700 dark:focus:border-yellow-400 p-2 rounded-lg transition w-1/2"
            />
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="border border-gray-300 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 dark:border-gray-700 dark:focus:border-yellow-400 p-2 rounded-lg transition w-1/2"
            />
          </div>
          <button
            type="submit"
            className={`bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white font-bold py-2 rounded-lg shadow transition-all duration-200 ${
              loading ? "opacity-50 cursor-not-allowed" : ""
            }`}
            disabled={loading}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8z"
                  />
                </svg>
                Sending...
              </span>
            ) : (
              "Send Push Notification"
            )}
          </button>
        </form>

        {message && (
          <div
            className={`mt-2 p-3 rounded-lg text-center font-semibold transition ${
              message.includes("Success") || message.includes("processed")
                ? "bg-green-100 text-green-800 border border-green-300"
                : "bg-red-100 text-red-800 border border-red-300"
            }`}
          >
            {message}
          </div>
        )}

        <div className="mt-4">
          <button
            type="button"
            className="text-sm text-blue-600 dark:text-blue-400 underline focus:outline-none"
            onClick={() => setShowPreview((prev) => !prev)}
          >
            {showPreview ? "Hide" : "Show"} Payload Preview
          </button>
          {showPreview && (
            <div className="mt-2 p-4 border rounded-lg bg-gray-50 dark:bg-gray-800">
              <h4 className="font-semibold mb-2 text-gray-700 dark:text-gray-200">
                Payload Preview:
              </h4>
              <pre className="text-xs whitespace-pre-wrap break-words">
                {JSON.stringify(
                  {
                    title,
                    body,
                    icon,
                    badge,
                    image,
                    vibrate: [100, 50, 100],
                    actions: [
                      {
                        action: "buy",
                        title: "Buy Now",
                        icon: icon || undefined,
                      },
                      { action: "later", title: "Remind Me" },
                    ],
                    tag: "campaign-2025",
                    renotify: true,
                    requireInteraction: true,
                    silent: false,
                    timestamp: Date.now(),
                    dir: "ltr",
                    lang: "en-US",
                    data: {
                      campaignId: `campaign_${Date.now()}`,
                      visitorIds: visitorIds
                        ? visitorIds.split(",").map((v) => v.trim())
                        : [],
                    },
                    filters: {
                      ...(visitorIds && {
                        visitorIds: visitorIds.split(",").map((v) => v.trim()),
                      }),
                      ...(fromDate && { fromDate }),
                      ...(toDate && { toDate }),
                    },
                  },
                  null,
                  2
                )}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PushNotificationForm;
