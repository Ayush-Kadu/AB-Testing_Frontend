import React, { useState, useEffect } from 'react';
import { ArrowRight, Tag } from 'lucide-react';
import apiCall from '../../utils/apiInterceptor';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import TemplatePreviewLayout from './Preview/PreviewLayOut';
import { toast, ToastContainer } from 'react-toastify';
import BackButton from '../common/BackButton';



const TemplateTableUser: React.FC = () => {
    const { category: encodedCategory, subCategory: encodedSubCategory } = useParams();
    const [loading, setLoading] = useState<boolean>(true);
    const [templates, setTemplates] = useState<any>([]);
    const [selectedTemplate, setSelectedTemplate] = useState<any | null>(null);
    const location = useLocation();
    const campaignId = location.state?.campaignId;
    const navigate = useNavigate();

    // Decode URL parameters
    const category = encodedCategory ? decodeURIComponent(encodedCategory) : '';
    const subCategory = encodedSubCategory ? decodeURIComponent(encodedSubCategory) : '';

    const fetchTemplates = async () => {
        try {
            setLoading(true);
            const queryParams: string[] = [];

            if (category) queryParams.push(`category=${category}`);
            if (subCategory) queryParams.push(`subCategory=${subCategory}`);

            const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
            const endpoint = `templates/get-templates${queryString}`;

            const response: any = await apiCall.get(endpoint);

            if (response.success) {
                setTemplates(response.data);
            } else {
                console.error('TemplateTableUser - API returned error:', response);
            }
        } catch (error) {
            console.error('TemplateTableUser - Failed to fetch templates:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTemplates();
    }, [category, subCategory]);


    const handleShowPreview = (template: any) => {
        template['campaignId'] = campaignId
        setSelectedTemplate(template);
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


    return (
        <><BackButton />
            <ToastContainer style={{ zIndex: 9999 }} />
            <div className="min-h-screen bg-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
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
                                            {template.trackingElement && template.trackingElement.length > 0 && (
                                                <span className="text-sm text-gray-500">
                                                    {template.trackingElement.join(', ')}
                                                </span>
                                            )}
                                            <button
                                                className="inline-flex items-center px-3 py-1 text-sm font-medium rounded-md text-white bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 
             focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                                                onClick={() => handleUse(template._id)}
                                            >
                                                Use <ArrowRight size={16} className="ml-1" />
                                            </button>

                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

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

export default TemplateTableUser;
