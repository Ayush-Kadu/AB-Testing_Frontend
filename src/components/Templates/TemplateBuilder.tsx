import React, { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, MoveUp, MoveDown, Save, Eye, Code, Palette, Type, Image, MousePointer, Monitor, Smartphone } from 'lucide-react';
import { toast } from 'react-toastify';
import apiCall from '../../utils/apiInterceptor';
import { useNavigate, useParams } from 'react-router-dom';
import Select from 'react-select'; // Import react-select
import { ChevronLeft, ChevronRight, X, Maximize2 } from "lucide-react";

interface ElementStyle {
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
    textAlign?: 'left' | 'center' | 'right';
    textDecoration?: string;
}

interface BaseElement {
    id: string;
    type: string;
    style: ElementStyle;
}

interface HeadingElement extends BaseElement {
    type: 'heading';
    content: string;
}

interface TextElement extends BaseElement {
    type: 'text';
    content: string;
}

interface ImageElement extends BaseElement {
    type: 'image';
    src: string;
    alt: string;
}

interface InputElement extends BaseElement {
    type: 'input';
    placeholder: string;
}

interface ButtonElement extends BaseElement {
    type: 'button';
    content: string;
}

interface LinkElement extends BaseElement {
    type: 'link';
    content: string;
}

type Element = HeadingElement | TextElement | ImageElement | InputElement | ButtonElement | LinkElement;

interface TemplateBuilderProps {
    template?: any;
    onSave?: (template: any) => void;
}

