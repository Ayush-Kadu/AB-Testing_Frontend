import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Save, Eye, Code } from 'lucide-react';
import TemplateBuilder from '../../components/Templates/TemplateBuilder';
import apiCall from '../../utils/apiInterceptor';
import { toast } from 'react-toastify';
import PageBreadcrumb from '../../components/common/PageBreadCrumb';
import PageMeta from '../../components/common/PageMeta';

const TemplateBuilderPage: React.FC = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [template, setTemplate] = useState<any>(null);
    const [loading, setLoading] = useState<boolean>(false);
    
    // Get templateId from URL params or navigation state
    const templateId = id || location.state?.templateId;

    // Debug logging
    console.log('TemplateBuilderPage rendered');
    console.log('Template ID from URL params:', id);
    console.log('Template ID from state:', location.state?.templateId);
    console.log('Final templateId:', templateId);
    console.log('Current pathname:', window.location.pathname);

    useEffect(() => {
        if (templateId) {
            fetchTemplate();
        }
    }, [templateId]);

    const fetchTemplate = async () => {
        try {
            setLoading(true);
            console.log('TemplateBuilderPage - Fetching template with ID:', templateId);
            const response: any = await apiCall.get(`templates/get-template/${templateId}`);
            console.log('TemplateBuilderPage - API response:', response);
            console.log('TemplateBuilderPage - Response data:', response?.data);
            
            if (response.success) {
                console.log('TemplateBuilderPage - Setting template:', response.data);
                setTemplate(response.data);
            } else {
                console.log('TemplateBuilderPage - API call failed or no success flag');
                console.log('TemplateBuilderPage - Response success:', response.success);
                console.log('TemplateBuilderPage - Response data:', response.data);
            }
        } catch (error) {
            console.error('TemplateBuilderPage - Error fetching template:', error);
            toast.error('Failed to load template');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = (savedTemplate: any) => {
        setTemplate(savedTemplate);
        toast.success('Template saved successfully');
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <>
            <PageMeta
                title={`${templateId ? 'Edit' : 'Create'} Template | Template Builder`}
                description="Design and create custom templates with our visual template builder"
            />
            
            <div className="h-screen flex flex-col">
                {/* Header */}
                <div className="bg-white border-b border-gray-200 px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <button
                                onClick={() => navigate('/templates')}
                                className="flex items-center text-gray-600 hover:text-gray-800 transition"
                            >
                                <ArrowLeft size={20} className="mr-2" />
                                Back to Templates
                            </button>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">
                                    {templateId ? 'Edit Template' : 'Create New Template'}
                                </h1>
                                <p className="text-sm text-gray-600">
                                    Design your template with our visual builder
                                </p>
                            </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                            <button
                                onClick={() => navigate('/templates')}
                                className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50 transition"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>

                {/* Template Builder */}
                <div className="flex-1 overflow-hidden">
                    <TemplateBuilder 
                        template={template} 
                        onSave={handleSave}
                    />
                </div>
            </div>
        </>
    );
};

export default TemplateBuilderPage; 