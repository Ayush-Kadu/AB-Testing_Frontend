import React, { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import { useForm } from "react-hook-form";
import apiCall from "../../utils/apiInterceptor";
import Me from "../../services/authServices";
import { Eye, EyeOff } from "lucide-react"; // Or any other icon library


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

const AdminSettingUI: React.FC = () => {
    const [showApiKey, setShowApiKey] = useState(false);
    // General Settings Form
    const generalForm = useForm<GeneralSettingsFormValues>();

    // SendGrid Form
    const sendGridForm = useForm<SendGridFormValues>();

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                // Fetch general settings
                const user: any = await Me();
                const logoutTime = user?.user?.logoutTime;
                const inrValue = user?.user?.adminSettingData;

                if (inrValue) generalForm.setValue("inr_value", inrValue[0].InrValue);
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
                    // If endpoint doesn't exist yet, just ignore
                    console.log("SendGrid settings not available");
                }

            } catch (err) {
                toast.error("Failed to fetch user settings");
            }
        };

        fetchSettings();
    }, [generalForm.setValue, sendGridForm.setValue]);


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
        console.log('data: ', data);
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

    return (
        <div className="flex flex-col justify-center items-start p-4">
            <ToastContainer position="top-right" autoClose={3000} />

            <div className="w-full bg-white p-6 rounded-lg shadow-lg">
                <h2 className="text-2xl font-bold text-center mb-6 text-gray-600">
                    Admin Settings
                </h2>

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
                        {/* <div>
                            <label className="block text-sm font-medium">
                                Package Percentage(Yearly)
                            </label>
                            <input
                                type="number"
                                {...generalForm.register("packagePercentage", {
                                    required: "Percentage is required",
                                    valueAsNumber: true,
                                    min: {
                                        value: 1,
                                        message: "Must be at least 1 minute",
                                    },
                                })}
                                className="w-full p-2 border rounded"
                            />
                            {generalForm.formState.errors.packagePercentage && (
                                <p className="text-red-500 text-sm">
                                    {generalForm.formState.errors.packagePercentage.message}
                                </p>
                            )}
                        </div> */}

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

                        {/* From Name */}
                        {/* <div>
                            <label className="block text-sm font-medium">
                                From Name
                            </label>
                            <input
                                type="text"
                                {...sendGridForm.register("from_name", {
                                    required: "From name is required"
                                })}
                                className="w-full p-2 border rounded"
                            />
                            {sendGridForm.formState.errors.from_name && (
                                <p className="text-red-500 text-sm">
                                    {sendGridForm.formState.errors.from_name.message}
                                </p>
                            )}
                        </div> */}

                        <button
                            type="submit"
                            className="w-full bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                        >
                            Save SendGrid Settings
                        </button>
                    </form>
                </div>

                {/* You can add more sections here in the future */}

            </div>
        </div>
    );
};

export default AdminSettingUI;