const TemplateBuilder: React.FC<TemplateBuilderProps> = ({ template, onSave }) => {
    const { id } = useParams();
    const navigate = useNavigate();

    // Debug logging
    console.log('TemplateBuilder component rendered');
    console.log('Template prop:', template);
    console.log('Template ID from params:', id);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');
    const [mainColor, setMainColor] = useState<string>('#6B21A8');
    const [mainFont, setMainFont] = useState<string>('Arial');
    const [secondaryFont, setSecondaryFont] = useState<string>('Sans-serif');
    const [status, setStatus] = useState<string>('draft');
    const [templateName, setTemplateName] = useState<string>('');
    const [category, setCategory] = useState<string>('');
    const [subCategory, setSubCategory] = useState<string>('');
    const [description, setDescription] = useState<string>('');
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [selectedTeaserImage, setSelectedTeaserImage] = useState<File | null>(null);
    const [teaserPreviewUrl, setTeaserPreviewUrl] = useState<string | null>(null);
    const [showDraftConfirmation, setShowDraftConfirmation] = useState<boolean>(false);
    const [pendingSaveStatus, setPendingSaveStatus] = useState<string>('draft');
    const [selectedGoals, setSelectedGoals] = useState<any[]>([]); // For multi-select goals
    const [selectedIndustries, setSelectedIndustries] = useState<any[]>([]); // For multi-select industries
    const [campaignType, setCampaignType] = useState([]);
    const [campaignActions, setCampaignActions] = useState<any>([]);
    const [filteredActions, setFilteredActions] = useState<any>([]);

    const [leftOpen, setLeftOpen] = useState(true);
    const [rightOpen, setRightOpen] = useState(true);
    const [centerMaximized, setCenterMaximized] = useState(false);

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

    const [elements, setElements] = useState<Element[]>([]);

    const fontSizeOptions = [
        { label: "Extra Small", value: "12px" },
        { label: "Small", value: "14px" },
        { label: "Base", value: "16px" },
        { label: "Large", value: "18px" },
        { label: "Extra Large", value: "20px" },
        { label: "2XL", value: "24px" },
        { label: "3XL", value: "28px" },
        { label: "4XL", value: "32px" }
    ];

    const fontFamilyOptions = [
        { label: "Arial", value: "Arial" },
        { label: "Helvetica", value: "Helvetica" },
        { label: "Times New Roman", value: "Times New Roman" },
        { label: "Georgia", value: "Georgia" },
        { label: "Verdana", value: "Verdana" },
        { label: "Poppins", value: "Poppins" }
    ];

    const fontWeightOptions = [
        { label: "Normal", value: "normal" },
        { label: "Medium", value: "500" },
        { label: "Semi Bold", value: "600" },
        { label: "Bold", value: "bold" },
        { label: "Extra Bold", value: "800" }
    ];

    const getType = async () => {
        try {
            const campaignType: any = await apiCall.get('/campaign/get-campaign-type');
            if (campaignType.success) {
                setCampaignType(campaignType.data || []);
            }
        } catch (error) {
            toast.error('Error fetching campaign types.');
        }
    };

    const getTAction = async () => {
        try {
            const campaignType: any = await apiCall.get('/campaign/get-campaign-action');
            if (campaignType.success) {
                setCampaignActions(campaignType.data || []);
            }
        } catch (error) {
            toast.error('Error fetching campaign actions.');
        }
    };

    useEffect(() => {
        getType();
        getTAction();
    }, []);

    useEffect(() => {
        if (category) {
            const filtered = campaignActions.filter((action: any) => action.campaignTypeName === category);
            setFilteredActions(filtered);
        } else {
            setFilteredActions([]);
        }
    }, [category, campaignActions]);

    // Set default elements only when creating a new template (no template prop)
    useEffect(() => {
        if (!template && elements.length === 0) {
            console.log('TemplateBuilder - Setting default elements for new template');
            const defaultElements: Element[] = [
                {
                    id: 'heading-1',
                    type: 'heading',
                    content: 'Welcome to Our Special Offer!',
                    style: {
                        color: '#FFFFFF',
                        fontSize: '24px',
                        fontFamily: 'Arial',
                        fontWeight: 'bold',
                        textAlign: 'center',
                        marginBottom: '16px'
                    }
                },
                {
                    id: 'subheading-1',
                    type: 'text',
                    content: 'Get amazing deals today with our exclusive discount',
                    style: {
                        color: '#FFFFFF',
                        fontSize: '16px',
                        fontFamily: 'Sans-serif',
                        textAlign: 'center',
                        marginBottom: '24px'
                    }
                },
                {
                    id: 'button-1',
                    type: 'button',
                    content: 'Claim Offer Now',
                    style: {
                        backgroundColor: '#FACC15',
                        color: '#4C1D95',
                        fontSize: '16px',
                        fontFamily: 'Arial',
                        fontWeight: '600',
                        padding: '12px 24px',
                        borderRadius: '25px',
                        border: 'none',
                        cursor: 'pointer',
                        width: '100%',
                        marginBottom: '16px'
                    }
                },
                {
                    id: 'link-1',
                    type: 'link',
                    content: 'No thanks, maybe later',
                    style: {
                        color: '#FFFFFF',
                        fontSize: '14px',
                        fontFamily: 'Sans-serif',
                        textAlign: 'center',
                        cursor: 'pointer',
                        textDecoration: 'underline'
                    }
                }
            ];
            setElements(defaultElements);
        }
    }, [template, elements.length]);

    useEffect(() => {
        console.log('TemplateBuilder - Template prop changed:', template);
        console.log('TemplateBuilder - Template prop type:', typeof template);
        console.log('TemplateBuilder - Template prop keys:', template ? Object.keys(template) : 'null');
        if (template) {
            console.log('TemplateBuilder - Loading template data:', {
                templateName: template.templateName,
                category: template.category,
                subCategory: template.subCategory,
                elements: template.elements,
                elementsLength: template.elements?.length
            });

            setTemplateName(template.templateName || '');
            setCategory(template.category || '');
            setSubCategory(template.subCategory || '');
            setDescription(template.description || '');
            setStatus(template.status || 'draft');
            setMainColor(template.mainColor || '#6B21A8');
            setMainFont(template.mainFont || 'Arial');
            setSecondaryFont(template.secondaryFont || 'Sans-serif');

            // Handle multi-select for goals
            setSelectedGoals(
                template?.goal?.length
                    ? template.goal.map((val: string) => ({
                        value: val,
                        label: goals.find(g => g.value === val)?.display || val
                    }))
                    : []
            );

            // Handle multi-select for industries
            setSelectedIndustries(
                template?.industry?.length
                    ? template.industry.map((val: string) => ({
                        value: val,
                        label: industries.find(i => i.value === val)?.display || val
                    }))
                    : []
            );

            if (template.elements && Array.isArray(template.elements) && template.elements.length > 0) {
                console.log('TemplateBuilder - Setting template elements:', template.elements);
                setElements(template.elements);
            } else {
                // If no elements or empty elements, set empty array instead of default elements
                console.log('TemplateBuilder - No elements found, setting empty array');
                setElements([]);
            }

            if (template.previewImage) {
                setPreviewUrl(template.previewImage);
            }

            if (template.teaserImage) {
                setTeaserPreviewUrl(template.teaserImage);
            }
        }
    }, [template]);

    const moveElement = (id: string, direction: 'up' | 'down') => {
        setElements((prev) => {
            const index = prev.findIndex((el) => el.id === id);
            if (index === -1) return prev;

            const newIndex = direction === 'up' ? index - 1 : index + 1;
            if (newIndex < 0 || newIndex >= prev.length) return prev;

            const newElements = [...prev];
            const [movedItem] = newElements.splice(index, 1);
            newElements.splice(newIndex, 0, movedItem);
            return newElements;
        });
    };

    const selectedElement = elements.find(el => el.id === selectedId);

    const updateElement = (id: string, updates: Partial<Element>) => {
        setElements(elements.map((el: any) =>
            el.id === id ? { ...el, ...updates } : el
        ));
    };

    const addElement = (type: 'heading' | 'text' | 'image' | 'input' | 'button' | 'link') => {
        const newId = `${type}-${Date.now()}`;

        let newElement: Element;

        switch (type) {
            case 'heading':
                newElement = {
                    id: newId,
                    type: 'heading',
                    content: 'New Heading',
                    style: {
                        color: '#FFFFFF',
                        fontSize: '24px',
                        fontFamily: mainFont,
                        fontWeight: 'bold',
                        textAlign: 'center',
                        marginBottom: '16px'
                    }
                };
                break;
            case 'text':
                newElement = {
                    id: newId,
                    type: 'text',
                    content: 'New text paragraph',
                    style: {
                        color: '#FFFFFF',
                        fontSize: '16px',
                        fontFamily: secondaryFont,
                        textAlign: 'center',
                        marginBottom: '16px'
                    }
                };
                break;
            case 'image':
                newElement = {
                    id: newId,
                    type: 'image',
                    src: 'https://via.placeholder.com/400x200',
                    alt: 'placeholder',
                    style: {
                        width: '100%',
                        margin: '16px 0',
                        borderRadius: '8px'
                    }
                };
                break;
            case 'input':
                newElement = {
                    id: newId,
                    type: 'input',
                    placeholder: 'Enter your email...',
                    style: {
                        width: '100%',
                        padding: '12px',
                        borderRadius: '8px',
                        border: '1px solid #ddd',
                        marginBottom: '16px',
                        fontSize: '16px'
                    }
                };
                break;
            case 'button':
                newElement = {
                    id: newId,
                    type: 'button',
                    content: 'Click Me',
                    style: {
                        backgroundColor: '#FACC15',
                        color: '#4C1D95',
                        fontSize: '16px',
                        fontFamily: mainFont,
                        fontWeight: '600',
                        padding: '12px 24px',
                        borderRadius: '25px',
                        border: 'none',
                        cursor: 'pointer',
                        width: '100%',
                        marginBottom: '16px'
                    }
                };
                break;
            case 'link':
                newElement = {
                    id: newId,
                    type: 'link',
                    content: 'Click here',
                    style: {
                        color: '#FFFFFF',
                        fontSize: '14px',
                        fontFamily: secondaryFont,
                        textAlign: 'center',
                        cursor: 'pointer',
                        textDecoration: 'underline'
                    }
                };
                break;
            default:
                throw new Error(`Unsupported element type: ${type}`);
        }

        setElements([...elements, newElement]);
        setSelectedId(newId);
    };

    const removeElement = (id: string) => {
        setElements(elements.filter(el => el.id !== id));
        if (selectedId === id) setSelectedId(null);
    };

    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        console.log('Image upload - File selected:', file);
        if (file) {
            setSelectedImage(file);
            const reader = new FileReader();
            reader.onload = (e) => {
                setPreviewUrl(e.target?.result as string);
                console.log('Image upload - Preview URL set');
            };
            reader.readAsDataURL(file);
        }
    };

    const handleTeaserImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        console.log('Teaser image upload - File selected:', file);
        if (file) {
            setSelectedTeaserImage(file);
            const reader = new FileReader();
            reader.onload = (e) => {
                setTeaserPreviewUrl(e.target?.result as string);
                console.log('Teaser image upload - Preview URL set');
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = async (saveStatus: string = 'draft') => {
        if (saveStatus === 'draft') {
            // Show confirmation modal for drafts
            setPendingSaveStatus(saveStatus);
            setShowDraftConfirmation(true);
            return;
        }

        // For published templates, save directly
        await performSave(saveStatus);
    };

    const performSave = async (saveStatus: string = 'draft') => {
        try {
            if (!templateName.trim()) {
                toast.error('Template name is required');
                return;
            }

            if (selectedGoals.length === 0) {
                toast.error('Please select at least one goal');
                return;
            }

            if (selectedIndustries.length === 0) {
                toast.error('Please select at least one industry');
                return;
            }

            if (!category) {
                toast.error('Please select a category');
                return;
            }

            if (!subCategory) {
                toast.error('Please select a sub-category');
                return;
            }

            const formData = new FormData();
            formData.append('templateName', templateName);
            formData.append('category', category);
            formData.append('subCategory', subCategory);
            formData.append('description', description);
            formData.append('status', saveStatus);
            formData.append('elements', JSON.stringify(elements));
            formData.append('mainColor', mainColor);
            formData.append('mainFont', mainFont);
            formData.append('secondaryFont', secondaryFont);

            // Append multiple goals and industries as comma-separated strings
            if (selectedGoals.length > 0) {
                formData.append('goal', selectedGoals.map((g: any) => g.value).join(','));
            }
            if (selectedIndustries.length > 0) {
                formData.append('industry', selectedIndustries.map((i: any) => i.value).join(','));
            }

            if (selectedImage) {
                console.log('Saving template - Appending selectedImage to FormData:', selectedImage);
                formData.append('templateImage', selectedImage);
            } else if (previewUrl) {
                console.log('Saving template - Appending previewUrl to FormData:', previewUrl);
                formData.append('previewImage', previewUrl);
            }

            if (selectedTeaserImage) {
                console.log('Saving template - Appending selectedTeaserImage to FormData:', selectedTeaserImage);
                formData.append('teaserImage', selectedTeaserImage);
            } else if (teaserPreviewUrl) {
                console.log('Saving template - Appending teaserPreviewUrl to FormData:', teaserPreviewUrl);
                formData.append('teaserImage', teaserPreviewUrl);
            }

            let response;
            if (id) {
                // Update existing template
                response = await apiCall.put(`templates/edit-template/${id}`, formData);
            } else {
                // Create new template
                response = await apiCall.post('templates/add-template', formData);
            }

            if (response?.data?.success) {
                toast.success(`Template ${saveStatus === 'draft' ? 'saved as draft' : 'published'} successfully`);
                if (onSave) {
                    onSave(response.data.data);
                }
                if (!id) {
                    navigate(`/template-details/${response.data.data._id}`);
                }
            }
        } catch (error) {
            console.error('Save failed:', error);
            toast.error('Failed to save template');
        }
    };

    const handleConfirmDraft = async () => {
        setShowDraftConfirmation(false);
        await performSave(pendingSaveStatus);
    };

    const handleKeepEditing = () => {
        setShowDraftConfirmation(false);
    };

    const generateJSX = () => {
        const jsxElements = elements.map(element => {
            switch (element.type) {
                case 'heading':
                    return `<h2 style={${JSON.stringify(element.style)}}>${element.content}</h2>`;
                case 'text':
                    return `<p style={${JSON.stringify(element.style)}}>${element.content}</p>`;
                case 'image':
                    return `<img src="${element.src}" alt="${element.alt}" style={${JSON.stringify(element.style)}} />`;
                case 'input':
                    return `<input type="text" placeholder="${element.placeholder}" style={${JSON.stringify(element.style)}} />`;
                case 'button':
                    return `<button style={${JSON.stringify(element.style)}}>${element.content}</button>`;
                case 'link':
                    return `<a href="#" style={${JSON.stringify(element.style)}}>${element.content}</a>`;
                default:
                    return '';
            }
        }).join('\n');

        return `import React from 'react';

const ${templateName.replace(/\s+/g, '')}Template = () => {
    return (
        <div style={{
            backgroundColor: '${mainColor}',
            padding: '2rem',
            borderRadius: '1rem',
            maxWidth: '400px',
            margin: '0 auto',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Decorative elements */}
            <div style={{
                position: 'absolute',
                top: '0',
                left: '0',
                width: '8rem',
                height: '8rem',
                backgroundColor: '#FB923C',
                borderRadius: '50%',
                transform: 'translate(-50%, -50%)',
                opacity: '0.5'
            }}></div>
            <div style={{
                position: 'absolute',
                bottom: '0',
                right: '0',
                width: '10rem',
                height: '10rem',
                backgroundColor: '#F472B6',
                borderRadius: '0 0 0 100%',
                transform: 'translate(25%, 25%)',
                opacity: '0.5'
            }}></div>

            {/* Template content */}
            ${jsxElements}
        </div>
    );
};

export default ${templateName.replace(/\s+/g, '')}Template;`;
    };

    return (
        <>
            <div className="flex h-screen bg-gray-100">

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col">
                    {/* Top Toolbar */}
                    <div className="bg-white border-b border-gray-200 p-2">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                                <h1 className="text-xl font-semibold">Template Builder</h1>
                                <div className="flex items-center space-x-2">
                                    <button
                                        className={`px-3 py-1 rounded text-sm ${viewMode === 'desktop' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}
                                        onClick={() => setViewMode('desktop')}
                                    >
                                        <Monitor size={16} />
                                    </button>
                                    <button
                                        className={`px-3 py-1 rounded text-sm ${viewMode === 'mobile' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}
                                        onClick={() => setViewMode('mobile')}
                                    >
                                        <Smartphone size={16} />
                                    </button>
                                </div>
                            </div>

                            <div className="flex items-center space-x-2">
                                <button
                                    className="px-3 py-1 border rounded text-sm hover:bg-gray-50"
                                    onClick={() => {
                                        const jsx = generateJSX();
                                        navigator.clipboard.writeText(jsx);
                                        toast.success('JSX code copied to clipboard');
                                    }}
                                >
                                    <Code size={16} className="mr-1" /> Copy JSX
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 flex h-[calc(100vh-64px)]">
                            {leftOpen && !centerMaximized && (
                                <div className="relative w-80 bg-white border-r border-gray-200 overflow-y-auto mt-2">
                                    <button
                                        onClick={() => setLeftOpen(false)}
                                        className="absolute top-2 right-2 text-gray-500 hover:text-black"
                                    >
                                        <ChevronLeft size={20} />
                                    </button>
                                    {/* Left Sidebar - Design Options */}
                                    <div className="space-y-10">
                                        {/* Template Settings */}
                                        <div>
                                            <h2 className="text-lg font-semibold mb-4">Template Settings</h2>

                                            <div className="space-y-4">
                                                {/* Template Name */}
                                                <div>
                                                    <label className="block text-sm font-medium mb-1">Template Name</label>
                                                    <input
                                                        type="text"
                                                        className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                                                        value={templateName}
                                                        onChange={(e) => setTemplateName(e.target.value)}
                                                        placeholder="Enter template name"
                                                    />
                                                </div>

                                                {/* Category */}
                                                <div>
                                                    <label className="block text-sm font-medium mb-1">Category</label>
                                                    <select
                                                        className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                                                        value={category}
                                                        onChange={(e) => {
                                                            setCategory(e.target.value);
                                                            setSubCategory('');
                                                        }}
                                                    >
                                                        <option value="">Select Category</option>
                                                        {campaignType.map((cat: any) => (
                                                            <option key={cat.value} value={cat.value}>
                                                                {cat.label}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                {/* Sub Category */}
                                                <div>
                                                    <label className="block text-sm font-medium mb-1">Sub Category</label>
                                                    <select
                                                        disabled={!category}
                                                        className={`w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none ${!category && 'bg-gray-100 text-gray-500 cursor-not-allowed'}`}
                                                        value={subCategory}
                                                        onChange={(e) => setSubCategory(e.target.value)}
                                                    >
                                                        <option value="">
                                                            {category ? 'Select Sub Category' : 'Please select a category first'}
                                                        </option>
                                                        {filteredActions.map((subcategory: any) => (
                                                            <option key={subcategory.value} value={subcategory.value}>
                                                                {subcategory.label}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                {/* Goals */}
                                                <div>
                                                    <label className="block text-sm font-medium mb-1">Goal <span className="text-red-500">*</span></label>
                                                    <Select
                                                        isMulti
                                                        options={goals.map(g => ({ value: g.value, label: g.display }))}
                                                        value={selectedGoals}
                                                        onChange={(selected: any) => setSelectedGoals(selected || [])}
                                                        className="mt-1"
                                                        placeholder="Select Goals"
                                                    />
                                                </div>

                                                {/* Industries */}
                                                <div>
                                                    <label className="block text-sm font-medium mb-1">Industry <span className="text-red-500">*</span></label>
                                                    <Select
                                                        isMulti
                                                        options={industries.map(ind => ({ value: ind.value, label: ind.display }))}
                                                        value={selectedIndustries}
                                                        onChange={(selected: any) => setSelectedIndustries(selected || [])}
                                                        className="mt-1"
                                                        placeholder="Select Industries"
                                                    />
                                                </div>

                                                {/* Description */}
                                                <div>
                                                    <label className="block text-sm font-medium mb-1">Description</label>
                                                    <textarea
                                                        className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                                                        value={description}
                                                        onChange={(e) => setDescription(e.target.value)}
                                                        rows={3}
                                                        placeholder="Template description"
                                                    />
                                                </div>

                                                {/* Preview Image */}
                                                <div>
                                                    <label className="block text-sm font-medium mb-1">Preview Image</label>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={handleImageUpload}
                                                        className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                                                    />
                                                </div>

                                                {/* Teaser Image */}
                                                <div>
                                                    <label className="block text-sm font-medium mb-1">Teaser Image</label>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={handleTeaserImageUpload}
                                                        className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                                                    />
                                                    <p className="text-xs text-gray-500 mt-1">
                                                        Optional: A smaller image for thumbnails and previews
                                                    </p>
                                                </div>

                                                {/* Image Previews */}
                                                {(previewUrl || teaserPreviewUrl) && (
                                                    <div className="space-y-3">
                                                        {previewUrl && (
                                                            <div>
                                                                <label className="block text-xs font-medium text-gray-600 mb-1">Preview Image</label>
                                                                <div className="w-full h-24 bg-gray-100 rounded border overflow-hidden">
                                                                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                                                                </div>
                                                            </div>
                                                        )}
                                                        {teaserPreviewUrl && (
                                                            <div>
                                                                <label className="block text-xs font-medium text-gray-600 mb-1">Teaser Image</label>
                                                                <div className="w-full h-16 bg-gray-100 rounded border overflow-hidden">
                                                                    <img src={teaserPreviewUrl} alt="Teaser" className="w-full h-full object-cover" />
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Theme Section */}
                                        <div>
                                            <h2 className="text-lg font-semibold mb-4">Theme</h2>
                                            <div className="space-y-4">
                                                {/* Main Color */}
                                                <div>
                                                    <label className="block text-sm font-medium mb-1">Main Color</label>
                                                    <div className="flex items-center">
                                                        <input
                                                            type="color"
                                                            value={mainColor}
                                                            onChange={(e) => setMainColor(e.target.value)}
                                                            className="w-12 h-12 p-0 border rounded cursor-pointer"
                                                            style={{ backgroundColor: mainColor }}
                                                        />
                                                        <span className="ml-4 text-sm">{mainColor}</span>
                                                    </div>
                                                </div>

                                                {/* Fonts */}
                                                <div>
                                                    <label className="block text-sm font-medium mb-1">Main Font</label>
                                                    <select
                                                        className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                                                        value={mainFont}
                                                        onChange={(e) => setMainFont(e.target.value)}
                                                    >
                                                        {fontFamilyOptions.map(option => (
                                                            <option key={option.value} value={option.value}>
                                                                {option.label}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-medium mb-1">Secondary Font</label>
                                                    <select
                                                        className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                                                        value={secondaryFont}
                                                        onChange={(e) => setSecondaryFont(e.target.value)}
                                                    >
                                                        {fontFamilyOptions.map(option => (
                                                            <option key={option.value} value={option.value}>
                                                                {option.label}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Add Elements */}
                                        <div>
                                            <h2 className="text-lg font-semibold mb-4">Add Elements</h2>
                                            <div className="grid grid-cols-2 gap-2">
                                                <button onClick={() => addElement('heading')} className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm">
                                                    <Type size={16} className="mr-2" /> Heading
                                                </button>
                                                <button onClick={() => addElement('text')} className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm">
                                                    <Type size={16} className="mr-2" /> Text
                                                </button>
                                                <button onClick={() => addElement('image')} className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm">
                                                    <Image size={16} className="mr-2" /> Image
                                                </button>
                                                <button onClick={() => addElement('input')} className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm">
                                                    <MousePointer size={16} className="mr-2" /> Input
                                                </button>
                                                <button onClick={() => addElement('button')} className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm">
                                                    <MousePointer size={16} className="mr-2" /> Button
                                                </button>
                                                <button onClick={() => addElement('link')} className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm">
                                                    <MousePointer size={16} className="mr-2" /> Link
                                                </button>
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div>
                                            <h2 className="text-lg font-semibold mb-4">Actions</h2>
                                            <div className="space-y-2">
                                                <button onClick={() => handleSave('draft')} className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition">
                                                    <Save size={16} className="mr-2" /> Save as Draft
                                                </button>
                                                <button onClick={() => handleSave('published')} className="w-full flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition">
                                                    <Save size={16} className="mr-2" /> Publish Template
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                            {!leftOpen && !centerMaximized && (
                                <button
                                    onClick={() => setLeftOpen(true)}
                                    className="w-5 bg-gray-100 hover:bg-gray-300 text-gray-500"
                                >
                                    <ChevronRight size={20} />
                                </button>
                            )}
                            {/* Preview Panel */}
                            <div className="flex-1 bg-gray-200 flex justify-center items-start p-2 overflow-auto">
                                <div
                                    className={`${viewMode === 'desktop' ? 'w-4/4' : 'w-64'} max-w-4xl bg-white p-3 rounded shadow min-h-[200px]`}>
                                    <div className="bg-black p-6"
                                        style={{ backgroundColor: mainColor }}
                                    >
                                        {elements.map(element => (
                                            <div
                                                key={element.id}
                                                className={`mb-3 ${selectedId === element.id ? 'ring-2 ring-blue-500' : ''}`}
                                                onClick={() => setSelectedId(element.id)}
                                            >
                                                {element.type === 'heading' && (
                                                    <h2 style={element.style}>{element.content}</h2>
                                                )}
                                                {element.type === 'text' && (
                                                    <p style={element.style}>{element.content}</p>
                                                )}
                                                {element.type === 'image' && (
                                                    <img src={element.src} alt={element.alt} style={element.style} />
                                                )}
                                                {element.type === 'input' && (
                                                    <input
                                                        type="text"
                                                        placeholder={element.placeholder}
                                                        style={element.style}
                                                        className="outline-none"
                                                        readOnly
                                                    />
                                                )}
                                                {element.type === 'button' && (
                                                    <button style={element.style}>{element.content}</button>
                                                )}
                                                {element.type === 'link' && (
                                                    <a href="#" style={element.style} onClick={(e) => e.preventDefault()}>
                                                        {element.content}
                                                    </a>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                    <div className="bg-gray-800 p-1 text-xs text-gray-400 text-center">
                                        Powered by @ Technians
                                    </div>
                                </div>
                            </div>

                            {/* Right Sidebar - Properties */}
                            {rightOpen && !centerMaximized && (
                                <div className="relative w-80 bg-white border-l border-gray-200 overflow-y-auto mt-2">
                                    <button
                                        onClick={() => setRightOpen(false)}
                                        className="absolute top-2 left-2 text-gray-500 hover:text-black"
                                    >
                                        <ChevronRight size={20} />
                                    </button>
                                    <h2 className="text-lg font-semibold mb-4">Element Properties</h2>

                                    {selectedElement ? (
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-medium capitalize">{selectedElement.type} Element</span>
                                                <div className="flex items-center space-x-1">
                                                    <button
                                                        className="p-1 text-gray-500 hover:text-gray-700"
                                                        onClick={() => moveElement(selectedId!, 'up')}
                                                        title="Move Up"
                                                    >
                                                        <MoveUp size={16} />
                                                    </button>
                                                    <button
                                                        className="p-1 text-gray-500 hover:text-gray-700"
                                                        onClick={() => moveElement(selectedId!, 'down')}
                                                        title="Move Down"
                                                    >
                                                        <MoveDown size={16} />
                                                    </button>
                                                    <button
                                                        className="p-1 text-red-500 hover:text-red-700"
                                                        onClick={() => removeElement(selectedId!)}
                                                        title="Delete"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </div>

                                            {(selectedElement.type === 'heading' || selectedElement.type === 'text' || selectedElement.type === 'button' || selectedElement.type === 'link') && (
                                                <div>
                                                    <label className="block text-sm font-medium mb-1">Content</label>
                                                    <input
                                                        type="text"
                                                        className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                                                        value={'content' in selectedElement ? selectedElement.content : ''}
                                                        onChange={(e) => updateElement(selectedId!, { content: e.target.value } as Partial<Element>)}
                                                    />
                                                </div>
                                            )}

                                            {selectedElement.type === 'input' && (
                                                <div>
                                                    <label className="block text-sm font-medium mb-1">Placeholder</label>
                                                    <input
                                                        type="text"
                                                        className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                                                        value={'placeholder' in selectedElement ? selectedElement.placeholder : ''}
                                                        onChange={(e) => updateElement(selectedId!, { placeholder: e.target.value } as Partial<Element>)}
                                                    />
                                                </div>
                                            )}

                                            {selectedElement.type === 'image' && (
                                                <div>
                                                    <label className="block text-sm font-medium mb-1">Image URL</label>
                                                    <input
                                                        type="text"
                                                        className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                                                        value={'src' in selectedElement ? selectedElement.src : ''}
                                                        onChange={(e) => updateElement(selectedId!, { src: e.target.value } as Partial<Element>)}
                                                    />
                                                    <label className="block text-sm font-medium mb-1 mt-2">Alt Text</label>
                                                    <input
                                                        type="text"
                                                        className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                                                        value={'alt' in selectedElement ? selectedElement.alt : ''}
                                                        onChange={(e) => updateElement(selectedId!, { alt: e.target.value } as Partial<Element>)}
                                                    />
                                                </div>
                                            )}

                                            <div>
                                                <label className="block text-sm font-medium mb-1">Text Color</label>
                                                <input
                                                    type="color"
                                                    className="w-full h-10 border rounded p-1"
                                                    value={selectedElement.style.color || '#000000'}
                                                    onChange={(e) => updateElement(selectedId!, {
                                                        style: { ...selectedElement.style, color: e.target.value }
                                                    } as Partial<Element>)}
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium mb-1">Font Size</label>
                                                <select
                                                    className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                                                    value={selectedElement.style.fontSize || '16px'}
                                                    onChange={(e) => updateElement(selectedId!, {
                                                        style: { ...selectedElement.style, fontSize: e.target.value }
                                                    } as Partial<Element>)}
                                                >
                                                    {fontSizeOptions.map(option => (
                                                        <option key={option.value} value={option.value}>
                                                            {option.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium mb-1">Font Family</label>
                                                <select
                                                    className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                                                    value={selectedElement.style.fontFamily || 'Arial'}
                                                    onChange={(e) => updateElement(selectedId!, {
                                                        style: { ...selectedElement.style, fontFamily: e.target.value }
                                                    } as Partial<Element>)}
                                                >
                                                    {fontFamilyOptions.map(option => (
                                                        <option key={option.value} value={option.value}>
                                                            {option.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium mb-1">Font Weight</label>
                                                <select
                                                    className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                                                    value={selectedElement.style.fontWeight || 'normal'}
                                                    onChange={(e) => updateElement(selectedId!, {
                                                        style: { ...selectedElement.style, fontWeight: e.target.value }
                                                    } as Partial<Element>)}
                                                >
                                                    {fontWeightOptions.map(option => (
                                                        <option key={option.value} value={option.value}>
                                                            {option.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            {(selectedElement.type === 'button' || selectedElement.type === 'input') && (
                                                <div>
                                                    <label className="block text-sm font-medium mb-1">Background Color</label>
                                                    <input
                                                        type="color"
                                                        className="w-full h-10 border rounded p-1"
                                                        value={selectedElement.style.backgroundColor || '#ffffff'}
                                                        onChange={(e) => updateElement(selectedId!, {
                                                            style: { ...selectedElement.style, backgroundColor: e.target.value }
                                                        } as Partial<Element>)}
                                                    />
                                                </div>
                                            )}

                                            <div>
                                                <label className="block text-sm font-medium mb-1">Text Align</label>
                                                <select
                                                    className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                                                    value={selectedElement.style.textAlign || 'left'}
                                                    onChange={(e) => updateElement(selectedId!, {
                                                        style: { ...selectedElement.style, textAlign: e.target.value }
                                                    } as Partial<Element>)}
                                                >
                                                    <option value="left">Left</option>
                                                    <option value="center">Center</option>
                                                    <option value="right">Right</option>
                                                </select>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-gray-500 italic">
                                            Click on any element in the preview to edit its properties
                                        </div>
                                    )}
                                </div>
                            )}
                            {!rightOpen && !centerMaximized && (
                                <button
                                    onClick={() => setRightOpen(true)}
                                    className="w-5 bg-gray-100 hover:bg-gray-300 text-gray-500"
                                >
                                    <ChevronLeft size={20} />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Draft Confirmation Modal */}
            {showDraftConfirmation && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" style={{ zIndex: '99999' }}>
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl mx-4 max-h-[90vh] flex flex-col overflow-hidden">
                        {/* Header */}
                        <div className="p-4 border-b border-gray-200">
                            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-1">Review Your Template</h2>
                            <p className="text-gray-600 text-sm md:text-base">
                                Please review your template before saving as draft. You can continue editing or create the template now.
                            </p>
                        </div>

                        {/* Content */}
                        <div className="p-4 md:p-6 flex-1 overflow-y-auto">
                            <div className="flex flex-col lg:flex-row gap-6">
                                {/* Template Preview */}
                                <div className="flex-1">
                                    <h3 className="text-lg font-semibold mb-4 text-gray-900">Template Preview</h3>
                                    <div className="bg-gray-100 rounded-lg p-4 flex items-center justify-center">
                                        <div
                                            className="relative rounded-lg shadow-lg p-6 sm:p-8 w-full max-w-sm text-center overflow-hidden"
                                            style={{ backgroundColor: mainColor }}
                                        >
                                            <div className="absolute top-0 left-0 w-32 h-32 bg-orange-400 rounded-full -translate-x-16 -translate-y-16 opacity-50" />
                                            <div className="absolute bottom-0 right-0 w-40 h-40 bg-pink-400 rounded-bl-full translate-x-12 translate-y-12 opacity-50" />

                                            {elements.map(element => (
                                                <div key={element.id} className="mb-3">
                                                    {element.type === 'heading' && <h2 style={element.style}>{element.content}</h2>}
                                                    {element.type === 'text' && <p style={element.style}>{element.content}</p>}
                                                    {element.type === 'image' && (
                                                        <img
                                                            src={element.src}
                                                            alt={element.alt}
                                                            style={element.style}
                                                            onError={e => (e.currentTarget.style.display = 'none')}
                                                        />
                                                    )}
                                                    {element.type === 'input' && (
                                                        <input
                                                            type="text"
                                                            placeholder={element.placeholder}
                                                            style={element.style}
                                                            className="outline-none"
                                                            readOnly
                                                        />
                                                    )}
                                                    {element.type === 'button' && <button style={element.style}>{element.content}</button>}
                                                    {element.type === 'link' && (
                                                        <a href="#" style={element.style} onClick={e => e.preventDefault()}>
                                                            {element.content}
                                                        </a>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Template Details */}
                                <div className="lg:w-80 w-full">
                                    <h3 className="text-lg font-semibold mb-4 text-gray-900">Template Details</h3>
                                    <div className="space-y-3 text-sm">
                                        <div>
                                            <label className="block font-medium text-gray-700">Template Name</label>
                                            <p className="bg-gray-50 p-2 rounded text-gray-900">{templateName || 'Untitled Template'}</p>
                                        </div>
                                        <div>
                                            <label className="block font-medium text-gray-700">Category</label>
                                            <p className="bg-gray-50 p-2 rounded text-gray-900">{category || 'No category selected'}</p>
                                        </div>
                                        <div>
                                            <label className="block font-medium text-gray-700">Sub Category</label>
                                            <p className="bg-gray-50 p-2 rounded text-gray-900">{subCategory || 'No sub-category selected'}</p>
                                        </div>
                                        <div>
                                            <label className="block font-medium text-gray-700">Goals</label>
                                            <p className="bg-gray-50 p-2 rounded text-gray-900">
                                                {selectedGoals.length > 0
                                                    ? selectedGoals.map((g: any) => g.label).join(', ')
                                                    : 'No goals selected'}
                                            </p>
                                        </div>
                                        <div>
                                            <label className="block font-medium text-gray-700">Industries</label>
                                            <p className="bg-gray-50 p-2 rounded text-gray-900">
                                                {selectedIndustries.length > 0
                                                    ? selectedIndustries.map((i: any) => i.label).join(', ')
                                                    : 'No industries selected'}
                                            </p>
                                        </div>
                                        <div>
                                            <label className="block font-medium text-gray-700">Elements</label>
                                            <p className="bg-gray-50 p-2 rounded text-gray-900">{elements.length} elements</p>
                                        </div>
                                        {description && (
                                            <div>
                                                <label className="block font-medium text-gray-700">Description</label>
                                                <p className="bg-gray-50 p-2 rounded text-gray-900">{description}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="p-4 border-t border-gray-200 flex justify-end gap-3">
                            <button
                                onClick={handleKeepEditing}
                                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                            >
                                Keep Editing
                            </button>
                            <button
                                onClick={handleConfirmDraft}
                                className="px-6 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-md transition-colors"
                            >
                                Create Template
                            </button>
                        </div>
                    </div>
                </div>

            )}
        </>
    );
};

export default TemplateBuilder; 