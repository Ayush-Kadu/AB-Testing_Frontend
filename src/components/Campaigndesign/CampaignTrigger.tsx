import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import apiCall from '../../utils/apiInterceptor';
import { useNavigate, useParams } from 'react-router';
import { ToastContainer } from 'react-toastify';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import BackButton from '../common/BackButton';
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
    const [segments, setSegments] = useState<any>([])
    const [segment, setSegment] = useState<string>('')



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
        fetchSegments()
    }, []);

    const fetchSegments = async () => {
        try {
            const segments: any = await apiCall.get('/segment/get-segments-dropdown');
            if (segments.success) {
                setSegments(segments.data)
            }

        } catch (error) {
            console.log('error: ', error);
        }
    }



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
                const segment = temp?.segmentId?._id

                setValue('noOfTimeToShow', temp?.noOfTimeToShow)
                setValue('segment', segment)
                setSegment(segment)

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
        data.segmentId = data.segment
        delete data.segment
        if (id) {
            const endpoint = `/campaign/update-campaign/${id}`
            const res: any = await apiCall.put(endpoint, data)
            if (res.success) {
                if (res.data?.hasContent) {
                    navigate(`/campaign/${res.data?._id}/builder`)
                } else {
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
                            Segment
                        </label>
                        <select
                            {...register("segment")}
                            value={segment || ""}
                            onChange={(e) => setSegment(e.target.value)}
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            <option value="">Select Segment</option>
                            {segments.map((option: any) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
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
