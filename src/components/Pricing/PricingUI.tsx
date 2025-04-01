import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import { Card, CardContent, Typography, Box, Tabs, Tab, Button } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import apiCall from "../../utils/apiInterceptor";
import { ToastContainer, toast } from "react-toastify";

const PricingUI: React.FC = () => {
    const [activeTab, setActiveTab] = useState<"monthly" | "yearly">("monthly");
    const [pricingPlans, setPricingPlans] = useState([]);
    const [activeSubscription, setActiveSubscription] = useState<string | null>(null);

    const navigate = useNavigate(); // Initialize navigate

    useEffect(() => {
        const fetchPlans = async () => {
            try {
                const response: any = await apiCall.get("/pricing/get-packages");
                setPricingPlans(response.data);
            } catch (error) {
                console.error("Error fetching packages:", error);
            }
        };

        const fetchActiveSubscription = async () => {
            try {
                const response: any = await apiCall.get(`/subscription/user-subscription`);
                if (response?.status === "active") {
                    setActiveSubscription(response.subCriptionType);
                }
            } catch (error) {
                console.error("Error fetching active subscription:", error);
            }
        };

        fetchPlans();
        fetchActiveSubscription();
    }, []);

    const handleSubscribe = async (packageId: Number, packageName: string, price: Number) => {
        try {
            // await apiCall.post("/subscription/subscribe", {
            //     package_id: packageId,
            //     package_name: packageName,
            //     duration: activeTab,
            // });

            // setActiveSubscription(packageName);
            // toast.success("Subscription Successful!");
            const checkoutData = {
                plan: packageName,
                price: price,
                package_id: packageId,
                duration: activeTab
            };

            navigate("/pricing/checkout", { state: checkoutData });

        } catch (error) {
            console.error("Error subscribing:", error);
            toast.error("Subscription Failed!");
        }
    };

    const filteredPlans = pricingPlans.filter(
        (plan: any) => plan.billingCycle === activeTab
    );

    return (
        <>
            <ToastContainer />
            <div className="px-4 md:px-6">
                <Box sx={{ width: "100%", mb: 4 }}>
                    <Tabs
                        value={activeTab === "monthly" ? 0 : 1}
                        onChange={(_, value) => setActiveTab(value === 0 ? "monthly" : "yearly")}
                    >
                        <Tab label="Monthly" />
                        <Tab label="Yearly" />
                    </Tabs>
                </Box>

                <div className="grid gap-y-10 lg:grid-cols-3 lg:gap-x-6">
                    {filteredPlans.map((plan: any) => {
                        const isActive = plan.name === activeSubscription;
                        return (
                            <Card
                                key={plan._id}
                                className={`p-6 min-h-[400px] shadow-lg border rounded-xl transition-all ${isActive ? "border-2 border-indigo-700 bg-blue-100" : ""
                                    }`}
                            >
                                <CardContent>
                                    <Typography variant="h6" className="font-bold">
                                        <span className="text-lg"> {plan.name}</span>
                                    </Typography>
                                    <Typography variant="h4" className="font-bold">
                                        ₹ {plan.price}{" "}
                                        <span className="ml-1 text-sm text-gray-500">
                                            / {activeTab === "monthly" ? "month" : "year"}
                                        </span>
                                    </Typography>
                                    <Button
                                        variant="contained"
                                        fullWidth
                                        className={`mt-4 ${isActive ? "bg-green-600" : "bg-indigo-700"
                                            } text-white`}
                                        onClick={() => handleSubscribe(plan._id, plan.name, plan.price)}
                                        disabled={isActive}
                                    >
                                        {isActive ? "Current Plan" : "Choose Plan"}
                                    </Button>
                                    <div className="mt-4">
                                        <Typography variant="subtitle1" className="font-bold">
                                            Features:
                                        </Typography>
                                        <ul className="space-y-2 text-sm mt-2">
                                            {plan.features.map((feature: string, i: number) => (
                                                <li key={i} className="flex items-center gap-2">
                                                    <CheckCircleIcon className="text-green-500" fontSize="small" />
                                                    <span>{feature}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            </div>
        </>
    );
};

export default PricingUI;
