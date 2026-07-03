import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import apiCall from '../../utils/apiInterceptor';
import { useNavigate, useParams } from 'react-router';
import { ToastContainer } from 'react-toastify';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import BackButton from '../common/BackButton';
import { Plus, X, ChevronDown } from 'lucide-react';
interface Trigger {
    value: string
    label: string
}

const triggerOptions: Trigger[] = [
    { value: "Time On Page", label: "Time On Page" },
    { value: "scroll", label: "Scroll" },
    { value: "Exit intent", label: "Exit intent" },
    { value: "Time On Site", label: "Time On Site" },
    { value: "Intractive Sensor", label: "Intractive Sensor" },
    { value: "Date And Time", label: "Date And Time" },
];

const CampaignTriggers = () => {
    const { id } = useParams();
    const user = useSelector((state: RootState) => state.user.user);
    const navigate = useNavigate();
    const { register, handleSubmit, setValue, formState: { errors } } = useForm({ mode: 'onChange' });
    const [triggerType, setTriggerType] = useState<any>('')
    const [triggers, setTriggers] = useState<Trigger[]>([])
    const [filterFields, setFilterField] = useState<any>([])
    const [filters, setFilters] = useState<any[]>([]);
    const [isSendAction, setIsSendAction] = useState<boolean>(false);

    const conditions = [
        { value: 'include', display: 'Include' },
        { value: 'exclude', display: 'Exclude' },
        { value: 'equal', display: 'Equal' },
        { value: 'not_equal', display: 'Not Equal' },
        { value: 'contains', display: 'Contains' },
        { value: 'not_contains', display: 'Does Not Contain' },
        { value: 'starts_with', display: 'Starts With' },
        { value: 'ends_with', display: 'Ends With' },
        { value: 'greater_than', display: 'Greater Than' },
        { value: 'less_than', display: 'Less Than' }
    ];



    useEffect(() => {
        const packageDetails = user?.subscription?.packageDetails
        console.log('User subscription data:', user?.subscription)
        console.log('Package details:', packageDetails)
        console.log('Trigger type from package:', packageDetails?.triggerType)

        if (packageDetails && packageDetails.triggerType && Array.isArray(packageDetails.triggerType) && packageDetails.triggerType.length > 0) {
            const filteredTriggers = triggerOptions.filter((el: Trigger) => packageDetails.triggerType.includes(el.value))
            console.log('Filtered triggers:', filteredTriggers)
            setTriggers(filteredTriggers)
        } else {
            // Fallback: show all triggers if no subscription or no triggerType found
            console.log('Using fallback triggers:', triggerOptions)
            setTriggers(triggerOptions)
        }
    }, [user])

    // Debug log for triggers state
    useEffect(() => {
        console.log('Current triggers state:', triggers)
    }, [triggers])


    useEffect(() => {
        if (id) {
            fetchTemplate(id);
        }
    }, [id]);


    useEffect(() => {
        getFilters()
    }, []);

    const getFilters = async () => {
        try {
            const filters: any = await apiCall.get('filters')
            if (filters.success) {
                setFilterField(filters.data)
            }
        } catch (error) {
            console.log('error: ', error);
        }
    }

    const addFilter = () => {
        const newFilter = {
            id: Date.now(),
            condition: 'include',
            field: 'name',
            value: '',
            values: [] as string[],
            logicalOperator: null
        };
        setFilters([...filters, newFilter]);
    };

    const removeFilter = (id: any) => {
        const newFilters = filters.filter(filter => filter.id !== id);
        setFilters(newFilters);
    };

    const clearAllFilters = () => {
        setFilters([]);
    };

    const updateFilter = (id: any, field: any, value: any) => {
        setFilters(filters.map(filter =>
            filter.id === id ? { ...filter, [field]: value } : filter
        ));
    };

    const handleValueInput = (id: any, e: React.ChangeEvent<HTMLInputElement>) => {
        const inputValue = e.target.value;
        const lastChar = inputValue[inputValue.length - 1];

        if (lastChar === ',') {
            const newValue = inputValue.slice(0, -1).trim();
            if (newValue) {
                const filter = filters.find(f => f.id === id);
                if (filter) {
                    const newValues = [...filter.values, newValue];
                    setFilters(filters.map(f =>
                        f.id === id
                            ? { ...f, values: newValues, value: '' }
                            : f
                    ));
                }
                return;
            }
        }

        updateFilter(id, 'value', inputValue);
    };

    const removeValue = (id: any, index: number) => {
        const filter = filters.find(f => f.id === id);
        if (filter) {
            const newValues = [...filter.values];
            newValues.splice(index, 1);
            
            // Update both values array and value field
            const newValue = newValues.join(', ');
            
            setFilters(filters.map(f =>
                f.id === id
                    ? { ...f, values: newValues, value: newValue }
                    : f
            ));
        }
    };

    const CustomSelect: React.FC<any> = ({ value, onChange, options, placeholder, className = "" }) => {
        const [isOpen, setIsOpen] = useState(false);
        const [searchTerm, setSearchTerm] = useState("");
        const selectedOption = options.find((opt: any) => opt.value === value);

        // Filter options based on search term
        const filteredOptions = options.filter((option: any) =>
            option.display.toLowerCase().includes(searchTerm.toLowerCase())
        );

        return (
            <div className={`relative ${className}`}>
                {!isOpen ? (
                    <button
                        type="button"
                        onClick={() => setIsOpen(true)}
                        className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-left text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 flex items-center justify-between hover:border-gray-400 transition-colors"
                    >
                        <span className={selectedOption ? 'text-gray-900' : 'text-gray-500'}>
                            {selectedOption ? selectedOption.display : placeholder}
                        </span>
                        <ChevronDown
                            className={`h-4 w-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                        />
                    </button>
                ) : (
                    <div className="sticky top-0 bg-white border-b border-gray-200 p-2">
                        {/* Search Input */}
                        <input
                            type="text"
                            placeholder="Search..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            onClick={(e) => e.stopPropagation()}
                            autoFocus
                            onFocus={(e) => e.target.select()}
                        />
                    </div>
                )}

                {isOpen && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-auto">


                        {/* Options List */}
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((option: any) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => {
                                        onChange(option.value);
                                        setIsOpen(false);
                                        setSearchTerm(""); // Clear search when option is selected
                                    }}
                                    className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 focus:bg-gray-50 focus:outline-none first:rounded-t-lg last:rounded-b-lg"
                                >
                                    {option.display}
                                </button>
                            ))
                        ) : (
                            <div className="px-3 py-2 text-sm text-gray-500 text-center">
                                No options found
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    };

    const LogicalOperatorButton: React.FC<any> = ({ value, onChange, options }) => {
        return (
            <div className="flex bg-gray-100 rounded-lg p-1">
                {options.map((option: any) => (
                    <button
                        key={option.value}
                        type="button"
                        onClick={() => onChange(option.value)}
                        className={`px-3 py-1 text-xs font-medium rounded transition-colors ${value === option.value
                            ? 'bg-white text-gray-900 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                            }`}
                    >
                        {option.display}
                    </button>
                ))}
            </div>
        );
    };



    const fetchTemplate = async (templateId: string) => {
        try {
            if (!templateId) {
                alert('Please provide a template id');
                return;
            }
            const template: any = await apiCall.get('/campaign/get-campaign/' + templateId);
            if (template.success) {
                const temp = template?.data;
                const triggerType = temp?.triggerType

                console.log('🔍 Loading campaign data:', temp);
                console.log('🔍 Campaign filters:', temp?.filters);
                console.log('🔍 Campaign category:', temp?.category);

                // Check if it's a Send Action campaign
                const isSendActionCampaign = temp?.category === 'Send Action';
                setIsSendAction(isSendActionCampaign);

                setValue('noOfTimeToShow', temp?.noOfTimeToShow)

                // Load filters if they exist
                if (temp?.filters && Array.isArray(temp.filters) && temp.filters.length > 0) {
                    console.log('✅ Loading existing filters:', temp.filters);
                    const formattedFilters = temp.filters.map((filter: any, index: number) => ({
                        id: Date.now() + index, // Generate unique ID
                        condition: filter.condition || 'contains',
                        field: filter.field || '',
                        value: filter.value || '',
                        values: filter.values || [],
                        logicalOperator: filter.logicalOperator || null
                    }));
                    setFilters(formattedFilters);
                } else {
                    console.log('ℹ️ No existing filters found, using default');
                    // Keep the default filter if no filters exist
                }

                if (triggerType) {
                    setTriggerType(triggerType)
                    setValue('triggerType', triggerType)
                    switch (triggerType) {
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

    const onSubmit = async (data: any) => {
        // Process filters to combine values array into value field
        const processedFilters = filters.map(filter => {
            let finalValue = filter.value || '';
            
            // If there are values in the values array, combine them with the value field
            if (filter.values && filter.values.length > 0) {
                const valuesString = filter.values.join(', ');
                finalValue = finalValue ? `${finalValue}, ${valuesString}` : valuesString;
            }
            
            return {
                ...filter,
                value: finalValue
            };
        });
        
        // Only include filters that have actual values
        const validFilters = processedFilters.filter(filter => 
            filter.value && filter.value.trim() !== ''
        );
        
        data.filters = validFilters;
        console.log('🚀 Submitting campaign with filters:', validFilters);
        console.log('📊 Filter data being sent:', data.filters);
        console.log('📊 Total valid filters:', validFilters.length);
        console.log('🔍 Original filters before processing:', filters);
        console.log('🔍 Processed filters after combining values:', processedFilters);

        if (id) {
            const endpoint = `/campaign/update-campaign/${id}`
            const res: any = await apiCall.put(endpoint, data)
            if (res.success) {
                console.log('✅ Campaign updated successfully');
                
                // For Send Action campaigns (Email, SMS, WhatsApp), redirect to builder where they can draft/publish
                if (res.data?.category === 'Send Action') {
                    console.log('📱 Send Action campaign detected, navigating to builder');
                    navigate(`/campaign/${res.data?._id}/builder`);
                } else if (res.data?.hasContent) {
                    // For Onsite Action campaigns that already have content
                    navigate(`/campaign/${res.data?._id}/builder`)
                } else {
                    // For Onsite Action campaigns without content, go to templates
                    navigate(`/templates/${res?.data?.category}/${res?.data?.subCategory}`, { state: { campaignId: res.data?._id } })
                }
            }
        }
    };

    return (
        <>
            <BackButton />
            <ToastContainer style={{ zIndex: 9999 }} />
            <div className="max-w-xl mx-auto p-6 bg-white rounded-xl shadow-md">
                <h2 className="text-2xl font-semibold text-center mb-6 text-gray-800">
                    Campaign Trigger and Segment
                </h2>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">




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
                            {triggers.map((option) => (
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

                    {!isSendAction && (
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
                                placeholder="Enter number of times to show"
                            />
                        </div>
                    )}

                    {isSendAction && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700">
                                Number of times to trigger <span className="text-red-500">*</span>
                                <span className="text-xs text-gray-500 ml-2">(How many times this campaign can be triggered per visitor)</span>
                            </label>
                            <input
                                type="number"
                                min="1"
                                defaultValue={1}
                                {...register("noOfTimeToShow", { min: 1, required: "Please enter number of times to trigger" })}
                                className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="Enter number of times to trigger (e.g., 1, 2, 3...)"
                            />
                            {errors.noOfTimeToShow && (
                                <p className="text-red-500 text-sm mt-1">{errors.noOfTimeToShow.message as string}</p>
                            )}
                        </div>
                    )}


                    {/* Visitor Filter Section */}
                    <div className="space-y-4">
                        <div className="flex items-center">
                            <label className="block text-sm font-medium text-gray-700">
                                Visitor Filter
                            </label>
                        </div>

                        {filters.length === 0 && (
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                <p className="text-blue-800 text-sm">
                                    <strong>No filters applied:</strong> This campaign will be visible to all visitors.
                                </p>
                            </div>
                        )}

                        {filters.map((filter, index) => (
                            <div key={filter.id} className="space-y-3">
                                {/* Logical Operator (for filters after the first one) */}
                                {index > 0 && (
                                    <div className="flex justify-center">
                                        <LogicalOperatorButton
                                            value={filter.logicalOperator}
                                            onChange={(value: any) => updateFilter(filter.id, 'logicalOperator', value)}
                                            options={[
                                                { value: 'AND', display: 'AND' },
                                                { value: 'OR', display: 'OR' }
                                            ]}
                                        />
                                    </div>
                                )}

                                {/* Filter Row - One Line */}
                                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 space-y-2">
                                    <div className="flex flex-col md:flex-row md:items-end gap-4">
                                        {/* Field */}
                                        <div className="flex-1">
                                            <label className="block text-xs font-medium text-gray-700 uppercase tracking-wider mb-1">
                                                Field
                                            </label>
                                            <CustomSelect
                                                value={filter.field}
                                                onChange={(value: any) => updateFilter(filter.id, 'field', value)}
                                                options={filterFields}
                                                placeholder="Select field"
                                            />
                                        </div>

                                        {/* Condition */}
                                        <div className="flex-1">
                                            <label className="block text-xs font-medium text-gray-700 uppercase tracking-wider mb-1">
                                                Condition
                                            </label>
                                            <CustomSelect
                                                value={filter.condition}
                                                onChange={(value: any) => updateFilter(filter.id, 'condition', value)}
                                                options={conditions}
                                                placeholder="Select condition"
                                            />
                                        </div>

                                        {/* Value */}
                                        <div className="flex-1">
                                            <label className="block text-xs font-medium text-gray-700 uppercase tracking-wider mb-1">
                                                Value (comma separated)
                                            </label>
                                            <input
                                                type="text"
                                                value={filter.value}
                                                onChange={(e) => handleValueInput(filter.id, e)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Backspace' && filter.value === '' && filter.values.length > 0) {
                                                        removeValue(filter.id, filter.values.length - 1);
                                                    }
                                                }}
                                                placeholder="Enter value"
                                                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>

                                        {/* Remove Button */}
                                        {filters.length > 0 && (
                                            <div className="flex-shrink-0 self-start pt-6">
                                                <button
                                                    type="button"
                                                    onClick={() => removeFilter(filter.id)}
                                                    className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Remove filter"
                                                >
                                                    <X className="h-4 w-4" />
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {/* Chips */}
                                    {filter.values.length > 0 && (
                                        <div className="flex flex-wrap gap-2">
                                            {filter.values.map((val: string, idx: number) => (
                                                <div key={idx} className="flex items-center bg-blue-100 text-blue-800 rounded-full px-3 py-1 text-xs">
                                                    {val}
                                                    <button
                                                        type="button"
                                                        onClick={() => removeValue(filter.id, idx)}
                                                        className="ml-1 text-blue-500 hover:text-blue-700"
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                            </div>
                        ))}
                        {/* Filter Action Buttons */}
                        <div className="flex justify-between items-center">
                            {filters.length > 0 && (
                                <button
                                    type="button"
                                    onClick={clearAllFilters}
                                    className="inline-flex items-center px-3 py-1 text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 hover:border-red-300 transition-colors"
                                >
                                    Clear All Filters
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={addFilter}
                                className="inline-flex items-center px-3 py-1 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 hover:border-blue-300 transition-colors"
                            >
                                <Plus className="h-4 w-4 mr-1" />
                                Add Filter
                            </button>
                        </div>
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

export default CampaignTriggers;
