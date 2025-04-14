import React, { useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import { useForm } from "react-hook-form";
import apiCall from "../../utils/apiInterceptor";
import Me from "../../services/authServices";

type FormValues = {
    auto_timeout: number;
    auto_delete_days: number;
};

const AdminSettingUI: React.FC = () => {
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        reset,
    } = useForm<FormValues>();

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const user: any = await Me();
                const logoutTime = user?.user?.logoutTime;

                if (logoutTime) setValue("auto_timeout", logoutTime);

                const autoDeleteResponse: any = await apiCall.get("auth/get-auto-delete-days");
                const autoDeleteDays = autoDeleteResponse?.autoDeletedDays;

                if (autoDeleteDays) setValue("auto_delete_days", autoDeleteDays);
            } catch (err) {
                toast.error("Failed to fetch user settings");
            }
        };

        fetchSettings();
    }, [setValue]);


    const onSubmit = async (data: FormValues) => {
        try {
            // Save timeout setting
            await apiCall.post("auth/set-timeout", {
                time: data.auto_timeout,
            });

            // Save auto delete days
            await apiCall.post("auth/set-auto-delete-days", {
                autoDeletedDays: data.auto_delete_days,
            });

            toast.success("Admin settings updated successfully.");

            reset({
                auto_timeout: data.auto_timeout,
                auto_delete_days: data.auto_delete_days,
            });
        } catch (error: any) {
            const message =
                error?.response?.data?.message || error?.message || "Something went wrong.";
            toast.error(message);
        }
    };

    return (
        <div className="flex justify-center items-start p-4">
            <ToastContainer position="top-right" autoClose={3000} />

            <div className="w-full max-w-2xl bg-white p-6 rounded-lg shadow-lg">
                <h2 className="text-2xl font-bold text-center mb-4 text-gray-600">
                    Admin Settings
                </h2>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {/* Auto Timeout */}
                    <div>
                        <label className="block text-sm font-medium">
                            Set Timeout (Minutes)
                        </label>
                        <input
                            type="number"
                            {...register("auto_timeout", {
                                required: "Timeout is required",
                                valueAsNumber: true,
                                min: {
                                    value: 1,
                                    message: "Must be at least 1 minute",
                                },
                            })}
                            className="w-full p-2 border rounded"
                        />
                        {errors.auto_timeout && (
                            <p className="text-red-500 text-sm">
                                {errors.auto_timeout.message}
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
                            {...register("auto_delete_days", {
                                required: "Auto delete days is required",
                                valueAsNumber: true,
                                min: {
                                    value: 1,
                                    message: "Must be at least 1 day",
                                },
                            })}
                            className="w-full p-2 border rounded"
                        />
                        {errors.auto_delete_days && (
                            <p className="text-red-500 text-sm">
                                {errors.auto_delete_days.message}
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
                    >
                        Save
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AdminSettingUI;
