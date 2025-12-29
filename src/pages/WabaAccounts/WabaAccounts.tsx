import React, { useState, useEffect } from "react";
import apiCall from "../../utils/apiInterceptor";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

interface PhoneNumber {
  id: string;
  displayNumber: string;
  verifiedName: string;
  qualityRating: string;
  status: string;
  codeVerificationStatus: string;
}

interface ConnectedUser {
  userId: string;
  name: string;
  email: string;
  phoneNumberId: string;
  displayNumber: string;
  verifiedName: string;
  setupDate: string;
}

interface WabaAccount {
  id: string;
  name: string;
  account_review_status: string;
  message_template_namespace: string;
  ownership_type: string;
  primary_funding_id: string;
  timezone_id: string;
  currency: string;
  phoneNumbers: PhoneNumber[];
  connectedUsers: ConnectedUser[];
  totalPhoneNumbers: number;
  totalConnectedUsers: number;
  error?: string;
}

const WabaAccounts: React.FC = () => {
  const [wabaAccounts, setWabaAccounts] = useState<WabaAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedWaba, setExpandedWaba] = useState<string | null>(null);
  const [loadingPhoneNumbers, setLoadingPhoneNumbers] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    fetchWabaAccounts();
  }, []);

  const fetchWabaAccounts = async () => {
    let loadedAccounts: WabaAccount[] = [];
    
    try {
      setLoading(true);
      console.log("🔄 [WABA_ACCOUNTS] Fetching WABA accounts...");
      
      // Use a longer timeout for this specific request (5 minutes)
      const response: any = await apiCall.get("/auth/whatsapp/multi-tenant/waba-accounts", {
        timeout: 300000 // 5 minutes
      });
      
      console.log("📥 [WABA_ACCOUNTS] Response received:", {
        success: response?.success,
        hasWabaAccounts: !!response?.wabaAccounts,
        total: response?.wabaAccounts?.length || 0,
        response: response
      });
      
      if (response?.success) {
        loadedAccounts = response.wabaAccounts || [];
        console.log("✅ [WABA_ACCOUNTS] Setting WABA accounts:", loadedAccounts.length);
        setWabaAccounts(loadedAccounts);
        
        if (loadedAccounts.length === 0) {
          toast.info("No WABA accounts found. Make sure users have completed WhatsApp signup.");
        } else {
          toast.success(`Loaded ${loadedAccounts.length} WABA account(s)`);
        }
      } else {
        const errorMsg = response?.message || "Failed to load WABA accounts";
        console.error("❌ [WABA_ACCOUNTS] API returned error:", errorMsg);
        toast.error(errorMsg);
      }
    } catch (error: any) {
      console.error("❌ [WABA_ACCOUNTS] Error fetching WABA accounts:", {
        error,
        message: error?.message,
        response: error?.response?.data,
        status: error?.response?.status,
        code: error?.code,
        isTimeout: error?.code === 'ECONNABORTED' || error?.message?.includes('timeout')
      });
      
      let errorMessage = "Failed to load WABA accounts";
      
      // Handle timeout errors specifically
      if (error?.code === 'ECONNABORTED' || error?.message?.includes('timeout')) {
        errorMessage = "Request timed out. The server is processing your request, please try again in a moment.";
      } else if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.message) {
        errorMessage = error.message;
      } else if (error?.code === "ERR_NETWORK" || error?.code === "ECONNREFUSED") {
        errorMessage = "Network error. Please check your connection and try again.";
      } else if (error?.response?.status === 401) {
        errorMessage = "Unauthorized. Please log in again.";
      } else if (error?.response?.status === 403) {
        errorMessage = "Access denied. Admin privileges required.";
      } else if (error?.response?.status === 500) {
        errorMessage = "Server error. Please try again later or contact support.";
      }
      
      // Show detailed error in console for debugging
      if (error?.response?.data) {
        console.error("❌ [WABA_ACCOUNTS] Error details:", error.response.data);
      }
      
      toast.error(errorMessage);
    } finally {
      setLoading(false);
      
      // Fetch phone number counts for all WABAs in parallel (non-blocking)
      if (loadedAccounts.length > 0) {
        console.log("📞 [WABA_ACCOUNTS] Fetching phone number counts for all WABAs...");
        fetchAllPhoneNumberCounts(loadedAccounts.map((waba: WabaAccount) => waba.id)).catch(err => {
          console.error("❌ [WABA_ACCOUNTS] Error in background phone count fetch:", err);
        });
      }
    }
  };

  const fetchAllPhoneNumberCounts = async (wabaIds: string[]) => {
    try {
      console.log(`📞 [WABA_ACCOUNTS] Fetching phone number counts for ${wabaIds.length} WABA(s)...`);
      
      // Fetch phone number counts for all WABAs in parallel
      const countPromises = wabaIds.map(async (wabaId) => {
        try {
          const response: any = await apiCall.get(`/auth/whatsapp/multi-tenant/waba-accounts/${wabaId}/phone-numbers`, {
            timeout: 30000 // 30 seconds
          });
          
          if (response?.success && response.phoneNumbers) {
            return {
              wabaId,
              count: response.phoneNumbers.length
            };
          }
          return { wabaId, count: 0 };
        } catch (error: any) {
          console.error(`❌ [WABA_ACCOUNTS] Error fetching phone number count for WABA ${wabaId}:`, error);
          return { wabaId, count: 0 };
        }
      });
      
      const results = await Promise.all(countPromises);
      
      // Update WABAs with phone number counts
      setWabaAccounts(prev => prev.map(waba => {
        const countResult = results.find(r => r.wabaId === waba.id);
        if (countResult) {
          return {
            ...waba,
            totalPhoneNumbers: countResult.count
          };
        }
        return waba;
      }));
      
      console.log(`✅ [WABA_ACCOUNTS] Updated phone number counts for ${results.length} WABA(s)`);
    } catch (error: any) {
      console.error(`❌ [WABA_ACCOUNTS] Error fetching phone number counts:`, error);
    }
  };

  const fetchPhoneNumbersForWaba = async (wabaId: string) => {
    // Check if phone numbers are already loaded
    const waba = wabaAccounts.find(w => w.id === wabaId);
    if (waba && waba.phoneNumbers.length > 0) {
      return; // Already loaded
    }

    try {
      setLoadingPhoneNumbers(prev => ({ ...prev, [wabaId]: true }));
      console.log(`📞 [WABA_ACCOUNTS] Fetching phone numbers for WABA ${wabaId}`);
      
      const response: any = await apiCall.get(`/auth/whatsapp/multi-tenant/waba-accounts/${wabaId}/phone-numbers`, {
        timeout: 30000 // 30 seconds
      });
      
      if (response?.success && response.phoneNumbers) {
        // Update the WABA with phone numbers
        setWabaAccounts(prev => prev.map(waba => 
          waba.id === wabaId 
            ? { 
                ...waba, 
                phoneNumbers: response.phoneNumbers,
                totalPhoneNumbers: response.phoneNumbers.length
              }
            : waba
        ));
        console.log(`✅ [WABA_ACCOUNTS] Loaded ${response.phoneNumbers.length} phone number(s) for WABA ${wabaId}`);
      }
    } catch (error: any) {
      console.error(`❌ [WABA_ACCOUNTS] Error fetching phone numbers for WABA ${wabaId}:`, error);
      // Don't show error toast for phone numbers, just log it
    } finally {
      setLoadingPhoneNumbers(prev => ({ ...prev, [wabaId]: false }));
    }
  };

  const toggleWabaExpansion = (wabaId: string) => {
    const isExpanding = expandedWaba !== wabaId;
    setExpandedWaba(isExpanding ? wabaId : null);
    
    // Fetch phone numbers when expanding
    if (isExpanding) {
      fetchPhoneNumbersForWaba(wabaId);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusColors: { [key: string]: string } = {
      APPROVED: "bg-green-100 text-green-800",
      PENDING: "bg-yellow-100 text-yellow-800",
      REJECTED: "bg-red-100 text-red-800",
      LIMITED: "bg-orange-100 text-orange-800",
    };
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
        statusColors[status] || "bg-gray-100 text-gray-800"
      }`}>
        {status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-270 bg-white dark:bg-gray-900 min-h-screen p-6">
        <div className="flex flex-col items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">
            Loading WABA accounts... This may take a moment.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <ToastContainer />
      <div className="mx-auto max-w-270 bg-white dark:bg-gray-900 min-h-screen p-6">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                WABA Accounts
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Manage and view all WhatsApp Business Accounts connected to your Meta Business Account
              </p>
            </div>
            {wabaAccounts.length > 0 && (
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg px-4 py-2">
                <div className="text-sm text-blue-600 dark:text-blue-400 font-medium">
                  Total WABAs: <span className="text-lg font-bold">{wabaAccounts.length}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {wabaAccounts.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-8 text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
              />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">
              No WABA Accounts Found
            </h3>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              No WhatsApp Business Accounts are currently connected to your Meta Business Account.
            </p>
            <button
              onClick={fetchWabaAccounts}
              className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              Refresh
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {wabaAccounts.map((waba) => (
              <div
                key={waba.id}
                className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm"
              >
                {/* WABA Header */}
                <div
                  className="p-6 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  onClick={() => toggleWabaExpansion(waba.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center">
                        <svg
                          className="w-6 h-6 text-white"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {waba.name || `WABA ${waba.id}`}
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          ID: {waba.id}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          Phone Numbers
                        </div>
                        <div className="text-lg font-semibold text-gray-900 dark:text-white">
                          {waba.totalPhoneNumbers}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          Connected Users
                        </div>
                        <div className="text-lg font-semibold text-gray-900 dark:text-white">
                          {waba.totalConnectedUsers}
                        </div>
                      </div>
                      <svg
                        className={`w-5 h-5 text-gray-400 transition-transform ${
                          expandedWaba === waba.id ? "rotate-180" : ""
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Expanded WABA Details */}
                {expandedWaba === waba.id && (
                  <div className="border-t border-gray-200 dark:border-gray-700 p-6 space-y-6">
                    {/* WABA Information */}
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                        WABA Information
                      </h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Account Review Status
                          </div>
                          <div className="mt-1">
                            {getStatusBadge(waba.account_review_status || "UNKNOWN")}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Ownership Type
                          </div>
                          <div className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
                            {waba.ownership_type || "N/A"}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Currency
                          </div>
                          <div className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
                            {waba.currency || "N/A"}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Timezone
                          </div>
                          <div className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
                            {waba.timezone_id || "N/A"}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Phone Numbers */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
                          Phone Numbers ({waba.phoneNumbers.length || waba.totalPhoneNumbers || 0})
                        </h4>
                        {loadingPhoneNumbers[waba.id] && (
                          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                            Loading...
                          </div>
                        )}
                        {!loadingPhoneNumbers[waba.id] && waba.phoneNumbers.length === 0 && (
                          <button
                            onClick={() => fetchPhoneNumbersForWaba(waba.id)}
                            className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400"
                          >
                            Load Phone Numbers
                          </button>
                        )}
                      </div>
                      {waba.phoneNumbers.length > 0 ? (
                        <div className="space-y-2">
                          {waba.phoneNumbers.map((phone) => (
                            <div
                              key={phone.id}
                              className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg border border-gray-200 dark:border-gray-600"
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <div className="font-medium text-gray-900 dark:text-white">
                                    {phone.displayNumber}
                                  </div>
                                  <div className="text-sm text-gray-500 dark:text-gray-400">
                                    {phone.verifiedName || "Not verified"}
                                  </div>
                                  <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                    ID: {phone.id}
                                  </div>
                                </div>
                                <div className="text-right space-y-1">
                                  {getStatusBadge(phone.status || "UNKNOWN")}
                                  {phone.qualityRating && (
                                    <div className="text-xs text-gray-500 dark:text-gray-400">
                                      Quality: {phone.qualityRating}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          No phone numbers found
                        </p>
                      )}
                    </div>

                    {/* Connected Users */}
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                        Connected Users ({waba.connectedUsers.length})
                      </h4>
                      {waba.connectedUsers.length > 0 ? (
                        <div className="overflow-x-auto">
                          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-700">
                              <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                  User
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                  Phone Number
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                  Verified Name
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                  Connected Date
                                </th>
                              </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                              {waba.connectedUsers.map((user) => (
                                <tr key={user.userId}>
                                  <td className="px-4 py-3 whitespace-nowrap">
                                    <div>
                                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                                        {user.name || "N/A"}
                                      </div>
                                      <div className="text-sm text-gray-500 dark:text-gray-400">
                                        {user.email || "N/A"}
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 whitespace-nowrap">
                                    <div className="text-sm text-gray-900 dark:text-white">
                                      {user.displayNumber || "N/A"}
                                    </div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">
                                      ID: {user.phoneNumberId || "N/A"}
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 whitespace-nowrap">
                                    <div className="text-sm text-gray-900 dark:text-white">
                                      {user.verifiedName || "Not verified"}
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 whitespace-nowrap">
                                    <div className="text-sm text-gray-900 dark:text-white">
                                      {user.setupDate
                                        ? new Date(user.setupDate).toLocaleDateString()
                                        : "N/A"}
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          No users connected to this WABA
                        </p>
                      )}
                    </div>

                    {waba.error && (
                      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                        <div className="flex items-center">
                          <svg
                            className="h-5 w-5 text-red-600 dark:text-red-400 mr-2"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                              clipRule="evenodd"
                            />
                          </svg>
                          <span className="text-sm text-red-800 dark:text-red-300">
                            Error: {waba.error}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Refresh Button */}
        <div className="mt-6 flex justify-end">
          <button
            onClick={fetchWabaAccounts}
            disabled={loading}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>
    </>
  );
};

export default WabaAccounts;

