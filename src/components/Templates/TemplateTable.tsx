import React, { useState, useEffect } from 'react';
import { ArrowRight, Tag, Target, Building, Mail, FileText, RotateCcw, Trash2, Plus } from 'lucide-react';
import apiCall from '../../utils/apiInterceptor';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import TemplatePreviewLayout from './Preview/PreviewLayOut';
import { Typography, Select, MenuItem, InputLabel, FormControl, Checkbox, ListItemText, OutlinedInput } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { toast, ToastContainer } from 'react-toastify';

const TemplateTable: React.FC = () => {
    const [templates, setTemplates] = useState<any>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const location = useLocation();
    const campaignId = location.state?.campaignId;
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
    const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);
    const [selectedGoals, setSelectedGoals] = useState<string[]>([]);

    // Add reset function
    const handleResetFilters = () => {
        setSearchTerm('');
        setSelectedCategory('');
        setSelectedSubCategory('');
        setSelectedIndustries([]);
        setSelectedGoals([]);
    };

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

    const depArray = [selectedCategory, selectedSubCategory, debouncedSearchTerm, selectedGoals, selectedIndustries];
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
                if (selectedIndustries.length > 0) queryParams.push(`industry=${selectedIndustries.join(',')}`);
                if (selectedGoals.length > 0) queryParams.push(`goal=${selectedGoals.join(',')}`);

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

    const handleEditTemplate = (templateId: string) => {
        navigate('/template-details/' + templateId);
    };

      const handleDeleteTemplate = async (templateId: string, templateName: string, templateStatus: string) => {
    // Check if template is published and user is template manager
    if (templateStatus === 'published' && user?.role === 'template_manager') {
      toast.error('Cannot delete published templates. Only draft templates can be deleted.');
      return;
    }

    if (window.confirm(`Are you sure you want to delete "${templateName}"?`)) {
      try {
        const response: any = await apiCall.delete(`/templates/delete-template/${templateId}`);
        if (response.success) {
          toast.success('Template deleted successfully');
          // Refresh the templates list
          fetchTemplates();
        } else {
          toast.error('Failed to delete template');
        }
      } catch (error) {
        console.error('Error deleting template:', error);
        toast.error('Error deleting template');
      }
    }
  };

    const handleShowPreview = (template: any) => {
        template['campaignId'] = campaignId
        setSelectedTemplate(template);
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

    // Helper function to get display value for goal and industry
    const getDisplayValue = (value: string | string[], options: any[]) => {
        if (Array.isArray(value)) {
            return value.map(val => {
                const option = options.find(opt => opt.value === val);
                return option ? option.display : val;
            }).join(', ');
        } else {
            const option = options.find(opt => opt.value === value);
            return option ? option.display : value;
        }
    };

    // Helper function to truncate text
    const truncateText = (text: string, maxLength: number) => {
        if (!text) return '';
        return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
    };

    return (
        <>
            <ToastContainer position="top-right" autoClose={3000} />
            <div className="min-h-screen bg-gray-100">
            {/* Header with Create Button */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {user?.role === 'template_manager' ? (
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold text-gray-900">Templates</h1>
                        <div className="flex space-x-3">
                                                    <button
                            onClick={() => {
                                console.log('Template Builder button clicked');
                                console.log('Navigating to /template-builder');
                                navigate('/template-builder');
                            }}
                            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                        >
                            <Plus size={16} className="mr-2" />
                            Template Builder
                        </button>
                            <button
                                onClick={() => navigate('/template-details')}
                                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                            >
                                <ArrowRight size={16} className="mr-2" />
                                Create New Template
                            </button>
                        </div>
                    </div>
                ) : user?.role === 'admin' ? (
                    <div className="mb-6">
                        <h1 className="text-2xl font-bold text-gray-900">Templates</h1>
                    </div>
                ) : null}

                {/* Filter and Search Bar */}
                {(user?.role === 'admin' || user?.role === 'template_manager') && (
                    <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 mb-6">
                        <div className="flex flex-col md:flex-row flex-grow items-start md:items-center gap-4">
                            <input
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                type="text"
                                placeholder="Search..."
                                className="border border-gray-300 rounded-md px-4 py-2 w-full md:w-60"
                            />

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

                            <FormControl sx={{ minWidth: 180, mr: 1 }}>
                                <Select
                                    multiple
                                    value={selectedIndustries}
                                    onChange={e => setSelectedIndustries(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
                                    displayEmpty
                                    input={<OutlinedInput sx={{
                                        height: 40,
                                        background: '#fff',
                                        borderRadius: '6px',
                                        border: '1px solid #d1d5db',
                                        fontSize: 16,
                                        padding: '0 14px'
                                    }} />}
                                    MenuProps={{
                                        PaperProps: {
                                            sx: {
                                                borderRadius: '6px',
                                                boxShadow: 'none',
                                                border: '1px solid #d1d5db',
                                            }
                                        }
                                    }}
                                    sx={{
                                        background: '#fff',
                                        borderRadius: '6px',
                                        border: '1px solid #d1d5db',
                                        fontSize: 16,
                                        height: 40,
                                        '.MuiSelect-select': {
                                            padding: '10px 14px'
                                        }
                                    }}
                                    renderValue={(selected) => {
                                        if (selected.length === 0) return "Select Industry";
                                        const maxToShow = 1;
                                        const displayItems = selected
                                            .slice(0, maxToShow)
                                            .map(val => {
                                                const found = industries.find(i => i.value === val);
                                                return found ? found.display : val;
                                            });
                                        const extraCount = selected.length - maxToShow;
                                        const allItems = selected
                                            .map(val => {
                                                const found = industries.find(i => i.value === val);
                                                return found ? found.display : val;
                                            })
                                            .join(', ');
                                        return (
                                            <span title={allItems}>
                                                {displayItems.join(', ')}{extraCount > 0 ? ` +${extraCount}` : ''}
                                            </span>
                                        );
                                    }}
                                >
                                    {industries.map((ind) => (
                                        <MenuItem key={ind.value} value={ind.value}>
                                            <Checkbox checked={selectedIndustries.indexOf(ind.value) > -1} />
                                            <ListItemText primary={ind.display} />
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <FormControl sx={{ minWidth: 180 }}>
                                <Select
                                    multiple
                                    value={selectedGoals}
                                    onChange={e => setSelectedGoals(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
                                    displayEmpty
                                    input={<OutlinedInput sx={{
                                        height: 40,
                                        background: '#fff',
                                        borderRadius: '6px',
                                        border: '1px solid #d1d5db',
                                        fontSize: 16,
                                        padding: '0 14px'
                                    }} />}
                                    MenuProps={{
                                        PaperProps: {
                                            sx: {
                                                borderRadius: '6px',
                                                boxShadow: 'none',
                                                border: '1px solid #d1d5db',
                                            }
                                        }
                                    }}
                                    sx={{
                                        background: '#fff',
                                        borderRadius: '6px',
                                        border: '1px solid #d1d5db',
                                        fontSize: 16,
                                        height: 40,
                                        '.MuiSelect-select': {
                                            padding: '10px 14px'
                                        }
                                    }}
                                    renderValue={(selected) => {
                                        if (selected.length === 0) return "Select Goal";
                                        const maxToShow = 1;
                                        const displayItems = selected
                                            .slice(0, maxToShow)
                                            .map(val => {
                                                const found = goals.find(i => i.value === val);
                                                return found ? found.display : val;
                                            });
                                        const extraCount = selected.length - maxToShow;
                                        const allItems = selected
                                            .map(val => {
                                                const found = goals.find(i => i.value === val);
                                                return found ? found.display : val;
                                            })
                                            .join(', ');
                                        return (
                                            <span title={allItems}>
                                                {displayItems.join(', ')}{extraCount > 0 ? ` +${extraCount}` : ''}
                                            </span>
                                        );
                                    }}
                                >
                                    {goals.map((goal) => (
                                        <MenuItem key={goal.value} value={goal.value}>
                                            <Checkbox checked={selectedGoals.indexOf(goal.value) > -1} />
                                            <ListItemText primary={goal.display} />
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </div>
                        <button
                            onClick={handleResetFilters}
                            className="inline-flex items-center px-4 py-2 border border-red-200 text-sm font-medium rounded-md text-red-700 bg-red-50 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-200 shadow-sm hover:shadow-md"
                            title="Clear all filters"
                        >
                            <RotateCcw size={16} className="mr-2" />
                            Reset
                        </button>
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
                                className="bg-white rounded-lg shadow overflow-hidden hover:shadow-lg transition-shadow duration-300"
                            >
                                <div className="relative h-48 bg-gray-200">
                                    {template.previewImage ? (
                                        <div className="w-full h-full overflow-hidden">
                                            <img
                                                src={template.previewImage}
                                                alt={template.templateName}
                                                className="w-full h-full object-cover transform scale-[0.85] hover:scale-100 transition-transform duration-300 ease-in-out cursor-pointer"
                                                onClick={() => handleShowPreview(template)}
                                            />
                                        </div>
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-500">
                                            No Preview
                                        </div>
                                    )}
                                    <div className="absolute top-2 right-2">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${template.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                            }`}>
                                            {template.status}
                                        </span>
                                    </div>
                                </div>

                                <div className="p-4">
                                    {/* Template Name */}
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="text-lg font-medium text-gray-900 line-clamp-2 leading-tight">
                                            {template.templateName}
                                        </h3>
                                        <div className="flex items-center text-xs text-gray-500 ml-2">
                                            <Tag size={12} className="mr-1" />
                                            {template.subCategory}
                                        </div>
                                    </div>

                                    {/* Subject (for email templates) */}
                                    {template.subject && (
                                        <div className="flex items-start mb-2">
                                            <Mail size={14} className="text-gray-400 mr-2 mt-0.5 flex-shrink-0" />
                                            <span className="text-sm text-gray-600 line-clamp-1">
                                                {truncateText(template.subject, 50)}
                                            </span>
                                        </div>
                                    )}

                                    {/* Description */}
                                    {template.description && (
                                        <div className="flex items-start mb-2">
                                            <FileText size={14} className="text-gray-400 mr-2 mt-0.5 flex-shrink-0" />
                                            <span className="text-sm text-gray-600 line-clamp-2">
                                                {truncateText(template.description, 80)}
                                            </span>
                                        </div>
                                    )}

                                    {/* Goal and Industry */}
                                    <div className="flex flex-wrap gap-2 mb-3">
                                        {template.goal && (
                                            <div className="flex items-center bg-blue-50 text-blue-700 px-2 py-1 rounded-md text-xs">
                                                <Target size={12} className="mr-1" />
                                                {getDisplayValue(template.goal, goals)}
                                            </div>
                                        )}
                                        {/* {template.industry && (
                                            <div className="flex items-center bg-purple-50 text-purple-700 px-2 py-1 rounded-md text-xs">
                                                <Building size={12} className="mr-1" />
                                                {getDisplayValue(template.industry, industries)}
                                            </div>
                                        )} */}
                                    </div>

                                    {/* Footer with date and action */}
                                    <div className="flex justify-between items-center mt-4 pt-3 border-t border-gray-100">
                                        <span className="text-sm text-gray-500">
                                            {template.createdAt ? new Date(template.createdAt).toLocaleDateString() : 'No date'}
                                        </span>
                                        {user?.role === 'template_manager' ? (
                                            <>
                                                <button
                                                    className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                                                    onClick={() => handleEditTemplate(template._id)}
                                                >
                                                    Edit <ArrowRight size={16} className="ml-1" />
                                                </button>
                                                <button
                                                    className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                                                    onClick={() => {
                                                        console.log('Builder button clicked for template:', template._id);
                                                        console.log('Navigating to /template-builder/' + template._id);
                                                        navigate(`/template-builder/${template._id}`);
                                                    }}
                                                >
                                                    Builder <ArrowRight size={16} className="ml-1" />
                                                </button>
                                                <button
                                                    className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                                                    onClick={() => handleDeleteTemplate(template._id, template.templateName, template.status)}
                                                >
                                                    Delete <Trash2 size={16} className="ml-1" />
                                                </button>
                                            </>
                                        ) : user?.role === 'admin' ? (
                                            <button
                                                className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                                                onClick={() => handleEditTemplate(template._id)}
                                            >
                                                Edit <ArrowRight size={16} className="ml-1" />
                                            </button>
                                        ) : (
                                            <button
                                                className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                                                onClick={() => handleUse(template._id)}
                                            >
                                                Use <ArrowRight size={16} className="ml-1" />
                                            </button>
                                        )}
                                    </div>

                                </div>
                                <div className="mt-6 ml-2 mr-2">
                                    <Typography variant="subtitle1" className="font-bold mb-2">
                                        Tracking Parameters:
                                    </Typography>

                                    <div className="text-sm bg-gray-50 p-4 rounded-lg shadow-sm border">
                                        {/* Email-specific metrics */}
                                        {template.subCategory === 'Email' && (
                                            <p className="text-gray-700 leading-relaxed">
                                                <span className="font-medium">Emails Sent</span>, 
                                                <span className="font-medium">Delivery Rate</span>, 
                                                <span className="font-medium">Open Rate</span>, 
                                                <span className="font-medium">Click Rate</span>, 
                                                <span className="font-medium">Reply Rate</span>, 
                                                <span className="font-medium">Bounce Rate</span>
                                            </p>
                                        )}

                                        {/* SMS-specific metrics */}
                                        {template.subCategory === 'SMS' && (
                                            <p className="text-gray-700 leading-relaxed">
                                                <span className="font-medium">SMS Sent</span>, 
                                                <span className="font-medium">Delivery Rate</span>, 
                                                <span className="font-medium">Click Rate</span>, 
                                                <span className="font-medium">Reply Rate</span>
                                            </p>
                                        )}

                                        {/* Onsite Action metrics (Popup, Lightbox, Inline, etc.) */}
                                        {(template.subCategory === 'Light Box Popup' || 
                                          template.subCategory === 'Full Screen Welcome Mat' || 
                                          template.subCategory === 'Content Unlock' || 
                                          template.subCategory === 'Side Bar' || 
                                          template.subCategory === 'Side In scroll Bar' || 
                                          template.subCategory === 'Floating Bar' || 
                                          template.subCategory === 'Inline Form' || 
                                          template.subCategory === 'CowntDown Timer') && (
                                            <p className="text-gray-700 leading-relaxed">
                                                <span className="font-medium">Total Appearances</span>, 
                                                <span className="font-medium">Button Clicks</span>, 
                                                <span className="font-medium">Campaign Closes</span>, 
                                                <span className="font-medium">Conversion Rate</span>, 
                                                <span className="font-medium">Engagement Time</span>, 
                                                <span className="font-medium">Scroll Depth</span>
                                            </p>
                                        )}

                                        {/* Default metrics for unknown types */}
                                        {!template.subCategory || 
                                         (template.subCategory !== 'Email' && 
                                          template.subCategory !== 'SMS' && 
                                          template.subCategory !== 'Light Box Popup' && 
                                          template.subCategory !== 'Full Screen Welcome Mat' && 
                                          template.subCategory !== 'Content Unlock' && 
                                          template.subCategory !== 'Side Bar' && 
                                          template.subCategory !== 'Side In scroll Bar' && 
                                          template.subCategory !== 'Floating Bar' && 
                                          template.subCategory !== 'Inline Form' && 
                                          template.subCategory !== 'CowntDown Timer') && (
                                            <p className="text-gray-700 leading-relaxed">
                                                <span className="font-medium">Total Appearances</span>, 
                                                <span className="font-medium">Button Clicks</span>, 
                                                <span className="font-medium">Campaign Closes</span>, 
                                                <span className="font-medium">Conversion Rate</span>
                                            </p>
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
        </>
    );
};

export default TemplateTable;