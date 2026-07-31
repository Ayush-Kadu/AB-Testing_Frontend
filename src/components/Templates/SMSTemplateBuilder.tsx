import React, { useEffect, useState } from 'react';
import SlateEditor from '../form/input/SlateEditor';
import { toast } from 'react-toastify';
import apiCall from '../../utils/apiInterceptor';
import { useNavigate } from 'react-router-dom';

const SMSTemplateBuilder: React.FC<{ template: any }> = ({ template }) => {
    const navigate = useNavigate()
    const [body, setBody] = useState([
        {
            type: 'paragraph',
            children: [{ text: 'This is the initial value.' }],
        },
    ]);
    const [status, setStatus] = useState(template?.status || 'Draft');
    const [errors, setErrors] = useState<{ body?: string }>({});
    const [editorKey, setEditorKey] = useState(0);
    const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');
    
    // SMS sending states
    const [recipientPhone, setRecipientPhone] = useState('');
    const [smsMessage, setSmsMessage] = useState('');
    const [isSendingSMS, setIsSendingSMS] = useState(false);

    const validate = () => {
        const newErrors: typeof errors = {};
        if (!body || body.length === 0 || !body[0]?.children[0]?.text.trim()) {
            newErrors.body = 'SMS body is required';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    useEffect(() => {
        if (template?.elements) {
            const transformedBody = template.elements.map((element: any) => {
                const { _id, ...rest } = element;
                return rest;
            });
            if(transformedBody.length){
                setBody(transformedBody);
            }
        }
    }, [template]);

    const handleSave = async () => {
        try {
            if (!validate()) return;
            if (!status) {
                toast.warn('Please select status.')
                return;
            }
            const payload = {
                "elements": body,
                status: status
            };
            if (template?._id) {
                const endpoint = `templates/edit-template/${template?._id}`;
                const res: any = await apiCall.put(endpoint, payload);
                if (res.success) {
                    toast.success('Progress saved');
                    setTimeout(() => {
                        navigate('/templates');
                    }, 1200);
                }
            }
        } catch (err) {
            console.error("Save failed:--", err);
            toast.error("Failed to save layout.");
        }
    };

    const handleSendSMS = async () => {
        if (!recipientPhone || !smsMessage) {
            toast.error("Recipient's Phone Number and Message are required.");
            return;
        }

        setIsSendingSMS(true);
        try {
            const response = await fetch("https://urlpt-api.onrender.comE_BACKEND_URL}/send-message", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ body: smsMessage, to: recipientPhone }),
            });

            if (response.ok) {
                toast.success("SMS sent successfully!");
                setRecipientPhone("");
                setSmsMessage("");
            } else {
                throw new Error("Failed to send message");
            }
        } catch (error) {
            console.error("Error sending message:", error);
            toast.error("Failed to send message");
        } finally {
            setIsSendingSMS(false);
        }
    };

    const handleBodyChange = (newValue: any) => {
        setBody(newValue);
        // Auto-fill SMS message with template content
        if (newValue && newValue[0]?.children[0]?.text) {
            setSmsMessage(newValue[0].children[0].text);
        }
    };

    return (
        <div className="p-4 space-y-6">
            {/* Top bar with Save button and status dropdown */}
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">SMS Campaign Builder</h2>
                <div className="flex items-center gap-3">
                    <select
                        className="border px-3 py-2 rounded-md shadow-sm focus:outline-none"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                    >
                        <option value="draft">Draft</option>
                        <option value="published">Publish</option>
                    </select>
                    <button
                        onClick={handleSave}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                        Save
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column - SMS Content */}
                <div className="space-y-4">
                    {/* Body Editor */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Body <span className="text-red-500">*</span></label>
                        <div className="border rounded-md p-2 shadow-sm">
                            <SlateEditor 
                                key={editorKey}
                                initialValue={body} 
                                onChange={handleBodyChange} 
                            />
                        </div>
                        {errors.body && <p className="text-red-500 text-sm mt-1">{errors.body}</p>}
                    </div>

                    {/* Manual SMS Sending Section */}
                    <div className="border rounded-lg p-4 bg-gray-50">
                        <h3 className="text-lg font-semibold mb-3">Send SMS Now</h3>
                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Recipient's Phone Number
                                </label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="+1234567890"
                                    value={recipientPhone}
                                    onChange={(e) => setRecipientPhone(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Message
                                </label>
                                <div className="flex gap-2 mb-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (body && body[0]?.children[0]?.text) {
                                                setSmsMessage(body[0].children[0].text);
                                                toast.success("Template content copied to message!");
                                            }
                                        }}
                                        className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
                                    >
                                        Use Template
                                    </button>
                                </div>
                                <textarea
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    rows={4}
                                    placeholder="Type your message here..."
                                    value={smsMessage}
                                    onChange={(e) => setSmsMessage(e.target.value)}
                                />
                            </div>
                            <button
                                onClick={handleSendSMS}
                                disabled={isSendingSMS}
                                className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                            >
                                {isSendingSMS ? 'Sending...' : 'Send SMS'}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Column - Preview */}
                <div>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Preview</label>
                        <div className="flex gap-2 mb-3">
                            <button
                                className={`p-2 rounded ${viewMode === 'desktop' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
                                onClick={() => setViewMode('desktop')}
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                            </button>
                            <button
                                className={`p-2 rounded ${viewMode === 'mobile' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
                                onClick={() => setViewMode('mobile')}
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                </svg>
                            </button>
                        </div>
                    </div>
                    
                    <div className={`border-2 border-gray-300 rounded-lg p-4 ${viewMode === 'mobile' ? 'max-w-sm mx-auto' : ''}`}>
                        <div className="text-center">
                            <div className="text-sm text-gray-500 mb-2">12:45</div>
                            <div className="bg-gray-100 rounded-lg p-3 min-h-[200px] flex items-center justify-center">
                                <p className="text-gray-500">
                                    {body && body[0]?.children[0]?.text ? 
                                        body[0].children[0].text : 
                                        'No message to preview.'
                                    }
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SMSTemplateBuilder;
