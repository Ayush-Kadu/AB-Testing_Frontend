import React, {
    ForwardedRef,
    forwardRef,
    useEffect,
    useImperativeHandle,
    useState,
} from 'react';
import SlateEditor from '../../form/input/SlateEditor';
import { useSelector } from 'react-redux';
import { generateMailScript, generateSMSScript } from '../CampaignUtils/campaignUtils';
import { RootState } from '../../../store/store';

const EmailCampaignBuilder = forwardRef((props: any, contentRef: ForwardedRef<any>) => {
    const { template } = props;

    const user = useSelector((state: RootState) => state.user.user);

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
    const [editorConfig, setEditorConfig] = useState<any>({ showToolBar: true });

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
        console.log('template: ', template);
        if (template?._id) {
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
                showToolBar: false,
                maxChar: 160,
            }));
        }
    }, [template]);

    const handleBodyChange = (newValue: any) => {
        setBody(newValue);
    };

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
            {/* Top bar */}
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">
                    {`${template?.subCategory === 'SMS' ? 'SMS' : 'Email'} Campaign Builder`}
                </h2>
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

            {/* Editor and Preview */}
            <div className="flex gap-4">
                {/* Editor */}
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

                {/* Preview */}
                <div className="w-1/2">
                    <h3 className="text-lg font-semibold mb-2">Preview</h3>

                    {template?.subCategory === 'SMS' ? (
                        <div className="w-[240px] h-[480px] mx-auto bg-gray-200 rounded-[1.5rem] shadow-inner border-[5px] border-black flex flex-col items-center justify-start relative overflow-hidden">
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
                    ) : (
                        <div className="p-4 shadow-lg rounded-lg border border-gray-300">
                            {body?.length > 0 ? (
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
});

export default EmailCampaignBuilder;
