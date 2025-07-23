import React, { useEffect, useState } from 'react';
import { Plus, X, ChevronDown } from 'lucide-react';
import apiCall from '../../utils/apiInterceptor';
import { toast, ToastContainer } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import BackButton from '../common/BackButton';

const CreateSegment = () => {
    const [filterFields, setFilterField] = useState<any>([])
    const navigate = useNavigate();
    const [level, setLevel] = useState('Visitor');
    const [errors, setErrors] = useState({
        segmentName: '',
        filters: ''
    });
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
        getFilters()
    }, [])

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

    const [segmentName, setSegmentName] = useState('');
    const [filters, setFilters] = useState([
        {
            id: 1,
            condition: 'include',
            field: 'name',
            value: '',
            values: [] as string[],
            logicalOperator: null
        }
    ]);

    const validateForm = () => {
        let isValid = true;
        const newErrors = {
            segmentName: '',
            filters: ''
        };

        // Validate segment name
        if (!segmentName.trim()) {
            newErrors.segmentName = 'Segment name is required';
            isValid = false;
        }

        // Validate filters
        if (filters.length === 0) {
            newErrors.filters = 'At least one filter is required';
            isValid = false;
        } else {
            // Check each filter has values
            for (const filter of filters) {
                if (filter.values.length === 0 && !filter.value.trim()) {
                    newErrors.filters = 'Each filter must have at least one value';
                    isValid = false;
                    break;
                }
            }
        }

        setErrors(newErrors);
        return isValid;
    };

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
        // Clear filter error when adding a new filter
        if (errors.filters) {
            setErrors({ ...errors, filters: '' });
        }
    };

    const removeFilter = (id: any) => {
        const newFilters = filters.filter(filter => filter.id !== id);
        setFilters(newFilters);

        // Check if we removed the last filter
        if (newFilters.length === 0) {
            setErrors({ ...errors, filters: 'At least one filter is required' });
        }
    };

    const updateFilter = (id: any, field: any, value: any) => {
        setFilters(filters.map(filter =>
            filter.id === id ? { ...filter, [field]: value } : filter
        ));
        // Clear filter error when updating a filter
        if (errors.filters) {
            setErrors({ ...errors, filters: '' });
        }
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
                    // Clear filter error when adding a value
                    if (errors.filters) {
                        setErrors({ ...errors, filters: '' });
                    }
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
            setFilters(filters.map(f =>
                f.id === id
                    ? { ...f, values: newValues }
                    : f
            ));

            // Check if we removed the last value
            if (newValues.length === 0 && !filter.value.trim()) {
                setErrors({ ...errors, filters: 'Each filter must have at least one value' });
            }
        }
    };

    const handleSubmit = async () => {
        if (!validateForm()) {
            return;
        }

        try {
            const payload: any = getFiltersOutput()
            payload['segmentType']
            payload.filters = payload.conditions;
            delete payload.conditions;
            const res: any = await apiCall.post('/segment/create-segment', payload)
            if (res.success) {
                navigate('/segment')
            }
        } catch (error: any) {
            const message =
                error?.response?.data?.message || error?.message || "Something went wrong.";
            toast.error(message);
        }
    }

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
                <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-left text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 flex items-center justify-between hover:border-gray-400 transition-colors"
                >
                    <span className={selectedOption ? 'text-gray-900' : 'text-gray-500'}>
                        {selectedOption ? selectedOption.display : placeholder}
                    </span>
                    <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>

                {isOpen && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-auto">
                        {/* Search Input */}
                        <div className="sticky top-0 bg-white border-b border-gray-200 p-2">
                            <input
                                type="text"
                                placeholder="Search..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                onClick={(e) => e.stopPropagation()}
                            />
                        </div>
                        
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

    const getFiltersOutput = () => {
        return {
            segment: segmentName,
            conditions: filters.map(filter => ({
                condition: conditions.find(c => c.value === filter.condition)?.display || '',
                field: filterFields.find((f: any) => f.value === filter.field)?.display || '',
                values: filter.values,
                logicalOperator: filter.logicalOperator
            }))
        };
    };


    return (
        <>
            <BackButton/>
            <ToastContainer />
            <div className="max-w-4xl mx-auto p-6 bg-gray-50 min-h-screen">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="mb-6">
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Segment Builder</h2>
                    </div>

                    {/* Segment Input (only once at the top) */}
                    <div className="mb-6">
                        <label className="block text-xs font-medium text-gray-700 uppercase tracking-wider mb-1">
                            Segment Name
                        </label>
                        <input
                            value={segmentName}
                            onChange={(e) => {
                                setSegmentName(e.target.value);
                                if (errors.segmentName) {
                                    setErrors({ ...errors, segmentName: '' });
                                }
                            }}
                            placeholder="Enter segment name"
                            className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                        {errors.segmentName && (
                            <p className="mt-1 text-sm text-red-600">{errors.segmentName}</p>
                        )}
                    </div>

                    {/* Radio Buttons for Level */}
                    <div className="mb-6 w-full">
                        <label className="block text-xs font-medium text-gray-700 uppercase tracking-wider mb-1">
                            Level
                        </label>

                        <div className="flex w-full gap-4">
                            <label className="flex w-1/2 border border-gray-300 rounded-lg px-3 py-2 cursor-pointer">
                                <input
                                    type="radio"
                                    name="level"
                                    value="Visitor"
                                    checked={level === 'Visitor'}
                                    onChange={() => setLevel('Visitor')}
                                    className="form-radio text-blue-500"
                                />
                                <span className="ml-2 text-sm">Visitor</span>
                            </label>

                            <label className="flex w-1/2 border border-gray-300 rounded-lg px-3 py-2 cursor-pointer">
                                <input
                                    type="radio"
                                    name="level"
                                    value="Contact"
                                    checked={level === 'Contact'}
                                    onChange={() => setLevel('Contact')}
                                    className="form-radio text-blue-500"
                                />
                                <span className="ml-2 text-sm">Contact</span>
                            </label>
                        </div>
                    </div>




                    <div className="space-y-4">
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

                                {/* Filter Row */}
                                <div className={`bg-gray-50 rounded-lg p-4 border border-gray-200 space-y-4`}>
                                    {/* Condition and Field in one row */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">


                                        {/* Field */}
                                        <div>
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
                                        <div>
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
                                    </div>

                                    {/* Value - full width */}
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 uppercase tracking-wider mb-1">
                                            Value (comma separated)
                                        </label>

                                        {/* Chips display */}
                                        {filter.values.length > 0 && (
                                            <div className="flex flex-wrap gap-2 mb-2">
                                                {filter.values.map((val, idx) => (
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
                                            className={`w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                                        />
                                        {errors.filters && filter.values.length === 0 && !filter.value.trim() && (
                                            <p className="mt-1 text-sm text-red-600">{errors.filters}</p>
                                        )}
                                    </div>

                                    {/* Remove Button */}
                                    {filters.length > 1 && (
                                        <div className="flex justify-end">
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
                            </div>
                        ))}
                    </div>

                    {/* Add Filter Button */}
                    <div className="mt-6 flex justify-center">
                        <button
                            type="button"
                            onClick={addFilter}
                            className="inline-flex items-center px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 hover:border-blue-300 transition-colors"
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            Add Filter
                        </button>
                    </div>

                    {/* Global filter error message */}
                    {errors.filters && filters.length === 0 && (
                        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                            {errors.filters}
                        </div>
                    )}

                    {/* Preview/Output */}
                    <div className="mt-8 p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <h3 className="text-sm font-medium text-gray-900 mb-3">Filter Preview:</h3>
                        <div className="space-y-2">
                            <div className="text-sm text-gray-700">
                                <span className="font-medium">Segment:</span> {segmentName || '(unnamed)'}
                            </div>
                            {getFiltersOutput().conditions.map((filter, index) => (
                                <div key={index} className="text-sm text-gray-700">
                                    {index > 0 && (
                                        <span className="font-semibold text-blue-600 mr-2">
                                            {filter.logicalOperator}
                                        </span>
                                    )}
                                    <span className="text-purple-600">{filter.condition}</span>
                                    {' '}
                                    <span className="font-medium">{filter.field}</span>
                                    {' '}
                                    {filter.values.map((val, idx) => (
                                        <span key={idx} className="bg-yellow-100 px-2 py-1 rounded text-xs mr-1">"{val}"</span>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-6 flex justify-end space-x-3">
                        <button
                            type="button"
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Reset
                        </button>
                        <button
                            type="button"
                            onClick={handleSubmit}
                            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Apply Filters
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};


export default CreateSegment;