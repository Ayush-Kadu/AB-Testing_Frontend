import React, { useEffect, useState, JSX } from "react";
import { ToastContainer, toast } from "react-toastify";
import { useForm } from "react-hook-form";
import apiCall from "../../utils/apiInterceptor";
import Me from "../../services/authServices";
import { Eye, EyeOff } from "lucide-react";
import Swal from "sweetalert2";
import SubscriberPlanUI from "./SubscriberPlanUI";
import SubscriberPlansUI from "./SubscriberPlanUI";

type GeneralSettingsFormValues = {
    auto_timeout: number;
    auto_delete_days: number;
    packagePercentage: number;
    inr_value: number;
};

type SendGridFormValues = {
    api_key: string;
    from_email: string;
    from_name?: string;
    _id?: string;
};

type GSTSettingsFormValues = {
    intra_state_tax: {
        sgst: number;
        cgst: number;
        igst: number;
    };
    inter_state_tax: {
        sgst: number;
        cgst: number;
        igst: number;
    };
    International_tax: {
        gst: number;
    };
};

type InvoiceSeriesFormValues = {
    invoice_series: string;
    current_running_invoice: string;
};

const AdminSettingUI: React.FC = () => {
    const [showApiKey, setShowApiKey] = useState(false);

    // SMS Testing States
    const [recipientPhone, setRecipientPhone] = useState('');
    const [smsMessage, setSmsMessage] = useState('');
    const [isSendingSMS, setIsSendingSMS] = useState(false);
    const [smsStatus, setSmsStatus] = useState<{ success: boolean; message: string } | null>(null);
    const [selectedSmsTemplate, setSelectedSmsTemplate] = useState<any>(null);

    // SMS Templates
    const smsTemplates = [
        {
            id: 'welcome',
            name: 'Welcome Message',
            message: 'Welcome to our platform! Thank you for joining us. We\'re excited to have you on board.'
        },
        {
            id: 'promo',
            name: 'Promotional Offer',
            message: '🎉 Special offer just for you! Get 20% off on your next purchase. Use code: SAVE20. Limited time only!'
        },
        {
            id: 'reminder',
            name: 'Appointment Reminder',
            message: 'Hi! This is a friendly reminder about your appointment tomorrow at 2:00 PM. Please confirm your attendance.'
        },
        {
            id: 'support',
            name: 'Customer Support',
            message: 'Thank you for contacting our support team. We\'ve received your request and will get back to you within 24 hours.'
        },
        {
            id: 'custom',
            name: 'Custom Message',
            message: ''
        }
    ];

    // General Settings Form
    const generalForm = useForm<GeneralSettingsFormValues>();

    // SendGrid Form
    const sendGridForm = useForm<SendGridFormValues>();

    // GST Settings Form
    const gstForm = useForm<GSTSettingsFormValues>();

    // Invoice Series Form
    const invoiceSeriesForm = useForm<InvoiceSeriesFormValues>();

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                // Fetch general settings
                const user: any = await Me();
                const logoutTime = user?.user?.logoutTime;
                const adminData = user?.user?.adminSettingData;

                if (adminData) generalForm.setValue("inr_value", adminData[0].InrValue);
                if (logoutTime) generalForm.setValue("auto_timeout", logoutTime);
                if (user?.user?.packagePercentage) {
                    generalForm.setValue('packagePercentage', user?.user?.packagePercentage)
                }

                const autoDeleteResponse: any = await apiCall.get("auth/get-auto-delete-days");
                const autoDeleteDays = autoDeleteResponse?.autoDeletedDays;

                if (autoDeleteDays) generalForm.setValue("auto_delete_days", autoDeleteDays);

                // Fetch SendGrid settings
                try {
                    const sendGridResponse: any = await apiCall.get("credentials/get-cred?credName=sendGrid");
                    if (sendGridResponse.success) {
                        sendGridForm.setValue("_id", sendGridResponse?.data?._id || "");
                        sendGridForm.setValue("api_key", sendGridResponse?.data?.apiKey || "");
                        sendGridForm.setValue("from_email", sendGridResponse?.data?.sendEmail || "");
                        sendGridForm.setValue("from_name", sendGridResponse?.data?.fromName || "");
                    }
                } catch (err) {
                    console.log("SendGrid settings not available");
                }

                // Set GST settings from adminSettingData
                if (adminData[0]?.gstSettings) {
                    gstForm.setValue("intra_state_tax", {
                        sgst: adminData[0].gstSettings.intra_state_tax?.sgst || 0,
                        cgst: adminData[0].gstSettings.intra_state_tax?.cgst || 0,
                        igst: adminData[0].gstSettings.intra_state_tax?.igst || 0
                    });

                    gstForm.setValue("inter_state_tax", {
                        sgst: adminData[0].gstSettings.inter_state_tax?.sgst || 0,
                        cgst: adminData[0].gstSettings.inter_state_tax?.cgst || 0,
                        igst: adminData[0].gstSettings.inter_state_tax?.igst || 0
                    });

                    gstForm.setValue("International_tax", {
                        gst: adminData[0].gstSettings.International_tax?.gst || 0
                    });

                } else {
                    // Set default values if no GST settings exist
                    gstForm.setValue("intra_state_tax", {
                        sgst: 0,
                        cgst: 0,
                        igst: 0
                    });

                    gstForm.setValue("inter_state_tax", {
                        sgst: 0,
                        cgst: 0,
                        igst: 0
                    });

                    gstForm.setValue("International_tax", {
                        gst: 0
                    });
                }

                // Fetch invoice series settings
                try {
                    const invoiceSeriesResponse: any = await apiCall.get("adminSeting/get-invoice-series");
                    if (invoiceSeriesResponse.success) {
                        invoiceSeriesForm.setValue("invoice_series", invoiceSeriesResponse?.data?.invoiceSeries || "");
                        invoiceSeriesForm.setValue("current_running_invoice", invoiceSeriesResponse?.data?.currentRunningInvoice || "");
                    }
                } catch (err) {
                    console.log("Invoice series settings not available");
                    // Set default invoice series if no data available
                    const currentDate = new Date();
                    const year = currentDate.getFullYear().toString().slice(-2);
                    const month = (currentDate.getMonth() + 1).toString().padStart(2, '0');
                    const defaultSeries = `MJ${year}${month}0001`;
                    invoiceSeriesForm.setValue("invoice_series", defaultSeries);
                }


            } catch (err) {
                toast.error("Failed to fetch user settings");
            }
        };

        fetchSettings();
    }, [generalForm.setValue, sendGridForm.setValue, gstForm.setValue, invoiceSeriesForm.setValue]);

    const saveGeneralSettings = async (data: GeneralSettingsFormValues) => {
        try {
            // Save timeout setting
            await apiCall.post("auth/set-timeout", {
                time: data.auto_timeout,
                packagePercentage: data.packagePercentage
            });

            // Save auto delete days
            await apiCall.post("auth/set-auto-delete-days", {
                autoDeletedDays: data.auto_delete_days,
            });

            // Save inr and auto_timeout value
            await apiCall.post("adminSeting/usd-to-inr", {
                InrValue: data.inr_value,
                logoutTime: data.auto_timeout
            });

            toast.success("General settings updated successfully.");

            generalForm.reset({
                auto_timeout: data.auto_timeout,
                auto_delete_days: data.auto_delete_days,
                inr_value: data.inr_value
            });
        } catch (error: any) {
            const message =
                error?.response?.data?.message || error?.message || "Something went wrong.";
            toast.error(message);
        }
    };

    const saveSendGridSettings = async (data: SendGridFormValues) => {
        try {
            if (data?._id) {
                await apiCall.put("credentials/update-cred/" + data?._id, {
                    apiKey: data.api_key,
                    fromEmail: data.from_email,
                });
            } else {
                await apiCall.post("credentials/add-cred", {
                    apiKey: data.api_key,
                    sendEmail: data.from_email,
                    credName: 'sendGrid'
                });
            }


            toast.success("SendGrid settings updated successfully.");

            sendGridForm.reset({
                api_key: data.api_key,
                from_email: data.from_email,
                from_name: data.from_name
            });
        } catch (error: any) {
            const message =
                error?.response?.data?.message || error?.message || "Something went wrong.";
            toast.error(message);
        }
    };

    const saveGSTSettings = async (data: GSTSettingsFormValues) => {
        try {
            await apiCall.post("adminSeting/update-gst-settings", {
                intra_state_tax: data.intra_state_tax,
                inter_state_tax: data.inter_state_tax,
                International_tax: data.International_tax
            });

            toast.success("GST settings updated successfully.");

            gstForm.reset({
                intra_state_tax: data.intra_state_tax,
                inter_state_tax: data.inter_state_tax
            });
        } catch (error: any) {
            const message =
                error?.response?.data?.message || error?.message || "Failed to save GST settings.";
            toast.error(message);
        }
    };

    const freezeInvoiceSeries = async (data: InvoiceSeriesFormValues) => {
        try {
            await apiCall.post("adminSeting/freeze-invoice-series", {
                invoiceSeries: data.invoice_series
            });
            toast.success("Invoice series frozen successfully.");
            invoiceSeriesForm.reset({
                invoice_series: data.invoice_series,
                current_running_invoice: data.current_running_invoice
            });
        } catch (error: any) {
            const message =
                error?.response?.data?.message || error?.message || "Failed to freeze invoice series.";
            toast.error(message);
        }
    };

    const restartInvoiceSeries = async (data: InvoiceSeriesFormValues) => {
        try {
            await apiCall.post("adminSeting/restart-invoice-series", {
                invoiceSeries: data.invoice_series
            });
            toast.success("Invoice series restarted successfully.");
            invoiceSeriesForm.reset({
                invoice_series: data.invoice_series,
                current_running_invoice: data.current_running_invoice
            });
        } catch (error: any) {
            const message =
                error?.response?.data?.message || error?.message || "Failed to restart invoice series.";
            toast.error(message);
        }
    };

    // SMS Testing Function
    const handleSendTestSMS = async () => {
        if (!recipientPhone || !smsMessage) {
            setSmsStatus({
                success: false,
                message: "Please enter both phone number and message."
            });
            return;
        }

        setIsSendingSMS(true);
        setSmsStatus(null);

        try {
            const response = await fetch("https://urlpt-api.onrender.comE_BACKEND_URL}/send-message", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    body: smsMessage,
                    to: recipientPhone
                }),
            });

            if (response.ok) {
                setSmsStatus({
                    success: true,
                    message: "SMS sent successfully! Check the recipient's phone."
                });
                // Clear form after successful send
                setRecipientPhone("");
                setSmsMessage("");
                setSelectedSmsTemplate(null);
            } else {
                const errorData = await response.text();
                setSmsStatus({
                    success: false,
                    message: `Failed to send SMS: ${errorData}`
                });
            }
        } catch (error) {
            console.error("Error sending SMS:", error);
            setSmsStatus({
                success: false,
                message: "Network error. Please check your connection and try again."
            });
        } finally {
            setIsSendingSMS(false);
        }
    };

    return (
        <div className="flex flex-col justify-center items-start p-4">
            <ToastContainer position="top-right" autoClose={3000} />

            <div className="w-full bg-white p-6 rounded-lg shadow-lg">
                <h2 className="text-2xl font-bold text-center mb-6 text-gray-600">
                    Admin Settings
                </h2>
                {/* Subscriber Plan Section */}
                <div className="mb-8 border-b pb-6">
                    <SubscriberPlansUI
                       
                    />
                </div>
                {/* General Settings Section */}
                <div className="mb-8 border-b pb-6">
                    <h3 className="text-xl font-semibold mb-4 text-gray-700">General Settings</h3>

                    <form onSubmit={generalForm.handleSubmit(saveGeneralSettings)} className="space-y-4">
                        {/* Auto Timeout */}
                        <div>
                            <label className="block text-sm font-medium">
                                Set Timeout (Minutes)
                            </label>
                            <input
                                type="number"
                                {...generalForm.register("auto_timeout", {
                                    required: "Timeout is required",
                                    valueAsNumber: true,
                                    min: {
                                        value: 1,
                                        message: "Must be at least 1 minute",
                                    },
                                })}
                                className="w-full p-2 border rounded"
                            />
                            {generalForm.formState.errors.auto_timeout && (
                                <p className="text-red-500 text-sm">
                                    {generalForm.formState.errors.auto_timeout.message}
                                </p>
                            )}
                        </div>

                        {/* Auto Delete Days */}
                        <div>
                            <label className="block text-sm font-medium">
                                Auto Delete After (Days)
                            </label>
                            <input
                                type="number"
                                {...generalForm.register("auto_delete_days", {
                                    required: "Auto delete days is required",
                                    valueAsNumber: true,
                                    min: {
                                        value: 1,
                                        message: "Must be at least 1 day",
                                    },
                                })}
                                className="w-full p-2 border rounded"
                            />
                            {generalForm.formState.errors.auto_delete_days && (
                                <p className="text-red-500 text-sm">
                                    {generalForm.formState.errors.auto_delete_days.message}
                                </p>
                            )}
                        </div>

                        {/* INR value */}
                        <div>
                            <label className="block text-sm font-medium">
                                USD To INR Conversion
                            </label>
                            <input
                                type="number"
                                step="any"
                                {...generalForm.register("inr_value", {
                                    required: "INR value is required",
                                    valueAsNumber: true,
                                })}
                                className="w-full p-2 border rounded"
                            />
                            {generalForm.formState.errors.inr_value && (
                                <p className="text-red-500 text-sm">
                                    {generalForm.formState.errors.inr_value.message}
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                        >
                            Save General Settings
                        </button>
                    </form>
                </div>

                {/* GST Settings Section */}
                <div className="mb-8 border-b pb-6">
                    <h3 className="text-xl font-semibold mb-4 text-gray-700">GST Settings</h3>

                    <form onSubmit={gstForm.handleSubmit(saveGSTSettings)} className="space-y-6">
                        {/* International Tax */}
                        <div className="border p-4 rounded-lg">
                            <h4 className="text-lg font-medium mb-3 text-gray-700">International Tax</h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium">GST (%)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        {...gstForm.register("International_tax.gst", {
                                            required: "SGST is required",
                                            valueAsNumber: true,
                                            min: 0,
                                            max: 100
                                        })}
                                        className="w-full p-2 border rounded"
                                    />
                                    {gstForm.formState.errors.International_tax?.gst && (
                                        <p className="text-red-500 text-sm">
                                            {gstForm.formState.errors.International_tax.gst.message}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Intra State Tax */}
                        <div className="border p-4 rounded-lg">
                            <h4 className="text-lg font-medium mb-3 text-gray-700">Intra State Tax</h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium">SGST (%)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        {...gstForm.register("intra_state_tax.sgst", {
                                            required: "SGST is required",
                                            valueAsNumber: true,
                                            min: 0,
                                            max: 100
                                        })}
                                        className="w-full p-2 border rounded"
                                    />
                                    {gstForm.formState.errors.intra_state_tax?.sgst && (
                                        <p className="text-red-500 text-sm">
                                            {gstForm.formState.errors.intra_state_tax.sgst.message}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium">CGST (%)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        {...gstForm.register("intra_state_tax.cgst", {
                                            required: "CGST is required",
                                            valueAsNumber: true,
                                            min: 0,
                                            max: 100
                                        })}
                                        className="w-full p-2 border rounded"
                                    />
                                    {gstForm.formState.errors.intra_state_tax?.cgst && (
                                        <p className="text-red-500 text-sm">
                                            {gstForm.formState.errors.intra_state_tax.cgst.message}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium">IGST (%)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        {...gstForm.register("intra_state_tax.igst", {
                                            required: "IGST is required",
                                            valueAsNumber: true,
                                            min: 0,
                                            max: 100
                                        })}
                                        className="w-full p-2 border rounded"
                                    />
                                    {gstForm.formState.errors.intra_state_tax?.igst && (
                                        <p className="text-red-500 text-sm">
                                            {gstForm.formState.errors.intra_state_tax.igst.message}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Inter State Tax */}
                        <div className="border p-4 rounded-lg">
                            <h4 className="text-lg font-medium mb-3 text-gray-700">Inter State Tax</h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium">SGST (%)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        {...gstForm.register("inter_state_tax.sgst", {
                                            required: "SGST is required",
                                            valueAsNumber: true,
                                            min: 0,
                                            max: 100
                                        })}
                                        className="w-full p-2 border rounded"
                                    />
                                    {gstForm.formState.errors.inter_state_tax?.sgst && (
                                        <p className="text-red-500 text-sm">
                                            {gstForm.formState.errors.inter_state_tax.sgst.message}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium">CGST (%)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        {...gstForm.register("inter_state_tax.cgst", {
                                            required: "CGST is required",
                                            valueAsNumber: true,
                                            min: 0,
                                            max: 100
                                        })}
                                        className="w-full p-2 border rounded"
                                    />
                                    {gstForm.formState.errors.inter_state_tax?.cgst && (
                                        <p className="text-red-500 text-sm">
                                            {gstForm.formState.errors.inter_state_tax.cgst.message}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium">IGST (%)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        {...gstForm.register("inter_state_tax.igst", {
                                            required: "IGST is required",
                                            valueAsNumber: true,
                                            min: 0,
                                            max: 100
                                        })}
                                        className="w-full p-2 border rounded"
                                    />
                                    {gstForm.formState.errors.inter_state_tax?.igst && (
                                        <p className="text-red-500 text-sm">
                                            {gstForm.formState.errors.inter_state_tax.igst.message}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                        >
                            Save GST Settings
                        </button>
                    </form>
                </div>

                {/* SendGrid Settings Section */}
                <div className="mb-8 border-b pb-6">
                    <h3 className="text-xl font-semibold mb-4 text-gray-700">SendGrid Credentials</h3>

                    <form onSubmit={sendGridForm.handleSubmit(saveSendGridSettings)} className="space-y-4">
                        {/* API Key */}
                        <div>
                            <label className="block text-sm font-medium">SendGrid API Key</label>
                            <div className="relative">
                                <input
                                    type={showApiKey ? "text" : "password"}
                                    {...sendGridForm.register("api_key", {
                                        required: "API Key is required",
                                    })}
                                    className="w-full p-2 pr-10 border rounded"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowApiKey((prev) => !prev)}
                                    className="absolute right-2 top-2 text-gray-600"
                                >
                                    {showApiKey ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                            {sendGridForm.formState.errors.api_key && (
                                <p className="text-red-500 text-sm">
                                    {sendGridForm.formState.errors.api_key.message}
                                </p>
                            )}
                        </div>

                        {/* From Email */}
                        <div>
                            <label className="block text-sm font-medium">
                                From Email
                            </label>
                            <input
                                type="email"
                                {...sendGridForm.register("from_email", {
                                    required: "From email is required",
                                    pattern: {
                                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                        message: "Invalid email address"
                                    }
                                })}
                                className="w-full p-2 border rounded"
                            />
                            {sendGridForm.formState.errors.from_email && (
                                <p className="text-red-500 text-sm">
                                    {sendGridForm.formState.errors.from_email.message}
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                        >
                            Save SendGrid Settings
                        </button>
                    </form>
                </div>

                {/* SMS Testing Section */}
                <div className="mb-8 border-b pb-6">
                    <h3 className="text-xl font-semibold mb-4 text-gray-700">SMS Testing</h3>
                    <div className="space-y-4">
                        {/* SMS Template Selection */}
                        <>
                            <label className="block text-sm font-medium">Select SMS Template</label>
                            <select
                                onChange={(e) => {
                                    const selectedTemplate = smsTemplates.find(t => t.id === e.target.value);
                                    if (selectedTemplate) {
                                        setSelectedSmsTemplate(selectedTemplate);
                                        setSmsMessage(selectedTemplate.message);
                                    }
                                }}
                                className="w-full p-2 border rounded"
                            >
                                <option value="">Choose a template...</option>
                                {smsTemplates.map((template) => (
                                    <option key={template.id} value={template.id}>
                                        {template.name}
                                    </option>
                                ))}
                            </select>
                        </>

                        {/* Phone Number Input */}
                        <>
                            <label className="block text-sm font-medium">Recipient Phone Number</label>
                            <input
                                type="text"
                                placeholder="+1234567890"
                                value={recipientPhone}
                                onChange={(e) => setRecipientPhone(e.target.value)}
                                className="w-full p-2 border rounded"
                            />
                        </>

                        {/* Message Input */}
                        <>
                            <label className="block text-sm font-medium">Message</label>
                            <textarea
                                rows={4}
                                placeholder="Type your message here..."
                                value={smsMessage}
                                onChange={(e) => setSmsMessage(e.target.value)}
                                className="w-full p-2 border rounded"
                            />
                            <div className="flex justify-between items-center mt-1">
                                <span className="text-xs text-gray-500">
                                    {smsMessage.length}/160 characters
                                </span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (selectedSmsTemplate) {
                                            setSmsMessage(selectedSmsTemplate.message);
                                            toast.success("Template applied!");
                                        }
                                    }}
                                    disabled={!selectedSmsTemplate}
                                    className="text-xs bg-blue-500 text-white px-2 py-1 rounded disabled:bg-gray-300 disabled:cursor-not-allowed"
                                >
                                    Apply Template
                                </button>
                            </div>
                        </>

                        {/* Send SMS Button */}
                        <button
                            type="button"
                            onClick={handleSendTestSMS}
                            disabled={isSendingSMS || !recipientPhone || !smsMessage}
                            className="w-full bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                        >
                            {isSendingSMS ? 'Sending...' : 'Send Test SMS'}
                        </button>

                        {/* SMS Status */}
                        {smsStatus && (
                            <div className={`p-3 rounded ${smsStatus.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                {smsStatus.message}
                            </div>
                        )}
                    </div>
                </div>

                {/* Invoice Series Setup Section */}
                <div className="mb-8 border-b pb-6">
                    <h3 className="text-xl font-semibold mb-4 text-gray-700">Invoice Series Setup</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium">Invoice Series</label>
                            <input
                                type="text"
                                placeholder="MJYYMM#### (e.g., MJ25070001)"
                                {...invoiceSeriesForm.register("invoice_series", {
                                    required: "Invoice series is required",
                                    minLength: {
                                        value: 1,
                                        message: "Invoice series must be at least 1 character long",
                                    },
                                })}
                                className="w-full p-2 border rounded"
                            />
                            {invoiceSeriesForm.formState.errors.invoice_series && (
                                <p className="text-red-500 text-sm">
                                    {invoiceSeriesForm.formState.errors.invoice_series.message}
                                </p>
                            )}
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Current Running Invoice</label>
                            <div className="bg-gray-50 p-4 rounded-lg border">
                                <div className="flex items-center justify-center space-x-1 text-lg font-mono">
                                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-md font-semibold">
                                        MJ
                                    </span>
                                    <span className="text-gray-400">/</span>
                                    <span className="bg-green-100 text-green-800 px-3 py-1 rounded-md font-semibold">
                                        {(() => {
                                            const currentDate = new Date();
                                            const year = currentDate.getFullYear().toString().slice(-2);
                                            return year;
                                        })()}
                                    </span>
                                    <span className="text-gray-400">/</span>
                                    <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-md font-semibold">
                                        {(() => {
                                            const currentDate = new Date();
                                            const month = (currentDate.getMonth() + 1).toString().padStart(2, '0');
                                            return month;
                                        })()}
                                    </span>
                                    <span className="text-gray-400">/</span>
                                    <span className="bg-orange-100 text-orange-800 px-3 py-1 rounded-md font-semibold">
                                        {invoiceSeriesForm.watch("current_running_invoice")?.split(/(?=\d{4}$)/)[1] || "0001"}
                                    </span>
                                </div>
                                <div className="flex justify-center mt-2 space-x-6 text-xs text-gray-500">
                                    <span>Prefix</span>
                                    <span>Year</span>
                                    <span>Month</span>
                                    <span>Invoice #</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex space-x-4">
                            <button
                                type="button"
                                onClick={async () => {
                                    const result = await Swal.fire({
                                        title: 'Are you sure?',
                                        text: 'Do you really want to freeze the invoice series? This action cannot be easily undone.',
                                        icon: 'warning',
                                        showCancelButton: true,
                                        confirmButtonColor: '#3085d6',
                                        cancelButtonColor: '#d33',
                                        confirmButtonText: 'Yes, freeze it!'
                                    });
                                    if (result.isConfirmed) {
                                        invoiceSeriesForm.handleSubmit(freezeInvoiceSeries)();
                                    }
                                }}
                                className="w-full bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                            >
                                Freeze Series
                            </button>
                            <button
                                type="button"
                                onClick={async () => {
                                    const result = await Swal.fire({
                                        title: 'Are you sure?',
                                        text: 'Do you really want to restart the invoice series? This will reset the counter to 0001.',
                                        icon: 'warning',
                                        showCancelButton: true,
                                        confirmButtonColor: '#3085d6',
                                        cancelButtonColor: '#d33',
                                        confirmButtonText: 'Yes, restart it!'
                                    });
                                    if (result.isConfirmed) {
                                        invoiceSeriesForm.handleSubmit(restartInvoiceSeries)();
                                    }
                                }}
                                className="w-full bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                            >
                                Restart Series
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminSettingUI;