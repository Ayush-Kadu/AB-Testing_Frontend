import React from 'react';
import { ToastContainer } from 'react-toastify';

const CheckoutForm: React.FC = () => {
    return (
        <>
            <ToastContainer />
            <div className="container mx-auto p-4">
                <div className="flex flex-col md:flex-row gap-8">
                    {/* Checkout Form */}
                    <form className="w-full md:w-2/3 space-y-4 bg-white p-6 rounded-lg shadow-lg">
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

                        <button type="submit" className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                            Place Order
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
