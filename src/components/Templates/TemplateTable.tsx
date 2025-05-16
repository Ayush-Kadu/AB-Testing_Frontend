import React, { useState, useEffect } from 'react';
import { ArrowRight, Tag } from 'lucide-react';
import apiCall from '../../utils/apiInterceptor';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';

type ElementStyle = {
    color?: string;
    fontSize?: string;
    fontFamily?: string;
    fontWeight?: string;
    backgroundColor?: string;
    width?: string;
    padding?: string;
    margin?: string;
    marginTop?: string;
    marginRight?: string;
    marginBottom?: string;
    marginLeft?: string;
    border?: string;
    borderRadius?: string;
    cursor?: string;
};

type BaseElement = {
    id: string;
    type: string;
    style: ElementStyle;
};

type Element = BaseElement & {
    [key: string]: any;
};

type Template = {
    _id: string;
    templateName: string;
    category: string;
    subCategory: string;
    previewImage: string;
    status: string;
    elements: Element[];
    createdAt?: string;
};

const TemplateTable: React.FC = () => {
    const [templates, setTemplates] = useState<Template[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const location = useLocation();
    const campaignId = location.state?.campaignId;
    // const [searchTerm, setSearchTerm] = useState<string>('');
    // const [categoryFilter, setCategoryFilter] = useState<string>('All');
    const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
    const navigate = useNavigate();
    const user = useSelector((state: RootState) => state.user.user);
    const { category, subCategory } = useParams()
    const [campaignType, setCampaignType] = useState<any>([])
    const [campaignActions, setCampaignActions] = useState<any>([])
    const [selectedCategory, setSelectedCategory] = useState<any>('')
    const [selectedSubCategory, setSelectedSubCategory] = useState<any>('')
    const [filteredActions, setFilteredActions] = useState<any>([]);
    const [searchTerm, setSearchTerm] = useState<any>('')
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);



    // const categories = ['All', 'Onsite Action', 'Email', 'Landing Page', 'Popup'];

    useEffect(() => {
        getType()
        getAction()

    }, [])


    useEffect(() => {
        // This effect will run after `searchTerm` changes.
        const timer = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 1500); // Debounce time of 1500ms

        // Cleanup the timeout if the searchTerm changes again before 1500ms.
        return () => clearTimeout(timer);
    }, [searchTerm]);

    useEffect(() => {
        fetchTemplates();
    }, [selectedCategory, selectedSubCategory, debouncedSearchTerm]);

    useEffect(() => {
        if (category) {
            setSelectedCategory(category)
        }

        if (subCategory) {
            setSelectedSubCategory(selectedSubCategory)
        }
    }, [category, subCategory])





    const fetchTemplates = async () => {
        try {
            setLoading(true);
            let endpoint = 'templates/get-templates';
            let isFirstParam = true;

            if (selectedCategory) {
                endpoint += `?category=${selectedCategory}`;
                isFirstParam = false;
            }

            if (selectedSubCategory) {
                // If category already exists, append the subCategory with '&'
                if (selectedCategory) {
                    endpoint += `&subCategory=${selectedSubCategory}`;
                    isFirstParam = false;
                } else {
                    // If category doesn't exist, start with '?'
                    endpoint += `?subCategory=${selectedSubCategory}`;
                }
            }
            if (debouncedSearchTerm) {
                if (isFirstParam) {
                    endpoint += `?name=${debouncedSearchTerm}`;
                    isFirstParam = false;
                } else {
                    endpoint += `&name=${debouncedSearchTerm}`;
                }
            }
            const response: any = await apiCall.get(endpoint);
            if (response.success) {
                setTemplates(response.data);
                setLoading(false);
            }

        } catch (error) {
            console.error('Failed to fetch templates:', error);
            setLoading(false);
        }
    };




    const handleUse = async (templateId: any) => {
        if (campaignId) {
            const data = {
                templateId: templateId
            }
            const endpoint = `/campaign/update-campaign/${campaignId}`
            const res: any = await apiCall.put(endpoint, data)
            if (res.success) {
                navigate(`/campaign/${campaignId}/builder`, { state: { templateId } })
            }


        }
    }

    // const filteredTemplates = templates.filter(template => {
    //     const matchesSearch = template?.templateName.toLowerCase().includes(searchTerm.toLowerCase());
    //     const matchesCategory = categoryFilter === 'All' || template.category === categoryFilter;
    //     return matchesSearch && matchesCategory;
    // });

    const handleEditTemplate = (templateId: string) => {
        navigate('/template-details/' + templateId);
    };

    const handleShowPreview = (template: Template) => {
        setSelectedTemplate(template);
    };

    const closePreview = () => {
        setSelectedTemplate(null);
    };


    const getType = async () => {
        try {
            const campaignType: any = await apiCall.get('/campaign/get-campaign-type')
            if (campaignType.success) {
                setCampaignType(campaignType.data || [])
            }
        } catch (error) {
            console.log('error: ', error);
        }
    }
    const getAction = async () => {
        try {
            const campaignType: any = await apiCall.get('/campaign/get-campaign-action')
            if (campaignType.success) {
                setCampaignActions(campaignType.data || [])
            }
        } catch (error) {
            console.log('error: ', error);
        }
    }




    useEffect(() => {
        setSelectedSubCategory('')
        if (selectedCategory) {
            const filtered = campaignActions.filter((action: any) => action.campaignTypeName === selectedCategory);
            setFilteredActions(filtered);
        } else {
            setFilteredActions(campaignActions);
        }
    }, [selectedCategory, campaignActions]);

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Filter and Search Bar */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {user?.role === 'admin' && (
                    <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 mb-6">

                        {/* Input + Dropdowns */}
                        <div className="flex flex-col md:flex-row flex-grow items-start md:items-center gap-4">
                            {/* Input */}
                            <input
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                type="text"
                                placeholder="Search..."
                                className="border border-gray-300 rounded-md px-4 py-2 w-full md:w-60"
                            />

                            {/* Dropdown 1 */}
                            <select className="border border-gray-300 rounded-md px-4 py-2 w-full md:w-40"
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                value={selectedCategory || ""}
                            >
                                <option value="">Select Category</option>
                                {campaignType?.map((el: any) => (
                                    <option key={el._id} value={el.value}>
                                        {el.label}
                                    </option>
                                ))}
                            </select>
                            <select className="border border-gray-300 rounded-md px-4 py-2 w-full md:w-40"
                                onChange={(e) => setSelectedSubCategory(e.target.value)}
                                value={selectedSubCategory || ""}
                            >
                                <option value="">Select Subcategory</option>
                                {filteredActions?.map((el: any) => (
                                    <option key={el._id} value={el.value}>
                                        {el.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Button */}
                        {/* <button
                            className="px-4 py-2 bg-blue-600 text-white rounded-full flex items-center whitespace-nowrap"
                            onClick={() => navigate('/template-details')}
                        >
                            <Plus size={16} className="mr-2" /> New Template
                        </button> */}
                    </div>
                )}



                {/* Templates Grid */}
                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                    </div>
                ) : templates.length === 0 ? (
                    <div className="bg-white rounded-lg shadow p-6 text-center">
                        <p className="text-gray-500">No templates found. Try another search or category.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {templates.map(template => (
                            <div
                                key={template._id}
                                className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow duration-300"
                            >
                                <div className="relative h-48 bg-gray-200">
                                    {template.previewImage ? (
                                        <div className="w-full h-full overflow-hidden">
                                            <img
                                                src={template.previewImage}
                                                alt={template.templateName}
                                                className="w-full h-full object-cover transform scale-[0.85] hover:scale-100 transition-transform duration-300 ease-in-out"
                                                onClick={() => handleShowPreview(template)} // Click to open preview
                                            />
                                        </div>
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-500">
                                            No Preview
                                        </div>
                                    )}
                                    <div className="absolute top-2 right-2">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${template.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                            {template.status}
                                        </span>
                                    </div>
                                </div>
                                <div className="p-4">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="text-lg font-medium text-gray-900 truncate">{template.templateName}</h3>
                                        <div className="flex items-center text-xs text-gray-500">
                                            <Tag size={12} className="mr-1" />
                                            {template.subCategory}
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center mt-4">
                                        <span className="text-sm text-gray-500">
                                            {template.createdAt ? new Date(template.createdAt).toLocaleDateString() : 'No date'}
                                        </span>
                                        {user?.role === 'admin' ? (
                                            <button
                                                className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                                onClick={() => handleEditTemplate(template._id)}
                                            >
                                                Edit <ArrowRight size={16} className="ml-1" />
                                            </button>
                                        ) : (
                                            <button
                                                className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                                                onClick={() => handleUse(template._id)}
                                            >
                                                Use <ArrowRight size={16} className="ml-1" />
                                            </button>
                                        )}

                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Modal for larger preview */}
            {selectedTemplate && (
                <div className="fixed inset-0 flex items-center justify-center z-[2147483647] p-4">
                    {/* Blurred backdrop */}
                    <div
                        className="fixed inset-0"
                        style={{
                            backdropFilter: 'blur(4px)',
                            WebkitBackdropFilter: 'blur(4px)',
                            backgroundColor: 'rgba(0, 0, 0, 0.3)'
                        }}
                    ></div>

                    {/* Modal content */}
                    <div className="relative z-[2147483647] bg-white rounded-lg shadow-lg w-[90vw] max-w-3xl h-[80vh] flex flex-col">
                        <div className="p-4 border-b flex justify-between items-center">
                            <h3 className="text-lg font-medium">{selectedTemplate.templateName}</h3>
                            <button
                                className="text-gray-500 hover:text-gray-700 rounded-full p-1"
                                onClick={closePreview}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        {/* Image container with rounded corners */}
                        <div className="overflow-auto p-4 flex-grow flex items-center justify-center rounded-lg bg-gray-50 m-4">
                            {selectedTemplate.previewImage ? (
                                <img
                                    src={selectedTemplate.previewImage}
                                    alt={selectedTemplate.templateName}
                                    className="max-w-full max-h-full object-contain rounded-lg"
                                />
                            ) : (
                                <div className="text-gray-500">No preview available</div>
                            )}
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default TemplateTable;
