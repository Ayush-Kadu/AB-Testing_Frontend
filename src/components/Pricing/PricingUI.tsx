import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    Card,
    CardContent,
    Typography,
    Box,
    Tabs,
    Tab,
    Button
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import apiCall from "../../utils/apiInterceptor";
import { ToastContainer, toast } from "react-toastify";
import Me from "../../services/authServices";

const PricingUI: React.FC = () => {
    const [activeTab, setActiveTab] = useState<"monthly" | "yearly">("monthly");
    const [pricingPlans, setPricingPlans] = useState<{ monthly: any[]; yearly: any[] }>({ monthly: [], yearly: [] });
    const [activeSubscription, setActiveSubscription] = useState<string | null>(null);
    const [activeDuration, setActiveDuration] = useState<string | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchPlans = async () => {
            try {
                const response: any = await apiCall.get("/pricing/get-packages");
                setPricingPlans({
                    monthly: response.monthly || [],
                    yearly: response.yearly || []
                });
            } catch (error) {
                console.error("Error fetching packages:", error);
            }
        };

        const fetchActiveSubscription = async () => {
            try {
                const user: any = await Me();
                if (user?.user?.subscription && user?.user?.subscription?.status === "active") {
                    setActiveSubscription(user.user.subscription.subCriptionType);
                    setActiveDuration(user.user.subscription.duration);
                }
            } catch (error) {
                console.error("Error fetching active subscription:", error);
            }
        };

        fetchPlans();
        fetchActiveSubscription();
    }, []);

    const handleSubscribe = (packageId: string, packageName: string, price: number) => {
        const checkoutData = {
            plan: packageName,
            price: price,
            package_id: packageId,
            duration: activeTab
        };

        navigate("/pricing/checkout", { state: checkoutData });
    };

    const filteredPlans = pricingPlans[activeTab].filter(plan => {
    // Hide free plans only in yearly tab
    if (activeTab === "yearly" && plan.price === 0) return false;
    return true;
});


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
                        const isActive =
                            plan.name === activeSubscription &&
                            plan.billingCycle === activeDuration;

                        return (
                            <Card
                                key={plan._id}
                                className={`p-6 min-h-[400px] shadow-lg border rounded-xl transition-all ${
                                    isActive ? "border-2 border-indigo-700 bg-blue-100" : ""
                                }`}
                            >
                                <CardContent>
                                    <Typography variant="h6" className="font-bold">
                                        <span className="text-lg">{plan.name}</span>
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
                                        className={`mt-4 ${
                                            isActive ? "bg-green-600" : "bg-indigo-700"
                                        } text-white`}
                                        onClick={() =>
                                            handleSubscribe(plan._id, plan.name, plan.price)
                                        }
                                        disabled={isActive}
                                    >
                                        {isActive ? "Current Plan" : "Choose Plan"}
                                    </Button>
                                    <div className="mt-4">
                                        <Typography variant="subtitle1" className="font-bold">
                                            Features:
                                        </Typography>
                                        <ul className="space-y-2 text-sm mt-2">
                                            {plan.features?.map((feature: string, i: number) => (
                                                <li key={i} className="flex items-center gap-2">
                                                    <CheckCircleIcon
                                                        className="text-green-500"
                                                        fontSize="small"
                                                    />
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
