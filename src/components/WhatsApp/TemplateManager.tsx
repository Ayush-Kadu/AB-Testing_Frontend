import React, { useState, useEffect } from 'react';
import { Trash2, RefreshCw, CheckCircle, Clock, XCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { toast } from 'react-toastify';
import apiCall from '../../utils/apiInterceptor';

interface Template {
    id: string;
    name: string;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    category: string;
    language: string;
    components: any[];
    rejected_reason?: string;
}

interface TemplateManagerProps {
    onRefresh?: () => void;
}

const TemplateManager: React.FC<TemplateManagerProps> = ({ onRefresh }) => {
    const [templates, setTemplates] = useState<Template[]>([]);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState<string | null>(null);
    const [expandedTemplate, setExpandedTemplate] = useState<string | null>(null);

    const fetchTemplates = async () => {
        setLoading(true);
        try {
            const response: any = await apiCall.get('/auth/whatsapp/templates/list');
            if (response.success) {
                setTemplates(response.templates || []);
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to fetch templates');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTemplates();
    }, []);

    const handleDelete = async (templateName: string) => {
        if (!confirm(`Are you sure you want to delete the template "${templateName}"?`)) {
            return;
        }

        setDeleting(templateName);
        try {
            const response: any = await apiCall.delete(`/auth/whatsapp/templates/${templateName}`);
            if (response.success) {
                toast.success('Template deleted successfully');
                fetchTemplates();
                if (onRefresh) onRefresh();
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to delete template');
        } finally {
            setDeleting(null);
        }
    };

    const handleRefresh = () => {
        fetchTemplates();
        if (onRefresh) onRefresh();
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'APPROVED':
                return (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Approved
                    </span>
                );
            case 'PENDING':
                return (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400">
                        <Clock className="w-3 h-3 mr-1" />
                        Pending
                    </span>
                );
            case 'REJECTED':
                return (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400">
                        <XCircle className="w-3 h-3 mr-1" />
                        Rejected
                    </span>
                );
            default:
                return null;
        }
    };

    const toggleExpand = (templateId: string) => {
        setExpandedTemplate(expandedTemplate === templateId ? null : templateId);
    };

    if (loading) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-3 text-gray-600 dark:text-gray-400">Loading templates...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                    My Templates ({templates.length})
                </h3>
                <button
                    onClick={handleRefresh}
                    className="flex items-center gap-2 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                    <RefreshCw className="w-4 h-4" />
                    Refresh
                </button>
            </div>

            {templates.length === 0 ? (
                <div className="text-center py-12">
                    <p className="text-gray-500 dark:text-gray-400 mb-4">No templates found</p>
                    <p className="text-sm text-gray-400 dark:text-gray-500">
                        Create your first template to get started
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {templates.map((template) => (
                        <div
                            key={template.id}
                            className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow"
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h4 className="text-lg font-medium text-gray-900 dark:text-white">
                                            {template.name}
                                        </h4>
                                        {getStatusBadge(template.status)}
                                    </div>
                                    
                                    <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-2">
                                        <span className="flex items-center gap-1">
                                            <span className="font-medium">Category:</span> {template.category}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <span className="font-medium">Language:</span> {template.language}
                                        </span>
                                    </div>

                                    {template.rejected_reason && (
                                        <div className="mt-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                                            <p className="text-sm text-red-800 dark:text-red-300">
                                                <strong>Rejection Reason:</strong> {template.rejected_reason}
                                            </p>
                                        </div>
                                    )}

                                    {/* Expandable Template Details */}
                                    {template.components && template.components.length > 0 && (
                                        <button
                                            onClick={() => toggleExpand(template.id)}
                                            className="mt-2 flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400"
                                        >
                                            {expandedTemplate === template.id ? (
                                                <>
                                                    <ChevronUp className="w-4 h-4" />
                                                    Hide Details
                                                </>
                                            ) : (
                                                <>
                                                    <ChevronDown className="w-4 h-4" />
                                                    Show Details
                                                </>
                                            )}
                                        </button>
                                    )}

                                    {expandedTemplate === template.id && (
                                        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                                            <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Template Components:
                                            </h5>
                                            <div className="space-y-2">
                                                {template.components.map((component: any, index: number) => (
                                                    <div
                                                        key={index}
                                                        className="bg-gray-50 dark:bg-gray-900 p-3 rounded-lg"
                                                    >
                                                        <div className="flex items-center justify-between mb-1">
                                                            <span className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                                                                {component.type}
                                                            </span>
                                                            {component.format && (
                                                                <span className="text-xs text-gray-500 dark:text-gray-500">
                                                                    {component.format}
                                                                </span>
                                                            )}
                                                        </div>
                                                        {component.text && (
                                                            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                                                                {component.text}
                                                            </p>
                                                        )}
                                                        {component.buttons && component.buttons.length > 0 && (
                                                            <div className="mt-2 space-y-1">
                                                                {component.buttons.map((button: any, btnIndex: number) => (
                                                                    <div
                                                                        key={btnIndex}
                                                                        className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400"
                                                                    >
                                                                        <span>•</span>
                                                                        <span>{button.text}</span>
                                                                        <span className="text-gray-400">({button.type})</span>
                                                                        {button.url && (
                                                                            <span className="text-blue-600 dark:text-blue-400">
                                                                                → {button.url}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <button
                                    onClick={() => handleDelete(template.name)}
                                    disabled={deleting === template.name}
                                    className="ml-4 p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                                    title="Delete template"
                                >
                                    {deleting === template.name ? (
                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-red-600"></div>
                                    ) : (
                                        <Trash2 className="w-5 h-5" />
                                    )}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Info Box */}
            <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <p className="text-sm text-blue-800 dark:text-blue-300">
                    <strong>Status Guide:</strong>
                </p>
                <ul className="text-sm text-blue-700 dark:text-blue-400 mt-2 space-y-1 ml-4">
                    <li>• <strong>Pending:</strong> Template is under review by Meta (usually within 24 hours)</li>
                    <li>• <strong>Approved:</strong> Template is ready to use in campaigns</li>
                    <li>• <strong>Rejected:</strong> Template needs modifications (see rejection reason)</li>
                </ul>
            </div>
        </div>
    );
};

export default TemplateManager;
