import React, { useState } from "react";
import apiCall from "../../utils/apiInterceptor";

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

const PushNotificationForm: React.FC<PushNotificationFormProps> = ({ websites }) => {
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
        visitorIds: visitorIds ? visitorIds.split(",").map((v) => v.trim()) : [],
      },
    };

    // ✅ Build filters (optional)
    const filters: Record<string, any> = {};
    if (visitorIds) filters.visitorIds = visitorIds.split(",").map((v) => v.trim());
    if (fromDate) filters.fromDate = new Date(fromDate).toISOString();
    if (toDate) filters.toDate = new Date(toDate).toISOString();

    try {
      const res = await apiCall.post("/auth/websites/push/send-push", {
        websiteId: selectedWebsiteId,
        filters: Object.keys(filters).length ? filters : undefined,
        payload,
      });

      // ✅ Safe access to backend message
      setMessage(res?.data?.data?.message || "✅ Notifications processed");
    } catch (err: any) {
      console.error(err);
      setMessage(
        err?.response?.data?.message || err?.message || "❌ Error sending notifications"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen p-8 bg-white dark:bg-gray-900 space-y-6">
      <h2 className="text-2xl font-bold">Send Push Notification</h2>

      {/* Website Selection */}
      <div>
        <label className="block mb-1 font-medium">Select Website</label>
        <select
          className="w-full border p-2 rounded"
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

      {/* Notification Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border p-2 rounded"
          required
        />
        <textarea
          placeholder="Body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="border p-2 rounded"
          required
        />
        <input
          type="text"
          placeholder="Icon URL (optional)"
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          className="border p-2 rounded"
        />
        <input
          type="text"
          placeholder="Badge URL (optional)"
          value={badge}
          onChange={(e) => setBadge(e.target.value)}
          className="border p-2 rounded"
        />
        <input
          type="text"
          placeholder="Image URL (optional)"
          value={image}
          onChange={(e) => setImage(e.target.value)}
          className="border p-2 rounded"
        />
        <input
          type="text"
          placeholder="Visitor IDs (comma separated, optional)"
          value={visitorIds}
          onChange={(e) => setVisitorIds(e.target.value)}
          className="border p-2 rounded"
        />

        {/* Optional Date Filters */}
        <div className="flex gap-2">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="border p-2 rounded w-1/2"
          />
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="border p-2 rounded w-1/2"
          />
        </div>

        <button
          type="submit"
          className={`bg-green-600 text-white p-2 rounded ${
            loading ? "opacity-50 cursor-not-allowed" : ""
          }`}
          disabled={loading}
        >
          {loading ? "Sending..." : "Send Push Notification"}
        </button>
      </form>

      {/* Response Message */}
      {message && (
        <div
          className={`mt-2 p-2 rounded ${
            message.includes("Success")
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {message}
        </div>
      )}

      {/* Payload Preview */}
      <div className="mt-4 p-3 border rounded bg-gray-50 dark:bg-gray-800">
        <h4 className="font-semibold mb-1">Payload Preview:</h4>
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
        visitorIds: visitorIds ? visitorIds.split(",").map(v => v.trim()) : [],
      },
      filters: {
        ...(visitorIds && { visitorIds: visitorIds.split(",").map(v => v.trim()) }),
        ...(fromDate && { fromDate }),
        ...(toDate && { toDate }),
      },
    },
    null,
    2
  )}
</pre>

      </div>
    </div>
  );
};

export default PushNotificationForm;
