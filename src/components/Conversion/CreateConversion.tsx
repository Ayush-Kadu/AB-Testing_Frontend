import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { ToastContainer, toast } from 'react-toastify';
import apiCall from '../../utils/apiInterceptor';
import 'react-phone-input-2/lib/style.css';
import 'react-datepicker/dist/react-datepicker.css';
import currencyCodes from 'currency-codes';
import Select from 'react-select';



const AddConversion = () => {
    const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm();
    const navigate = useNavigate();
    const [selectedCurrency, setSelectedCurrency] = useState(null);
    const [currencyList, setCurrencyList] = useState<{ code: string; currency: string }[]>([]);

    useEffect(() => {
        const codes: any = currencyCodes.data.map((item) => ({
            value: item.code,
            label: `${item.code} - ${item.currency}`,
        }));
        setCurrencyList(codes);

    }, []);



    const formCurrency = watch('currency');
    useEffect(() => {
        if (formCurrency) {
            const matchingOption: any = currencyList.find((option: any) => option.value === formCurrency);
            setSelectedCurrency(matchingOption || null);
        }
    }, [formCurrency, currencyList]);

    const onSubmit = async (data: any) => {
        console.log('data: ', data);

        try {

            let res: any = await apiCall.post('/conversion/createConversion', data);


            if (res.success) {
                toast.success('conversion added successfully!');
                reset();
                setTimeout(() => {
                    navigate('/conversion');
                }, 1500);
            } else {
                toast.error(res.message || 'Something went wrong.');
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to submit conversion.');
        }
    };

    return (
        <>
            <ToastContainer style={{ zIndex: 9999 }} />
            <div className="max-w-xl mx-auto p-6 bg-white rounded-xl shadow-md">
                <h2 className="text-2xl font-semibold text-center mb-6 text-gray-800">
                    {'Add Conversion Details'}
                </h2>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {/* First Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Product Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            {...register('product_name', { required: 'Product name is required' })}
                            placeholder="Enter Product Name"
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        {errors.product_name && <p className="text-red-500 text-sm mt-1">{errors.product_name.message as string}</p>}
                    </div>

                    {/* Last Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Conversion Value <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="number"
                            {...register('conversion_value', { required: 'Conversion Value is required' })}
                            placeholder="Enter Conversion Value"
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        {errors.conversion_value && <p className="text-red-500 text-sm mt-1">{errors.conversion_value.message as string}</p>}
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Currency <span className="text-red-500">*</span>
                        </label>
                        <Select
                            options={currencyList}
                            value={selectedCurrency}
                            onChange={(selectedOption: any) => {
                                setSelectedCurrency(selectedOption);
                                setValue('currency', selectedOption?.value, { shouldValidate: true });
                            }}
                            placeholder="Select Currency"
                            className="mt-1 block w-full p-2 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                            classNamePrefix="react-select"
                        />
                        {errors.currency && <p className="text-red-500 text-sm mt-1">{errors.currency.message as string}</p>}
                    </div>


                    <button
                        type="submit"
                        className="w-full bg-indigo-600 text-white font-semibold p-3 rounded-lg hover:bg-indigo-700 transition duration-300"
                    >
                        {'Submit'}
                    </button>
                </form>
            </div>
        </>
    );
};

export default AddConversion;
