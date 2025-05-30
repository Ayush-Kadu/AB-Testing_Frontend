import React, { useState, useEffect } from 'react';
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
    const [userData, setUserData] = useState<any>({});
    const location = useLocation();
    const checkoutData = location.state || {};

    const { register, handleSubmit, reset, formState: { errors } } = useForm<any>();

    const basePrice = parseFloat(checkoutData.totalPayPrice || 0);
    const gst = parseFloat((basePrice * 0.18).toFixed(2));
    const totalPrice = parseFloat((basePrice + gst).toFixed(2));

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const user: any = await Me();
                setUserData(user.user);
                reset({
                    name: `${user.user.firstName || ''} ${user.user.lastName || ''}`.trim(),
                    email: user.user.email || '',
                    address: `${user.user.address1 || ''} ${user.user.address2 || ''}`.trim(),
                    city: user.user.city || '',
                    zip: user.user.pinCode || '',
                    country: user.user.country || ''
                });
            } catch (err) {
                console.error("Error fetching user info", err);
            }
        };
        fetchUserData();
    }, [reset]);

    const onSubmit = async (data: any) => {
        setLoading(true);
        try {
            const response: any = await apiCall.post("/payment/create-order", {
                name: checkoutData.plan,
                amount: totalPrice,
                currency: "INR",
                customer_name: data.name,
                customer_email: data.email,
                customer_address: data.address,
                customer_city: data.city,
                customer_zip: data.zip,
                customer_country: data.country,
            });

            const options = {
                key: "rzp_test_V7qxkq5ILMLdAu",
                amount: response.data.amount,
                currency: response.data.currency,
                name: "Technians SofTech Private Limited",
                description: "Test Transaction",
                image: "https://technians.com/wp-content/themes/technians-child/asset/images/mini_logo.png?x67759",
                order_id: response.data.id,
                handler: async function (response: any) {
                    const verificationPayload = {
                        ...response,
                        package_id: checkoutData.package_id,
                        package_name: checkoutData.plan,
                        duration: checkoutData.duration,
                        userId: userData._id,
                        amount: checkoutData.price,
                        sDate: checkoutData.startDate,
                        eDate: checkoutData.endDate
                    };

                    await apiCall.post("/payment/payment-verification", verificationPayload);
                    window.location.href = "https://urlpt.technians.in/settings";
                },
                prefill: {
                    name: data.name,
                    email: data.email,
                    contact: userData.mobileNumber
                },
                theme: {
                    color: "#3399cc",
                },
            };
            const rzp1 = new Razorpay(options);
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
                            <label className="block text-sm font-medium text-gray-700"> Name <span className="text-red-500">*</span> </label>
                            <input type="text" {...register("name", { required: 'Name is required' })} className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100" placeholder="Enter Name" />
                            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message as string}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700"> Email <span className="text-red-500">*</span> </label>
                            <input type="email" {...register("email", { required: 'Email is required' })} className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100" placeholder="Enter Email" />
                            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message as string}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Address</label>
                            <input type="text" {...register("address")} className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100" placeholder="Enter Address" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">City</label>
                            <input type="text" {...register("city")} className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100" placeholder="Enter City" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">ZIP</label>
                            <input type="text" {...register("zip")} className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100" placeholder="Enter ZIP" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Country</label>
                            <input type="text" {...register("country")} className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100" placeholder="Enter Country" />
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
                            <span>{checkoutData.plan || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between mb-2">
                            <span>Base Price</span>
                            <span>₹ {basePrice.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between mb-2">
                            <span>GST (18%)</span>
                            <span>₹ {gst.toFixed(2)}</span>
                        </div>
                        <div className="border-t border-gray-300 mt-4 pt-4">
                            <div className="flex justify-between font-bold">
                                <span>Total</span>
                                <span>₹ {totalPrice.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default CheckoutForm;