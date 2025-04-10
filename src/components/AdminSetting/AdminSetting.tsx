import React, { useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import { useForm } from "react-hook-form";
import apiCall from "../../utils/apiInterceptor";
import Me from "../../services/authServices";

type FormValues = {
    auto_timeout: number;
};

const AdminSettingUI: React.FC = () => {
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        reset,
    } = useForm<FormValues>();

    // Fetch logoutTime on mount and prefill input
    useEffect(() => {
        const fetchLogoutTime = async () => {
            try {
                const user: any = await Me();
                const logoutTime = user?.user?.logoutTime;

                if (logoutTime) {
                    setValue("auto_timeout", logoutTime);
                }
            } catch (err) {
                toast.error("Failed to fetch user info");
            }
        };

        fetchLogoutTime();
    }, [setValue]);

    const onSubmit = async (data: FormValues) => {
        try {
            const response: any = await apiCall.post("auth/set-timeout", {
                time: data.auto_timeout,
            });

            toast.success(response.message || "Logout time updated successfully.");
            reset({ auto_timeout: data.auto_timeout }); // keeps the updated value
        } catch (error: any) {
            const message =
                error?.response?.data?.message || error?.message || "Something went wrong.";
            toast.error(message);
        }
    };

    return (
        <div className="flex justify-center items-start p-4 ">
            <ToastContainer position="top-right" autoClose={3000} />

            <div className="w-full max-w-2xl bg-white p-6 rounded-lg shadow-lg mt-0">
                <h2 className="text-2xl font-bold text-center mb-4 text-gray-600">
                    Admin Settings
                </h2>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
