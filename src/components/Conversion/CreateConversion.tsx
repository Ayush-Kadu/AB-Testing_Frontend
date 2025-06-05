import React from 'react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { ToastContainer, toast } from 'react-toastify';
import apiCall from '../../utils/apiInterceptor';
import 'react-phone-input-2/lib/style.css';
import 'react-datepicker/dist/react-datepicker.css';
import currencyCodes from 'currency-codes';
import Select from 'react-select';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { FaCalendarDays } from "react-icons/fa6";
import BackButton from '../common/BackButton';



const AddConversion = () => {
    const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm();
    const navigate = useNavigate();
    const [selectedCurrency, setSelectedCurrency] = useState(null);
    const [currencyList, setCurrencyList] = useState<{ code: string; currency: string }[]>([]);

    const CustomInput = React.forwardRef(({ value, onClick }: any, ref: any) => (
        <input
            ref={ref}
            className="mt-1 block w-[528px] pl-10 pr-4 py-3 text-base border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
            onClick={onClick}
            value={value}
            readOnly
            placeholder="Select Conversion Date & Time"
        />
    ));

    const formatDateTime = (date: Date) => {
        const d = date;
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();

        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');

        return `${day}/${month}/${year} ${hours}:${minutes}`;
    };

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
        const formattedConversionDate = data.conversion_date
            ? formatDateTime(new Date(data.conversion_date))
            : '';

        const formattedData = {
            ...data,
            conversion_date: formattedConversionDate,
        };

        try {

            let res: any = await apiCall.post('/conversion/createConversion', formattedData);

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
            <BackButton/>
            <ToastContainer style={{ zIndex: 9999 }} />
            <div className="max-w-xl mx-auto p-6 bg-white rounded-xl shadow-md">
                <h2 className="text-2xl font-semibold text-center mb-6 text-gray-800">
                    {'Add Conversion Details'}
                </h2>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {/* Product Name */}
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

                    {/* Conversion Value */}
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

                    {/* Currency */}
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

                    {/* Conversion Date */}
                    <div className="relative">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Conversion Date (dd/mm/yyyy hh:mm) <span className="text-red-500">*</span>
                        </label>

                        <DatePicker
                            selected={watch('conversion_date') ? new Date(watch('conversion_date')) : null}
                            onChange={(date: Date | null) => {
                                if (date) {
                                    setValue('conversion_date', date);
                                }
                            }}
                            dateFormat="dd/MM/yyyy HH:mm"
                            showTimeSelect
                            timeIntervals={1}
                            timeFormat="HH:mm"
                            showMonthDropdown
                            showYearDropdown
                            dropdownMode="select"
                            customInput={<CustomInput />}
                        />

                        <div className="absolute inset-y-0 mt-6 left-0 pl-3 flex items-center pointer-events-none">
                            <FaCalendarDays style={{ color: '#7f8387' }} className="text-xl" />
                        </div>

                        {errors.conversion_date && <p className="text-red-500 text-sm mt-1">{errors.conversion_date.message as string}</p>}
                    </div>

                    {/* Level */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Label <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            {...register('level', { required: 'Label is required' })}
                            placeholder="Enter Label"
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-lg shadow-sm bg-gray-100 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        {errors.level && <p className="text-red-500 text-sm mt-1">{errors.level.message as string}</p>}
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
