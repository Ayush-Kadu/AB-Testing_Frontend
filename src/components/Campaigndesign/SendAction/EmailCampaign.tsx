import React, { ForwardedRef, forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import SlateEditor from '../../form/input/SlateEditor';
import { useSelector } from 'react-redux';
import { generateMailScript, generateSMSScript } from '../CampaignUtils/campaignUtils';
import { RootState } from '../../../store/store';
import { Menu, Search, Settings } from 'lucide-react';
import { Apps } from '@mui/icons-material';

const EmailCampaignBuilder = forwardRef((props: any, contentRef: ForwardedRef<any>) => {
    const { template } = props;
    const user = useSelector((state: RootState) => state.user.user);

    const [subject, setSubject] = useState(template?.templateId?.subject || '');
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
    const [selectedEmails, setSelectedEmails] = useState(new Set());
    const [isMobilePreview, setIsMobilePreview] = useState(false);
    const [emails, setEmails] = useState<any>([]);

    const toggleEmailSelection = (emailId: any) => {
        const newSelected = new Set(selectedEmails);
        if (newSelected.has(emailId)) {
            newSelected.delete(emailId);
        } else {
            newSelected.add(emailId);
        }
        setSelectedEmails(newSelected);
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
                sender: appName,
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

            setEmails((prev: any) => [newEmail, ...prev]);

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
    }, [template, appName]);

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
                : template?.subCategory === 'Email'
                    ? generateMailScript(template, user)
                    : '';

        return {
            getData: () => ({
                elements: body,
                status: status,
                subject: subject,
                appName: appName,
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
                <div className="w-1/2 space-y-4">
                    <div>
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
                    <div>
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
                        <div className="flex bg-gray-200 rounded-md p-1">
                            <button
                                onClick={() => setIsMobilePreview(false)}
                                className={`p-2 rounded-md flex items-center ${
                                    !isMobilePreview ? 'bg-blue-500 text-white' : 'text-gray-600'
                                }`}
                                aria-label="Switch to Desktop"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-5 w-5"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                                    />
                                </svg>
                            </button>
                            <button
                                onClick={() => setIsMobilePreview(true)}
                                className={`p-2 rounded-md flex items-center ${
                                    isMobilePreview ? 'bg-blue-500 text-white' : 'text-gray-600'
                                }`}
                                aria-label="Switch to Mobile"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-5 w-5"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
                                    />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {template?.subCategory === 'SMS' ? (
                        <div className="w-[240px] h-[480px] mx-auto bg-gray-200 rounded-[1.5rem] shadow-inner border-[5px] border-black flex flex-col items-center justify-start relative">
                            <div className="w-full text-center text-xs py-1 bg-black text-white">
                                <span>12:45</span>
                            </div>
                            <div className="flex-1 w-full bg-white px-3 py-2 overflow-y-auto space-y-2 text-sm">
                                {body?.length > 0 ? (
                                    body.map((node: any, index: number) => (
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
                                {/* <div className="flex items-center px-4 py-2 border-b border-gray-200 bg-white">
                                    <Menu className="w-6 h-6 text-gray-600" />
                                    <img
                                        src="https://ssl.gstatic.com/ui/v1/icons/mail/rfr/logo_gmail_lockup_default_1x_r5.png"
                                        alt="Gmail"
                                        className="h-6 mx-auto"
                                    />
                                    <Search className="w-6 h-6 text-gray-600" />
                                </div> */}
                                <div className="p-2">
                                    {emails.length > 0 ? (
                                        <>
                                            <div
                                                key={emails[0].id}
                                                className={`flex items-center px-2 py-2 border-b border-gray-100 ${
                                                    !emails[0].isRead ? 'bg-white font-semibold' : 'bg-gray-50'
                                                } ${selectedEmails.has(emails[0].id) ? 'bg-blue-50' : ''}`}
                                                onClick={() => toggleEmailSelection(emails[0].id)}
                                            >
                                                <img
                                                    src={emails[0].avatar}
                                                    alt="avatar"
                                                    className="w-8 h-8 rounded-full mr-2"
                                                />
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex justify-between">
                                                        <span
                                                            className={`text-sm ${
                                                                !emails[0].isRead ? 'text-gray-900' : 'text-gray-600'
                                                            }`}
                                                        >
                                                            {emails[0].sender}
                                                        </span>
                                                        <span className="text-xs text-gray-500">{emails[0].time}</span>
                                                    </div>
                                                    <div className="text-sm truncate">{emails[0].subject}</div>
                                                    <div className="text-xs text-gray-500 truncate">
                                                        {emails[0].preview.length > 50
                                                            ? emails[0].preview.substring(0, 50) + '...'
                                                            : emails[0].preview}
                                                    </div>
                                                </div>
                                            </div>
                                            {Array.from({ length: 5 }).map((_, index) => (
                                                <div
                                                    key={`skeleton-${index}`}
                                                    className="px-2 py-2 border-b border-gray-100"
                                                >
                                                    <div className="h-4 bg-gray-300 rounded w-full"
                                                        style={{ height: '45px' }}
                                                    ></div>
                                                </div>
                                            ))}
                                        </>
                                    ) : (
                                        Array.from({ length: 5 }).map((_, index) => (
                                            <div
                                                key={`skeleton-${index}`}
                                                className="px-2 py-2 border-b border-gray-100"
                                            >
                                                <div className="h-4 bg-gray-300 rounded w-full"
                                                style={{ height: '45px' }}
                                                ></div>
                                            </div>
                                        ))
                                    )}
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
                        <div
                            className="h-[600px] flex flex-col bg-white border border-gray-300 rounded-lg"
                            style={{ overflow: 'scroll' }}
                        >
                            {/* <div className="flex items-center px-4 py-2 border-b border-gray-200 bg-white">
                                <div className="flex items-center">
                                    <img
                                        src="https://ssl.gstatic.com/ui/v1/icons/mail/rfr/logo_gmail_lockup_default_1x_r5.png"
                                        alt="Gmail"
                                        className="h-8"
                                    />
                                </div>
                                <div className="flex-1 max-w-2xl mx-4">
                                    <div className="relative">
                                        <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                                            <svg
                                                className="w-5 h-5 text-gray-500"
                                                viewBox="0 0 24 24"
                                                fill="currentColor"
                                            >
                                                <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
                                            </svg>
                                        </div>
                                        <input
                                            type="text"
                                            placeholder="Search mail"
                                            className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg text-sm transition-all duration-200 focus:bg-white focus:shadow-sm border-0"
                                        />
                                    </div>
                                </div>
                                <div className="flex items-center space-x-1">
                                    <button className="p-2 bg-gray-100 rounded-full">
                                        <svg
                                            className="w-5 h-5 text-gray-600"
                                            viewBox="0 0 24 24"
                                            fill="currentColor"
                                        >
                                            <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
                                        </svg>
                                    </button>
                                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium ml-2">
                                        U
                                    </div>
                                </div>
                            </div> */}
                            <div className="flex flex-1">
                                <div className="flex-1 flex flex-col bg-gray-50">
                                    <div className="flex-1 overflow-auto">
                                        {emails.length > 0 ? (
                                            <>
                                                <div
                                                    style={{height: '45px', marginLeft: "23px"}}
                                                    key={emails[0].id}
                                                    className={`flex items-center px-2 py-1 shadow-sm ml-[15px] border-b border-gray-100 cursor-pointer group ${
                                                        !emails[0].isRead ? 'bg-white font-semibold' : 'bg-gray-50'
                                                    } ${selectedEmails.has(emails[0].id) ? 'bg-blue-50' : ''}`
                                                }
                                                    onClick={() => toggleEmailSelection(emails[0].id)}
                                                >
                                                    <div
                                                        className={`mr-4 flex-shrink-0 text-sm truncate ${
                                                            !emails[0].isRead ? 'text-gray-900' : 'text-gray-600'
                                                        }`}
                                                    >
                                                        {emails[0].sender}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center text-sm">
                                                            <span
                                                                className={`mr-2 truncate ${
                                                                    !emails[0].isRead
                                                                        ? 'text-gray-900'
                                                                        : 'text-gray-600'
                                                                }`}
                                                            >
                                                                {emails[0].subject}
                                                            </span>
                                                            <span className="text-gray-500 truncate">
                                                                -{' '}
                                                                {emails[0].preview.length > 80
                                                                    ? emails[0].preview.substring(0, 80) + '...'
                                                                    : emails[0].preview}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    {emails[0].hasAttachment && (
                                                        <div className="w-10 flex items-center justify-center">
                                                            <svg
                                                                className="w-4 h-4 text-gray-400"
                                                                viewBox="0 0 24 24"
                                                                fill="currentColor"
                                                            >
                                                                <path d="M19.41 7.41l-4.83-4.83c-.37-.37-.88-.58-1.41-.58H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8.83c0-.53-.21-1.04-.59-1.42zM14.8 15H12v-2h2.8l-2.4-2.4 1.41-1.41 4.24 4.24-4.24 4.24-1.41-1.41 2.4-2.4zM7 7h5v1.5H7V7zm0 3h10v1.5H7V10zm0 3h5v1.5H7V13z" />
                                                            </svg>
                                                        </div>
                                                    )}
                                                    <div
                                                        className={`w-16 text-right text-xs ${
                                                            !emails[0].isRead ? 'text-gray-900' : 'text-gray-500'
                                                        }`}
                                                    >
                                                        {emails[0].time}
                                                    </div>
                                                </div>
                                                {Array.from({ length: 5 }).map((_, index) => (
                                                    <div
                                                        key={`skeleton-${index}`}
                                                        className="px-2 py-1 ml-[15px] border-b border-gray-100"
                                                    >
                                                        <div className="h-4 bg-gray-300 rounded w-full"
                                                        style={{ height: '45px' }}
                                                        ></div>
                                                    </div>
                                                ))}
                                            </>
                                        ) : (
                                            Array.from({ length: 5 }).map((_, index) => (
                                                <div
                                                    key={`skeleton-${index}`}
                                                    className="px-2 py-1 ml-[15px] border-b border-gray-100"
                                                >
                                                    <div className="h-4 bg-gray-300 rounded w-full"
                                                    style={{ height: '45px' }}
                                                    ></div>
                                                </div>
                                            ))
                                        )}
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