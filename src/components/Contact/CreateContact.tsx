import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useLocation } from 'react-router';
import { ToastContainer, toast } from 'react-toastify';
import apiCall from '../../utils/apiInterceptor';

const AddContact = () => {
    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();
    const navigate = useNavigate();
    const { search } = useLocation();
    const queryParams = new URLSearchParams(search);
    const [contactId, setcontactId] = useState<any>(queryParams.get('id'))
    const [isUpdating, setIsUpdating] = useState(false);

    useEffect(() => {
        if (contactId) {
            fetchContactDetails(contactId);
            setIsUpdating(true);
        }
    }, [contactId]);

    const fetchContactDetails = async (id: string) => {
        try {
            const res: any = await apiCall.get(`/conversion/contact/${id}`);
            if (!res.success) throw new Error('Failed to fetch contact details.');

            const contactData = res.data;
            setcontactId(contactData._id);

            // Prefill form fields
            setValue('firstName', contactData.firstName);
            setValue('lastName', contactData.lastName);
            setValue('email', contactData.email);
            setValue('phone', contactData.phone);
            setValue('gender', contactData.gender);
            setValue('dob', contactData.dob);


        } catch (error: any) {
            toast.error(error.message || 'Error fetching contact details.');
        }
    };

    const onSubmit = async (data: any) => {
        try {
            let res: any;
            if (isUpdating) {
                res = await apiCall.put(`/conversion/contact/${contactId}`, data);
            } else {
                res = await apiCall.post('/conversion/contact', data);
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
                        <input
                            type="text"
                            {...register('phone', {
                                required: 'Phone number is required',
                                pattern: {
                                    value: /^[0-9]{10,15}$/,
                                    message: 'Invalid phone number',
                                },
                            })}
                            placeholder="Enter Phone Number"
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone.message as string}</p>}
                    </div>

                    {/* Gender */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Gender <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            {...register('gender', { required: 'Gender is required' })}
                            placeholder="Enter Gender"
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        {errors.gender && <p className="text-red-500 text-sm mt-1">{errors.gender.message as string}</p>}
                    </div>

                    {/* DOB */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            DOB (dd/mm/yyyy) <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            {...register('dob', { required: 'DOB is required' })}
                            placeholder="Enter DOB"
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                        />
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
