import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import apiCall from '../../utils/apiInterceptor';
import { useNavigate, useParams } from 'react-router';
import { ToastContainer, toast } from 'react-toastify';
import Select from 'react-select'; // Import react-select
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';

const TemplateDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const user = useSelector((state: RootState) => state.user.user);
    const { register, handleSubmit, setValue, formState: { errors } } = useForm({ mode: 'onChange' });
    const [campaignType, setCampaignType] = useState([]);
    const [campaignActions, setCampaignActions] = useState<any>([]);
    const [filteredActions, setFilteredActions] = useState<any>([]);
    const [selectedCategory, setSelectedCategory] = useState<any>("");
    const [selectedSubCategory, setSelectedSubCategory] = useState<any>("");
    const [selectedGoals, setSelectedGoals] = useState<any[]>([]); // Changed to array for multi-select
    const [selectedIndustries, setSelectedIndustries] = useState<any[]>([]); // Changed to array for multi-select
    const [currentTemplate, setCurrentTemplate] = useState<any>({});
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [imageError, setImageError] = useState<string | null>(null);
    const [selectedTeaserImage, setSelectedTeaserImage] = useState<File | null>(null);
    const [teaserPreviewUrl, setTeaserPreviewUrl] = useState<string | null>(null);
    const [teaserImageError, setTeaserImageError] = useState<string | null>(null);

    const goals = [
        { display: "Stop cart abandonment", value: "stop-cart-abandonment" },
        { display: "Grow average order value", value: "grow-average-order-value" },
        { display: "Collect feedback", value: "collect-feedback" },
        { display: "Guide your visitors", value: "guide-your-visitors" },
        { display: "Boost conversions", value: "boost-conversions" },
        { display: "Increase sales", value: "increase-sales" }
    ];

    const industries = [
        { display: "E-commerce", value: "ecommerce" },
        { display: "Healthcare", value: "healthcare" },
        { display: "Education", value: "education" },
        { display: "Real Estate", value: "real-estate" },
        { display: "Finance", value: "finance" },
        { display: "Travel & Hospitality", value: "travel-hospitality" },
        { display: "Fitness & Wellness", value: "fitness-wellness" },
        { display: "Food & Beverage", value: "food-beverage" },
        { display: "Marketing & Advertising", value: "marketing-advertising" }
    ];

    const onImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedImage(file);
            setPreviewUrl(URL.createObjectURL(file));
            setImageError(null);
        }
    };

    const onTeaserImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedTeaserImage(file);
            setTeaserPreviewUrl(URL.createObjectURL(file));
            setTeaserImageError(null);
        }
    };

    const getType = async () => {
        try {
            const campaignType: any = await apiCall.get('/campaign/get-campaign-type');
            if (campaignType.success) {
                setCampaignType(campaignType.data || []);
            }
        } catch (error) {
            toast.error('Error fetching package details.');
        }
    };

    const getTAction = async () => {
        try {
            const campaignType: any = await apiCall.get('/campaign/get-campaign-action');
            if (campaignType.success) {
                setCampaignActions(campaignType.data || []);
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
        getType();
        getTAction();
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
            const template: any = await apiCall.get('templates/get-template/' + templateId);
            if (template.success) {
                setCurrentTemplate(template.data);
                setValue('templateName', template?.data?.templateName);
                setValue('subCategory', template?.data?.subCategory);
                setValue('category', template?.data?.category);
                setValue('description', template?.data?.description || '');

                // Handle multi-select for goals
                setSelectedGoals(
                    template?.data?.goal?.length
                        ? template.data.goal.map((val: string) => ({
                            value: val,
                            label: goals.find(g => g.value === val)?.display || val
                        }))
                        : []
                );
                setValue(
                    'goal',
                    template?.data?.goal?.length ? template.data.goal.join(',') : '',
                    { shouldValidate: true }
                );

                // Handle multi-select for industries
                setSelectedIndustries(
                    template?.data?.industry?.length
                        ? template.data.industry.map((val: string) => ({
                            value: val,
                            label: industries.find(i => i.value === val)?.display || val
                        }))
                        : []
                );
                setValue(
                    'industry',
                    template?.data?.industry?.length ? template.data.industry.join(',') : '',
                    { shouldValidate: true }
                );

                setSelectedCategory(template?.data?.category);
                setSelectedSubCategory(template?.data?.subCategory);
                if (template?.data?.previewImage) {
                    setPreviewUrl(template.data.previewImage);
                }
                if (template?.data?.teaserImage) {
                    setTeaserPreviewUrl(template.data.teaserImage);
                }
            }
        } catch (error) {
            console.log('error: ', error);
        }
    };

    const onSubmit = async (data: any, status: string) => {
        const formData = new FormData();
        formData.append("templateName", data.templateName);
        formData.append("category", selectedCategory);
        formData.append("subCategory", selectedSubCategory);
        formData.append('previewImage', previewUrl || "");
        formData.append('status', status || "");

        // Append multiple goals and industries as comma-separated strings
        if (selectedGoals.length > 0) {
            formData.append('goal', selectedGoals.map((g: any) => g.value).join(','));
        }
        if (selectedIndustries.length > 0) {
            formData.append('industry', selectedIndustries.map((i: any) => i.value).join(','));
        }

        if (selectedImage) {
            formData.append("templateImage", selectedImage);
        }

        formData.append('description', data.description || '');
        if (selectedTeaserImage) {
            formData.append('teaserImage', selectedTeaserImage);
        }

        try {
            let response: any;
            
            if (currentTemplate?._id) {
                // Update existing template
                response = await apiCall.put(`/templates/edit-template/${currentTemplate._id}`, formData, {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                });
            } else {
                // Create new template
                response = await apiCall.post(`/templates/add-template`, formData, {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                });
            }

            if (response.success) {
                toast.success(`Template ${currentTemplate?._id ? 'Updated' : 'Created'} successfully!`);
                navigate('/templates');
            } else {
                toast.error("Failed to update template.");
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Something went wrong.");
        }
    };

    return (
        <>
            <ToastContainer style={{ zIndex: 9999 }} />
            <div className="max-w-xl mx-auto p-6 bg-white rounded-xl shadow-md">
                <h2 className="text-2xl font-semibold text-center mb-6 text-gray-800">
                    Template Details
                </h2>
                <form onSubmit={handleSubmit((data) => onSubmit(data, user?.role === 'admin' ? "published" : "draft"))} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Template Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            {...register("templateName", { required: "Template Name is required" })}
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="Enter Template Name."
                        />
                        {errors.templateName && <p className="text-red-500 text-sm mt-1">{errors.templateName.message as string}</p>}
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

                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Goal <span className="text-red-500">*</span>
                        </label>
                        <Select
                            isMulti
                            options={goals.map(goal => ({ value: goal.value, label: goal.display }))}
                            value={selectedGoals}
                            onChange={(selectedOptions: any) => {
                                setSelectedGoals(selectedOptions || []);
                                setValue('goal', selectedOptions?.length ? selectedOptions.map((opt: any) => opt.value).join(',') : '', {
                                    shouldValidate: true
                                });
                            }}
                            className="mt-1"
                            placeholder="Select Goals"
                            required
                        />
                        {errors.goal && <p className="text-red-500 text-sm mt-1">{errors.goal.message as string}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Industry <span className="text-red-500">*</span>
                        </label>
                        <Select
                            isMulti
                            options={industries.map(industry => ({ value: industry.value, label: industry.display }))}
                            value={selectedIndustries}
                            onChange={(selectedOptions: any) => {
                                setSelectedIndustries(selectedOptions || []);
                                setValue('industry', selectedOptions?.length ? selectedOptions.map((opt: any) => opt.value).join(',') : '', {
                                    shouldValidate: true
                                });
                            }}
                            className="mt-1"
                            placeholder="Select Industries"
                            required
                        />
                        {errors.industry && <p className="text-red-500 text-sm mt-1">{errors.industry.message as string}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Description
                        </label>
                        <textarea
                            {...register("description")}
                            rows={4}
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="Enter template description"
                        />
                        {errors.description && (
                            <p className="text-red-500 text-sm mt-1">{errors.description.message as string}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Preview Image <span className="text-red-500"></span>
                        </label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={onImageChange}
                            className="hidden"
                            id="hidden-file-input"
                        />
                        {previewUrl ? (
                            <div
                                className="mt-4 cursor-pointer"
                                onClick={() => document.getElementById("hidden-file-input")?.click()}
                            >
                                <p className="text-sm text-gray-600 mb-2">Click image to replace</p>
                                <div className="w-full flex items-center justify-center rounded-lg border bg-gray-100 p-4">
                                    <img
                                        src={previewUrl}
                                        alt="Preview"
                                        className="max-w-full max-h-60 object-contain rounded-lg"
                                    />
                                </div>
                            </div>
                        ) : (
                            <input
                                type="file"
                                accept="image/*"
                                onChange={onImageChange}
                                className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        )}
                        {imageError && <p className="text-red-500 text-sm mt-1">{imageError}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Teaser Image
                        </label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={onTeaserImageChange}
                            className="hidden"
                            id="hidden-teaser-file-input"
                        />
                        {teaserPreviewUrl ? (
                            <div
                                className="mt-4 cursor-pointer"
                                onClick={() => document.getElementById("hidden-teaser-file-input")?.click()}
                            >
                                <p className="text-sm text-gray-600 mb-2">Click image to replace</p>
                                <div className="w-full flex items-center justify-center rounded-lg border bg-gray-100 p-4">
                                    <img
                                        src={teaserPreviewUrl}
                                        alt="Teaser Preview"
                                        className="max-w-full max-h-60 object-contain rounded-lg"
                                    />
                                </div>
                            </div>
                        ) : (
                            <input
                                type="file"
                                accept="image/*"
                                onChange={onTeaserImageChange}
                                className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        )}
                        {teaserImageError && (
                            <p className="text-red-500 text-sm mt-1">{teaserImageError}</p>
                        )}
                    </div>

                    {user?.role === 'template_manager' && (
                        <div className="w-full p-3 bg-blue-50 border border-blue-200 rounded-lg mb-4">
                            <p className="text-sm text-blue-700">
                                <strong>Note:</strong> Template managers can only save templates as drafts. 
                                Only administrators can publish templates to make them available for use.
                            </p>
                        </div>
                    )}

                    <div className="flex space-x-4">
                        <button
                            type="button"
                            className="w-full bg-gray-600 text-white font-semibold p-3 rounded-lg hover:bg-gray-700 transition duration-300"
                            onClick={handleSubmit((data) => onSubmit(data, "draft"))}
                        >
                            Save as Draft
                        </button>
                        {user?.role === 'admin' ? (
                            <button
                                type="submit"
                                className="w-full bg-indigo-600 text-white font-semibold p-3 rounded-lg hover:bg-indigo-700 transition duration-300"
                            >
                                Publish
                            </button>
                        ) : (
                            <button
                                type="button"
                                className="w-full bg-gray-400 text-white font-semibold p-3 rounded-lg cursor-not-allowed"
                                disabled
                                title="Only admins can publish templates"
                            >
                                Publish (Admin Only)
                            </button>
                        )}
                    </div>
                </form>
            </div>
        </>
    );
};

export default TemplateDetails;