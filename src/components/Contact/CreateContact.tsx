import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useLocation } from 'react-router';
import { ToastContainer, toast } from 'react-toastify';
import apiCall from '../../utils/apiInterceptor';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { FaCalendarDays } from "react-icons/fa6";
import { parse, isValid } from 'date-fns';
import Select from 'react-select';
import BackButton from '../common/BackButton';


const genderOptions = [
    { value: "Male", label: "Male" },
    { value: "Female", label: "Female" },
    { value: "Other", label: "Other" }
];

const AddContact = () => {
    const { register, handleSubmit, reset, setValue, formState: { errors }, watch } = useForm();
    const navigate = useNavigate();
    const { search } = useLocation();
    const queryParams = new URLSearchParams(search);
    const [contactId, setcontactId] = useState<any>(queryParams.get('id'))
    const [isUpdating, setIsUpdating] = useState(false);
    const [selectedGender, setSelectedGender] = useState<any>(null);

    useEffect(() => {
        if (contactId) {
            fetchContactDetails(contactId);
            setIsUpdating(true);
        }
    }, [contactId]);

    useEffect(() => {
        const subscription = watch((value) => {
            if (value.gender !== selectedGender?.value) {
                setSelectedGender(genderOptions.find(g => g.value === value.gender));
            }
        });
        return () => subscription.unsubscribe();
    }, [watch]);

    const fetchContactDetails = async (id: string) => {
        try {
            const res: any = await apiCall.get(`/conversion/contact/${id}`);
            if (!res.success) throw new Error('Failed to fetch contact details.');

            const contactData = res.data;
            setcontactId(contactData._id);
            const parsedDob = contactData.dob
                ? parse(contactData.dob, 'dd/MM/yyyy', new Date())
                : null;

            setValue('firstName', contactData.firstName);
            setValue('lastName', contactData.lastName);
            setValue('email', contactData.email);
            setValue('phone', contactData.phone);
            setValue('gender', contactData.gender);
            setValue('dob', isValid(parsedDob) ? parsedDob : null);


        } catch (error: any) {
            toast.error(error.message || 'Error fetching contact details.');
        }
    };

    const onSubmit = async (data: any) => {
        try {
            const formattedDob = data.dob
                ? new Date(data.dob).toLocaleDateString('en-GB')
                : '';

            const formattedData = {
                ...data,
                dob: formattedDob,
            };

            let res: any;
            if (isUpdating) {
                res = await apiCall.put(`/conversion/contact/${contactId}`, formattedData);
            } else {
                res = await apiCall.post('/conversion/contact', formattedData);
            }

            if (res.success) {
                toast.success(isUpdating ? 'Contact updated successfully!' : 'Contact added successfully!');
                reset();

                setTimeout(() => {
                    navigate('/contact');
                }, 1500);
            } else {
                toast.error(res.message || 'Something went wrong.');
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to submit contact.');
        }
    };

    return (
        <>  
            <BackButton/>
            <ToastContainer style={{ zIndex: 9999 }} />
            <div className="max-w-xl mx-auto p-6 bg-white rounded-xl shadow-md">
                <h2 className="text-2xl font-semibold text-center mb-6 text-gray-800">
                    {isUpdating ? 'Update Contact Details' : 'Add Contact Details'}
                </h2>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {/* First Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            First Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            {...register('firstName', { required: 'First name is required' })}
                            placeholder="Enter First Name"
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        {errors.firstName && <p className="text-red-500 text-sm mt-1">{errors.firstName.message as string}</p>}
                    </div>

                    {/* Last Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Last Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            {...register('lastName', { required: 'Last name is required' })}
                            placeholder="Enter Last Name"
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        {errors.lastName && <p className="text-red-500 text-sm mt-1">{errors.lastName.message as string}</p>}
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Email <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="email"
                            {...register('email', {
                                required: 'Email is required',
                                pattern: {
                                    value: /^\S+@\S+$/i,
                                    message: 'Invalid email format',
                                },
                            })}
                            placeholder="Enter Email"
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message as string}</p>}
                    </div>

                    {/* Phone */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Phone <span className="text-red-500">*</span>
                        </label>
                        <PhoneInput
                            country={'in'}
                            value={watch('phone')}
                            onChange={(phone) => setValue('phone', `+${phone}`)}
                            inputProps={{
                                name: 'phone',
                                required: true,
                            }}
                            specialLabel=""
                            containerStyle={{ width: '100%' }}
                            inputStyle={{
                                width: '100%',
                                height: '48px',
                                paddingLeft: '50px',
                                border: '1px solid #d1d5db',
                                borderRadius: '0.5rem',
                                backgroundColor: '#f3f4f6',
                                fontSize: '1rem',
                            }}
                            buttonStyle={{
                                border: 'none',
                                backgroundColor: '#f3f4f6',
                                borderTopLeftRadius: '0.5rem',
                                borderBottomLeftRadius: '0.5rem',
                            }}
                        />
                        {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone.message as string}</p>}
                    </div>

                    {/* Gender */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Gender <span className="text-red-500">*</span>
                        </label>
                        <Select
                            options={genderOptions}
                            value={selectedGender}
                            onChange={(selected: any) => {
                                setSelectedGender(selected);
                                setValue("gender", selected?.value, { shouldValidate: true });
                            }}
                            placeholder="Select Gender"
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        {errors.gender && (
                            <p className="text-red-500 text-sm mt-1">{errors.gender.message as string}</p>
                        )}
                    </div>

                    {/* DOB */}
                    <div className="relative">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            DOB (dd/mm/yyyy) <span className="text-red-500">*</span>
                        </label>

                        <DatePicker
                            selected={watch('dob') ? new Date(watch('dob')) : null}
                            onChange={(date: Date | null) => {
                                if (date) {
                                    setValue('dob', date);
                                }
                            }}
                            dateFormat="dd/MM/yyyy"
                            placeholderText="Select DOB"
                            maxDate={new Date()}
                            showMonthDropdown
                            showYearDropdown
                            dropdownMode="select"
                            className="mt-1 block w-[528px] pl-10 pr-4 py-3 text-base border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                        />

                        <div className="absolute inset-y-0 mt-6 left-0 pl-3 flex items-center pointer-events-none">
                            <FaCalendarDays style={{ color: '#7f8387' }} className="text-xl" />
                        </div>

                        {errors.dob && <p className="text-red-500 text-sm mt-1">{errors.dob.message as string}</p>}
                    </div>




                    <button
                        type="submit"
                        className="w-full bg-indigo-600 text-white font-semibold p-3 rounded-lg hover:bg-indigo-700 transition duration-300"
                    >
                        {isUpdating ? 'Update' : 'Submit'}
                    </button>
                </form>
            </div>
        </>
    );
};

export default AddContact;
