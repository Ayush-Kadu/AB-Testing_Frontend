import React, { useState, useEffect } from 'react';
import { ToastContainer, toast } from "react-toastify";
import apiCall from "../../utils/apiInterceptor";
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from "react-router-dom";
import Me from "../../services/authServices";
import { Country, State, City } from "country-state-city";
import { Box, CircularProgress, Tooltip } from '@mui/material';

const BUSINESS_COUNTRY = "India";
const BUSINESS_STATE = "Haryana";

declare global {
    interface Window {
        Razorpay: any;
    }
}

const CheckoutForm: React.FC = () => {

    const [loading, setLoading] = useState(false);
    const [userData, setUserData] = useState<any>({});
    const [countryOptions, setCountryOptions] = useState<any[]>([]);
    const [stateOptions, setStateOptions] = useState<any[]>([]);
    const [cityOptions, setCityOptions] = useState<any[]>([]);
    const [gstRates, setGstRates] = useState<any>(null); // Add state for dynamic GST rates

    const location = useLocation();
    const navigate = useNavigate();
    
    // Get checkout data from location.state or localStorage (for page refresh)
    const [checkoutData, setCheckoutData] = useState<any>({});
    
    useEffect(() => {
        // First, try to get data from location.state (normal navigation)
        if (location.state) {
            console.log('Checkout: Data received from location.state, saving to localStorage');
            setCheckoutData(location.state);
            // Save to localStorage for persistence
            localStorage.setItem('checkoutData', JSON.stringify(location.state));
        } else {
            // If no location.state (page refresh), try to get from localStorage
            const savedData = localStorage.getItem('checkoutData');
            if (savedData) {
                try {
                    const parsedData = JSON.parse(savedData);
                    console.log('Checkout: Data restored from localStorage after page refresh');
                    setCheckoutData(parsedData);
                } catch (error) {
                    console.error('Error parsing saved checkout data:', error);
                    // If parsing fails, redirect to pricing page
                    navigate('/pricing');
                }
            } else {
                console.log('Checkout: No saved data found, redirecting to pricing page');
                // If no saved data, redirect to pricing page
                navigate('/pricing');
            }
        }
    }, [location.state, navigate]);

    // Cleanup effect to clear localStorage when component unmounts
    useEffect(() => {
        return () => {
            // Only clear if user is navigating away from checkout (not completing payment)
            // This will be overridden by the success handlers above
            const currentPath = window.location.pathname;
            if (currentPath !== '/settings' && !currentPath.includes('payment')) {
                // Small delay to allow success handlers to run first
                setTimeout(() => {
                    localStorage.removeItem('checkoutData');
                }, 100);
            }
        };
    }, []);

    const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<any>();

    const selectedCountry = watch("country");
    const selectedState = watch("state");

    // Use upgradePrice for upgrades, totalPayPrice for new purchases, adjusted price for downgrades
    const paymentPrice = checkoutData.isUpgrade ? checkoutData.upgradePrice : 
                        checkoutData.isDowngrade ? checkoutData.totalPayPrice : 
                        checkoutData.totalPayPrice;
    const basePrice = parseFloat(paymentPrice || 0);
    const inrValueData = parseFloat(userData?.adminSettingData?.[0]?.InrValue);
    const totalInrPrice = parseFloat((basePrice * inrValueData).toFixed(2));
    
    // For display purposes, always show the full plan price
    const displayPrice = parseFloat(checkoutData.totalPayPrice || 0);
    const displayInrPrice = parseFloat((displayPrice * inrValueData).toFixed(2));

    // Modified GST calculation function to use dynamic rates
    const calculateGST = (baseAmount: number, country: string, state: string) => {
        if (!gstRates) {
            return {
                gst: 0,
                breakdown: { cgst: 0, sgst: 0, igst: 0, international_gst: 0 },
                percentages: { cgst: 0, sgst: 0, igst: 0, international_gst: 0 }
            };
        }

        if (country === BUSINESS_COUNTRY) {
            if (state === BUSINESS_STATE) {
                // Intra-state (CGST + SGST)
                const cgstRate = gstRates.intra_state_tax.cgst;
                const sgstRate = gstRates.intra_state_tax.sgst;
                const cgst = +(baseAmount * (cgstRate / 100)).toFixed(2);
                const sgst = +(baseAmount * (sgstRate / 100)).toFixed(2);

                return {
                    gst: cgst + sgst,
                    breakdown: { cgst, sgst, igst: 0, international_gst: 0 },
                    percentages: { cgst: cgstRate, sgst: sgstRate, igst: 0, international_gst: 0 }
                };
            } else {
                // Inter-state (IGST)
                const igstRate = gstRates.inter_state_tax.igst;
                const igst = +(baseAmount * (igstRate / 100)).toFixed(2);

                return {
                    gst: igst,
                    breakdown: { cgst: 0, sgst: 0, igst, international_gst: 0 },
                    percentages: { cgst: 0, sgst: 0, igst: igstRate, international_gst: 0 }
                };
            }
        } else {
            // International (1% GST as per your settings)
            const internationalGstRate = gstRates.International_tax.gst;
            const internationalGst = +(baseAmount * (internationalGstRate / 100)).toFixed(2);

            return {
                gst: internationalGst,
                breakdown: { cgst: 0, sgst: 0, igst: 0, international_gst: internationalGst },
                percentages: { cgst: 0, sgst: 0, igst: 0, international_gst: internationalGstRate }
            };
        }
    };

    // Use the GST calculation here
    const { gst, breakdown, percentages } = calculateGST(
        totalInrPrice,
        watch("country") || userData.country || "",
        watch("state") || userData.state || ""
    );

    const totalPrice = parseFloat((totalInrPrice + gst).toFixed(2));
    const roundOfAmount = Math.round(totalPrice);
    useEffect(() => {
        const countries = Country.getAllCountries();
        setCountryOptions(countries);
    }, []);

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const user: any = await Me();
                setUserData(user.user);

                // Set the dynamic GST rates from API
                if (user.user?.adminSettingData?.[0]?.gstSettings) {
                    setGstRates(user.user.adminSettingData[0].gstSettings);
                }

                const userCountry = Country.getAllCountries().find(
                    c => c.name === user.user.country
                );

                reset({
                    name: `${user.user.firstName || ''} ${user.user.lastName || ''}`.trim(),
                    email: user.user.email || '',
                    addressLine1: user.user.address1 || '',
                    addressLine2: user.user.address2 || '',
                    zip: user.user.pinCode || '',
                    country: userCountry?.name || '',
                });

                if (userCountry) {
                    const states = State.getStatesOfCountry(userCountry.isoCode);
                    setStateOptions(states);
                }
            } catch (err) {
                console.error("Error fetching user info", err);
            }
        };
        fetchUserData();
    }, [reset]);

    useEffect(() => {
        if (stateOptions.length > 0 && userData.state) {
            const userState = stateOptions.find(s => s.name === userData.state);
            if (userState) {
                setValue("state", userState.name);
            }
        }
    }, [stateOptions, userData.state, setValue]);

    useEffect(() => {
        if (cityOptions.length > 0 && userData.city) {
            const userCity = cityOptions.find(c => c.name === userData.city);
            if (userCity) {
                setValue("city", userCity.name);
            }
        }
    }, [cityOptions, userData.city, setValue]);

    useEffect(() => {
        if (selectedCountry) {
            const country = Country.getAllCountries().find(c => c.name === selectedCountry);
            if (country) {
                const states = State.getStatesOfCountry(country.isoCode);
                setStateOptions(states);
                setValue("state", "");
                setCityOptions([]);
            }
        }
    }, [selectedCountry, setValue]);

    useEffect(() => {
        if (selectedCountry && selectedState) {
            const country = Country.getAllCountries().find(c => c.name === selectedCountry);
            if (country) {
                const state = State.getStatesOfCountry(country.isoCode).find(s => s.name === selectedState);
                if (state) {
                    const cities = City.getCitiesOfState(country.isoCode, state.isoCode);
                    setCityOptions(cities);
                    setValue("city", "");
                }
            }
        }
    }, [selectedState, selectedCountry, setValue]);

    const onSubmit = async (data: any) => {
        setLoading(true);
        try {
            // For downgrades, we need payment processing with adjusted days
            if (checkoutData.isDowngrade) {
                console.log("Full checkout data for downgrade:", checkoutData);
                try {
                    // Process downgrade with payment for adjusted days
                    const downgradeResponse = await apiCall.post("/payment/create-order", {
                    name: checkoutData.plan,
                    amount: roundOfAmount,
                    currency: "INR",
                    customer_name: data.name,
                    customer_email: data.email,
                    customer_addressLine1: data.addressLine1,
                    customer_addressLine2: data.addressLine2,
                    customer_country: data.country,
                    customer_state: data.state,
                    customer_city: data.city,
                    customer_zip: data.zip,
                    duration: checkoutData.duration,
                    sDate: checkoutData.downgradeDetails?.eligibilityData?.newBillingCycle?.startDate,
                    eDate: checkoutData.downgradeDetails?.eligibilityData?.newBillingCycle?.endDate,
                    noOfCampaign: checkoutData.no_of_campaign,
                    noOfVisitors: checkoutData.no_of_visitors,
                    emailLimit: checkoutData.email_limit,
                    SMSLimit: checkoutData.SMS_limit,
                    isDowngrade: true,
                    adjustedDays: checkoutData.downgradeDetails?.eligibilityData?.adjustedDays,
                    gst_details: {
                        is_same_country: data.country === BUSINESS_COUNTRY,
                        is_same_state: data.state === BUSINESS_STATE,
                        gst_amount: gst,
                        gst_breakdown: breakdown,
                        gst_percentages: percentages
                    }
                });

                console.log("Downgrade payment response:", downgradeResponse.data);
                
                // Use the same approach as regular payments - no success check, just use the data directly
                var transactionId = downgradeResponse?.data?.transactionId;
                console.log("Transaction ID:", transactionId);
                
                const options = {
                    key: "rzp_test_V7qxkq5ILMLdAu",
                    amount: downgradeResponse.data.amount,
                    currency: downgradeResponse.data.currency,
                    name: "Technians SofTech Private Limited",
                    description: "Test Transaction",
                    image: "https://technians.com/wp-content/themes/technians-child/asset/images/mini_logo.png?x67759",
                    order_id: downgradeResponse.data.id,
                        handler: async function (response: any) {
                            try {
                                const verificationPayload = {
                                    ...response,
                                    package_id: checkoutData.package_id,
                                    package_name: checkoutData.plan,
                                    duration: checkoutData.duration,
                                    userId: userData._id,
                                    amount: checkoutData.price,
                                    sDate: checkoutData.downgradeDetails?.eligibilityData?.newBillingCycle?.startDate || new Date().toISOString(),
                                    eDate: checkoutData.downgradeDetails?.eligibilityData?.newBillingCycle?.endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
                                    isDowngrade: true,
                                    adjustedDays: checkoutData.downgradeDetails?.eligibilityData?.adjustedDays || 20,
                                    // Add additional downgrade-specific data
                                    downgradeDetails: checkoutData.downgradeDetails?.eligibilityData || {},
                                    newPackageId: checkoutData.package_id,
                                    newPackageName: checkoutData.plan
                                };

                                console.log("Checkout data:", checkoutData);
                                console.log("Downgrade verification payload:", verificationPayload);
                                
                                // For downgrades, we need to call the downgrade-specific endpoint after payment verification
                                const paymentVerification = await apiCall.post("/payment/payment-verification", verificationPayload);
                                
                                if (paymentVerification) {
                                    // Now call the downgrade endpoint to apply adjusted days and send email
                                    const downgradeResponse = await apiCall.post("/subscription/downgrade-new", {
                                        newPackageId: checkoutData.package_id,
                                        newPackageName: checkoutData.plan,
                                        paymentVerified: true,
                                        transactionId: transactionId,
                                        adjustedDays: checkoutData.downgradeDetails?.eligibilityData?.adjustedDays || 20,
                                        newBillingCycle: checkoutData.downgradeDetails?.eligibilityData?.newBillingCycle
                                    });
                                    
                                    console.log("Downgrade response:", downgradeResponse);
                                    const res = downgradeResponse;
                                } else {
                                    throw new Error("Payment verification failed");
                                }

                                if (downgradeResponse) {
                                    setLoading(true);

                                    // The downgrade endpoint should have already sent the email
                                    toast.success('Downgrade completed successfully! Confirmation email sent.');

                                    // Clear checkout data from localStorage after successful payment
                                    localStorage.removeItem('checkoutData');
                                }

                                window.location.assign("/settings");
                                setLoading(false);
                            } catch (error: any) {
                                console.error("Payment verification error:", error);
                                toast.error("Payment verification failed");
                            }
                        },
                        prefill: {
                            name: data.name,
                            email: data.email,
                        },
                        theme: {
                            color: "#3B82F6",
                        },
                    };

                    console.log("About to open Razorpay...");
                    
                    const razorpay = new window.Razorpay(options);
                    razorpay.open();
                    console.log("Razorpay opened successfully");
                setLoading(false);
                return;
                } catch (error: any) {
                    console.error("Error creating downgrade payment order:", error);
                    toast.error(error.response?.data?.message || "Failed to create payment order");
                    setLoading(false);
                    return;
                }
            }

            let response: any;
            
            // Regular payment processing for new purchases and upgrades
            {
                // Regular payment processing for new purchases and upgrades
                response = await apiCall.post("/payment/create-order", {
                    name: checkoutData.plan,
                    amount: roundOfAmount,
                    currency: "INR",
                    customer_name: data.name,
                    customer_email: data.email,
                    customer_addressLine1: data.addressLine1,
                    customer_addressLine2: data.addressLine2,
                    customer_country: data.country,
                    customer_state: data.state,
                    customer_city: data.city,
                    customer_zip: data.zip,
                    duration: checkoutData.duration,
                    sDate: checkoutData.startDate,
                    eDate: checkoutData.endDate,
                    noOfCampaign: checkoutData.no_of_campaign,
                    noOfVisitors: checkoutData.no_of_visitors,
                    emailLimit: checkoutData.email_limit,
                    SMSLimit: checkoutData.SMS_limit,
                    gst_details: {
                        is_same_country: data.country === BUSINESS_COUNTRY,
                        is_same_state: data.state === BUSINESS_STATE,
                        gst_amount: gst,
                        gst_breakdown: breakdown,
                        gst_percentages: percentages
                    }
                });
            }

            var transactionId = response?.transactionId;
            //console.log(transactionId)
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

                    const res = await apiCall.post("/payment/payment-verification", verificationPayload);


                    if (res) {
                        setLoading(true);

                        //console.log(transactionId)

                        const usermail = await apiCall.post("/payment/success-email", {
                            orderId: transactionId
                        });

                        if (usermail?.status == 200) {
                            toast.success('Invoice sent on your Email.');
                        }

                        // Clear checkout data from localStorage after successful payment
                        localStorage.removeItem('checkoutData');

                    }

                    window.location.assign("/settings");
                    setLoading(false);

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

            //  email to user for confirmation of their payment

            //  console.log(response.transactionId);

            const rzp1 = new window.Razorpay(options);

            // Add event listeners for payment failure
            rzp1.on('payment.failed', async function (response: any) {
                try {
                    const verificationPayload = {
                        ...response.error.metadata,
                        razorpay_order_id: response.error.metadata.order_id,
                        razorpay_payment_id: response.error.metadata.payment_id,
                        package_id: checkoutData.package_id,
                        package_name: checkoutData.plan,
                        duration: checkoutData.duration,
                        userId: userData._id,
                        amount: checkoutData.price,
                        sDate: checkoutData.startDate,
                        eDate: checkoutData.endDate,
                        payment_failed: true,
                        failure_reason: response.error.description
                    };

                    await apiCall.post("/payment/payment-verification", verificationPayload);
                    toast.error(`Payment failed: ${response.error.description}`);
                } catch (error) {
                    toast.error("Failed to record payment failure.");
                    console.error("Payment failure error:", error);
                }
            });
            rzp1.open();


        } catch (error: any) {
            toast.error(error?.response?.data?.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>{loading && (
            <Box
                sx={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    width: "100vw",
                    height: "100vh",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backdropFilter: "blur(12px)",
                    backgroundColor: "rgba(0,0,0,0.3)", // lighter & more transparent
                    zIndex: 99999,
                }}
            >
                {/* Card container */}
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 4,
                        p: 6,
                        borderRadius: "24px",
                        background: "rgba(255,255,255,0.15)",
                        boxShadow: "0 12px 36px rgba(0,0,0,0.3)",
                        border: "1px solid rgba(255,255,255,0.25)",
                        minWidth: 320, // bigger box
                    }}
                >
                    {/* Pulse Ring Effect */}
                    <Box
                        sx={{
                            position: "relative",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <CircularProgress size={80} thickness={4.5} sx={{ color: "#60a5fa" }} />
                        <span className="absolute w-32 h-32 rounded-full bg-blue-400/25 animate-ping"></span>
                    </Box>

                    {/* Shimmer Text */}
                    <Box
                        sx={{
                            fontSize: "1.6rem", // bigger
                            fontWeight: 800, // bolder
                            letterSpacing: "0.5px",
                            textAlign: "center",
                            background:
                                "linear-gradient(90deg, #3b82f6, #9333ea, #3b82f6)",
                            backgroundSize: "200% auto",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            animation: "shimmer 2s linear infinite",
                        }}
                    >
                        Please Wait...
                    </Box>
                </Box>

                {/* Keyframes for shimmer */}
                <style>
                    {`
          @keyframes shimmer {
            0% { background-position: 0% center; }
            100% { background-position: -200% center; }
          }
        `}
                </style>
            </Box>


        )}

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
                            <input
                                type="text"
                                {...register("name", { required: 'Name is required' })}
                                className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm"
                                placeholder="Enter Name"
                            />
                            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message as string}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700"> Email <span className="text-red-500">*</span> </label>
                            <input
                                type="email"
                                {...register("email", { required: 'Email is required' })}
                                className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 cursor-not-allowed"
                                placeholder="Enter Email"
                                readOnly
                            />
                            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message as string}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700"> Address Line 1 <span className="text-red-500">*</span> </label>
                            <input
                                type="text"
                                {...register("addressLine1", { required: 'Address Line 1 is required' })}
                                className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm"
                                placeholder="Enter Address Line 1"
                            />
                            {errors.addressLine1 && <p className="text-red-500 text-sm mt-1">{errors.addressLine1.message as string}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700"> Address Line 2 </label>
                            <input
                                type="text"
                                {...register("addressLine2")}
                                className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm"
                                placeholder="Enter Address Line 2 (Optional)"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Country <span className="text-red-500">*</span> </label>
                            <select
                                {...register("country", { required: 'Country is required' })}
                                className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm"
                            >
                                <option value="">Select Country</option>
                                {countryOptions.map((country) => (
                                    <option key={country.isoCode} value={country.name}>
                                        {country.name}
                                    </option>
                                ))}
                            </select>
                            {errors.country && <p className="text-red-500 text-sm mt-1">{errors.country.message as string}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">State <span className="text-red-500">*</span> </label>
                            <select
                                {...register("state", { required: 'State is required' })}
                                className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm"
                                disabled={!selectedCountry}
                            >
                                <option value="">Select State</option>
                                {stateOptions.map((state) => (
                                    <option key={state.isoCode} value={state.name}>
                                        {state.name}
                                    </option>
                                ))}
                            </select>
                            {errors.state && <p className="text-red-500 text-sm mt-1">{errors.state.message as string}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">City <span className="text-red-500">*</span> </label>
                            <select
                                {...register("city", { required: 'City is required' })}
                                className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm"
                                disabled={!selectedState}
                            >
                                <option value="">Select City</option>
                                {cityOptions.map((city) => (
                                    <option key={city.name} value={city.name}>
                                        {city.name}
                                    </option>
                                ))}
                            </select>
                            {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city.message as string}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Pin Code <span className="text-red-500">*</span> </label>
                            <input
                                type="text"
                                {...register("zip", { required: 'Pin Code is required' })}
                                className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm"
                                placeholder="Enter Pin Code"
                            />
                            {errors.zip && <p className="text-red-500 text-sm mt-1">{errors.zip.message as string}</p>}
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
                                checkoutData.isDowngrade ? "Pay for Downgrade" : "Place Order"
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
                            <span>₹ {displayInrPrice.toFixed(2)}</span>
                        </div>
                        
                        {/* Show upgrade cost line */}
                        {checkoutData.isUpgrade && (
                            <div className="flex justify-between mb-2 text-blue-600">
                                <span>Upgrade Cost</span>
                                <span>₹ {totalInrPrice.toFixed(2)}</span>
                            </div>
                        )}
                        
                        {/* Show upgrade calculation breakdown if applicable */}
                        {checkoutData.isUpgrade && checkoutData.upgradeDetails && (
                            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                <div className="text-sm font-medium text-blue-800 mb-2">Upgrade Calculation Breakdown</div>
                                <div className="space-y-1 text-xs text-blue-700">
                                    <div className="flex justify-between">
                                        <span>Current Plan ({checkoutData.upgradeDetails.currentPlan}):</span>
                                        <span>₹ {(checkoutData.upgradeDetails.currentPrice * inrValueData).toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>New Plan ({checkoutData.upgradeDetails.newPlan}):</span>
                                        <span>₹ {(checkoutData.upgradeDetails.newPrice * inrValueData).toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>New Plan Per Day Cost:</span>
                                        <span>₹ {((checkoutData.upgradeDetails.newPlanPerDayCost || checkoutData.upgradeDetails.newPrice / 30) * inrValueData).toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Days Remaining in Current Cycle:</span>
                                        <span>{checkoutData.upgradeDetails.remainingDays || Math.ceil((new Date(checkoutData.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <Tooltip 
                                            title={
                                                <div className="text-sm">
                                                    <div className="font-medium mb-2">New Upgrade Calculation:</div>
                                                    <div className="space-y-1">
                                                        <div>• New Plan Price: ₹{(checkoutData.upgradeDetails.newPrice * inrValueData).toFixed(2)}</div>
                                                        <div>• Plan Duration: 30 days</div>
                                                        <div>• New Plan Per Day: ₹{((checkoutData.upgradeDetails.newPrice / 30) * inrValueData).toFixed(2)}</div>
                                                        <div>• Days Remaining: {checkoutData.upgradeDetails.remainingDays || Math.ceil((new Date(checkoutData.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days</div>
                                                        <div className="font-medium pt-1 border-t border-gray-300">
                                                            Amount to Pay = Remaining Days × New Plan Per Day Rate
                                                        </div>
                                                    </div>
                                                </div>
                                            }
                                            arrow
                                            placement="top"
                                        >
                                            <span className="cursor-help underline decoration-dotted">Amount to Pay (Remaining Days × New Plan Rate):</span>
                                        </Tooltip>
                                        <span>₹ {(checkoutData.upgradeDetails.remainingValue * inrValueData).toFixed(2)}</span>
                                    </div>
                                    <div className="text-xs text-blue-600 mt-2 p-2 bg-blue-100 rounded">
                                        <strong>Note:</strong> Billing cycle remains the same ({new Date(checkoutData.startDate).toLocaleDateString()} - {new Date(checkoutData.endDate).toLocaleDateString()})
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Show downgrade credit breakdown if applicable */}
                        {checkoutData.isDowngrade && checkoutData.downgradeDetails && (
                            <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                                <div className="text-sm font-medium text-orange-800 mb-2">Downgrade Information</div>
                                <div className="space-y-1 text-xs text-orange-700">
                                    <div className="flex justify-between">
                                        <span>Current Plan ({checkoutData.downgradeDetails.currentPlan}):</span>
                                        <span>₹ {(checkoutData.downgradeDetails.currentPrice * inrValueData).toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>New Plan ({checkoutData.downgradeDetails.newPlan}):</span>
                                        <span>₹ {(checkoutData.downgradeDetails.newPrice * inrValueData).toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Remaining Value from Current Plan:</span>
                                        <span>₹ {(checkoutData.downgradeDetails.remainingValue * inrValueData).toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Adjusted Days:</span>
                                        <span>{checkoutData.downgradeDetails.eligibilityData?.adjustedDays || 20} days</span>
                                    </div>
                                    <hr className="border-orange-300" />
                                    <div className="flex justify-between font-medium">
                                        <span>Amount to Pay:</span>
                                        <span>₹ {displayInrPrice.toFixed(2)}</span>
                                    </div>
                                    <div className="text-xs text-orange-600 mt-2 p-2 bg-orange-100 rounded">
                                        <strong>Note:</strong> You will get {checkoutData.downgradeDetails.eligibilityData?.adjustedDays || 20} days of service based on your remaining value. Payment required for the new plan.
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Updated GST display based on location */}
                        {watch("country") === BUSINESS_COUNTRY && watch("state") === BUSINESS_STATE ? (
                            <>
                                <div className="flex justify-between mb-2">
                                    <span>CGST {percentages.cgst}%</span>
                                    <span>₹ {breakdown.cgst.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between mb-2">
                                    <span>SGST {percentages.sgst}%</span>
                                    <span>₹ {breakdown.sgst.toFixed(2)}</span>
                                </div>
                            </>
                        ) : watch("country") === BUSINESS_COUNTRY ? (
                            <div className="flex justify-between mb-2">
                                <span>IGST {percentages.igst}%</span>
                                <span>₹ {breakdown.igst.toFixed(2)}</span>
                            </div>
                        ) : (
                            <div className="flex justify-between mb-2">
                                <span>GST {percentages.international_gst}%</span>
                                <span>₹ {breakdown.international_gst.toFixed(2)}</span>
                            </div>
                        )}


                            <div className="border-t border-gray-300 mt-4 pt-4">
                                <div className="flex justify-between font-bold">
                                    <span>Total</span>
                                    <span>₹ {roundOfAmount.toFixed(2)}</span>
                                </div>
                            </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default CheckoutForm;