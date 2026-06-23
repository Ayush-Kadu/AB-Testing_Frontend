import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setUser } from "../../slices/userSlice";
import apiCall from "../../utils/apiInterceptor";
import { RootState } from "../../store/store";
import Me from "../../services/authServices";

const baseURL = 'http://localhost:5008';

const Websites = () => {
    const user = useSelector((state: RootState) => state.user.user);
    const dispatch = useDispatch();
    const [websites, setWebsites] = useState(user?.websites || []);
    const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
    const [newWebsite, setNewWebsite] = useState("");
    const [isPrimary, setIsPrimary] = useState(false);
    const [isActive, setIsActive] = useState(false);
    const [newWebsiteError, setNewWebsiteError] = useState("");
    const [mainScript, setMainScript] = useState('');
    const [copySuccess, setCopySuccess] = useState(false);
    const [formCopySuccess, setFormCopySuccess] = useState(false);

    const [consentModalOpen, setConsentModalOpen] = useState(false);
    const [consentMessage, setConsentMessage] = useState("");
    const [currentWebsiteId, setCurrentWebsiteId] = useState<string | null>(null);

    interface PushSettings {
        enabled: boolean;
        message: string;
    }
    const [askPush, setAskPush] = useState<Record<string, PushSettings>>({});

    const fetchUserData = async () => {
        try {
            const updatedUser: any = await Me();
            if (updatedUser?.user) {
                dispatch(setUser(updatedUser?.user));
            }
        } catch (error) {
            console.error("Error fetching websites:", error);
        }
    };

    const scriptData = async () => {
        const formTrackingScriptUrl = `${baseURL}/api/v2/script?clientId=htmlFormTrackingScript`;
        setMainScript(formTrackingScriptUrl);
    };

    useEffect(() => {
        if (user) {
            setWebsites(user.websites || []);
            const initialPush: Record<string, PushSettings> = {};
            user.websites?.forEach((w: any) => {
                initialPush[w._id] = {
                    enabled: w.pushEnabled || false,
                    message: w.pushMessage || "Subscribe for latest updates"
                };
            });
            setAskPush(initialPush);
            scriptData();
        }
    }, [user]);

    const handleMakePrimary = async (id: string) => {
        try {
            await apiCall.put(`/auth/websites/primary`, { websiteId: id });
            fetchUserData();
        } catch (error) {
            console.error("Error making primary:", error);
        }
        setActiveMenuId(null);
    };

    const handleToggleActive = async (id: string) => {
        try {
            await apiCall.put(`/auth/websites/deactivate`, { websiteID: id });
            fetchUserData();
        } catch (error) {
            console.error("Error toggling active status:", error);
        }
        setActiveMenuId(null);
    };

    const handleDeleteWebsite = async (id: string) => {
        try {
            await apiCall.delete(`/auth/websites/delete`, { data: { websiteID: id } });
            fetchUserData();
        } catch (error) {
            console.error("Error deleting website:", error);
        }
        setActiveMenuId(null);
    };

    const handleAddWebsite = async () => {
        if (!newWebsite.trim()) {
            setNewWebsiteError("Website URL is required");
            return;
        }
        try {
            await apiCall.post(`/auth/add/websites`, {
                website: newWebsite.trim(),
                isPrimary,
                isActive
            });
            fetchUserData();
            setNewWebsite("");
            setIsPrimary(false);
            setIsActive(false);
            setNewWebsiteError("");
        } catch (error: any) {
            console.error("Error adding website:", error);
            setNewWebsiteError(error?.response?.data?.message || "Failed to add website");
        }
    };

    const handleSaveConsent = async () => {
        if (!currentWebsiteId) return;
        try {
            await apiCall.put(`/auth/websites/push`, {
                websiteId: currentWebsiteId,
                pushEnabled: true,
                message: consentMessage
            });
            setAskPush(prev => ({
                ...prev,
                [currentWebsiteId]: {
                    ...prev[currentWebsiteId],
                    message: consentMessage,
                    enabled: true
                }
            }));
        } catch (error) {
            console.error(error);
        }
        setConsentModalOpen(false);
        setCurrentWebsiteId(null);
    };

    return (
        <div className="w-full text-slate-900 dark:text-slate-100 transition-colors duration-200">
            {/* Table Container */}
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
                <table className="w-full min-w-[650px] text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                            <th className="p-4 font-bold text-sm text-slate-700 dark:text-slate-300">Website</th>
                            <th className="p-4 font-bold text-sm text-slate-700 dark:text-slate-300 text-right">Primary</th>
                            <th className="p-4 font-bold text-sm text-slate-700 dark:text-slate-300 text-right">Active</th>
                            <th className="p-4 font-bold text-sm text-slate-700 dark:text-slate-300 text-right">Push Notifications</th>
                            <th className="p-4 font-bold text-sm text-slate-700 dark:text-slate-300 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {websites.map((row: any) => (
                            <tr key={row._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                                <td className="p-4 text-sm font-medium">{row.website}</td>
                                <td className="p-4 text-sm text-right">{row.isPrimary ? "Yes" : "No"}</td>
                                <td className="p-4 text-sm text-right">{row.isActive ? "Yes" : "No"}</td>
                                <td className="p-4 text-sm text-right">
                                    {row.isActive && (
                                        <div className="inline-flex justify-end items-center">
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={askPush[row._id]?.enabled || false}
                                                    onChange={async (e) => {
                                                        const newValue = e.target.checked;
                                                        setAskPush(prev => ({
                                                            ...prev,
                                                            [row._id]: { ...prev[row._id], enabled: newValue }
                                                        }));

                                                        if (newValue) {
                                                            setCurrentWebsiteId(row._id);
                                                            setConsentMessage(askPush[row._id]?.message || "Subscribe for latest updates");
                                                            setConsentModalOpen(true);
                                                        } else {
                                                            try {
                                                                await apiCall.put(`/auth/websites/push`, {
                                                                    websiteId: row._id,
                                                                    pushEnabled: false,
                                                                });
                                                                setAskPush(prev => ({
                                                                    ...prev,
                                                                    [row._id]: { ...prev[row._id], enabled: false, message: "" }
                                                                  }));
                                                            } catch (error) {
                                                                console.error(error);
                                                            }
                                                        }
                                                    }}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-slate-200 dark:bg-slate-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                            </label>
                                        </div>
                                    )}
                                </td>
                                <td className="p-4 text-sm text-right relative">
                                    <button 
                                        onClick={() => setActiveMenuId(activeMenuId === row._id ? null : row._id)}
                                        className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                    >
                                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" /></svg>
                                    </button>

                                    {/* Actions Dropdown */}
                                    {activeMenuId === row._id && (
                                        <>
                                            <div className="fixed inset-0 z-10" onClick={() => setActiveMenuId(null)}></div>
                                            <div className="absolute right-4 mt-1 w-40 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg z-20 py-1 text-left">
                                                {!row.isPrimary && (
                                                    <button onClick={() => handleMakePrimary(row._id)} className="w-full px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-left">Make Primary</button>
                                                )}
                                                <button onClick={() => handleToggleActive(row._id)} className="w-full px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-left">
                                                    {row.isActive ? "Deactivate" : "Activate"}
                                                </button>
                                                <button onClick={() => handleDeleteWebsite(row._id)} className="w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 text-left">Delete</button>
                                            </div>
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Add Website Controls Section */}
            <div className="mt-6 flex flex-col md:flex-row md:items-center gap-4 max-w-3xl">
                <div className="flex-1">
                    <input
                        type="text"
                        placeholder="Add Website"
                        value={newWebsite}
                        onChange={(e) => {
                            setNewWebsite(e.target.value);
                            if (newWebsiteError) setNewWebsiteError("");
                        }}
                        className={`w-full px-3 py-2 text-sm rounded-lg border bg-transparent outline-none transition-all ${
                            newWebsiteError 
                            ? 'border-red-500 focus:border-red-500' 
                            : 'border-slate-300 dark:border-slate-700 focus:border-blue-500 dark:focus:border-blue-500'
                        }`}
                    />
                    {newWebsiteError && <p className="mt-1 text-xs text-red-500">{newWebsiteError}</p>}
                </div>

                <label className="flex items-center gap-2 cursor-pointer select-none text-sm font-medium">
                    <input type="checkbox" checked={isPrimary} onChange={(e) => setIsPrimary(e.target.checked)} className="rounded border-slate-300 dark:border-slate-700 accent-blue-600 w-4 h-4" />
                    Make Primary
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none text-sm font-medium">
                    <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="rounded border-slate-300 dark:border-slate-700 accent-blue-600 w-4 h-4" />
                    Active
                </label>

                <button onClick={handleAddWebsite} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm">
                    Submit
                </button>
            </div>

            {/* Scripts Presentation Grid */}
            <div className="mt-8">
                <h3 className="text-xl font-bold mb-4">Scripts</h3>

                {/* Card Template Utility Mix */}
                {[
                    {
                        title: "Main Script",
                        desc: "Copy this script for full functionality including campaigns, popups, and form tracking.",
                        tag: `&lt;script src="http://localhost:5008/api/script?clientId=${user?._id || ''}"&gt;&lt;/script&gt;`,
                        plainTag: `<script src="http://localhost:5008/api/script?clientId=${user?._id || ''}"></script>`,
                        success: copySuccess,
                        setSuccess: setCopySuccess,
                        btnLabel: "Copy Main Script"
                    },
                    {
                        title: "Form Tracking Script",
                        desc: "Copy this script for simple form tracking only. Add ?userId=YOUR_USER_ID to your website URL.",
                        tag: `&lt;script src="http://localhost:5008/api/v2/script?clientId=htmlFormTrackingScript"&gt;&lt;/script&gt;`,
                        plainTag: `<script src="http://localhost:5008/api/v2/script?clientId=htmlFormTrackingScript"></script>`,
                        success: formCopySuccess,
                        setSuccess: setFormCopySuccess,
                        btnLabel: "Copy Form Script"
                    }
                ].map((script, idx) => (
                    <div key={idx} className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-5 mb-6 shadow-sm">
                        <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1">{script.title}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 italic mb-4">{script.desc}</p>
                        
                        <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl">
                            <div 
                                className="font-mono text-sm text-blue-800 dark:text-blue-400 mb-3 break-all"
                                dangerouslySetInnerHTML={{ __html: script.tag }}
                            />
                            <div className="h-px bg-slate-200 dark:bg-slate-800 my-3" />
                            <button
                                onClick={async () => {
                                    try {
                                        await navigator.clipboard.writeText(script.plainTag);
                                        script.setSuccess(true);
                                        setTimeout(() => script.setSuccess(false), 2000);
                                    } catch (err) {
                                        console.error('Failed to copy text: ', err);
                                    }
                                }}
                                className="px-4 py-2.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm transition-colors"
                            >
                                {script.success ? '✅ Copied!' : `📋 ${script.btnLabel}`}
                            </button>
                        </div>
                    </div>
                ))}

                {/* Integrations Module */}
                <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
                    <h4 className="text-base font-bold text-slate-900 dark:text-white mb-3">Integrations</h4>
                    <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl">
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                            Learn how to track form submissions and button clicks on your website. This guide shows you how to connect with tools like analytics and marketing platforms using simple scripts and integrations to help you better understand your users and improve your site’s performance.
                        </p>
                        <div className="h-px bg-slate-200 dark:bg-slate-800 my-3" />
                        <button
                            onClick={() => window.open("https://urlpt.technians.com/docs/", "_blank")}
                            className="px-4 py-2.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm transition-colors"
                        >
                            🔗 Click here to learn more
                        </button>
                    </div>
                </div>
            </div>

            {/* Custom Native Dialog Modal Alternative to MUI Dialog */}
            {consentModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-900/40 dark:bg-slate-950/60 backdrop-blur-xs" onClick={() => setConsentModalOpen(false)}></div>
                    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full overflow-hidden z-10 p-6">
                        <h3 className="text-lg font-bold mb-2">Visitor Push Consent</h3>
                        <div className="my-4">
                            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Message to show your visitors</label>
                            <input
                                type="text"
                                value={consentMessage}
                                onChange={(e) => setConsentMessage(e.target.value)}
                                className="w-full px-3 py-2 text-sm bg-transparent border border-slate-300 dark:border-slate-700 rounded-lg outline-none focus:border-blue-500"
                            />
                            <p className="mt-1 text-xs text-slate-400">This message will be shown to visitors to ask them for push notifications</p>
                        </div>
                        <div className="flex justify-end gap-2 mt-4">
                            <button onClick={() => setConsentModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
                            <button onClick={handleSaveConsent} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm">Save</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Websites;