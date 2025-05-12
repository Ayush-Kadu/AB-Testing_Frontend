import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import apiCall from '../../utils/apiInterceptor';
import { useNavigate, useParams } from 'react-router';
import { ToastContainer, toast } from 'react-toastify';
// import Select from 'react-select';

const TemplateDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { register, handleSubmit, setValue, formState: { errors } } = useForm({ mode: 'onChange' });
    const [campaignType, setCampaignType] = useState([])
    const [campaignActions, setCampaignActions] = useState<any>([])
    const [filteredActions, setFilteredActions] = useState<any>([]);
    const [selectedCategory, setSelectedCategory] = useState<any>("");
    const [selectedSubCategory, setSelectedSubCategory] = useState<any>("");
    const [currentTemplate, setCurrentTemplate] = useState<any>({})
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [imageError, setImageError] = useState<string | null>(null);

    const onImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedImage(file);
            setPreviewUrl(URL.createObjectURL(file));
            setImageError(null); // Clear error if image is selected
        }
    };


    // const onSubmit = async (data: any) => {
    //     const formData = new FormData();
    //     formData.append("templateName", data.templateName);
    //     formData.append("category", data.category);
    //     formData.append("subCategory", data.subCategory);
    //     if (selectedImage) {
    //         formData.append("image", selectedImage);
    //     }

    //     try {
    //         const response = await fetch("/your-api-endpoint", {
    //             method: "POST",
    //             body: formData,
    //         });

    //         if (!response.ok) throw new Error("Something went wrong");

    //         const result = await response.json();
    //         console.log("Success:", result);
    //         toast.success("Template saved successfully!");
    //     } catch (err) {
    //         toast.error("Failed to submit template");
    //     }
    // };





    const getType = async () => {
        try {
            const campaignType: any = await apiCall.get('/campaign/get-campaign-type')
            if (campaignType.success) {
                setCampaignType(campaignType.data || [])
            }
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
        } catch (error) {
            toast.error('Error fetching package details.');
        }
    }






    useEffect(() => {
        if (selectedCategory) {
            const filtered = campaignActions.filter((action: any) => action.campaignTypeName === selectedCategory);
            setFilteredActions(filtered);
        } else {
            setFilteredActions([]);
        }
    }, [selectedCategory, campaignActions]);


    useEffect(() => {
        getType()
        getTAction()
    }, [])


    useEffect(() => {
        if (id) {
            fetchTemplate(id);
        }
    }, [id]);

    const fetchTemplate = async (templateId: string) => {
        try {
            if (!templateId) {
                alert('Please provide a template id')
                return
            }
            const template: any = await apiCall.get('templates/get-template/' + templateId)
            if (template.success) {
                setCurrentTemplate(template.data)
                setValue('templateName', template?.data?.templateName)
                setValue('subCategory', template?.data?.subCategory)
                setValue('category', template?.data?.category)
                setSelectedCategory(template?.data?.category)
                setSelectedSubCategory(template?.data?.subCategory)
                if (template?.data?.previewImage) {
                    setPreviewUrl(template.data.previewImage);
                }
            }
        } catch (error) {
            console.log('error: ', error);

        }
    }
    //changes live

    const onSubmit = async (data: any, status: string) => {
        const formData = new FormData();
        formData.append("templateName", data.templateName);
        formData.append("category", selectedCategory);
        formData.append("subCategory", selectedSubCategory);
        formData.append('previewImage', previewUrl || "")
        formData.append('status', status || "")

        if (selectedImage) {
            formData.append("templateImage", selectedImage);
        }

        if (currentTemplate?._id) {
            formData.append("templateId", currentTemplate?._id);
        }

        try {
            const response: any = await apiCall.post(`/templates/add-template`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            if (response.success) {
                toast.success(`Template ${currentTemplate?._id ? 'Updated' : 'Created'} successfully!`);
                navigate('/templates')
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
                <form onSubmit={handleSubmit((data) => onSubmit(data, "published"))} className="space-y-4">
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
                            Preview Image <span className="text-red-500"></span>
                        </label>
                        {/* Hidden file input */}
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

                    <div className="flex space-x-4">
                        {/* Save as Draft Button */}
                        <button
                            type="button"
                            className="w-full bg-gray-600 text-white font-semibold p-3 rounded-lg hover:bg-gray-700 transition duration-300"
                            onClick={handleSubmit((data) => onSubmit(data, "draft"))} // Pass 'draft' when clicked
                        >
                            Save as Draft
                        </button>

                        {/* Publish Button */}
                        <button
                            type="submit"
                            className="w-full bg-indigo-600 text-white font-semibold p-3 rounded-lg hover:bg-indigo-700 transition duration-300"
                        >
                            Publish
                        </button>
                    </div>

                </form>

            </div>
        </>
    );

};

export default TemplateDetails;
