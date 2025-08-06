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

            <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white">
                {/* Header */}
                <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                        {/* Left side: Back button + title */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4">
                            <button
                                onClick={() => navigate("/templates")}
                                className="flex items-center text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white transition w-full sm:w-auto justify-center sm:justify-start px-4 py-2 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                                aria-label="Back to Templates"
                            >
                                <ArrowLeft size={20} className="mr-2" />
                                Back to Templates
                            </button>
                            <div className="mt-2 sm:mt-0 text-center sm:text-left">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {templateId ? "Edit Template" : "Create New Template"}
                                </h1>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    Design your template with our visual builder
                                </p>
                            </div>
                        </div>

                        {/* Right side: Cancel button */}
                        <div className="w-full sm:w-auto">
                            <button
                                onClick={() => navigate("/templates")}
                                className="w-full sm:w-auto px-4 py-2 text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                                aria-label="Cancel and go back"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </header>

                {/* Template Builder Area */}
                <main className="flex-1 overflow-auto bg-gray-50 dark:bg-gray-900">
                    <div className="bg-red dark:bg-gray-800 rounded-lg shadow border border-gray-200                dark:border-gray-700 h-full min-h-[400px]">
                        <TemplateBuilder template={template} onSave={handleSave} />
                    </div>
                </main>
            </div>

        </>
    );
};

export default TemplateBuilderPage; 