import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import SlateEditor from '../../form/input/SlateEditor';
import { useNavigate } from 'react-router-dom';
import apiCall from '../../../utils/apiInterceptor';
import { generateMailScript, generateSMSScript } from '../CampaignUtils/campaignUtils';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store/store';

const EmailCampaignBuilder: React.FC<{ template: any }> = ({ template }) => {
    const user = useSelector((state: RootState) => state.user.user);
    const navigate = useNavigate();
    const [subject, setSubject] = useState(template?.subject || '');
    const [body, setBody] = useState([
        {
            type: 'paragraph',
            children: [{ text: 'This is the initial value' }],
        },
    ]);
    const [status, setStatus] = useState(template?.status || 'Draft');
    const [errors, setErrors] = useState<{ subject?: string; body?: string }>({});
    const [editorKey, setEditorKey] = useState(0);
    const [editorConfig, setEditorConfig] = useState<any>({ 'showToolBar': true })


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
        if (template._id) {
            setStatus(template.status);
        }
        if (template?.elements) {
            const transformedBody = template.elements.map((element: any) => {
                const { _id, ...rest } = element;
                return rest;
            });
            setBody(transformedBody);
        }
        if (template?.subCategory === 'SMS') {
            setEditorConfig((prev: any) => ({
                ...prev,
                'showToolBar': false,
                'maxChar': 160
            }))
        }
    }, [template]);

    const handleSave = async () => {
        try {
            if (!validate()) return;
            if (!status) {
                toast.warn('Please select status.');
                return;
            }

            const payload: any = {

                elements: body,
                status: status,
                subject: subject,
            };

            if (template.subCategory === 'SMS') {
                payload['popUpContent'] = generateSMSScript(template, user)
            }

            if (template.subCategory === 'Email') {
                payload['popUpContent'] = generateMailScript(template, user)
            }
            if (template?._id) {
                const endpoint = `/campaign/update-campaign/${template?._id}`;
                const res: any = await apiCall.put(endpoint, payload);
                if (res.success) {
                    toast.success('Campaign Saved.');
                    setTimeout(() => {
                        navigate('/campaign');
                    }, 1200);
                }
            }
        } catch (err) {
            console.error('Save failed:', err);
            toast.error('Failed to save layout.');
        }
    };

    const handleBodyChange = (newValue: any) => {
        setBody(newValue);
    };

    return (
        <div className="p-4 space-y-6">
            {/* Top bar */}
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">
                    {`${template.subCategory === 'SMS' ? 'SMS' : 'Email'} Template Builder`}
                </h2>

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

            {/* Subject */}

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

            {/* Editor and Preview Side by Side */}
            <div className="flex gap-4">
                {/* Editor - 3/4 */}
                <div className="w-3/4">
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

                {/* Preview - 1/4 */}
                <div className="w-1/2">
                    <h3 className="text-lg font-semibold mb-2">Preview</h3>

                    {template.subCategory === 'SMS' ? (
                        <div className="w-[240px] h-[480px] mx-auto bg-gray-200 rounded-[1.5rem] shadow-inner border-[5px] border-black flex flex-col items-center justify-start relative overflow-hidden">
                            <div className="w-full text-center text-xs py-1 bg-black text-white">
                                <span>12:45</span>
                            </div>

                            <div className="flex-1 w-full bg-white px-3 py-2 overflow-y-auto space-y-2 text-sm">
                                {body && body.length > 0 ? (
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

                    ) : (
                        // Default email preview
                        <div className="p-4 shadow-lg rounded-lg border border-gray-300">
                            {body && body.length > 0 ? (
                                body.map((node, index) => (
                                    <p key={index} className="mb-2 text-gray-800 leading-relaxed text-sm">
                                        {node.children.map((child: any, i: number) => {
                                            let content = <>{child.text}</>;

                                            if (child.bold) content = <strong key={i}>{content}</strong>;
                                            if (child.italic) content = <em key={i}>{content}</em>;
                                            if (child.underline) content = <u key={i}>{content}</u>;

                                            return <React.Fragment key={i}>{content}</React.Fragment>;
                                        })}
                                    </p>
                                ))
                            ) : (
                                <p className="text-gray-500 italic">No content to preview.</p>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default EmailCampaignBuilder;
