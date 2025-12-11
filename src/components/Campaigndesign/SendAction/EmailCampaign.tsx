import React, { ForwardedRef, forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import SlateEditor from '../../form/input/SlateEditor';
import { useSelector } from 'react-redux';
import { generateMailScript, generateSMSScript } from '../CampaignUtils/campaignUtils';
import { RootState } from '../../../store/store';
import apiCall from '../../../utils/apiInterceptor';

import { FaSearch, FaEllipsisV, FaDesktop, FaMobileAlt, FaTh, FaCog } from "react-icons/fa";

import { Menu, Search as LucideSearch } from 'lucide-react';

type Email = {
    id: string | number;
    sender: string;
    subject: string;
    preview: string;
    time: string;
    isRead: boolean;
    isStarred?: boolean;
    hasAttachment?: boolean;
    isImportant?: boolean;
    avatar: string;
};



const EmailCampaignBuilder = forwardRef((props: any, contentRef: ForwardedRef<any>) => {

    const { template } = props;
    const user = useSelector((state: RootState) => state.user.user);

    const [subject, setSubject] = useState(template?.templateId?.subject || '' || template?.subject);
    const [appName, setAppName] = useState(template?.appName || 'Your App');

    const [body, setBody] = useState([
        {
            type: 'paragraph',
            children: [{ text: '' }],
        },
    ]);
    const [status, setStatus] = useState(template?.status || 'Draft');
    const [errors] = useState<{ subject?: string; body?: string; appName?: string }>({});
    const [editorKey, setEditorKey] = useState(0);
    const [editorConfig, setEditorConfig] = useState<any>({ showToolBar: true });

    const [selectedEmails, setSelectedEmails] = useState<Set<string | number>>(new Set());
    const [isMobilePreview, setIsMobilePreview] = useState<boolean>(false);
    const [emails, setEmails] = useState<Email[]>([]);
    
    // WhatsApp Custom Templates
    const [whatsappTemplates, setWhatsappTemplates] = useState<any[]>([]);
    const [selectedTemplate, setSelectedTemplate] = useState<string>('hello_world');
    const [templatesLoading, setTemplatesLoading] = useState<boolean>(false);
    const [selectedTemplateData, setSelectedTemplateData] = useState<any>(null);

    // Extract template content from components
    const getTemplateContent = (template: any) => {
        if (!template || !template.components) return null;
        
        // Find the BODY component
        const bodyComponent = template.components.find((comp: any) => comp.type === 'BODY');
        if (bodyComponent && bodyComponent.text) {
            return bodyComponent.text;
        }
        
        // If no BODY component, try to get text from any component
        const textComponent = template.components.find((comp: any) => comp.text);
        return textComponent?.text || null;
    };

    // Convert template text to editor format
    const convertTemplateTextToBody = (text: string) => {
        if (!text) return [{ type: 'paragraph', children: [{ text: '' }] }];
        
        // Split by newlines and create paragraphs
        const lines = text.split('\n').filter(line => line.trim());
        if (lines.length === 0) {
            return [{ type: 'paragraph', children: [{ text: text }] }];
        }
        
        return lines.map(line => ({
            type: 'paragraph',
            children: [{ text: line.trim() }]
        }));
    };

    const toggleEmailSelection = (emailId: string | number) => {

        setSelectedEmails((prevSelected) => {
            const newSelected = new Set(prevSelected);
            if (newSelected.has(emailId)) {
                newSelected.delete(emailId);
            } else {
                newSelected.add(emailId);
            }
            return newSelected;
        });

    };

    // Fetch WhatsApp custom templates
    const fetchWhatsAppTemplates = async () => {
        if (template?.subCategory !== 'WhatsApp') {
            console.log('📱 Not a WhatsApp campaign, skipping template fetch');
            return;
        }
        
        setTemplatesLoading(true);
        try {
            console.log('📱 Fetching WhatsApp templates from API...');
            const response: any = await apiCall.get('/auth/whatsapp/templates-enhanced');
            console.log('📱 WhatsApp Templates API Response:', response);
            console.log('📱 Response success:', response.success);
            console.log('📱 Templates array:', response.templates);
            console.log('📱 Templates count:', response.templates?.length);
            
            if (response.success && Array.isArray(response.templates)) {
                // Log all templates with their statuses for debugging
                console.log('📱 All Templates with Status:', 
                    response.templates.map((t: any) => ({ 
                        name: t.name, 
                        status: t.status,
                        category: t.category 
                    }))
                );
                
                // Filter for approved templates (case-insensitive check)
                const approvedTemplates = response.templates.filter(
                    (t: any) => {
                        const status = String(t.status || '').toUpperCase().trim();
                        const isApproved = status === 'APPROVED';
                        console.log(`📱 Template ${t.name}: status="${t.status}" -> normalized="${status}" -> approved=${isApproved}`);
                        return isApproved;
                    }
                );
                
                console.log('📱 Filtered Approved Templates:', approvedTemplates);
                console.log('📱 Approved Templates Count:', approvedTemplates.length);
                
                setWhatsappTemplates(approvedTemplates);
                
                // If we have approved templates and current selection is hello_world, 
                // optionally set the first approved template as default
                if (approvedTemplates.length > 0 && selectedTemplate === 'hello_world') {
                    console.log('📱 Found approved templates, keeping hello_world as default');
                } else if (approvedTemplates.length === 0) {
                    console.log('📱 No approved templates found. User will use hello_world default.');
                }
            } else {
                console.warn('📱 API response issue:', {
                    success: response.success,
                    hasTemplates: !!response.templates,
                    isArray: Array.isArray(response.templates),
                    message: response.message
                });
                setWhatsappTemplates([]);
            }
        } catch (error: any) {
            console.error('📱 Error fetching WhatsApp templates:', error);
            console.error('📱 Error response:', error.response?.data);
            console.error('📱 Error status:', error.response?.status);
            console.error('📱 Error message:', error.message);
            
            // Check if it's a configuration error
            if (error.response?.status === 400 || error.response?.data?.message?.includes('not configured')) {
                console.warn('📱 WhatsApp not configured or incomplete configuration');
            }
            
            setWhatsappTemplates([]);
        } finally {
            setTemplatesLoading(false);
        }
    };


    // Fetch WhatsApp templates on mount and when template changes
    useEffect(() => {
        if (template?.subCategory === 'WhatsApp') {
            console.log('📱 WhatsApp campaign detected, fetching templates...');
            console.log('📱 Template subCategory:', template?.subCategory);
            console.log('📱 Template ID:', template?._id);
            // Small delay to ensure component is fully mounted
            const timer = setTimeout(() => {
                fetchWhatsAppTemplates();
            }, 100);
            return () => clearTimeout(timer);
        } else {
            // Clear templates if not WhatsApp campaign
            setWhatsappTemplates([]);
        }
    }, [template?.subCategory, template?._id]);

    // Set editor to read-only for WhatsApp campaigns
    useEffect(() => {
        if (template?.subCategory === 'WhatsApp') {
            setEditorConfig((prev: any) => ({
                ...prev,
                readOnly: true,
                showToolBar: false,
            }));
        } else if (template?.subCategory === 'SMS') {
            setEditorConfig((prev: any) => ({
                ...prev,
                readOnly: false,
                showToolBar: false,
            }));
        } else {
            setEditorConfig((prev: any) => ({
                ...prev,
                readOnly: false,
                showToolBar: true,
            }));
        }
    }, [template?.subCategory]);

    // Update body and template data when selected template changes
    useEffect(() => {
        if (template?.subCategory !== 'WhatsApp') return;

        if (selectedTemplate === 'hello_world') {
            // Default hello_world template
            const helloWorldText = 'Hello World!';
            const newBody = convertTemplateTextToBody(helloWorldText);
            setBody(newBody);
            setSelectedTemplateData({ name: 'hello_world', text: helloWorldText });
            // Update editor directly using ref
            if (editorRef.current) {
                setTimeout(() => {
                    editorRef.current?.setValue(newBody);
                }, 50);
            }
            console.log('📱 Hello World template content loaded');
        } else {
            // Find the selected template from whatsappTemplates
            const templateData = whatsappTemplates.find((t: any) => t.name === selectedTemplate);
            if (templateData) {
                const templateText = getTemplateContent(templateData);
                if (templateText) {
                    const newBody = convertTemplateTextToBody(templateText);
                    setBody(newBody);
                    setSelectedTemplateData({ ...templateData, text: templateText });
                    // Update editor directly using ref
                    if (editorRef.current) {
                        setTimeout(() => {
                            editorRef.current?.setValue(newBody);
                        }, 50);
                    }
                    console.log('📱 Template content loaded:', templateText);
                } else {
                    console.warn('📱 No content found in template:', selectedTemplate);
                    setSelectedTemplateData(templateData);
                }
            } else {
                console.warn('📱 Template not found:', selectedTemplate);
                setSelectedTemplateData(null);
            }
        }
    }, [selectedTemplate, whatsappTemplates, template?.subCategory]);

    useEffect(() => {
        console.log('📱 EmailCampaign - Template received:', template);
        console.log('📱 EmailCampaign - Template elements:', template?.templateId?.elements);
        console.log('📱 EmailCampaign - Template direct elements:', template?.elements);

        if (template?._id) {
            setStatus(template?.status);
        }

        // Handle elements for both Email and SMS campaigns
        const elements = template?.templateId?.elements || template?.elements;
        console.log('📱 EmailCampaign - Final elements to use:', elements);

        if (elements && elements.length > 0) {
            console.log('📱 EmailCampaign - Setting body with elements:', elements);

            const previewText = elements
                .map((el: any) => el.children.map((c: any) => c.text).join(" "))
                .join(" ")
                .trim()
                .slice(0, 150);

            const newEmail = {
                id: Date.now(),
                sender: appName,
                subject: template.templateId?.subject || template?.subject || '',
                preview: previewText || "No preview available",
                time: new Date(template.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                }),
                isRead: false,
                isStarred: false,
                hasAttachment: false,
                isImportant: false,
                avatar: template.templateId?.previewImage || template?.previewImage || "default.png",
            };

            setEmails((prev: any) => [newEmail, ...prev]);

            const transformedBody = elements.map((element: any) => {
                const { _id, ...rest } = element;
                return rest;
            });
            console.log('📱 EmailCampaign - Transformed body:', transformedBody);
            setBody(transformedBody);
        } else {
            console.log('📱 EmailCampaign - No elements found, keeping default body');
        }

        if (template?.subCategory === 'SMS' || template?.subCategory === 'WhatsApp') {
            setEditorConfig((prev: any) => ({
                ...prev,
                showToolBar: false,
                maxChar: template?.subCategory === 'SMS' ? 160 : 4096, // SMS: 160, WhatsApp: 4096
                readOnly: template?.subCategory === 'WhatsApp', // Make WhatsApp campaigns read-only
            }));
        }
    }, [template, appName]);
    const editorRef = useRef<any>(null);

    // const handleBodyChange = (_value: any) => {
    //     // If the editor becomes empty, reset to one empty paragraph
    //     const currentValue = editorRef.current?.getValue();
    //     console.log('Editor Value:', currentValue);
    //     setBody(currentValue);
    // };

    // Force re-render of SlateEditor when body changes
    useEffect(() => {
        console.log('📱 EmailCampaign - Body state changed:', body);
        if (body && body.length > 0) {
            const hasContent = body.some((node: any) => 
                node.children?.some((child: any) => child.text && child.text.trim())
            );
            if (hasContent) {
                console.log('📱 EmailCampaign - Body has content, updating editor');
                // Update editor key to force SlateEditor to remount with new initialValue
                setEditorKey(prev => prev + 1);
                // Also try to update editor directly if ref is available (as backup)
                setTimeout(() => {
                    if (editorRef.current) {
                        editorRef.current.setValue(body);
                    }
                }, 100);
            }
        }
    }, [body]);

    useEffect(() => {
        const elements = template?.templateId?.elements || template?.elements;
        const previewText = elements
            ?.map((el: any) => el.children.map((c: any) => c.text).join(" "))
            .join(" ")
            .trim()
            .slice(0, 150) || "No preview available";

        const newEmail = {
            id: Date.now(),
            sender: appName,
            subject: subject,
            preview: previewText,
            time: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
            }),
            isRead: false,
            isStarred: false,
            hasAttachment: false,
            isImportant: false,
            avatar: template?.templateId?.previewImage || "default.png",
        };

        setEmails((prev: any) => {
            const filtered = prev.filter((email: any) => email.subject !== subject);
            return [newEmail, ...filtered];
        });
    }, [subject, template, appName]);

    useImperativeHandle(contentRef, () => {
        const popUpContent =
            template?.subCategory === 'SMS'
                ? generateSMSScript(template, user)
                : template?.subCategory === 'WhatsApp'
                    ? generateSMSScript(template, user) // Use SMS script structure for WhatsApp
                : template?.subCategory === 'Email'
                    ? generateMailScript(template, user)
                    : '';

        return {
            getData: () => ({
                elements: editorRef.current?.getValue() || [], //  Fetch latest editor value here
                status: status,
                subject: subject,
                appName: appName,
                popUpContent,
                // Add WhatsApp template selection
                ...(template?.subCategory === 'WhatsApp' && {
                    whatsappTemplate: selectedTemplate
                })
            }),
        };
    });

    return (
        <div className="p-4 space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">
                    {`${template?.subCategory === 'SMS' ? 'SMS' : template?.subCategory === 'WhatsApp' ? 'WhatsApp' : 'Email'} Campaign Builder`}
                </h2>
            </div>

            {/* WhatsApp Template Notice */}
            {template?.subCategory === 'WhatsApp' && (
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-500 p-4 rounded-r-lg shadow-sm">
                    <div className="flex items-start">
                        <div className="flex-shrink-0">
                            <svg className="h-6 w-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3 flex-1">
                            <h3 className="text-sm font-semibold text-green-800 mb-1">
                                📱 WhatsApp Template Message
                            </h3>
                            
                            {/* Template Selector */}
                            <div className="mb-3">
                                <label className="block text-sm font-medium text-green-800 mb-2">
                                    Select Template:
                                </label>
                                <div className="flex gap-2">
                                    <select
                                        value={selectedTemplate}
                                        onChange={(e) => setSelectedTemplate(e.target.value)}
                                        className="px-3 py-2 border border-green-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white flex-1"
                                        disabled={templatesLoading}
                                    >
                                        <option value="hello_world">Default: hello_world</option>
                                        {whatsappTemplates.map((template, index) => (
                                            <option key={template.id || template.name || index} value={template.name}>
                                                {template.name} {template.category ? `(${template.category})` : ''}
                                            </option>
                                        ))}
                                    </select>
                                    <button
                                        onClick={fetchWhatsAppTemplates}
                                        disabled={templatesLoading}
                                        className="px-3 py-2 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                                        title="Refresh to fetch your latest approved templates from Meta"
                                    >
                                        {templatesLoading ? (
                                            <>
                                                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                Loading...
                                            </>
                                        ) : (
                                            <>
                                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                                </svg>
                                                Refresh
                                            </>
                                        )}
                                    </button>
                                </div>
                                
                                {/* Template Status */}
                                {templatesLoading ? (
                                    <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-800">
                                        🔄 Fetching your approved templates from Meta...
                                    </div>
                                ) : whatsappTemplates.length === 0 ? (
                                    <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-800">
                                        ⚠️ No custom templates approved yet. Using default <code className="px-1 py-0.5 bg-yellow-100 rounded">hello_world</code> template.
                                        <br />
                                        <span className="text-yellow-700 mt-1 block">Click "Refresh" after creating and getting templates approved in Meta Business Manager.</span>
                                    </div>
                                ) : (
                                    <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded text-xs text-green-800">
                                        ✅ Found {whatsappTemplates.length} approved custom template(s) available!
                                        {whatsappTemplates.length > 0 && (
                                            <div className="mt-1 text-green-700">
                                                <strong>Available templates:</strong>{' '}
                                                {whatsappTemplates.map((t, i) => (
                                                    <span key={i}>
                                                        {t.name}{i < whatsappTemplates.length - 1 ? ', ' : ''}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                        {selectedTemplate !== 'hello_world' && (
                                            <span className="block mt-1 text-green-700">
                                                Currently selected: <strong>{selectedTemplate}</strong>
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>
                            
                            <div className="text-sm text-green-700 space-y-2">
                                <p>
                                    <strong>Currently using:</strong> {selectedTemplate === 'hello_world' ? "Meta's default" : "Your custom"} <code className="px-2 py-0.5 bg-green-100 rounded text-green-900 font-mono text-xs">{selectedTemplate}</code> template
                                </p>
                                <p className="text-xs text-green-600">
                                    ℹ️ The message you design here is for reference only. WhatsApp requires pre-approved templates for business-initiated messages.
                                </p>
                                <div className="mt-2 pt-2 border-t border-green-200">
                                    <p className="font-medium text-green-800 text-xs mb-1">📋 To use custom messages:</p>
                                    <ol className="list-decimal list-inside text-xs text-green-700 space-y-1 ml-2">
                                        <li>Create a message template in <a href="https://business.facebook.com/wa/manage/message-templates/" target="_blank" rel="noopener noreferrer" className="underline hover:text-green-900">Meta Business Manager</a></li>
                                        <li>Submit for approval (usually takes a few minutes)</li>
                                        <li>Once approved, click "Refresh" above to load your custom templates</li>
                                    </ol>
                                </div>
                                <div className="mt-2 pt-2 border-t border-green-200">
                                    <p className="text-xs text-green-600">
                                        💡 <strong>Pro Tip:</strong> For testing, the <code className="px-1 py-0.5 bg-green-100 rounded text-green-900 font-mono">hello_world</code> template works perfectly with your registered test numbers!
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {template?.subCategory !== 'SMS' && template?.subCategory !== 'WhatsApp' && (
                <div className="flex gap-4">
                    {/* Name Input */}
                    <div className="w-1/2 space-y-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            className="w-full px-4 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={appName}
                            onChange={(e) => setAppName(e.target.value)}
                            placeholder="Enter name"
                        />
                        {errors.appName && <p className="text-red-500 text-sm mt-1">{errors.appName}</p>}
                    </div>

                    {/* Subject Input */}
                    <div className="w-1/2 space-y-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Subject <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            className="w-full px-4 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            placeholder="Enter email subject"
                        />
                        {errors.subject && <p className="text-red-500 text-sm mt-1">{errors.subject}</p>}
                    </div>
                </div>

            )}

            <div className="flex gap-4">
                <div className="w-1/2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        {template?.subCategory === 'WhatsApp' ? 'Message (Reference Only)' : 'Body'} <span className="text-red-500">*</span>
                    </label>
                    {template?.subCategory === 'WhatsApp' && (
                        <>
                            {/* Show warning only when no custom templates are available */}
                            {whatsappTemplates.length === 0 ? (
                                <div className="mb-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-800">
                                    ⚠️ This message is for your reference. WhatsApp will send the <strong>{selectedTemplate}</strong> template instead.
                                </div>
                            ) : selectedTemplate === 'hello_world' ? (
                                <div className="mb-2 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-800">
                                    ℹ️ This message is for your reference. WhatsApp will send the <strong>{selectedTemplate}</strong> template. You can select a custom template from the dropdown above.
                                </div>
                            ) : (
                                <div className="mb-2 p-2 bg-green-50 border border-green-200 rounded text-xs text-green-800">
                                    ✅ WhatsApp will send your custom template: <strong>{selectedTemplate}</strong>
                                </div>
                            )}
                        </>
                    )}
                    <div className="border rounded-md p-2 shadow-sm">
                        <SlateEditor
                            key={editorKey}
                            initialValue={body}
                            ref={editorRef}
                            editorConfig={editorConfig}
                        />
                    </div>
                    {/* <button onClick={handleBodyChange}>Save</button> */}
                    {errors.body && <p className="text-red-500 text-sm mt-1">{errors.body}</p>}
                </div>

                <div className="w-1/2">
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="text-lg font-semibold">Preview</h3>
                        <div className="flex bg-gray-200 rounded-md p-1">
                            {[{ mobile: false, Icon: FaDesktop }, { mobile: true, Icon: FaMobileAlt }].map(({ mobile, Icon }) => (
                                <button
                                    key={mobile ? 'mobile' : 'desktop'}
                                    onClick={() => setIsMobilePreview(mobile)}
                                    className={`p-2 rounded-md flex items-center ${isMobilePreview === mobile ? 'bg-blue-500 text-white' : 'text-gray-600'}`}
                                    aria-label={`Switch to ${mobile ? 'Mobile' : 'Desktop'}`}
                                >
                                    <Icon className="w-5 h-5" />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* SMS & WhatsApp Preview - both desktop and mobile view are same */}
                    {(template?.subCategory === 'SMS' || template?.subCategory === 'WhatsApp') ? (
                        <div className="w-[240px] h-[480px] mx-auto bg-gray-200 rounded-[1.5rem] shadow-inner border-[5px] border-black flex flex-col items-center justify-start relative">
                            <div className="w-full text-center text-xs py-1 bg-black text-white">12:45</div>
                            {/* WhatsApp Header */}
                            {template?.subCategory === 'WhatsApp' && (
                                <div className="w-full bg-[#075e54] text-white px-3 py-2 flex items-center gap-2">
                                    <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-lg">
                                        📱
                                    </div>
                                    <div className="flex-1">
                                        <div className="text-sm font-semibold">Contact</div>
                                        <div className="text-xs opacity-80">online</div>
                                    </div>
                                </div>
                            )}
                            <div className={`flex-1 w-full ${template?.subCategory === 'WhatsApp' ? 'bg-[#ece5dd]' : 'bg-white'} px-3 py-2 overflow-y-auto space-y-2 text-sm`}>
                                {template?.subCategory === 'WhatsApp' ? (
                                    // Show selected template message for WhatsApp
                                    <div className="space-y-2">
                                        <div className="bg-[#dcf8c6] text-black px-3 py-2 rounded-lg self-end max-w-[85%] break-words shadow-sm">
                                            {selectedTemplateData?.text ? (
                                                <div className="space-y-1">
                                                    {selectedTemplateData.text.split('\n').map((line: string, index: number) => (
                                                        <p key={index} className="font-normal whitespace-pre-wrap">
                                                            {line || '\u00A0'}
                                                        </p>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="font-normal">
                                                    {selectedTemplate === 'hello_world' ? 'Hello World!' : `Template: ${selectedTemplate}`}
                                                </p>
                                            )}
                                        </div>
                                        <div className="text-center">
                                            <p className="text-xs text-gray-500 italic px-2 py-1 bg-white/50 rounded inline-block">
                                                {selectedTemplate === 'hello_world' ? '✅ Meta\'s default template' : '✅ Your custom template'}
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    // Show user's message for SMS
                                    body?.length ? body.map((node, index) => (
                                    <div key={index} className="bg-blue-500 text-white px-3 py-1.5 rounded-xl self-end max-w-[85%] break-words">
                                        {node.children.map((child: any, i: number) => {
                                            let content = <>{child.text}</>;
                                            if (child.bold) content = <strong key={i}>{content}</strong>;
                                            if (child.italic) content = <em key={i}>{content}</em>;
                                            if (child.underline) content = <u key={i}>{content}</u>;
                                            return <React.Fragment key={i}>{content}</React.Fragment>;
                                        })}
                                    </div>
                                    )) : <p className="text-gray-500 italic text-center">No message to preview.</p>
                                )}
                            </div>
                            <div className="w-16 h-1.5 bg-gray-500 rounded-full my-1.5" />
                        </div>

                        // Mobile Preview
                    ) : isMobilePreview ? (
                        //email mobile preview 
                        <div className="w-[320px] h-[568px] mx-auto bg-gray-200 rounded-[1.5rem] shadow-inner border-[5px] border-black flex flex-col relative">
                            <div className="w-full text-center text-xs py-1 bg-black text-white">12:45</div>
                            <div className="flex-1 bg-white overflow-y-auto">
                                <div className="flex items-center px-4 py-2 border-b border-gray-200">
                                    <Menu className="w-6 h-6 text-gray-600" />
                                    <img src="https://ssl.gstatic.com/ui/v1/icons/mail/rfr/logo_gmail_lockup_default_1x_r5.png" alt="Gmail" className="h-6 mx-auto" />
                                    <LucideSearch className="w-6 h-6 text-gray-600" />
                                </div>
                                <div className="p-2">
                                    {emails.length ? (
                                        <>
                                            <div
                                                key={emails[0].id}
                                                className={`flex items-center px-2 py-2 border-b border-gray-100 ${!emails[0].isRead ? 'bg-white font-semibold' : 'bg-gray-50'} ${selectedEmails.has(emails[0].id) ? 'bg-blue-50' : ''}`}
                                                onClick={() => toggleEmailSelection(emails[0].id)}
                                            >
                                                <img src={emails[0].avatar} alt="avatar" className="w-8 h-8 rounded-full mr-2" />
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex justify-between">
                                                        <span className={`text-sm ${!emails[0].isRead ? 'text-gray-900' : 'text-gray-600'}`}>{emails[0].sender}</span>
                                                        <span className="text-xs text-gray-500">{emails[0].time}</span>
                                                    </div>
                                                    <div className="text-sm truncate">{emails[0].subject}</div>
                                                    <div className="text-xs text-gray-500 truncate">
                                                        {emails[0].preview.length > 50 ? emails[0].preview.slice(0, 50) + '...' : emails[0].preview}
                                                    </div>
                                                </div>
                                            </div>
                                            {Array.from({ length: 5 }, (_, i) => (
                                                <div key={i} className="px-2 py-2 border-b border-gray-100">
                                                    <div className="h-4 bg-gray-300 rounded w-full" style={{ height: '45px' }} />
                                                </div>
                                            ))}
                                        </>
                                    ) : Array.from({ length: 5 }, (_, i) => (
                                        <div key={i} className="px-2 py-2 border-b border-gray-100">
                                            <div className="h-4 bg-gray-300 rounded w-full" style={{ height: '45px' }} />
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="flex justify-around py-2 bg-white border-t border-gray-200">
                                {[FaTh, FaSearch, FaCog].map((Icon, i) => (
                                    <button key={i} className="p-2"><Icon className="w-6 h-6 text-gray-600" /></button>
                                ))}
                            </div>
                        </div>

                    ) : (
                        //email desktop view
                        <div className="h-[600px] flex flex-col bg-white border border-gray-300 rounded-lg overflow-scroll">
                            <div className="flex flex-wrap items-center px-4 py-2 border-b border-gray-200 bg-white">
                                <img src="https://ssl.gstatic.com/ui/v1/icons/mail/rfr/logo_gmail_lockup_default_1x_r5.png" alt="Gmail" className="h-8" />
                                <div className="flex-1 max-w-2xl mx-4">
                                    <div className="relative w-full">
                                        <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
                                        <input
                                            type="text"
                                            placeholder="Search mail"
                                            className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg text-sm focus:bg-white focus:shadow-sm transition-all border-0"
                                        />
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2 ml-auto">
                                    <button className="p-2 bg-gray-100 rounded-full"><FaEllipsisV className="w-5 h-5 text-gray-600" /></button>
                                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">U</div>
                                </div>
                            </div>
                            <div className="flex flex-1">
                                <div className="flex-1 flex flex-col bg-gray-50 overflow-auto">
                                    {emails.length ? (
                                        <>
                                            <div
                                                style={{ height: '45px', marginLeft: "23px" }}
                                                key={emails[0].id}
                                                className={`flex items-center px-2 py-1 shadow-sm ml-[15px] border-b border-gray-100 cursor-pointer group ${!emails[0].isRead ? 'bg-white font-semibold' : 'bg-gray-50'} ${selectedEmails.has(emails[0].id) ? 'bg-blue-50' : ''}`}
                                                onClick={() => toggleEmailSelection(emails[0].id)}
                                            >
                                                <div className={`mr-4 flex-shrink-0 text-sm truncate ${!emails[0].isRead ? 'text-gray-900' : 'text-gray-600'}`}>{emails[0].sender}</div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center text-sm">
                                                        <span className={`mr-2 truncate ${!emails[0].isRead ? 'text-gray-900' : 'text-gray-600'}`}>{emails[0].subject}</span>
                                                        <span className="text-gray-500 truncate">
                                                            - {emails[0].preview.length > 80 ? emails[0].preview.slice(0, 80) + '...' : emails[0].preview}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className={`w-16 text-right text-xs ${!emails[0].isRead ? 'text-gray-900' : 'text-gray-500'}`}>{emails[0].time}</div>
                                            </div>
                                            {Array.from({ length: 5 }, (_, i) => (
                                                <div key={i} className="px-2 py-1 ml-[15px] border-b border-gray-100">
                                                    <div className="h-4 bg-gray-300 rounded w-full" style={{ height: '45px' }} />
                                                </div>
                                            ))}
                                        </>
                                    ) : Array.from({ length: 5 }, (_, i) => (
                                        <div key={i} className="px-2 py-1 ml-[15px] border-b border-gray-100">
                                            <div className="h-4 bg-gray-300 rounded w-full" style={{ height: '45px' }} />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
});

export default EmailCampaignBuilder;