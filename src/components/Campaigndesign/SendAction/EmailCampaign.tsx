import React, { ForwardedRef, forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import SlateEditor from '../../form/input/SlateEditor';
import { useSelector } from 'react-redux';
import { generateMailScript, generateSMSScript } from '../CampaignUtils/campaignUtils';
import { RootState } from '../../../store/store';
import { Archive, Delete, Menu, MoreVertical, Search, Settings, Star } from 'lucide-react';
import { Apps } from '@mui/icons-material';

const EmailCampaignBuilder = forwardRef((props: any, contentRef: ForwardedRef<any>) => {
    const { template } = props;
    const user = useSelector((state: RootState) => state.user.user);

    const [subject, setSubject] = useState(template?.templateId?.subject || '');
    const [body, setBody] = useState([
        {
            type: 'paragraph',
            children: [{ text: 'This is the initial value' }],
        },
    ]);
    const [status, setStatus] = useState(template?.status || 'Draft');
    const [errors, setErrors] = useState<{ subject?: string; body?: string }>({});
    const [editorKey, setEditorKey] = useState(0);
    const [editorConfig, setEditorConfig] = useState<any>({ showToolBar: true });
    const [selectedEmails, setSelectedEmails] = useState(new Set());
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [isMobilePreview, setIsMobilePreview] = useState(false);

    const [emails, setEmails] = useState([
        {
            id: 1,
            sender: "GitHub",
            subject: "[GitHub] Please verify your device",
            preview: "Hi john.doe, We noticed a new sign-in to your GitHub account from a new device. If this was you, please verify...",
            time: "4:45 PM",
            isRead: false,
            isStarred: false,
            hasAttachment: false,
            isImportant: true,
            avatar: "https://github.githubassets.com/favicons/favicon.png"
        },
        {
            id: 2,
            sender: "LinkedIn",
            subject: "You have 3 new messages",
            preview: "Sarah Johnson and 2 others sent you messages. Connect with your network and grow your professional relationships...",
            time: "2:30 PM",
            isRead: false,
            isStarred: true,
            hasAttachment: false,
            isImportant: false,
            avatar: "https://static.licdn.com/aero-v1/sc/h/al2o9zrvru7aqj8e1x2rzsrca"
        },
        {
            id: 3,
            sender: "Amazon Web Services",
            subject: "Your AWS bill is ready",
            preview: "Your AWS bill for March 2024 is now available. View your bill and manage your account settings. Total amount: $47.82",
            time: "11:22 AM",
            isRead: true,
            isStarred: false,
            hasAttachment: true,
            isImportant: false,
            avatar: "https://a0.awsstatic.com/libra-css/images/site/fav/favicon.ico"
        },
        {
            id: 4,
            sender: "Slack",
            subject: "Daily digest for Design Team",
            preview: "Here's what happened in Design Team today: 12 new messages, 3 files shared, 2 mentions. Catch up on the latest...",
            time: "9:15 AM",
            isRead: true,
            isStarred: false,
            hasAttachment: false,
            isImportant: false,
            avatar: "https://a.slack-edge.com/80588/marketing/img/meta/favicon-32.png"
        },
        {
            id: 5,
            sender: "Figma",
            subject: "New comment on \"Mobile App Design\"",
            preview: "Alex Thompson left a comment on your design file. \"Love the new navigation structure! Can we explore different color options...\"",
            time: "Yesterday",
            isRead: false,
            isStarred: false,
            hasAttachment: false,
            isImportant: false,
            avatar: "https://static.figma.com/app/icon/1/favicon.png"
        },
        {
            id: 6,
            sender: "Stripe",
            subject: "Payment succeeded for $299.00",
            preview: "A payment of $299.00 has been successfully processed. Customer: Acme Corp. View transaction details in your dashboard...",
            time: "Yesterday",
            isRead: true,
            isStarred: true,
            hasAttachment: false,
            isImportant: true,
            avatar: "https://js.stripe.com/v3/fingerprinted/img/favicon-32x32.png"
        },
        {
            id: 7,
            sender: "Google Drive",
            subject: "Weekly summary of your Google Drive activity",
            preview: "Here's your weekly summary: 5 files created, 12 files modified, 2.1 GB of storage used. Manage your storage settings...",
            time: "2 days ago",
            isRead: true,
            isStarred: false,
            hasAttachment: false,
            isImportant: false,
            avatar: "https://ssl.gstatic.com/docs/doclist/images/drive_2022q3_32dp.png"
        }
    ]);

    const sidebarItems = [
        { name: 'Inbox', count: 3, active: true },
        { name: 'Starred', count: 2 },
        { name: 'Snoozed', count: 0 },
        { name: 'Important', count: 2 },
        { name: 'Sent', count: 0 },
        { name: 'Drafts', count: 12 },
        { name: 'All Mail', count: 0 },
        { name: 'Spam', count: 0 },
        { name: 'Trash', count: 0 }
    ];

    const toggleEmailSelection = (emailId: any) => {
        const newSelected = new Set(selectedEmails);
        if (newSelected.has(emailId)) {
            newSelected.delete(emailId);
        } else {
            newSelected.add(emailId);
        }
        setSelectedEmails(newSelected);
    };

    const selectAllEmails = () => {
        if (selectedEmails.size === emails.length) {
            setSelectedEmails(new Set());
        } else {
            setSelectedEmails(new Set(emails.map(email => email.id)));
        }
    };

    const validate = () => {
        const newErrors: typeof errors = {};
        if (!subject.trim()) newErrors.subject = 'Subject is required';
        if (!body || body.length === 0 || !body[0]?.children[0]?.text.trim()) {
            newErrors.body = 'Email body is required';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    useEffect(() => {
        if (template?._id) {
            setStatus(template?.status);
        }
        if (template?.templateId?.elements) {
            const previewText = template.templateId.elements
                .map((el: any) => el.children.map((c: any) => c.text).join(" "))
                .join(" ")
                .trim()
                .slice(0, 150);

            const newEmail = {
                id: Date.now(),
                sender: "Your App",
                subject: template.templateId.subject,
                preview: previewText || "No preview available",
                time: new Date(template.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                }),
                isRead: false,
                isStarred: false,
                hasAttachment: false,
                isImportant: false,
                avatar: template.templateId.previewImage || "default.png",
            };

            setEmails((prev) => [newEmail, ...prev]);

            const transformedBody = template?.templateId?.elements.map((element: any) => {
                const { _id, ...rest } = element;
                return rest;
            });
            setBody(transformedBody);
        }
        if (template?.subCategory === 'SMS') {
            setEditorConfig((prev: any) => ({
                ...prev,
                showToolBar: false,
                maxChar: 160,
            }));
        }
    }, [template]);

    const handleBodyChange = (newValue: any) => {
        setBody(newValue);
    };

    useEffect(() => {
        const previewText = template?.templateId?.elements
            ?.map((el: any) => el.children.map((c: any) => c.text).join(" "))
            .join(" ")
            .trim()
            .slice(0, 150) || "No preview available";

        const newEmail = {
            id: Date.now(),
            sender: "Your App",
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

        setEmails((prev) => {
            const filtered = prev.filter((email) => email.subject !== subject);
            return [newEmail, ...filtered];
        });
    }, [subject, template]);

    useImperativeHandle(contentRef, () => {
        const popUpContent =
            template?.subCategory === 'SMS'
                ? generateSMSScript(template, user)
                : template?.subCategory === 'Email'
                    ? generateMailScript(template, user)
                    : '';

        return {
            getData: () => ({
                elements: body,
                status,
                subject,
                popUpContent,
            }),
        };
    });

    return (
        <div className="p-4 space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">
                    {`${template?.subCategory === 'SMS' ? 'SMS' : 'Email'} Campaign Builder`}
                </h2>
            </div>

            {template?.subCategory !== 'SMS' && (
                <div className="w-1/2">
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
            )}

            <div className="flex gap-4">
                <div className="w-1/2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Body <span className="text-red-500">*</span>
                    </label>
                    <div className="border rounded-md p-2 shadow-sm">
                        <SlateEditor
                            key={editorKey}
                            initialValue={body}
                            onChange={handleBodyChange}
                            editorConfig={editorConfig}
                        />
                    </div>
                    {errors.body && <p className="text-red-500 text-sm mt-1">{errors.body}</p>}
                </div>

                <div className="w-1/2">
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="text-lg font-semibold">Preview</h3>
                        <button
                            onClick={() => setIsMobilePreview(!isMobilePreview)}
                            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                        >
                            {isMobilePreview ? 'Switch to Desktop' : 'Switch to Mobile'}
                        </button>
                    </div>

                    {template?.subCategory === 'SMS' ? (
                        <div className="w-[240px] h-[480px] mx-auto bg-gray-200 rounded-[1.5rem] shadow-inner border-[5px] border-black flex flex-col items-center justify-start relative">
                            <div className="w-full text-center text-xs py-1 bg-black text-white">
                                <span>12:45</span>
                            </div>
                            <div className="flex-1 w-full bg-white px-3 py-2 overflow-y-auto space-y-2 text-sm">
                                {body?.length > 0 ? (
                                    body.map((node, index) => (
                                        <div
                                            key={index}
                                            className="bg-blue-500 text-white px-3 py-1.5 rounded-xl self-end max-w-[85%] break-words"
                                        >
                                            {node.children.map((child: any, i: number) => {
                                                let content = <>{child.text}</>;
                                                if (child.bold) content = <strong key={i}>{content}</strong>;
                                                if (child.italic) content = <em key={i}>{content}</em>;
                                                if (child.underline) content = <u key={i}>{content}</u>;
                                                return <React.Fragment key={i}>{content}</React.Fragment>;
                                            })}
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-gray-500 italic text-center">No message to preview.</p>
                                )}
                            </div>
                            <div className="w-16 h-1.5 bg-gray-500 rounded-full my-1.5"></div>
                        </div>
                    ) : isMobilePreview ? (
                        <div className="w-[320px] h-[568px] mx-auto bg-gray-200 rounded-[1.5rem] shadow-inner border-[5px] border-black flex flex-col relative">
                            <div className="w-full text-center text-xs py-1 bg-black text-white">
                                <span>12:45</span>
                            </div>
                            <div className="flex-1 bg-white overflow-y-auto">
                                <div className="flex items-center px-4 py-2 border-b border-gray-200 bg-white">
                                    <Menu className="w-6 h-6 text-gray-600" />
                                    <img
                                        src="https://ssl.gstatic.com/ui/v1/icons/mail/rfr/logo_gmail_lockup_default_1x_r5.png"
                                        alt="Gmail"
                                        className="h-6 mx-auto"
                                    />
                                    <Search className="w-6 h-6 text-gray-600" />
                                </div>
                                <div className="p-2">
                                    {emails.map((email: any) => (
                                        <div
                                            key={email.id}
                                            className={`flex items-center px-2 py-2 border-b border-gray-100 ${!email.isRead ? 'bg-white font-semibold' : 'bg-gray-50'} ${selectedEmails.has(email.id) ? 'bg-blue-50' : ''}`}
                                            onClick={() => toggleEmailSelection(email.id)}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={selectedEmails.has(email.id)}
                                                onChange={() => toggleEmailSelection(email.id)}
                                                className="w-4 h-4 text-blue-600 rounded border-gray-300 mr-2"
                                                onClick={(e) => e.stopPropagation()}
                                            />
                                            <img src={email.avatar} alt="avatar" className="w-8 h-8 rounded-full mr-2" />
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between">
                                                    <span className={`text-sm ${!email.isRead ? 'text-gray-900' : 'text-gray-600'}`}>
                                                        {email.sender}
                                                    </span>
                                                    <span className="text-xs text-gray-500">{email.time}</span>
                                                </div>
                                                <div className="text-sm truncate">{email.subject}</div>
                                                <div className="text-xs text-gray-500 truncate">
                                                    {email.preview.length > 50 ? email.preview.substring(0, 50) + '...' : email.preview}
                                                </div>
                                            </div>
                                            <button
                                                className="p-1 text-gray-400 hover:text-yellow-400"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    // Handle star click
                                                }}
                                            >
                                                <Star className="w-5 h-5" fill={email.isStarred ? "currentColor" : "none"} stroke="currentColor" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="flex justify-around py-2 bg-white border-t border-gray-200">
                                <button className="p-2">
                                    <Apps className="w-6 h-6 text-gray-600" />
                                </button>
                                <button className="p-2">
                                    <Search className="w-6 h-6 text-gray-600" />
                                </button>
                                <button className="p-2">
                                    <Settings className="w-6 h-6 text-gray-600" />
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="h-[600px] flex flex-col bg-white border border-gray-300 rounded-lg" style={{ overflow: 'scroll' }}>
                            <div className="flex items-center px-4 py-2 border-b border-gray-200 bg-white">
                                <div className="flex items-center">
                                    <button className="p-2 hover:bg-gray-100 rounded-full mr-2">
                                        <svg className="w-5 h-5 text-gray-600" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"></path>
                                        </svg>
                                    </button>
                                    <img
                                        src="https://ssl.gstatic.com/ui/v1/icons/mail/rfr/logo_gmail_lockup_default_1x_r5.png"
                                        alt="Gmail"
                                        className="h-8"
                                    />
                                </div>
                                <div className="flex-1 max-w-2xl mx-4">
                                    <div className="relative">
                                        <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                                            <svg className="w-5 h-5 text-gray-500" viewBox="0 0 24 24" fill="currentColor">
                                                <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"></path>
                                            </svg>
                                        </div>
                                        <input
                                            type="text"
                                            placeholder="Search mail"
                                            className="w-full pl-10 pr-4 py-2 bg-gray-100 hover:bg-white hover:shadow-sm focus:bg-white focus:shadow-sm border-0 rounded-lg text-sm transition-all duration-200"
                                        />
                                    </div>
                                </div>
                                <div className="flex items-center space-x-1">
                                    <button className="p-2 hover:bg-gray-100 rounded-full">
                                        <svg className="w-5 h-5 text-gray-600" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"></path>
                                        </svg>
                                    </button>
                                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium ml-2">
                                        U
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-1">
                                <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
                                    <div className="p-4">
                                        <button className="w-full bg-blue-100 hover:bg-blue-200 text-blue-800 px-6 py-3 rounded-full font-medium text-sm flex items-center justify-center shadow-sm transition-colors">
                                            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                                                <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 14h-3v3h-2v-3H8v-2h3v-3h2v3h3v2zm-3-7V3.5L18.5 9H13z"></path>
                                            </svg>
                                            Compose
                                        </button>
                                    </div>
                                    <nav className="flex-1 overflow-y-auto">
                                        {sidebarItems.map((item, index) => (
                                            <div
                                                key={index}
                                                className={`flex items-center px-4 py-2 rounded-r-full hover:bg-gray-100 cursor-pointer text-sm ${item.active ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700'}`}
                                            >
                                                <span className="w-6 mr-3 flex items-center justify-center">
                                                    {item.name === 'Inbox' && (
                                                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                                            <path d="M19 3H4.99c-1.11 0-1.98.89-1.98 2L3 19c0 1.1.88 2 1.99 2H19c1.1 0 2-.9 2-2V5c0-1.11-.9-2-2-2zm0 12h-4c0 1.66-1.35 3-3 3s-3-1.34-3-3H4.99V5H19v10z"></path>
                                                        </svg>
                                                    )}
                                                    {item.name === 'Starred' && (
                                                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                                            <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"></path>
                                                        </svg>
                                                    )}
                                                    {item.name === 'Snoozed' && (
                                                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                                            <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"></path>
                                                        </svg>
                                                    )}
                                                    {item.name === 'Important' && (
                                                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"></path>
                                                        </svg>
                                                    )}
                                                    {item.name === 'Sent' && (
                                                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                                            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"></path>
                                                        </svg>
                                                    )}
                                                    {item.name === 'Drafts' && (
                                                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                                            <path d="M21.99 8c0-.72-.37-1.35-.94-1.7L12 1 2.95 6.3C2.38 6.65 2 7.28 2 8v10c0 1.1.9 1.99 2 1.99L16 19c.67 0 1.27-.33 1.63-.84L22 12l-4.37-6.16zM12 13L3.74 7.84 12 3l8.26 4.84L12 13z"></path>
                                                        </svg>
                                                    )}
                                                    {item.name === 'All Mail' && (
                                                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"></path>
                                                        </svg>
                                                    )}
                                                    {item.name === 'Spam' && (
                                                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"></path>
                                                        </svg>
                                                    )}
                                                    {item.name === 'Trash' && (
                                                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                                            <path d="M15 4V3H9v1H4v2h1v13c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V6h1V4h-5zm2 15H7V6h10v13z"></path>
                                                        </svg>
                                                    )}
                                                </span>
                                                <span>{item.name}</span>
                                                {item.count > 0 && (
                                                    <span className="ml-auto text-xs bg-gray-300 text-gray-700 px-2 py-0.5 rounded-full">
                                                        {item.count}
                                                    </span>
                                                )}
                                            </div>
                                        ))}
                                    </nav>
                                </div>
                                <div className="flex-1 flex flex-col bg-gray-50">
                                    <div className="flex items-center px-2 py-1 border-b border-gray-200 bg-white">
                                        <div className="flex items-center space-x-2">
                                            <input
                                                type="checkbox"
                                                checked={selectedEmails.size === emails.length}
                                                onChange={selectAllEmails}
                                                className="w-4 h-4 text-blue-600 rounded border-gray-300"
                                            />
                                            <button className="p-2 hover:bg-gray-100 rounded">
                                                <svg className="w-5 h-5 text-gray-600" viewBox="0 0 24 24" fill="currentColor">
                                                    <path d="M6 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm12 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-6 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"></path>
                                                </svg>
                                            </button>
                                            <button className="p-2 hover:bg-gray-100 rounded">
                                                <svg className="w-5 h-5 text-gray-600" viewBox="0 0 24 24" fill="currentColor">
                                                    <path d="M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z"></path>
                                                </svg>
                                            </button>
                                            <button className="p-2 hover:bg-gray-100 rounded">
                                                <svg className="w-5 h-5 text-gray-600" viewBox="0 0 24 24" fill="currentColor">
                                                    <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"></path>
                                                </svg>
                                            </button>
                                        </div>
                                        <div className="ml-auto flex items-center text-sm text-gray-500">
                                            <span>1-50 of 1,234</span>
                                            <button className="p-2 hover:bg-gray-100 rounded ml-2">
                                                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                                    <path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z"></path>
                                                </svg>
                                            </button>
                                            <button className="p-2 hover:bg-gray-100 rounded">
                                                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                                    <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z"></path>
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                    <div className="flex-1 overflow-auto">
                                        {emails.map((email: any) => (
                                            <div
                                                key={email.id}
                                                className={`flex items-center px-2 py-1 hover:shadow-sm border-b border-gray-100 cursor-pointer group ${!email.isRead ? 'bg-white font-semibold' : 'bg-gray-50'} ${selectedEmails.has(email.id) ? 'bg-blue-50' : ''}`}
                                                onClick={() => toggleEmailSelection(email.id)}
                                            >
                                                <div className="w-10 flex items-center justify-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedEmails.has(email.id)}
                                                        onChange={() => toggleEmailSelection(email.id)}
                                                        className="w-4 h-4 text-blue-600 rounded border-gray-300"
                                                        onClick={(e) => e.stopPropagation()}
                                                    />
                                                </div>
                                                <div className="w-10 flex items-center justify-center">
                                                    <button
                                                        className="p-1 opacity-0 group-hover:opacity-100 text-gray-400 hover:text-yellow-400"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            // Handle star click
                                                        }}
                                                    >
                                                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill={email.isStarred ? "currentColor" : "none"} stroke="currentColor">
                                                            <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"></path>
                                                        </svg>
                                                    </button>
                                                </div>
                                                <div className={`w-48 mr-4 flex-shrink-0 ${!email.isRead ? 'text-gray-900' : 'text-gray-600'} text-sm truncate`}>
                                                    {email.sender}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center text-sm">
                                                        <span className={`${!email.isRead ? 'text-gray-900' : 'text-gray-600'} mr-2 truncate`}>
                                                            {email.subject}
                                                        </span>
                                                        <span className="text-gray-500 truncate">
                                                            - {email.preview.length > 80 ? email.preview.substring(0, 80) + '...' : email.preview}
                                                        </span>
                                                    </div>
                                                </div>
                                                {email.hasAttachment && (
                                                    <div className="w-10 flex items-center justify-center">
                                                        <svg className="w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="currentColor">
                                                            <path d="M14.99 4.99L16.41 6.41 9.42 13.4 7.6 11.58 14.58 4.59 14.99 4.99zM3.41 2.86L2 4.27 7.52 9.79 6.59 10.71 5.2 9.33 3.41 11.12 5.8 13.5 3 16.3V20h3.7l-2.8-2.8 1.5-1.5 2.38 2.38L9.3 18l-1.4 1.42L16.73 22l1.41-1.41L3.41 2.86zM19.59 14.02L17.5 16.1l-1.38-1.38 2.1-2.1 1.38 1.38z"></path>
                                                        </svg>
                                                    </div>
                                                )}
                                                <div className={`w-16 text-right text-xs ${!email.isRead ? 'text-gray-900' : 'text-gray-500'}`}>
                                                    {email.time}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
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