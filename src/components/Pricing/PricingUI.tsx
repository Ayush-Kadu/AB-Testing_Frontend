import React, { useState } from "react";
import { Card, CardContent, Typography, Box, Tabs, Tab, Button } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

const pricingPlans = [
    {
        id: 1,
        package_name: "Basic",
        monthly_price: "499",
        annual_price: "4999",
        features: ["Feature A", "Feature B", "Feature C"],
    },
    {
        id: 2,
        package_name: "Standard",
        monthly_price: "999",
        annual_price: "9999",
        features: ["Feature A", "Feature B", "Feature C", "Feature D"],
    },
    {
        id: 3,
        package_name: "Premium",
        monthly_price: "1499",
        annual_price: "14999",
        features: ["Feature A", "Feature B", "Feature C", "Feature D", "Feature E"],
    },
];

const PricingUI: React.FC = () => {
    const [activeTab, setActiveTab] = useState<"monthly" | "yearly">("monthly");

    return (
        <div className="px-4 md:px-6">
            {/* Tabs for Monthly & Yearly */}
            <Box sx={{ width: "100%", mb: 4 }}>
                <Tabs value={activeTab === "monthly" ? 0 : 1} onChange={(_, value) => setActiveTab(value === 0 ? "monthly" : "yearly")} aria-label="pricing tabs">
                    <Tab label="Monthly" />
                    <Tab label="Yearly" />
                </Tabs>
            </Box>

            {/* Pricing Cards */}
            <div className="grid gap-y-10 lg:grid-cols-3 lg:gap-x-6">
                {pricingPlans.map((plan) => (
                    <Card key={plan.id} className="p-6 min-h-[400px] shadow-lg border rounded-xl">
                        <CardContent>
                            <Typography variant="h6" className="font-bold">
                                <span className="text-lg">◆ {plan.package_name}</span>
                            </Typography>
                            <Typography variant="h4" className="font-bold">
                                ₹ {activeTab === "monthly" ? plan.monthly_price : plan.annual_price}{" "}
                                <span className="ml-1 text-sm text-gray-500">
                                    / {activeTab === "monthly" ? "month" : "year"}
                                </span>
                            </Typography>
                            <Button variant="contained" fullWidth className="mt-4 bg-indigo-700 text-white">
                                Choose Plan
                            </Button>
                            <div className="mt-4">
                                <Typography variant="subtitle1" className="font-bold">
                                    Features:
                                </Typography>
                                <ul className="space-y-2 text-sm mt-2">
                                    {plan.features.map((feature, i) => (
                                        <li key={i} className="flex items-center gap-2">
                                            <CheckCircleIcon className="text-green-500" fontSize="small" />
                                            <span>{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
};

export default PricingUI; 