import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import apiCall from '../../utils/apiInterceptor';
import { useNavigate, useLocation } from 'react-router';
import { ToastContainer, toast } from 'react-toastify';
import Select from 'react-select';
import BackButton from '../common/BackButton';

const billingCycleOptions = [
    { value: "monthly", label: "Monthly" },
    { value: "yearly", label: "Yearly" },
];

const AddPackage = () => {
    const navigate = useNavigate();
    const { search } = useLocation();
    const { register, handleSubmit, setValue, formState: { errors } } = useForm({ mode: 'onChange' });
    const [featureInputs, setFeatureInputs] = useState<string[]>(['']);
    const [isUpdating, setIsUpdating] = useState(false);
    const queryParams = new URLSearchParams(search);
    const [packageId, setPackageId] = useState<any>(queryParams.get('id'))
    const [campaignType, setCampaignType] = useState([])
    const [campaignActions, setCampaignActions] = useState<any>([])
    const [filteredActions, setFilteredActions] = useState<any>([]);
    const [selectedCategory, setSelectedCategory] = useState<any>([]);
    const [selectedSubCategory, setSelectedSubCategory] = useState<any>([]);
    const [selectedBillingCycle, setSelectedBillingCycle] = useState(null);
    const [campaignTriggers, setCampaignTriggers] = useState<any>([]);
    const [selectedTriggers, setSelectedTriggers] = useState<any>([]);




    const getType = async () => {
        try {
            const campaignType: any = await apiCall.get('/campaign/get-campaign-type')
            if (campaignType.success) {
                setCampaignType(campaignType.data || [])
            }
            console.log('campaignType: ', campaignType);
        } catch (error) {
            toast.error('Error fetching package details.');
        }
    }
    const getTAction = async () => {
        try {
            const campaignType: any = await apiCall.get('/campaign/get-campaign-action')
            if (campaignType.success) {
                setCampaignActions(campaignType.data || [])
            }
            console.log('campaignType: ', campaignType);
        } catch (error) {
            toast.error('Error fetching package details.');
        }
    }

    const getTrigger = async () => {
        try {
            const campaignTrigger: any = await apiCall.get('/campaign/get-campaign-triggers')
            if (campaignTrigger.success) {
                setCampaignTriggers(campaignTrigger.data || [])
            }
            console.log('campaignTrigger: ', campaignTrigger);
        } catch (error) {
            toast.error('Error fetching package details.');
        }
    }

    // useEffect(() => {
    //     setSelectedSubCategory([]);
    // }, [selectedCategory]);


    useEffect(() => {
        if (Array.isArray(selectedCategory) && selectedCategory.length > 0) {
            console.log('selectedCategory: ', selectedCategory);

            const selectedValues = selectedCategory.map((category: any) => category.value);

            const filtered = campaignActions.filter((action: any) =>
                selectedValues.includes(action.campaignTypeName)
            );

            setFilteredActions(filtered);
        } else {
            setFilteredActions([]);
        }
    }, [selectedCategory, campaignActions]);


    useEffect(() => {
        getType()
        getTAction()
        getTrigger()
    }, [])


    useEffect(() => {
        if (packageId) {
            setIsUpdating(true);
            fetchPackageDetails(packageId);
        }
    }, [packageId]);

    const fetchPackageDetails = async (id: string) => {
        try {
            const res: any = await apiCall.get(`pricing/get-package/${id}`);
            if (!res.success) throw new Error('Failed to fetch package details.');

            const packageData = res.data;
            setPackageId(packageData._id);

            // Prefill form fields
            setValue('name', packageData.name);
            setValue('price', packageData.price);
            setValue('billingCycle', packageData.billingCycle);
            setValue("noOfCampaign", packageData.noOfCampaign);
            setValue("noOfVisitors", packageData.noOfVisitors);
            setValue("description", packageData.description);
            setValue("emailLimit", packageData.emailLimit);
            setValue("percentage", packageData.percentage);
            setValue("SMSLimit", packageData.SMSLimit);

            // Prefill feature inputs
            setFeatureInputs(packageData.features.length > 0 ? packageData.features : ['']);

            // Ensure subCategory is an array before mapping
            const formattedCategory = Array.isArray(packageData.category)
                ? packageData.category.map((cat: string) => ({ label: cat, value: cat }))
                : [];

            const formattedSubCategory = Array.isArray(packageData.subCategory)
                ? packageData.subCategory.map((sub: string) => ({ label: sub, value: sub }))
                : [];
            console.log("formattedCategory", formattedCategory);
            console.log("formattedSubCategory", formattedSubCategory);

            setSelectedCategory(formattedCategory);
            setSelectedSubCategory(formattedSubCategory);
            setValue('category', formattedCategory);
            setValue('subCategory', formattedSubCategory);

            // Prefill Billing Cycle
            const prefilledBillingCycle: any = billingCycleOptions.find(option => option.value === packageData.billingCycle);
            setSelectedBillingCycle(prefilledBillingCycle);
            setValue("billingCycle", prefilledBillingCycle);

            const formattedTriggers = Array.isArray(packageData.triggerType)
                ? packageData.triggerType.map((trigger: string) => ({ label: trigger, value: trigger }))
                : [];

            setSelectedTriggers(formattedTriggers);
            setValue("triggerType", formattedTriggers);


        } catch (error: any) {
            toast.error(error.message || 'Error fetching package details.');
        }
    };



    const onSubmit = async (data: any) => {
        const formattedData = {
            ...data,
            category: data.category.map((item: any) => item.value),
            subCategory: data.subCategory.map((item: any) => item.value),
            billingCycle: data.billingCycle.value,
            triggerType: data.triggerType.map((item: any) => item.value)

        };

        console.log("Formatted Data", formattedData);

        if (!featureInputs.length || featureInputs[0].length < 1) {
            toast.warning('Please add at least one feature.');
            return;
        }

        const payload = { ...formattedData, features: featureInputs };

        try {
            let res: any;
            if (isUpdating) {
                res = await apiCall.put(`pricing/edit-package/${packageId}`, payload);
            } else {
                res = await apiCall.post('pricing/add-package', payload);
            }

            if (res.success) {
                toast.success(isUpdating ? 'Package updated successfully.' : 'Package added successfully.');
                setTimeout(() => {
                    navigate('/packages');
                }, 1500);
            } else {
                toast.error(res.message || 'Something went wrong.');
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Something went wrong.");
        }
    };

    const handleFeatureInputChange = (index: number, value: string) => {
        const newInputs = [...featureInputs];
        newInputs[index] = value;
        setFeatureInputs(newInputs);
    };

    const handleAddFeatureInput = () => {
        setFeatureInputs([...featureInputs, '']);
    };

    const handleRemoveFeatureInput = (index: number) => {
        if (featureInputs.length > 1) {
            const newInputs = featureInputs.filter((_, i) => i !== index);
            setFeatureInputs(newInputs);
        }
    };

    return (
        <>
            <BackButton/>
            <ToastContainer style={{ zIndex: 9999 }} />
            <div className="max-w-xl mx-auto p-6 bg-white rounded-xl shadow-md">
                <h2 className="text-2xl font-semibold text-center mb-6 text-gray-800">
                    {isUpdating ? 'Update Package' : 'Add Package'} Details
                </h2>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Package Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            {...register("name", { required: "Package Name is required" })}
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="Enter Package Name"
                        />
                        {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message as string}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Price <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="number"
                            {...register("price", { required: "Price is required", valueAsNumber: true, min: 0 })}
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500 
                                appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            placeholder="Enter Price"
                            min="0"
                            onInput={(e) => {
                                const target = e.target as HTMLInputElement;
                                if (Number(target.value) < 0) target.value = "0";
                            }}
                        />
                        {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price.message as string}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Billing Cycle <span className="text-red-500">*</span>
                        </label>
                        <Select
                            {...register("billingCycle", { required: "Billing Cycle is required" })}
                            options={billingCycleOptions}
                            value={selectedBillingCycle}
                            onChange={(selected: any) => {
                                setSelectedBillingCycle(selected);
                                setValue("billingCycle", selected);
                            }}
                            placeholder="Select Billing Cycle"
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                        />

                        {errors.billingCycle && <p className="text-red-500 text-sm mt-1">{errors.billingCycle.message as string}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Campaign Type <span className="text-red-500">*</span>
                        </label>
                        <Select
                            {...register("category", { required: "Category is required" })}
                            isMulti
                            options={campaignType}
                            value={selectedCategory}
                            onChange={(selected) => {
                                setSelectedCategory(selected);
                                setValue("category", selected);
                            }}
                            placeholder="Select Campaign Type"
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                        />


                        {errors.category && <p className="text-red-500 text-sm mt-1">{errors.category.message as string}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Channel <span className="text-red-500">*</span>
                        </label>
                        <Select
                            {...register("subCategory", { required: "Sub Category is required" })}
                            isMulti
                            options={filteredActions}
                            value={selectedSubCategory}
                            onChange={(selected: any) => {
                                setSelectedSubCategory(selected);
                                setValue("subCategory", selected);
                            }}
                            placeholder="Select Channel"
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                        />

                        {errors.subCategory && <p className="text-red-500 text-sm mt-1">{errors.subCategory.message as string}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Trigger Type <span className="text-red-500">*</span>
                        </label>
                        <Select
                            isMulti
                            options={campaignTriggers}
                            value={selectedTriggers}
                            onChange={(selected: any) => {
                                setSelectedTriggers(selected);
                                setValue("triggerType", selected);
                            }}
                            placeholder="Select TriggerType"
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                        />


                        {errors.triggerType && <p className="text-red-500 text-sm mt-1">{errors.triggerType.message as string}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Number of Campaign <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="number"
                            {...register("noOfCampaign", { required: "Number of campaign is required.", valueAsNumber: true, min: 0 })}
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500 
                                appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            placeholder="Enter Number of Campaign"
                            min="0"
                            onInput={(e) => {
                                const target = e.target as HTMLInputElement;
                                if (Number(target.value) < 0) target.value = "0";
                            }}
                        />
                        {errors.noOfCampaign && <p className="text-red-500 text-sm mt-1">{errors.noOfCampaign.message as string}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Number of Visitors <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="number"
                            {...register("noOfVisitors", { required: "Number of visitors is required", valueAsNumber: true, min: 0 })}
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500 
                                appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            placeholder="Enter Number of Visitors"
                            min="0"
                            onInput={(e) => {
                                const target = e.target as HTMLInputElement;
                                if (Number(target.value) < 0) target.value = "0";
                            }}
                        />
                        {errors.noOfVisitors && <p className="text-red-500 text-sm mt-1">{errors.noOfVisitors.message as string}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Package Percentage(Yearly) <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="number"
                            {...register("percentage", { required: "Package Percentage is required", valueAsNumber: true, min: 0 })}
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500 
                                appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            placeholder="Enter Package Percentage"
                            min="0"
                            onInput={(e) => {
                                const target = e.target as HTMLInputElement;
                                if (Number(target.value) < 0) target.value = "0";
                            }}
                        />
                        {errors.percentage && <p className="text-red-500 text-sm mt-1">{errors.percentage.message as string}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Email Limit <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="number"
                            {...register("emailLimit", { required: "Email limit is required", valueAsNumber: true, min: 0 })}
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500 
                                appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            placeholder="Enter Email limit"
                            min="0"
                            onInput={(e) => {
                                const target = e.target as HTMLInputElement;
                                if (Number(target.value) < 0) target.value = "0";
                            }}
                        />
                        {errors.emailLimit && <p className="text-red-500 text-sm mt-1">{errors.emailLimit.message as string}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            SMS Limit <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="number"
                            {...register("SMSLimit", { required: "SMS limit is required", valueAsNumber: true, min: 0 })}
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500 
                                appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            placeholder="Enter SMS limit"
                            min="0"
                            onInput={(e) => {
                                const target = e.target as HTMLInputElement;
                                if (Number(target.value) < 0) target.value = "0";
                            }}
                        />
                        {errors.SMSLimit && <p className="text-red-500 text-sm mt-1">{errors.SMSLimit.message as string}</p>}
                    </div>

                    <div className="mt-4">
                        <label className="block text-sm font-medium text-gray-700">
                            Description <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            {...register("description", {
                                required: "Description is required.",
                                maxLength: {
                                    value: 500,
                                    message: "Description cannot exceed 500 characters."
                                }
                            })}
                            defaultValue=""
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500 
                                appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            placeholder="Enter Description"
                        />
                        {errors.description && (
                            <p className="text-red-500 text-sm mt-1">
                                {errors.description.message as string}
                            </p>
                        )}
                    </div>


                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Features <span className="text-red-500">*</span>
                        </label>
                        {featureInputs.map((input, index) => (
                            <div key={index} className="flex gap-2 mt-2">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => handleFeatureInputChange(index, e.target.value)}
                                    className="block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                                    placeholder="Enter Feature"
                                />
                                <button
                                    type="button"
                                    onClick={() => handleRemoveFeatureInput(index)}
                                    className="bg-red-600 text-white px-2 py-0.5 text-sm rounded-md hover:bg-red-700 transition"
                                >
                                    Remove
                                </button>
                            </div>
                        ))}
                        <button
                            type="button"
                            onClick={handleAddFeatureInput}
                            className="mt-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                        >
                            Add New
                        </button>
                    </div>

                    <button type="submit" className="w-full bg-indigo-600 text-white font-semibold p-3 rounded-lg hover:bg-indigo-700 transition duration-300">
                        {isUpdating ? 'Update' : 'Submit'}
                    </button>
                </form>
            </div>
        </>
    );
};

export default AddPackage;
