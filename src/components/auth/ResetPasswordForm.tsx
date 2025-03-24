import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import apiCall from "../../utils/apiInterceptor";

type FormValues = {
    newPassword: string;
    confirmPassword: string;
};

const ResetPassword: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const { register, handleSubmit, watch, formState: { errors } } = useForm<FormValues>();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");

    const newPassword = watch("newPassword");

    const onSubmit = async (data: FormValues) => {
        if (!token) {
            toast.error("Invalid or expired reset link");
            return;
        }

        setLoading(true);
        try {
            const response: any = await apiCall.post(`/auth/reset-password?token=${token}`, {
                newPassword: data.newPassword,
            });

            if (response?.success) {
                toast.success(response?.message, {
                    onClose: () => navigate("/"),
                });
            }
        } catch (error: any) {
            toast.error(error.response?.message || "Something went wrong");
        }
        setLoading(false);
    };

    return (
        <>
            <ToastContainer />
            <div className="max-w-md mx-auto bg-white p-6 shadow-md rounded mt-12">
                <h2 className="text-2xl font-bold mb-4">Reset Password</h2>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="mb-4">
                        <label className="block text-gray-700">New Password</label>
                        <input
                            type="password"
                            {...register("newPassword", { required: "New password is required", minLength: { value: 6, message: "Password must be at least 6 characters" } })}
                            className="w-full px-4 py-2 border rounded"
                        />
                        {errors.newPassword && <p className="text-red-500 text-sm">{errors.newPassword.message}</p>}
                    </div>

                    <div className="mb-4">
                        <label className="block text-gray-700">Confirm Password</label>
                        <input
                            type="password"
                            {...register("confirmPassword", {
                                required: "Confirm password is required",
                                validate: value => value === newPassword || "Passwords do not match"
                            })}
                            className="w-full px-4 py-2 border rounded"
                        />
                        {errors.confirmPassword && <p className="text-red-500 text-sm">{errors.confirmPassword.message}</p>}
                    </div>

                    <button type="submit" disabled={loading} className="w-full bg-blue-500 text-white py-2 rounded">
                        {loading ? "Updating..." : "Reset Password"}
                    </button>
                </form>
            </div>
        </>
    );
};

export default ResetPassword;
