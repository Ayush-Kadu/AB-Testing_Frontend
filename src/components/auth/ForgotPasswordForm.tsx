import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { ToastContainer, toast } from "react-toastify";
import apiCall from "../../utils/apiInterceptor";

const ForgotPassword: React.FC = () => {
  const { register, handleSubmit, formState: { errors } } = useForm<{ email: string }>();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (data: { email: string }) => {
    setLoading(true);
    try {
      const response: any = await apiCall.post("/auth/forgot-password", data);

      if (response?.success) {
        toast.success(response?.message, {
          onClose: () => navigate("/"),
        });
      }
    } catch (error: any) {
      console.log('error: ', error);
      toast.error(error.response?.message || "Something went wrong");
    }
    setLoading(false);
  };


  return (
    <>
      <ToastContainer />
      <div className="max-w-md mx-auto bg-white p-6 shadow-md rounded mt-12">
        <h2 className="text-2xl font-bold mb-4">Forgot Password</h2>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-4">
            <label className="block text-gray-700">Email</label>
            <input
              type="email"
              {...register("email", { required: "Email is required" })}
              className="w-full px-4 py-2 border rounded"
            />
            {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
          </div>
          <button type="submit" disabled={loading} className="w-full bg-blue-500 text-white py-2 rounded">
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>
      </div>
    </>
  );
};

export default ForgotPassword;
