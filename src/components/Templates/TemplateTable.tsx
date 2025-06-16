import React, { useState, useEffect } from 'react';
import { ArrowRight, Tag } from 'lucide-react';
import apiCall from '../../utils/apiInterceptor';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import TemplatePreviewLayout from './Preview/PreviewLayOut';



const TemplateTable: React.FC = () => {
    const [templates, setTemplates] = useState<any>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const location = useLocation();
    const campaignId = location.state?.campaignId;
    // const [searchTerm, setSearchTerm] = useState<string>('');
    // const [categoryFilter, setCategoryFilter] = useState<string>('All');
    const [selectedTemplate, setSelectedTemplate] = useState<any | null>(null);
    const navigate = useNavigate();
    const user = useSelector((state: RootState) => state.user.user);
    const { category, subCategory } = useParams();
    const [campaignType, setCampaignType] = useState<any>([])
    const [campaignActions, setCampaignActions] = useState<any>([])
    const [selectedCategory, setSelectedCategory] = useState<any>('')
    const [selectedSubCategory, setSelectedSubCategory] = useState<any>('')
    const [filteredActions, setFilteredActions] = useState<any>([]);
    const [searchTerm, setSearchTerm] = useState<any>('')
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);
    const [selectedIndustry, setSelectedIndustry] = useState<string>('');
    const [selectedGoal, setSelectedGoal] = useState<string>('');


    const goals = [
        { display: "Stop cart abandonment", value: "stop-cart-abandonment" },
        { display: "Grow average order value", value: "grow-average-order-value" },
        { display: "Collect feedback", value: "collect-feedback" },
        { display: "Guide your visitors", value: "guide-your-visitors" },
        { display: "Boost conversions", value: "boost-conversions" },
        { display: "Increase sales", value: "increase-sales" }
    ];

    const industries = [
        { display: "E-commerce", value: "ecommerce" },
        { display: "Healthcare", value: "healthcare" },
        { display: "Education", value: "education" },
        { display: "Real Estate", value: "real-estate" },
        { display: "Finance", value: "finance" },
        { display: "Travel & Hospitality", value: "travel-hospitality" },
        { display: "Fitness & Wellness", value: "fitness-wellness" },
        { display: "Food & Beverage", value: "food-beverage" },
        { display: "Marketing & Advertising", value: "marketing-advertising" }
    ];



    // const categories = ['All', 'Onsite Action', 'Email', 'Landing Page', 'Popup'];

    useEffect(() => {
        getType()
        getAction()

    }, [])


    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 1500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const depArray = [selectedCategory, selectedSubCategory, debouncedSearchTerm, selectedGoal, selectedIndustry]
    useEffect(() => {
        fetchTemplates();
    }, depArray);

    useEffect(() => {
        if (category) {
            setSelectedCategory(category);
        }
        if (subCategory) {
            setSelectedSubCategory(subCategory);
        }
    }, [category, subCategory]);





    const fetchTemplates = async () => {
        setTimeout(async () => {
            try {
                setLoading(true);

                const queryParams: string[] = [];

                if (selectedCategory) queryParams.push(`category=${selectedCategory}`);
                if (selectedSubCategory) queryParams.push(`subCategory=${selectedSubCategory}`);
                if (debouncedSearchTerm) queryParams.push(`name=${debouncedSearchTerm}`);
                if (selectedIndustry) queryParams.push(`industry=${selectedIndustry}`);
                if (selectedGoal) queryParams.push(`goal=${selectedGoal}`);

                const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
                const endpoint = `templates/get-templates${queryString}`;

                const response: any = await apiCall.get(endpoint);

                if (response.success) {
                    setTemplates(response.data);
                }
            } catch (error) {
                console.error('Failed to fetch templates:', error);
            } finally {
                setLoading(false);
            }
        }, 100);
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

    const handleShowPreview = (template: any) => {
        template['campaignId'] = campaignId
        setSelectedTemplate(template);
    };

    // const closePreview = () => {
    //     setSelectedTemplate(null);
    // };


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
        setSelectedSubCategory('');

        const getUniqueActions = (actions: any[]) => {
            const seen = new Set();
            return actions.filter(action => {
                if (seen.has(action.value)) return false;
                seen.add(action.value);
                return true;
            });
        };

        if (selectedCategory) {
            const filtered = campaignActions.filter(
                (action: any) => action.campaignTypeName === selectedCategory
            );
            setFilteredActions(getUniqueActions(filtered));
        } else {
            setFilteredActions(getUniqueActions(campaignActions));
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
                            {/* Industry Dropdown */}
                            <select
                                className="border border-gray-300 rounded-md px-4 py-2 w-full md:w-40"
                                value={selectedIndustry}
                                onChange={(e) => setSelectedIndustry(e.target.value)}
                            >
                                <option value="">Select Industry</option>
                                {industries.map((ind) => (
                                    <option key={ind.value} value={ind.value}>
                                        {ind.display}
                                    </option>
                                ))}
                            </select>

                            {/* Goal Dropdown */}
                            <select
                                className="border border-gray-300 rounded-md px-4 py-2 w-full md:w-40"
                                value={selectedGoal}
                                onChange={(e) => setSelectedGoal(e.target.value)}
                            >
                                <option value="">Select Goal</option>
                                {goals.map((goal) => (
                                    <option key={goal.value} value={goal.value}>
                                        {goal.display}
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
                        {templates.map((template: any) => (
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
                <TemplatePreviewLayout
                    selectedTemplate={selectedTemplate}
                    setSelectedTemplate={setSelectedTemplate}
                    campaignId={campaignId}
                />
            )}

        </div>
    );
};

export default TemplateTable;
