import React, { useEffect, useState } from "react";
import { Check } from "lucide-react";
import apiCall from "../../utils/apiInterceptor";

interface Plan {
    _id: string;
    name: string;
    price: number;
    billingCycle: string;
    noOfCampaign: number;
    noOfVisitors: number;
    description: string;
    isDefault: boolean;
    features: string[];
    isPopular: boolean;
    emailLimit: number;
    SMSLimit: number;
    percentage: number;
}

const SubscriberPlansUI: React.FC = () => {
    const [plans, setPlans] = useState<Plan[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
    const [showModal, setShowModal] = useState<boolean>(false);
    const [activeDuration, setActiveDuration] = useState<"monthly" | "yearly">("monthly");

    const [openModal, setOpenModal] = useState(false);
    const [newPlan, setNewPlan] = useState({
        name: "",
        price: 0,
        billingCycle: "monthly",
        noOfCampaign: 0,
        noOfVisitors: 0,
        description: "",
        isDefault: false,
        features: [""],
        isPopular: false,
        emailLimit: 0,
        percentage: 0,
        SMSLimit: 0
    });

    const handleNewPlanChange = (field: string, value: string | number) => {
        setNewPlan((prev) => ({ ...prev, [field]: value }));
    };

    const handleNewPlanFeatureChange = (index: number, value: string) => {
        const updated = [...newPlan.features];
        updated[index] = value;
        setNewPlan((prev) => ({ ...prev, features: updated }));
    };

    const handleAddPlan = async () => {
        try {
            await apiCall.post("/pricing/add-package", newPlan);
            setOpenModal(false);
            fetchPlansAndSubscription(); // refresh the list
        } catch (error) {
            console.error("Error adding plan:", error);
        }
    };
    // Fetch plans
    useEffect(() => {
        const fetchPlansAndSubscription = async () => {
            try {
                setLoading(true);
                const response: any = await apiCall.get("/pricing/get-packages");
                const monthlyPlans = response.monthly || [];
                const yearlyPlans = response.yearly || [];

                setPricingPlans({ monthly: monthlyPlans, yearly: yearlyPlans });
                setPlans(monthlyPlans); // Default to monthly
            } catch (error) {
                console.error("Error fetching plans:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchPlansAndSubscription();
    }, []);

    const handleEditClick = (plan: Plan) => {
        setEditingPlan({ ...plan });
        setShowModal(true);
    };

    const handleInputChange = (field: keyof Plan, value: any) => {
        if (!editingPlan) return;
        setEditingPlan({ ...editingPlan, [field]: value });
    };

    const handleFeatureChange = (index: number, value: string) => {
        if (!editingPlan) return;
        const updatedFeatures = [...editingPlan.features];
        updatedFeatures[index] = value;
        setEditingPlan({ ...editingPlan, features: updatedFeatures });
    };



    const handleSave = async () => {
        if (!editingPlan) return;
        try {
            await apiCall.put(`/pricing/update-package/${editingPlan._id}`, editingPlan);
            setPlans((prev) =>
                prev.map((plan) => (plan._id === editingPlan._id ? editingPlan : plan))
            );
            setShowModal(false);
            setEditingPlan(null);
            alert("Plan updated successfully!");
        } catch (error) {
            console.error("Error updating plan:", error);
            alert("Failed to update plan.");
        }
    };
    const [pricingPlans, setPricingPlans] = useState<{ monthly: any[]; yearly: any[] }>({ monthly: [], yearly: [] });

    const handleDurationChange = (duration: "monthly" | "yearly") => {
        setActiveDuration(duration);
        setPlans(pricingPlans[duration] || []);
    };



    if (loading) return <div className="text-center py-10">Loading plans...</div>;

    return (
        <div className="px-4 md:px-6">
            {/* Header with button */}
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Manage Subscription Plans</h2>
                <button className="bg-green-600 text-white px-4 py-2 rounded" onClick={() => setOpenModal(true)}>
                    Add New Plan
                </button>
            </div>


            {/* Toggle Monthly / Yearly */}
            <div className="flex justify-center mb-8">
                <button
                    onClick={() => handleDurationChange("monthly")}
                    className={`px-4 py-2 rounded-l-lg ${activeDuration === "monthly" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
                >
                    Monthly
                </button>
                <button
                    onClick={() => handleDurationChange("yearly")}
                    className={`px-4 py-2 rounded-r-lg ${activeDuration === "yearly" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
                >
                    Yearly
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {plans.map((plan) => (
                    <div key={plan._id} className="border rounded-lg shadow p-4 flex flex-col">
                        <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
                        <p className="text-gray-600 mb-1">
                            ${plan.price} / {plan.billingCycle}
                        </p>
                        <p className="text-sm text-gray-500 mb-4">{plan.description}</p>
                        <ul className="text-sm mb-4 space-y-1">
                            <li><Check size={14} className="inline-block text-green-500" /> Campaigns: {plan.noOfCampaign}</li>
                            <li><Check size={14} className="inline-block text-green-500" /> Visitors: {plan.noOfVisitors}</li>
                            <li><Check size={14} className="inline-block text-green-500" /> Email Limit: {plan.emailLimit}</li>
                            <li><Check size={14} className="inline-block text-green-500" /> SMS Limit: {plan.SMSLimit}</li>
                        </ul>
                        <button
                            onClick={() => handleEditClick(plan)}
                            className="bg-blue-600 text-white px-4 py-2 rounded mt-auto"
                        >
                            Edit
                        </button>
                    </div>
                ))}
            </div>

            {/* Edit Modal */}
            {showModal && editingPlan && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50" style={{ zIndex: 99999 }}>
                    <div className="bg-white rounded-lg p-6 w-full max-w-2xl overflow-y-auto max-h-[90vh]">
                        <h2 className="text-2xl font-semibold mb-4">Edit Plan</h2>

                        {/* Form */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Name</label>
                                <input
                                    className="border p-2 w-full rounded"
                                    value={editingPlan.name}
                                    onChange={(e) => handleInputChange("name", e.target.value)}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Price <b>(USD)</b></label>
                                <input
                                    type="number"
                                    className="border p-2 w-full rounded"
                                    value={editingPlan.price}
                                    onChange={(e) => handleInputChange("price", Number(e.target.value))}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Billing Cycle</label>
                                <select
                                    className="border p-2 w-full rounded"
                                    value={editingPlan.billingCycle}
                                    onChange={(e) => handleInputChange("billingCycle", e.target.value)}
                                >
                                    <option value="monthly">Monthly</option>
                                    <option value="yearly">Yearly</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Description</label>
                                <textarea
                                    className="border p-2 w-full rounded"
                                    value={editingPlan.description}
                                    onChange={(e) => handleInputChange("description", e.target.value)}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Number of Campaigns</label>
                                <input
                                    type="number"
                                    className="border p-2 w-full rounded"
                                    value={editingPlan.noOfCampaign}
                                    onChange={(e) => handleInputChange("noOfCampaign", Number(e.target.value))}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Number of Visitors</label>
                                <input
                                    type="number"
                                    className="border p-2 w-full rounded"
                                    value={editingPlan.noOfVisitors}
                                    onChange={(e) => handleInputChange("noOfVisitors", Number(e.target.value))}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Email Limit</label>
                                <input
                                    type="number"
                                    className="border p-2 w-full rounded"
                                    value={editingPlan.emailLimit}
                                    onChange={(e) => handleInputChange("emailLimit", Number(e.target.value))}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">SMS Limit</label>
                                <input
                                    type="number"
                                    className="border p-2 w-full rounded"
                                    value={editingPlan.SMSLimit}
                                    onChange={(e) => handleInputChange("SMSLimit", Number(e.target.value))}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Discount Percentage</label>
                                <input
                                    type="number"
                                    className="border p-2 w-full rounded"
                                    value={editingPlan.percentage}
                                    onChange={(e) => handleInputChange("percentage", Number(e.target.value))}
                                />
                            </div>

                            {/* Features */}
                            <div>
                                <label className="block text-sm font-medium mb-2">Features</label>
                                {editingPlan.features.map((feature, index) => (
                                    <input
                                        key={index}
                                        className="border p-2 w-full rounded mb-2"
                                        value={feature}
                                        onChange={(e) => handleFeatureChange(index, e.target.value)}
                                    />
                                ))}

                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex justify-end space-x-4 mt-6">
                            <button
                                onClick={() => setShowModal(false)}
                                className="bg-gray-400 text-white px-4 py-2 rounded"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                className="bg-green-600 text-white px-4 py-2 rounded"
                            >
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Plan Modal */}
            {openModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50" style={{ zIndex: 99999 }}>
                    <div className="bg-white rounded-lg p-6 w-full max-w-2xl overflow-y-auto max-h-[90vh]">
                        <h2 className="text-2xl font-semibold mb-4">Add New Plan</h2>

                        {/* Form */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Name</label>
                                <input
                                    className="border p-2 w-full rounded"
                                    value={newPlan.name}
                                    onChange={(e) => handleNewPlanChange("name", e.target.value)}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Price (USD)</label>
                                <input
                                    type="number"
                                    className="border p-2 w-full rounded"
                                    value={newPlan.price}
                                    onChange={(e) => handleNewPlanChange("price", Number(e.target.value))}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Billing Cycle</label>
                                <select
                                    className="border p-2 w-full rounded"
                                    value={newPlan.billingCycle}
                                    onChange={(e) => handleNewPlanChange("billingCycle", e.target.value)}
                                >
                                    <option value="monthly">Monthly</option>
                                    <option value="yearly">Yearly</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Description</label>
                                <textarea
                                    className="border p-2 w-full rounded"
                                    value={newPlan.description}
                                    onChange={(e) => handleNewPlanChange("description", e.target.value)}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Number of Campaigns</label>
                                <input
                                    type="number"
                                    className="border p-2 w-full rounded"
                                    value={newPlan.noOfCampaign}
                                    onChange={(e) => handleNewPlanChange("noOfCampaign", Number(e.target.value))}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Number of Visitors</label>
                                <input
                                    type="number"
                                    className="border p-2 w-full rounded"
                                    value={newPlan.noOfVisitors}
                                    onChange={(e) => handleNewPlanChange("noOfVisitors", Number(e.target.value))}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Email Limit</label>
                                <input
                                    type="number"
                                    className="border p-2 w-full rounded"
                                    value={newPlan.emailLimit}
                                    onChange={(e) => handleNewPlanChange("emailLimit", Number(e.target.value))}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">SMS Limit</label>
                                <input
                                    type="number"
                                    className="border p-2 w-full rounded"
                                    value={newPlan.SMSLimit}
                                    onChange={(e) => handleNewPlanChange("SMSLimit", Number(e.target.value))}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Discount Percentage</label>
                                <input
                                    type="number"
                                    className="border p-2 w-full rounded"
                                    value={newPlan.percentage}
                                    onChange={(e) => handleNewPlanChange("percentage", Number(e.target.value))}
                                />
                            </div>

                            {/* Features */}
                            <div>
                                <label className="block text-sm font-medium mb-2">Features</label>
                                {newPlan.features.map((feature, index) => (
                                    <input
                                        key={index}
                                        className="border p-2 w-full rounded mb-2"
                                        value={feature}
                                        onChange={(e) => handleNewPlanFeatureChange(index, e.target.value)}
                                    />
                                ))}
                                <button
                                    onClick={() => setNewPlan({ ...newPlan, features: [...newPlan.features, ""] })}
                                    className="text-blue-600 text-sm mt-2"
                                >
                                    + Add Feature
                                </button>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex justify-end space-x-4 mt-6">
                            <button
                                onClick={() => setOpenModal(false)}
                                className="bg-gray-400 text-white px-4 py-2 rounded"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAddPlan}
                                className="bg-blue-600 text-white px-4 py-2 rounded"
                            >
                                Add Plan
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>

    );
};

export default SubscriberPlansUI;
function fetchPlansAndSubscription() {
    throw new Error("Function not implemented.");
}

