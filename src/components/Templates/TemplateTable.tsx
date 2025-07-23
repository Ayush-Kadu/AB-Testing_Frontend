import React, { useState, useEffect } from 'react';
import { ArrowRight, Tag, Target, Building, Mail, FileText, RotateCcw, Trash2, Plus } from 'lucide-react';
import apiCall from '../../utils/apiInterceptor';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import TemplatePreviewLayout from './Preview/PreviewLayOut';
import { Typography, Box, TextField, Button, Select, MenuItem, InputLabel, FormControl, Checkbox, ListItemText, OutlinedInput } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { toast, ToastContainer } from 'react-toastify';
import { useTheme } from '../../context/ThemeContext';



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

    const handleOpenBuilder = (templateId: string) => {
        navigate('/template-builder', { state: { templateId } });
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

    const { theme } = useTheme();

    const getThemeStyles = (theme: string) => ({
        bg: theme === "dark" ? "#101828" : "#fff",
        color: theme === "dark" ? "#fff" : "#000",
        border: theme === "dark" ? "#fff" : "#000",
        inputBorder: theme === "dark" ? "#fff" : "#000",
        tableBorder: theme === "dark" ? "#333" : undefined,
        hoverBg: theme === "dark" ? "#222" : "#f5f5f5",
        subText: theme === "dark" ? "#9ca3af" : "#6b7280",
        icon: theme === "dark" ? "#9ca3af" : "#6b7280",
        tagBg: theme === "dark" ? "#2b2b2b" : "#eff6ff", // soft blue/gray bg
        tagText: theme === "dark" ? "#90cdf4" : "#1d4ed8", // light blue/dark blue

        // button colors
        greenText: theme === "dark" ? "#4ade80" : "#047857",
        greenBg: theme === "dark" ? "#14532d" : "#d1fae5",

        blueText: theme === "dark" ? "#60a5fa" : "#4160b6ff",
        blueBg: theme === "dark" ? "#1e40af" : "#dbeafe",

        redText: theme === "dark" ? "#f87171" : "#b91c1c",
        redBg: theme === "dark" ? "#7f1d1d" : "#fee2e2",
    });
    const themeStyles = getThemeStyles(theme);

    return (
        <>
            <ToastContainer position="top-right" autoClose={3000} />
            <div className="min-h-screen">
                {/* Header with Create Button */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    
                    {user?.role === 'template_manager' ? (
                        <div className="flex justify-between items-center mb-6">
                            <h1 className="text-2xl font-bold text-gray-900">Templates</h1>
                            <button
                                onClick={() => navigate('/template-builder')}
                                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                            >
                                <ArrowRight size={16} className="mr-2" />
                                Template Builder
                            </button>
                        </div>
                    ) : <></>}

                    {/* Filter and Search Bar */}
                    {(user?.role === 'admin' || user?.role === 'template_manager') && (

                        <Box
                            display="flex"
                            flexWrap="nowrap"
                            overflow="auto" // hides scrollbar
                            height={64}
                            mb={3}
                            alignItems="center"
                            gap={1}
                        >
                            {/* Search Input */}
                            <TextField
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search..."
                                variant="outlined"
                                size="small"
                                sx={{
                                    minWidth: 200,
                                    width: { md: 240 },
                                    backgroundColor: themeStyles.bg,
                                    color: themeStyles.color,
                                    '& .MuiOutlinedInput-root': {
                                        color: themeStyles.color,
                                        '& fieldset': {
                                            borderColor: themeStyles.inputBorder,
                                        },
                                    },
                                }}
                            />

                            {/* Category Select */}
                            <FormControl sx={{ minWidth: 150, width: 'auto' }}>
                                <Select
                                    value={selectedCategory || ""}
                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                    displayEmpty
                                    input={
                                        <OutlinedInput
                                            placeholder="Select Category"
                                            sx={{
                                                height: 40,
                                                backgroundColor: themeStyles.bg,
                                                color: themeStyles.color,
                                                borderRadius: "6px",
                                                border: `1px solid ${themeStyles.inputBorder}`,
                                                fontSize: 16,
                                                padding: "0 14px",
                                            }}
                                        />
                                    }
                                    MenuProps={{
                                        PaperProps: {
                                            sx: {
                                                backgroundColor: themeStyles.bg,
                                                color: themeStyles.color,
                                            },
                                        },
                                    }}
                                >
                                    <MenuItem value="" sx={{ color: themeStyles.color }}>
                                        Select Category
                                    </MenuItem>
                                    {campaignType?.map((el: any) => (
                                        <MenuItem key={el._id} value={el.value} sx={{ color: themeStyles.color }}>
                                            {el.label}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            {/* Subcategory Select */}
                            <FormControl sx={{ minWidth: 150, width: 160 }}>
                                <Select
                                    value={selectedSubCategory || ""}
                                    onChange={(e) => setSelectedSubCategory(e.target.value)}
                                    displayEmpty
                                    input={
                                        <OutlinedInput
                                            placeholder="Select Subcategory"
                                            sx={{
                                                height: 40,
                                                backgroundColor: themeStyles.bg,
                                                color: themeStyles.color,
                                                borderRadius: "6px",
                                                border: `1px solid ${themeStyles.inputBorder}`,
                                                fontSize: 16,
                                                padding: "0 14px",
                                            }}
                                        />
                                    }
                                    MenuProps={{
                                        PaperProps: {
                                            sx: {
                                                backgroundColor: themeStyles.bg,
                                                color: themeStyles.color,
                                            },
                                        },
                                    }}
                                >
                                    <MenuItem value="">
                                        Select Subcategory
                                    </MenuItem>
                                    {filteredActions?.map((el: any) => (
                                        <MenuItem key={el._id} value={el.value}>
                                            {el.label}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            {/* Industry MultiSelect */}
                            <FormControl sx={{ minWidth: 150, width: 180 }}>
                                <Select
                                    multiple
                                    value={selectedIndustries}
                                    onChange={(e) =>
                                        setSelectedIndustries(
                                            typeof e.target.value === "string" ? e.target.value.split(",") : e.target.value
                                        )
                                    }
                                    displayEmpty
                                    input={
                                        <OutlinedInput
                                            placeholder="Select Industry"
                                            sx={{
                                                height: 40,
                                                backgroundColor: themeStyles.bg,
                                                color: themeStyles.color,
                                                borderRadius: "6px",
                                                border: `1px solid ${themeStyles.inputBorder}`,
                                                fontSize: 16,
                                                padding: "0 14px",
                                            }}
                                        />
                                    }
                                    renderValue={(selected) => {
                                        if (selected.length === 0) return "Select Industry";
                                        const displayItems = selected
                                            .slice(0, 1)
                                            .map((val) => industries.find((i) => i.value === val)?.display || val);
                                        const extraCount = selected.length - 1;
                                        return `${displayItems.join(", ")}${extraCount > 0 ? ` +${extraCount}` : ""}`;
                                    }}
                                    MenuProps={{
                                        PaperProps: {
                                            style: {
                                                backgroundColor: themeStyles.bg,
                                                color: themeStyles.color, maxHeight: 300, width: 240
                                            },
                                        },
                                    }}
                                >
                                    {industries.map((ind) => (
                                        <MenuItem key={ind.value} value={ind.value}>
                                            <Checkbox sx={{ color: themeStyles.color }} checked={selectedIndustries.includes(ind.value)} />
                                            <ListItemText primary={ind.display} />
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            {/* Goal MultiSelect */}
                            <FormControl sx={{ minWidth: 150, width: 180 }}>
                                <Select
                                    multiple
                                    value={selectedGoals}
                                    onChange={(e) =>
                                        setSelectedGoals(
                                            typeof e.target.value === "string" ? e.target.value.split(",") : e.target.value
                                        )
                                    }
                                    displayEmpty
                                    input={
                                        <OutlinedInput
                                            placeholder="Select Goal"
                                            sx={{
                                                height: 40,
                                                backgroundColor: themeStyles.bg,
                                                color: themeStyles.color,
                                                borderRadius: "6px",
                                                border: `1px solid ${themeStyles.inputBorder}`,
                                                fontSize: 16,
                                                padding: "0 14px",
                                            }}
                                        />
                                    }
                                    renderValue={(selected) => {
                                        if (selected.length === 0) return "Select Goal";
                                        const displayItems = selected
                                            .slice(0, 1)
                                            .map((val) => goals.find((i) => i.value === val)?.display || val);
                                        const extraCount = selected.length - 1;
                                        return `${displayItems.join(", ")}${extraCount > 0 ? ` +${extraCount}` : ""}`;
                                    }}
                                    MenuProps={{
                                        PaperProps: {
                                            style: {
                                                backgroundColor: themeStyles.bg,
                                                color: themeStyles.color, maxHeight: 300, width: 240
                                            },
                                        },
                                    }}
                                >
                                    {goals.map((goal) => (
                                        <MenuItem key={goal.value} value={goal.value}>
                                            <Checkbox sx={{ color: themeStyles.color }} checked={selectedGoals.includes(goal.value)} />
                                            <ListItemText primary={goal.display} />
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            {/* Reset Button */}
                            <Button
                                variant="outlined"
                                color="error"
                                onClick={handleResetFilters}
                                startIcon={<RotateCcw size={16} />}
                                sx={{
                                    minWidth: 120,
                                    fontWeight: 500,
                                    borderRadius: "6px",
                                    boxShadow: 1,
                                    transition: "all 0.2s",
                                    backgroundColor: theme === "dark" ? "#2c2c2c" : "#fdecea",
                                    color: theme === "dark" ? "#f8d7da" : "#f70505ff",
                                    borderColor: "#f5c6cb",
                                    "&:hover": {
                                        backgroundColor: theme === "dark" ? "#3a3a3a" : "#f9d5d5",
                                        boxShadow: 2,
                                    },
                                }}
                            >
                                Reset
                            </Button>
                        </Box>

                    )}

                    {/* Templates Grid */}
                    {loading ? (
                        <div className="flex justify-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                    ) : templates.length === 0 ? (
                        <div className=" rounded-lg shadow p-6 text-center" style={themeStyles}>
                            <p>No templates found. Try another search or category.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {templates.map((template: any) => (
                                <div
                                    key={template._id}
                                    className="bg-white rounded-lg shadow overflow-hidden hover:shadow-lg transition-shadow duration-300 border"
                                    style={{
                                        borderColor: themeStyles.inputBorder, // or themeStyles.border if you use that key
                                        backgroundColor: themeStyles.bg,
                                        color: themeStyles.color,
                                    }}
                                >

                                    <div
                                        className="relative h-48"
                                        style={{
                                            backgroundColor: themeStyles.bg,
                                            color: themeStyles.color,
                                        }}
                                    >
                                        {template.previewImage ? (
                                            <div className="w-full h-full overflow-hidden">
                                                <img style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(0.85)', transition: 'transform 0.3s ease-in-out' }}
                                                    src={template.previewImage}
                                                    alt={template.templateName}
                                                    className="w-full h-full object-cover transform scale-[0.85] hover:scale-100 transition-transform duration-300 ease-in-out cursor-pointer"
                                                    onClick={() => handleShowPreview(template)}
                                                />
                                            </div>
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center" style={{ color: themeStyles.color }}>
                                                No Preview
                                            </div>
                                        )}

                                        <div className="absolute top-2 right-2">
                                            <span
                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${template.status === 'published'
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-yellow-100 text-yellow-800'
                                                    }`}
                                            >
                                                {template.status}
                                            </span>
                                        </div>
                                    </div>

                                    <div
                                        className="p-4 border rounded-md"
                                        style={{
                                            backgroundColor: themeStyles.bg,
                                            color: themeStyles.color,
                                        }}
                                    >
                                        {/* Template Name */}
                                        <div className="flex justify-between items-start mb-2">
                                            <h3
                                                className="text-lg font-medium text-gray-900 line-clamp-2 leading-tight"
                                                style={{ color: themeStyles.color }}
                                            >
                                                {template.templateName}
                                            </h3>
                                            <div
                                                className="flex items-center text-xs text-gray-500 ml-2"
                                                style={{ color: themeStyles.subText }}
                                            >
                                                <Tag size={12} className="mr-1" />
                                                {template.subCategory}
                                            </div>
                                        </div>

                                        {/* Subject (for email templates) */}
                                        {template.subject && (
                                            <div className="flex items-start mb-2">
                                                <Mail
                                                    size={14}
                                                    className="text-gray-400 mr-2 mt-0.5 flex-shrink-0"
                                                    style={{ color: themeStyles.icon }}
                                                />
                                                <span
                                                    className="text-sm text-gray-600 line-clamp-1"
                                                    style={{ color: themeStyles.subText }}
                                                >
                                                    {truncateText(template.subject, 50)}
                                                </span>
                                            </div>
                                        )}

                                        {/* Description */}
                                        {template.description && (
                                            <div className="flex items-start mb-2">
                                                <FileText
                                                    size={14}
                                                    className="text-gray-400 mr-2 mt-0.5 flex-shrink-0"
                                                    style={{ color: themeStyles.icon }}
                                                />
                                                <span
                                                    className="text-sm text-gray-600 line-clamp-2"
                                                    style={{ color: themeStyles.subText }}
                                                >
                                                    {truncateText(template.description, 80)}
                                                </span>
                                            </div>
                                        )}

                                        {/* Goal and Industry */}
                                        <div className="flex flex-wrap gap-2 mb-3">
                                            {template.goal && (
                                                <div
                                                    className="flex items-center px-2 py-1 rounded-md text-xs"
                                                    style={{
                                                        backgroundColor: themeStyles.tagBg || '#eff6ff', // fallback to blue-50
                                                        color: themeStyles.tagText || '#1d4ed8', // fallback to blue-700
                                                    }}
                                                >
                                                    <Target
                                                        size={12}
                                                        className="mr-1"
                                                        style={{ color: themeStyles.tagText || '#1d4ed8' }}
                                                    />
                                                    {getDisplayValue(template.goal, goals)}
                                                </div>
                                            )}

                                            {/* 
                                        {template.industry && (
                                        <div className="flex items-center bg-purple-50 text-purple-700 px-2 py-1 rounded-md text-xs">
                                            <Building size={12} className="mr-1" />
                                            {getDisplayValue(template.industry, industries)}
                                        </div>
                                        )} 
                                        */}
                                        </div>

                                        {/* Footer with date and action */}
                                        <div
                                            className="flex justify-between items-center mt-4 pt-3 border-t"
                                            style={{ borderColor: themeStyles.inputBorder }}
                                        >
                                            <span
                                                className="text-sm"
                                                style={{ color: themeStyles.subText }}
                                            >
                                                {template.createdAt ? new Date(template.createdAt).toLocaleDateString() : "No date"}
                                            </span>

                                            {user?.role === "template_manager" ? (
                                                <>
                                                    <button
                                                        className="inline-flex items-center px-3 py-1 rounded-md font-medium text-sm leading-4"
                                                        style={{
                                                            color: themeStyles.greenText,
                                                            backgroundColor: themeStyles.greenBg,
                                                            border: `1px solid ${themeStyles.greenText}`,
                                                        }}
                                                        onClick={() => handleOpenBuilder(template._id)}
                                                    >
                                                        Builder <ArrowRight size={16} className="ml-1" />
                                                    </button>
                                                    <button
                                                        className="inline-flex items-center px-3 py-1 rounded-md font-medium text-sm leading-4"
                                                        style={{
                                                            color: themeStyles.blueText,
                                                            backgroundColor: themeStyles.blueBg,
                                                            border: `1px solid ${themeStyles.blueText}`,
                                                            marginLeft: 8,
                                                        }}
                                                        onClick={() => handleEditTemplate(template._id)}
                                                    >
                                                        Edit <ArrowRight size={16} className="ml-1" />
                                                    </button>
                                                    <button
                                                        className="inline-flex items-center px-3 py-1 rounded-md font-medium text-sm leading-4"
                                                        style={{
                                                            color: themeStyles.redText,
                                                            backgroundColor: themeStyles.redBg,
                                                            border: `1px solid ${themeStyles.redText}`,
                                                            marginLeft: 8,
                                                        }}
                                                        onClick={() =>
                                                            handleDeleteTemplate(template._id, template.templateName, template.status)
                                                        }
                                                    >
                                                        Delete <Trash2 size={16} className="ml-1" />
                                                    </button>
                                                </>
                                            ) : user?.role === "admin" ? (
                                                <button
                                                    className="inline-flex items-center px-3 py-1 rounded-md font-medium text-sm leading-4"
                                                    style={{
                                                        color: themeStyles.blueText,
                                                        backgroundColor: themeStyles.blueBg,
                                                        border: `1px solid ${themeStyles.blueText}`,
                                                    }}
                                                    onClick={() => handleEditTemplate(template._id)}
                                                >
                                                    Edit <ArrowRight size={16} className="ml-1" />
                                                </button>
                                            ) : (
                                                <button
                                                    className="inline-flex items-center px-3 py-1 rounded-md font-medium text-sm leading-4"
                                                    style={{
                                                        color: themeStyles.greenText,
                                                        backgroundColor: themeStyles.greenBg,
                                                        border: `1px solid ${themeStyles.greenText}`,
                                                    }}
                                                    onClick={() => handleUse(template._id)}
                                                >
                                                    Use <ArrowRight size={16} className="ml-1" />
                                                </button>
                                            )}
                                        </div>

                                    </div>


                                    <div className="mt-6 ml-2 mr-2">
                                        <Typography
                                            variant="subtitle1"
                                            style={{ fontWeight: 'bold', marginBottom: 8, color: themeStyles.color }}
                                        >
                                            Tracking Parameters:
                                        </Typography>

                                        <div
                                            style={{
                                                fontSize: 14,
                                                backgroundColor: themeStyles.bg,
                                                padding: 16,
                                                borderRadius: 8,
                                                boxShadow: themeStyles.color,  // you can define this in themeStyles
                                                color: themeStyles.color,
                                                lineHeight: 1.5,
                                                borderTop: `1px solid ${themeStyles.inputBorder || '#ccc'}`,
                                                margin: '16px 0',
                                            }}
                                        >
                                            {/* Email-specific metrics */}
                                            {template.subCategory === 'Email' && (
                                                <p style={{ color: themeStyles.color, fontWeight: 'normal', lineHeight: 1.5 }}>
                                                    <span style={{ fontWeight: '600' }}>Emails Sent</span>,{' '}
                                                    <span style={{ fontWeight: '600' }}>Delivery Rate</span>,{' '}
                                                    <span style={{ fontWeight: '600' }}>Open Rate</span>,{' '}
                                                    <span style={{ fontWeight: '600' }}>Click Rate</span>,{' '}
                                                    <span style={{ fontWeight: '600' }}>Reply Rate</span>,{' '}
                                                    <span style={{ fontWeight: '600' }}>Bounce Rate</span>
                                                </p>
                                            )}

                                            {/* SMS-specific metrics */}
                                            {template.subCategory === 'SMS' && (
                                                <p style={{ color: themeStyles.color, fontWeight: 'normal', lineHeight: 1.5 }}>
                                                    <span style={{ fontWeight: '600' }}>SMS Sent</span>,{' '}
                                                    <span style={{ fontWeight: '600' }}>Delivery Rate</span>,{' '}
                                                    <span style={{ fontWeight: '600' }}>Click Rate</span>,{' '}
                                                    <span style={{ fontWeight: '600' }}>Reply Rate</span>
                                                </p>
                                            )}

                                            {/* Onsite Action metrics */}
                                            {(template.subCategory === 'Light Box Popup' ||
                                                template.subCategory === 'Full Screen Welcome Mat' ||
                                                template.subCategory === 'Content Unlock' ||
                                                template.subCategory === 'Side Bar' ||
                                                template.subCategory === 'Side In scroll Bar' ||
                                                template.subCategory === 'Floating Bar' ||
                                                template.subCategory === 'Inline Form' ||
                                                template.subCategory === 'CowntDown Timer') && (
                                                    <p style={{ color: themeStyles.color, fontWeight: 'normal', lineHeight: 1.5 }}>
                                                        <span style={{ fontWeight: '600' }}>Total Appearances</span>,{' '}
                                                        <span style={{ fontWeight: '600' }}>Button Clicks</span>,{' '}
                                                        <span style={{ fontWeight: '600' }}>Campaign Closes</span>,{' '}
                                                        <span style={{ fontWeight: '600' }}>Conversion Rate</span>,{' '}
                                                        <span style={{ fontWeight: '600' }}>Engagement Time</span>,{' '}
                                                        <span style={{ fontWeight: '600' }}>Scroll Depth</span>
                                                    </p>
                                                )}

                                            {/* Default metrics */}
                                            {(!template.subCategory ||
                                                (template.subCategory !== 'Email' &&
                                                    template.subCategory !== 'SMS' &&
                                                    template.subCategory !== 'Light Box Popup' &&
                                                    template.subCategory !== 'Full Screen Welcome Mat' &&
                                                    template.subCategory !== 'Content Unlock' &&
                                                    template.subCategory !== 'Side Bar' &&
                                                    template.subCategory !== 'Side In scroll Bar' &&
                                                    template.subCategory !== 'Floating Bar' &&
                                                    template.subCategory !== 'Inline Form' &&
                                                    template.subCategory !== 'CowntDown Timer')) && (
                                                    <p style={{ color: themeStyles.color, fontWeight: 'normal', lineHeight: 1.5 }}>
                                                        <span style={{ fontWeight: '600' }}>Total Appearances</span>,{' '}
                                                        <span style={{ fontWeight: '600' }}>Button Clicks</span>,{' '}
                                                        <span style={{ fontWeight: '600' }}>Campaign Closes</span>,{' '}
                                                        <span style={{ fontWeight: '600' }}>Conversion Rate</span>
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
            </div >
        </>
    );
};

export default TemplateTable;