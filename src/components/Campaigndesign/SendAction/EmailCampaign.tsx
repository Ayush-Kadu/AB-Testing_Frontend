import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import SlateEditor from '../../form/input/SlateEditor';
import { useNavigate } from 'react-router-dom';
import apiCall from '../../../utils/apiInterceptor';
import { generateMailScript } from '../CampaignUtils/campaignUtils';

const EmailCampaignBuilder: React.FC<{ template: any }> = ({ template }) => {
    const navigate = useNavigate()
    const [subject, setSubject] = useState(template?.subject || '');
    const [body, setBody] = useState([
        {
            type: 'paragraph',
            children: [{ text: 'This is the initial value' }],
        },
    ]);
    const [status, setStatus] = useState(template?.status || 'Draft');
    const [errors, setErrors] = useState<{ subject?: string; body?: string }>({});
    // Use this to force re-renders of the SlateEditor component
    const [editorKey, setEditorKey] = useState(0);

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
        if(template._id){
            setStatus(template.status)
        }
        if (template?.elements) {
            const transformedBody = template.elements.map((element: any) => {
                // Remove '_id' from the element
                const { _id, ...rest } = element;
                return rest;
            });
            setBody(transformedBody);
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
                popUpContent: generateMailScript(template),
                "elements": body,
                status: status,
                subject: subject
            };
            if (template?._id) {
                const endpoint = `/campaign/update-campaign/${template?._id}`;
                const res: any = await apiCall.put(endpoint, payload);
                console.log('res: ', res);
                if (res.success) {
                    toast.success('Campaign Saved.');
                    setTimeout(() => {
                        navigate('/campaign');
                    }, 1200);
                }
            }
        } catch (err) {
            console.error("Save failed:", err);
            toast.error("Failed to save layout.");
        }
    };

    

    const handleBodyChange = (newValue: any) => {
        setBody(newValue);
    };

    return (
        <div className="p-4 space-y-6">
            
            
            {/* Top bar with Save button and status dropdown */}
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Email Template Builder</h2>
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

            {/* Subject Input */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subject <span className="text-red-500">*</span></label>
                <input
                    type="text"
                    className="w-full px-4 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Enter email subject"
                />
                {errors.subject && <p className="text-red-500 text-sm mt-1">{errors.subject}</p>}
            </div>

            

            {/* Body Editor */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Body <span className="text-red-500">*</span></label>
                <div className="border rounded-md p-2 shadow-sm">
                    {/* Using key to force re-render when content changes */}
                    <SlateEditor 
                        key={editorKey}
                        initialValue={body} 
                        onChange={handleBodyChange} 
                    />
                </div>
                {errors.body && <p className="text-red-500 text-sm mt-1">{errors.body}</p>}
            </div>
        </div>
    );
};

export default EmailCampaignBuilder;