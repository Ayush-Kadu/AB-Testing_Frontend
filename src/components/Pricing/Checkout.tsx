import React, { useState } from 'react';
import { ToastContainer, toast } from "react-toastify";
import apiCall from "../../utils/apiInterceptor";
import { useForm } from 'react-hook-form';
import { useLocation } from "react-router-dom";
import Me from "../../services/authServices";

declare global {
    interface Window {
        Razorpay: any;
    }
}

const CheckoutForm: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const location = useLocation();
    const checkoutData = location.state || {};

    const { handleSubmit } = useForm<any>();

    const onSubmit = async (data: FormData) => {
        const user: any = await Me();
        console.log('Form submitted:', data);
        setLoading(true);
        try {
            const response: any = await apiCall.post("/payment/create-order", {
                name: checkoutData.plan,
                amount: checkoutData.totalPayPrice,
                currency: "INR"
            });

            var options = {
                key: "rzp_test_V7qxkq5ILMLdAu",
                amount: response.data.amount,
                currency: response.data.currency,
                name: "Technians SofTech Private Limited",
                description: "Test Transaction",
                image:
                    "https://technians.com/wp-content/themes/technians-child/asset/images/mini_logo.png?x67759",
                order_id: response.data.id,
                handler: async function (response: any) {
                    const verificationPayload = {
                        ...response,
                        package_id: checkoutData.package_id,
                        package_name: checkoutData.plan,
                        duration: checkoutData.duration,
                        userId: user?.user._id,
                        amount: checkoutData.price,
                        sDate: checkoutData.startDate,
                        eDate: checkoutData.endDate
                    };

                    await apiCall.post("/payment/payment-verification", verificationPayload);
                    window.location.href = "https://urlpt.technians.in/settings";
                },
                prefill: {
                    name: "Pawan Tripathi",
                    email: "pawan.tripathi@technians.com",
                    contact: "9000090000"
                },

                theme: {
                    color: "#3399cc",
                },
            };
            var rzp1 = new Razorpay(options);
            rzp1.open();
        } catch (error: any) {
            toast.error(error?.response?.data?.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <ToastContainer />
            <div className="container mx-auto p-4">
                <div className="flex flex-col md:flex-row gap-8">
                    {/* Checkout Form */}
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="w-full md:w-2/3 space-y-4 bg-white p-6 rounded-lg shadow-lg"
                    >
                        <h2 className="text-2xl font-bold mb-4">Checkout Form</h2>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Name</label>
                            <input type="text" className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100" placeholder="Enter Name" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Email</label>
                            <input type="email" className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100" placeholder="Enter Email" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Address</label>
                            <input type="text" className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100" placeholder="Enter Address" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">City</label>
                            <input type="text" className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100" placeholder="Enter City" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">ZIP</label>
                            <input type="text" className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100" placeholder="Enter ZIP" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Country</label>
                            <select className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100">
                                <option value="">Select Country</option>
                                <option value="US">United States</option>
                                <option value="CA">Canada</option>
                                <option value="UK">United Kingdom</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full px-4 py-2 rounded-lg text-white ${loading ? "bg-gray-500 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
                                }`}
                        >
                            {loading ? (
                                <div className="flex justify-center items-center">
                                    <span className="ml-2">Processing...</span>
                                </div>
                            ) : (
                                "Place Order"
                            )}
                        </button>
                    </form>

                    {/* Order Summary */}
                    <div className="w-full md:w-1/3 bg-white p-6 rounded-lg shadow-lg">
                        <h3 className="text-xl font-bold mb-4">Order Summary</h3>
                        <div className="flex justify-between mb-2">
                            <span>Package Name</span>
                            <span>₹ 999.00</span>
                        </div>

                        <div className="flex justify-between mb-2">
                            <span>GST (18%)</span>
                            <span>₹ 179.82</span>
                        </div>

                        <div className="border-t border-gray-300 mt-4 pt-4">
                            <div className="flex justify-between font-bold">
                                <span>Total</span>
                                <span>₹ 1,178.82</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default CheckoutForm;