import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import apiCall from '../../utils/apiInterceptor';
import { useNavigate, useParams } from 'react-router';
import { ToastContainer, toast } from 'react-toastify';
import Me from "../../services/authServices";

const CampaignDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { register, handleSubmit, setValue, formState: { errors } } = useForm({ mode: 'onChange' });
    const [campaignType, setCampaignType] = useState([])
    const [campaignActions, setCampaignActions] = useState<any>([])
    const [filteredActions, setFilteredActions] = useState<any>([]);
    const [selectedCategory, setSelectedCategory] = useState<any>("");
    const [selectedSubCategory, setSelectedSubCategory] = useState<any>("");
    const [show, setShow] = useState<any>(false)
    const [filters, setFilters] = useState<any>([]);
    const [dropDownData, setDropDownData] = useState<any>([])
    const [triggerType, setTriggerType] = useState<any>('')
    const [triggerInputs, setTriggerInputs] = useState<any>({});
    const [triggerOptions, setTriggerOptions] = useState<{ value: string; label: string }[]>([]);
    // const [dateTimeRange, setDateTimeRange] = useState({
    //     start: '',
    //     end: ''
    // });
    const defFilter = {
        field: '',
        condition: '',
        value: ''
    }

    // useEffect(() => {
    //     const fetchPlans = async () => {
    //         try {
    //             const response: any = await apiCall.get("/pricing/get-packages");
    //             console.log('response: ', response);

    //         } catch (error) {
    //             console.error("Error fetching packages:", error);
    //         }
    //     };
    // }, []);

    useEffect(() => {

    }, [triggerInputs, triggerType])

    const handleShow = () => {
        setShow(true);
        setFilters([defFilter])
    };

    const getFilters = async () => {
        try {
            const filters: any = await apiCall.get('filters')
            if (filters.success) {
                setDropDownData(filters.data)
            }
        } catch (error) {
            console.log('error: ', error);

        }
    }


    useEffect(() => {
        getFilters()
    }, [])


    const SelectriggerSelectOptions = [
        { value: "Time On Page", label: "Time On Page" },
        { value: "scroll", label: "Scroll" },
        { value: "Exit intent", label: "Exit intent" },
        { value: "Time On Site", label: "Time On Site" },
        { value: "Intractive Sensor", label: "Intractive Sensor" },
        { value: "Date And Time", label: "Date And Time" },
    ];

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
                    const formattedTriggers = SelectriggerSelectOptions.map((type) => ({
                        value: type.value,
                        label: type.label,
                    }));
                    setTriggerOptions(formattedTriggers);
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

                    const formattedTriggers = triggerList.map((type: string) => ({
                        value: type,
                        label: type,
                    }));
                    setTriggerOptions(formattedTriggers);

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

                if (temp?.filters) {
                    setShow(true);
                    setFilters(temp?.filters);
                }

                if (temp?.triggerType) {
                    setTriggerType(temp.triggerType); // updates which input shows
                    setTriggerInputs(temp.triggerType);
                    setValue('triggerType', temp?.triggerType);

                    switch (temp.triggerType) {
                        case 'Time On Page':
                            if (temp?.timeOnPage) {
                                setValue('timeOnPage', temp.timeOnPage);
                            }
                            break;

                        case 'scroll':
                            if (temp?.scroll) {
                                setValue('scroll', temp.scroll);
                            }
                            break;

                        case 'Date And Time':
                            if (temp?.startTime) {
                                setValue('startTime', temp.startTime);
                            }
                            if (temp?.endTime) {
                                setValue('endTime', temp.endTime);
                            }
                            break;

                        default:
                            break;
                    }
                }
            }

        } catch (error) {
            console.log('error: ', error);
        }
    }

    //changes live

    const onSubmit = async (data: any) => {
        if (id) {
            data['filters'] = filters
            const endpoint = `/campaign/update-campaign/${id}`
            const res: any = await apiCall.put(endpoint, data)
            if (res.success) {
                if (res.data?.hasContent) {
                    navigate(`/campaign/${res.data?._id}/builder`)
                } else {
                    navigate(`/templates/${selectedCategory}/${selectedSubCategory}`, { state: { campaignId: res.data?._id } })
                }
            }
        } else {
            const endpoint = `/campaign/create-campaign`
            const res: any = await apiCall.post(endpoint, data)
            if (res.success) {
                if (res.data?.templateId) {
                    navigate(`/campaign/${res.data?._id}/builder`)
                } else {
                    navigate(`/templates/${selectedCategory}/${selectedSubCategory}`, { state: { campaignId: res.data?._id } })
                }
            }
        }
    };

    const handleFilterChange = (index: any, e: any) => {
        const value = e.target.value
        setFilters((prev: any) =>
            prev.map((item: any, i: any) =>
                i === index ? { ...item, field: value } : item
            )
        );

    }

    const handleValueChanges = (index: any, e: any) => {
        const value = e.target.value
        setFilters((prev: any) =>
            prev.map((item: any, i: any) =>
                i === index ? { ...item, value: value } : item
            )
        );
    }

    const addFilters = () => {
        setFilters((prev: any) => [...prev, defFilter])
    }

    const removeFilter = (index: number) => {
        setFilters((prev: any) => prev.filter((_: any, i: any) => i !== index));
    };

    return (
        <>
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
                            No. of time to show <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="number"
                            min="1"
                            defaultValue={1}
                            {...register("noOfTimeToShow", { min: 1 })}
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="Enter Template Name."
                        />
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
                            Trigger
                        </label>
                        <select
                            {...register("triggerType")}
                            value={triggerType || ""}
                            onChange={(e) => setTriggerType(e.target.value)}
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            <option value="">Select Trigger Type</option>
                            {triggerOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                        {errors.triggerType && (
                            <p className="text-red-500 text-sm mt-1">
                                {errors.triggerType.message as string}
                            </p>
                        )}
                    </div>

                    {triggerType === 'Time On Page' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700">
                                Time on Page (seconds)
                            </label>
                            <input
                                type="number"
                                {...register("timeOnPage", { required: triggerType ? "Please enter the value" : false })}
                                className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="Enter Time On Page"
                            />
                            {errors.timeOnPage && <p className="text-red-500 text-sm mt-1">{errors.timeOnPage.message as string}</p>}
                        </div>
                    )}

                    {triggerType === 'scroll' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700">
                                Scroll Percentage (%)
                            </label>
                            <input
                                type="number"
                                {...register("scroll", { required: triggerType ? "Please enter the value" : false })}
                                className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="Enter Scroll Percentage"
                            />
                            {errors.scroll && <p className="text-red-500 text-sm mt-1">{errors.scroll.message as string}</p>}
                        </div>
                    )}

                    {triggerType === "Date And Time" && (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 mt-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Start Time</label>
                                <input
                                    type="datetime-local"
                                    {...register("startTime", { required: triggerType ? "Please enter the value" : false })}
                                    className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"
                                />
                                {errors.startTime && <p className="text-red-500 text-sm mt-1">{errors.startTime.message as string}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">End Time</label>
                                <input
                                    type="datetime-local"
                                    {...register("endTime", { required: triggerType ? "Please enter the value" : false })}
                                    className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"
                                />
                                {errors.endTime && <p className="text-red-500 text-sm mt-1">{errors.endTime.message as string}</p>}
                            </div>
                        </div>
                    )}



                    <button
                        type="button"
                        onClick={handleShow}
                    >
                        Add filters
                    </button>
                    {show &&
                        filters?.map((_: any, boxIndex: any) => (
                            <div
                                key={boxIndex}
                                className="container-filter p-4 border rounded-md shadow-sm mb-4 w-full flex flex-col gap-4"
                            >
                                {/* Row 1 - Dropdowns */}
                                <div className="flex gap-4 w-full">
                                    <select
                                        className="border border-gray-300 rounded-md p-2 flex-1"
                                        value={filters[boxIndex]?.field}
                                        onChange={(e) => handleFilterChange(boxIndex, e)}
                                    >
                                        <option value="">Select Field</option>
                                        {dropDownData.map((item: any, index: number) => (
                                            <option key={index} value={item.value}>
                                                {item.display}
                                            </option>
                                        ))}
                                    </select>


                                    {/* <select
                className="border border-gray-300 rounded-md p-2 flex-1"
                value={filters[boxIndex].conditionDisplay}
                onChange={(e) => handleConditionChange(boxIndex, e)}
              >
                <option value="">Select Condition</option>
                {filterCondition.map((condition) => (
                  <option key={condition.value} value={condition.value}>
                    {condition.label}
                  </option>
                ))}
              </select> */}
                                </div>

                                {/* Row 2 - Input + Buttons */}
                                <div className="flex gap-4 w-full items-center">
                                    <input
                                        onChange={(e) => handleValueChanges(boxIndex, e)}
                                        type="text"
                                        value={filters[boxIndex].value || ''}
                                        placeholder="Enter value"
                                        className="border border-gray-300 rounded-md p-2 flex-1"
                                    />

                                    <button
                                        type="button"
                                        className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                                        onClick={addFilters}
                                    >
                                        +
                                    </button>

                                    <button
                                        type="button"
                                        className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                                        onClick={() => removeFilter(boxIndex)}
                                    >
                                        –
                                    </button>

                                </div>
                            </div>
                        ))}

                    <button type="submit" className="w-full bg-indigo-600 text-white font-semibold p-3 rounded-lg hover:bg-indigo-700 transition duration-300">
                        Next
                    </button>
                </form>
            </div>
        </>
    );

};

export default CampaignDetails;
