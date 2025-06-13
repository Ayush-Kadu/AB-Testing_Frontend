import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import apiCall from '../../utils/apiInterceptor';
import { useNavigate, useParams } from 'react-router';
import { ToastContainer, toast } from 'react-toastify';
import Me from "../../services/authServices";
import BackButton from '../common/BackButton';


const CampaignDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { register, handleSubmit, setValue, formState: { errors } } = useForm({ mode: 'onChange' });
    const [campaignType, setCampaignType] = useState([])
    const [campaignActions, setCampaignActions] = useState<any>([])
    const [filteredActions, setFilteredActions] = useState<any>([]);
    const [selectedCategory, setSelectedCategory] = useState<any>("");
    const [selectedSubCategory, setSelectedSubCategory] = useState<any>("");
    const getUserDataAndCampaigns = async () => {
        try {
            const [campaignTypeRes, campaignActionRes, userRes]: any = await Promise.all([
                apiCall.get('/campaign/get-campaign-type'),
                apiCall.get('/campaign/get-campaign-action'),
                Me()
            ]);

            if (campaignTypeRes.success && campaignActionRes.success) {
                const user = userRes?.user;
                const role = user?.role;
                const packageDetails = user?.subscription?.packageDetails;

                if (role === "admin") {
                    setCampaignType(campaignTypeRes.data);
                    setCampaignActions(campaignActionRes.data);
                } else {
                    let category = packageDetails?.category || [];
                    let subCategory = packageDetails?.subCategory || [];
                    let triggerList = packageDetails?.triggerType || [];

                    if (category.length === 0 || subCategory.length === 0 || triggerList.length === 0) {
                        try {
                            const response: any = await apiCall.get("/pricing/get-packages");

                            const freePackage = response?.monthly?.find((pkg: any) => pkg.isDefault === true);

                            if (freePackage) {
                                category = category.length ? category : freePackage.category || [];
                                subCategory = subCategory.length ? subCategory : freePackage.subCategory || [];
                                triggerList = triggerList.length ? triggerList : freePackage.triggerType || [];
                            }

                        } catch (error) {
                            console.error("Error fetching Free package:", error);
                        }
                    }

                    const campaignTypeFiltered = campaignTypeRes.data.filter((el: any) =>
                        category.includes(el.label)
                    );
                    setCampaignType(campaignTypeFiltered);


                    const campaignActionsFiltered = campaignActionRes.data.filter((el: any) =>
                        subCategory.includes(el.label)
                    );
                    setCampaignActions(campaignActionsFiltered);
                }
            }
        } catch (error) {
            toast.error('Error fetching package details.');
        }
    };



    useEffect(() => {
        if (selectedCategory) {
            const filtered = campaignActions.filter((action: any) => action.campaignTypeName === selectedCategory);
            setFilteredActions(filtered);
        } else {
            setFilteredActions([]);
        }
    }, [selectedCategory, campaignActions]);


    useEffect(() => {
        getUserDataAndCampaigns();
    }, []);



    useEffect(() => {
        if (id) {
            fetchTemplate(id);
        }
    }, [id]);



    const fetchTemplate = async (templateId: string) => {
        try {
            if (!templateId) {
                alert('Please provide a template id');
                return;
            }

            const template: any = await apiCall.get('/campaign/get-campaign/' + templateId);
            if (template.success) {
                const temp = template?.data;
                setValue('campaignName', temp?.campaignName);
                setValue('subCategory', temp?.subCategory);
                setValue('category', temp?.category);
                setValue('noOfTimeToShow', temp?.noOfTimeToShow || 1)
                setSelectedCategory(temp?.category);
                setSelectedSubCategory(temp?.subCategory);
            }

        } catch (error) {
            console.log('error: ', error);
        }
    }

    const onSubmit = async (data: any) => {
        if (id) {
            const endpoint = `/campaign/update-campaign/${id}`
            const res: any = await apiCall.put(endpoint, data)
            if (res.success) {
                navigate(`/campaign/triggers/${res.data?._id}`)
            }
        } else {
            const endpoint = `/campaign/create-campaign`
            const res: any = await apiCall.post(endpoint, data)
            if (res.success) {
                navigate(`/campaign/triggers/${res.data?._id}`)
            }
        }
    };



    return (
        <>
            <BackButton />
            <ToastContainer style={{ zIndex: 9999 }} />
            <div className="max-w-xl mx-auto p-6 bg-white rounded-xl shadow-md">
                <h2 className="text-2xl font-semibold text-center mb-6 text-gray-800">
                    Campaign Details
                </h2>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Campaign Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            {...register("campaignName", { required: "Campaign Name is required" })}
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="Enter Campaign Name"
                        />
                        {errors.campaignName && <p className="text-red-500 text-sm mt-1">{errors.campaignName.message as string}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Category <span className="text-red-500">*</span>
                        </label>
                        <select
                            {...register("category", { required: "Category is required" })}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            value={selectedCategory || ""}
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            <option value="">Select Category</option>
                            {campaignType.map((category: any) => (
                                <option key={category.value} value={category.value}>
                                    {category.label}
                                </option>
                            ))}
                        </select>
                        {errors.category && <p className="text-red-500 text-sm mt-1">{errors.category.message as string}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Sub Category <span className="text-red-500">*</span>
                        </label>
                        <select
                            {...register("subCategory", { required: "Subcategory is required" })}
                            value={selectedSubCategory || ""}
                            onChange={(e) => setSelectedSubCategory(e.target.value)}
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            <option value="">Sub Category</option>
                            {filteredActions.map((subcategory: any) => (
                                <option key={subcategory.value} value={subcategory.value}>
                                    {subcategory.label}
                                </option>
                            ))}
                        </select>
                        {errors.subCategory && <p className="text-red-500 text-sm mt-1">{errors.subCategory.message as string}</p>}
                    </div>
                    <div className="flex justify-between gap-4">
                        <button
                            type="button"
                            className="w-full bg-gradient-to-r from-gray-300 to-gray-400 text-gray-800 font-semibold p-3 rounded-lg hover:from-gray-400 hover:to-gray-500 transition duration-300 shadow-md flex items-center justify-center gap-2 hover:shadow-lg"
                            onClick={() => {
                                navigate(-1);
                            }}
                        >
                            <svg
                                className="w-5 h-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M15 19l-7-7 7-7"
                                />
                            </svg>
                            Back
                        </button>

                        <button
                            type="submit"
                            className="w-full bg-indigo-600 text-white font-semibold p-3 rounded-lg hover:bg-indigo-700 transition duration-300"
                        >
                            Save and Next
                        </button>
                    </div>

                </form>
            </div>
        </>
    );

};

export default CampaignDetails;
