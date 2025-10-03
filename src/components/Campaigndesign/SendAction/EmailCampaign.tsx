import React, { ForwardedRef, forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import SlateEditor from '../../form/input/SlateEditor';
import { useSelector } from 'react-redux';
import { generateMailScript, generateSMSScript } from '../CampaignUtils/campaignUtils';
import { RootState } from '../../../store/store';
import { Apps } from '@mui/icons-material';
import apiCall from '../../../utils/apiInterceptor';

import { FaSearch, FaEllipsisV, FaDesktop, FaMobileAlt, FaTh, FaCog } from "react-icons/fa";
import { HiOutlineDotsVertical } from "react-icons/hi";
import { IoArrowBackSharp } from "react-icons/io5";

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
            children: [{ text: 'This is the initial value' }],
        },
    ]);
    const [status, setStatus] = useState(template?.status || 'Draft');
    const [errors, setErrors] = useState<{ subject?: string; body?: string; appName?: string }>({});
    const [editorKey, setEditorKey] = useState(0);
    const [editorConfig, setEditorConfig] = useState<any>({ showToolBar: true });

    const [selectedEmails, setSelectedEmails] = useState<Set<string | number>>(new Set());
    const [isMobilePreview, setIsMobilePreview] = useState<boolean>(false);
    const [emails, setEmails] = useState<Email[]>([]);
    
    // WhatsApp Custom Templates
    const [whatsappTemplates, setWhatsappTemplates] = useState<any[]>([]);
    const [selectedTemplate, setSelectedTemplate] = useState<string>('hello_world');
    const [templatesLoading, setTemplatesLoading] = useState<boolean>(false);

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
        if (template?.subCategory !== 'WhatsApp') return;
        
        setTemplatesLoading(true);
        try {
            const response = await apiCall.get('/auth/whatsapp/templates');
            if (response.data.success) {
                setWhatsappTemplates(response.data.templates || []);
                console.log('📱 WhatsApp Templates:', response.data.templates);
            } else {
                console.log('📱 No custom templates found:', response.data.message);
            }
        } catch (error) {
            console.error('📱 Error fetching WhatsApp templates:', error);
        } finally {
            setTemplatesLoading(false);
        }
    };


    useEffect(() => {
        console.log('📱 EmailCampaign - Template received:', template);
        console.log('📱 EmailCampaign - Template elements:', template?.templateId?.elements);
        console.log('📱 EmailCampaign - Template direct elements:', template?.elements);

        if (template?._id) {
            setStatus(template?.status);
        }

        // Fetch WhatsApp templates if this is a WhatsApp campaign
        if (template?.subCategory === 'WhatsApp') {
            fetchWhatsAppTemplates();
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
        if (body && body.length > 0 && body[0]?.children?.[0]?.text !== 'This is the initial value') {
            console.log('📱 EmailCampaign - Updating editor key to force re-render');
            setEditorKey(prev => prev + 1);
        }
        setBody(editorRef.current?.getValue() || body);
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
                                        className="px-3 py-2 border border-green-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                                        disabled={templatesLoading}
                                    >
                                        <option value="hello_world">Default: hello_world</option>
                                        {whatsappTemplates.map((template, index) => (
                                            <option key={index} value={template.name}>
                                                Custom: {template.name}
                                            </option>
                                        ))}
                                    </select>
                                    <button
                                        onClick={fetchWhatsAppTemplates}
                                        disabled={templatesLoading}
                                        className="px-3 py-2 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {templatesLoading ? 'Loading...' : 'Refresh'}
                                    </button>
                                </div>
                                
                                {/* Template Status */}
                                {whatsappTemplates.length === 0 && !templatesLoading && (
                                    <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-800">
                                        ⚠️ No custom templates approved. Using default <code className="px-1 py-0.5 bg-yellow-100 rounded">hello_world</code> template.
                                    </div>
                                )}
                                
                                {whatsappTemplates.length > 0 && (
                                    <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded text-xs text-green-800">
                                        ✅ Found {whatsappTemplates.length} approved custom template(s)!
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
                        <div className="mb-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-800">
                            ⚠️ This message is for your reference. WhatsApp will send the <strong>hello_world</strong> template instead.
                        </div>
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
                                            <p className="font-normal">
                                                {selectedTemplate === 'hello_world' ? 'Hello World' : `Template: ${selectedTemplate}`}
                                            </p>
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