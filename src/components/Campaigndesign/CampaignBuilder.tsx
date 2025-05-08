import React, { useEffect, useState, useRef  } from 'react';
import apiCall from '../../utils/apiInterceptor';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
// import { getFilterScript } from './CampaignUtils/campaignFilters';
// import { setMilliseconds } from 'date-fns';
// import { getTriggerCode } from './CampaignUtils/triggers';
import { generateWidgetScript } from './CampaignUtils/campaignUtils';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import EmailCampaignBuilder from './SendAction/EmailCampaign';
import Offer from './Templates/OnsiteAction/LightBoxPopup/Offer';
// Define types for our elements
type ElementStyle = {
    color?: string;
    fontSize?: string;
    fontFamily?: string;
    fontWeight?: string;
    backgroundColor?: string;
    width?: string;
    padding?: string;
    margin?: string;
    marginTop?: string;
    marginRight?: string;
    marginBottom?: string;
    marginLeft?: string;
    border?: string;
    borderRadius?: string;
    cursor?: string;
};

type BaseElement = {
    id: string;
    type: string;
    style: ElementStyle;
};

type HeadingElement = BaseElement & {
    type: 'heading';
    content: string;
};

type TextElement = BaseElement & {
    type: 'text';
    content: string;
};

type ImageElement = BaseElement & {
    type: 'image';
    src: string;
    alt: string;
    file?: File;
};

type InputElement = BaseElement & {
    type: 'input';
    placeholder: string;
};

type ButtonElement = BaseElement & {
    type: 'button';
    content: string;
};

type Element = HeadingElement | TextElement | ImageElement | InputElement | ButtonElement;

const CampaignBuilder: React.FC = () => {
    const { id } = useParams();
    const navigate = useNavigate()
    const [currentTemplate, setCurrentTemplate] = useState<any>({})
    const [mainColor, setMainColor] = useState<any>('')
    const location = useLocation()
    const templateId = location.state?.templateId
    const user = useSelector((state: RootState) => state.user.user);
    const contentRef: any = useRef({});
    const [elements, setElements] = useState<Element[]>([
        {
            id: 'heading-1',
            type: 'heading',
            content: '10% OFF your first order',
            style: { color: '#333333', fontSize: '24px', fontFamily: 'Arial' }
        },
        {
            id: 'image-1',
            type: 'image',
            src: 'https://images.pexels.com/photos/5872364/pexels-photo-5872364.jpeg?auto=compress&cs=tinysrgb&w=600',
            alt: 'Product image',
            style: { width: '100%', borderRadius: '4px' }
        },
        {
            id: 'input-1',
            type: 'input',
            placeholder: 'Email',
            style: { width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd', marginTop: '10px' }
        },
        {
            id: 'button-1',
            type: 'button',
            content: 'CONTINUE',
            style: { width: '100%', padding: '12px', backgroundColor: '#ffffff', color: '#000000', border: 'none', borderRadius: '2px', marginTop: '10px', cursor: 'pointer' }
        }
    ]);

    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');
    const [mainFont, setMainFont] = useState<string>('Arial');
    // const [secondaryFont, setSecondaryFont] = useState<string>('Sans-serif');
    const [status, setStatus] = useState<any>('')



    const fetchCampaign = async (campaignId: string) => {
        try {
            if (!campaignId) {
                alert('Please provide a template id')
                return
            }
            let template: any = await apiCall.get('/campaign/get-campaign/' + campaignId)
            if (template.success) {
                template = template?.data
                if (!template?.elements?.length) {
                    let mainTemp: any = await apiCall.get('/templates/get-template/' + templateId)
                    if (mainTemp?.success) {
                        console.log('mainTemp: ', mainTemp);
                        setElements(mainTemp?.data?.elements);
                        template.elements = mainTemp?.data?.elements
                        template.subject = mainTemp?.data?.subject
                    }
                }
                setMainColor(template?.mainColor)
                setStatus(template?.status)
                setCurrentTemplate(template)
                if (template?.elements && template.elements.length) {
                    setElements(template?.elements);
                }
            }
        } catch (error) {
            console.log('error: ', error);

        }
    }

    useEffect(() => {
        if (id) {
            fetchCampaign(id)
        }
    }, [id])


    // const moveElement = (id: string, direction: 'up' | 'down') => {
    //     setElements((prev) => {
    //         const index = prev.findIndex((el) => el.id === id);
    //         if (index === -1) return prev;

    //         const newIndex = direction === 'up' ? index - 1 : index + 1;
    //         if (newIndex < 0 || newIndex >= prev.length) return prev;

    //         const newElements = [...prev];
    //         const [movedItem] = newElements.splice(index, 1);
    //         newElements.splice(newIndex, 0, movedItem);
    //         return newElements;
    //     });
    // };

    // Get the currently selected element
    const selectedElement = elements.find(el => el.id === selectedId);

    // Update an element's properties
    const updateElement = (id: string, updates: Partial<Element>) => {
        setElements(elements.map((el: any) =>
            el.id === id ? { ...el, ...updates } : el
        ));
    };

    // // Add a new element
    // const addElement = (type: 'heading' | 'text' | 'image' | 'input' | 'button') => {
    //     const newId = `${type}-${elements.length + 1}`;

    //     let newElement: Element;

    //     switch (type) {
    //         case 'heading':
    //             newElement = {
    //                 id: newId,
    //                 type: 'heading',
    //                 content: 'New Heading',
    //                 style: { color: '#333333', fontSize: '24px', fontFamily: mainFont }
    //             };
    //             break;
    //         case 'text':
    //             newElement = {
    //                 id: newId,
    //                 type: 'text',
    //                 content: 'New text paragraph',
    //                 style: { color: '#333333', fontSize: '16px', fontFamily: secondaryFont }
    //             };
    //             break;
    //         case 'image':
    //             newElement = {
    //                 id: newId,
    //                 type: 'image',
    //                 src: '',
    //                 alt: 'placeholder',
    //                 style: { width: '100%', margin: '10px 0' }
    //             };
    //             break;
    //         case 'input':
    //             newElement = {
    //                 id: newId,
    //                 type: 'input',
    //                 placeholder: 'Enter text...',
    //                 style: { width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd' }
    //             };
    //             break;
    //         case 'button':
    //             newElement = {
    //                 id: newId,
    //                 type: 'button',
    //                 content: 'Button',
    //                 style: { width: '100%', padding: '10px', backgroundColor: mainColor, color: '#ffffff', border: 'none', borderRadius: '4px', cursor: 'pointer' }
    //             };
    //             break;
    //         default:
    //             // TypeScript will complain if we don't handle all cases
    //             throw new Error(`Unsupported element type: ${type}`);
    //     }

    //     setElements([...elements, newElement]);
    //     setSelectedId(newId);
    // };

    // Remove an element
    const removeElement = (id: string) => {
        setElements(elements.filter(el => el.id !== id));
        if (selectedId === id) setSelectedId(null);
    };


    const handleSave = async () => {
        try {
            // Step 1: Clone elements to avoid mutating state
            const updatedElements: any = [...elements];

            // Step 2: Upload images and replace blob URLs
            for (let i = 0; i < updatedElements.length; i++) {
                const el = updatedElements[i];
                if (el.type === 'image' && el.src?.startsWith('blob:') && el.file) {
                    const formData = new FormData();
                    formData.append('file', el.file); // Assuming el.file is a File object

                    // Replace this with your actual image upload API
                    const uploadRes: any = await apiCall.postForm('/campaign/upload-file', formData);

                    if (uploadRes.success && uploadRes.uploadUrl) {
                        updatedElements[i].src = uploadRes.uploadUrl;
                    } else {
                        throw new Error('Image upload failed');
                    }
                }
            }


            // Step 3: Construct final payload
            const payload = {
                elements: updatedElements,
                isActive: false,
                templateId,
                mainColor,
                popUpContent: generateWidgetScript(updatedElements, currentTemplate, user, mainColor),
                status: status
            };
            let res: any;

            if (currentTemplate?._id) {
                const endpoint = `/campaign/update-campaign/${currentTemplate._id}`;
                res = await apiCall.put(endpoint, payload);
            } else {
                res = await apiCall.post('/campaign/create-campaign', payload);
            }

            if (res.success) {
                toast.success('Progress saved');
                setCurrentTemplate(res.data);
                if (!currentTemplate?._id) {
                    const id = res.data?._id;
                    navigate(`/create-campaign/${id}`);
                }
            }

        } catch (err) {
            console.error("Save failed:", err);
            alert("Failed to save layout.");
        }
    };



    const handleSubmit = async () => {


        if (contentRef.current && contentRef.current.getData) {
            const data = contentRef.current.getData();

            const payload = {
                popUpContent: data?.popUpContent,
                status: status
            }
            const res: any = await apiCall.put('/campaign/script-update/' + currentTemplate._id, payload)
            console.log('res: ', res);
            

            // You can now send this data to an API or store it in your global state
            // Example:
            // apiCall('/api/save-offer', 'POST', data).then(response => {
            //     toast.success("Offer saved successfully!");
            // })
        }

        // if (currentTemplate._id) {
        //     const content = contentRef.current.getData();
        //     console.log('content: ', content);
        //    return
        //     if (!status) {
        //         toast.warning('Please select status.')
        //         return
        //     }
        //     await handleSave()

            // const payload = {
            //     popUpContent: generateWidgetScript(currentTemplate.elements, currentTemplate, user),
            //     status: status
            // }
            // const res: any = await apiCall.put('/campaign/script-update/' + currentTemplate._id, payload)
            // console.log('res: ', res);


        //     navigate(`/campaign`)
        // } else {
        //     toast.info("Please save the progress before proceeds.")
        // }
    }


    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, id: string) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const tempUrl = URL.createObjectURL(file);

        setElements(prev =>
            prev.map(el =>
                el.id === id ? { ...el, src: tempUrl, file } : el
            )
        );
    };

    const handleRemoveImage = (id: string) => {
        setElements(prev => prev.filter(el => el.id !== id)); // Removes the element with the specified id
    };


    return (
        <>
            <ToastContainer />
            <div className="sticky top-16 z-50 h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4">
                <span className="text-sm font-medium text-gray-800">
                    {`${currentTemplate.category}/${currentTemplate.subCategory}`}
                </span>

                <div className="flex items-center gap-2">
                    <select
                        value={status || ''}
                        className="px-3 py-1.5 text-sm bg-white border border-gray-300 rounded"
                        onChange={(e) => setStatus(e.target.value)}
                    >
                        <option value="">Select Status</option>
                        <option value="draft">Draft</option>
                        <option value="published">Publish</option>
                    </select>
                    <button
                        className="px-4 py-1.5 text-sm bg-orange-500 text-white rounded"
                        onClick={handleSubmit}
                    >
                        Submit
                    </button>
                </div>
            </div>


            {currentTemplate.category === 'Onsite Action' && (
                <div className="flex bg-gray-100">
                    {currentTemplate.campaignName === 'Offer' && <Offer ref={contentRef}/>}
                </div>
            )}

            {(currentTemplate?.category === 'Send Action' && currentTemplate.subCategory === 'Email') && (
                <EmailCampaignBuilder template={currentTemplate} />
            )}
            {(currentTemplate?.category === 'Send Action' && currentTemplate.subCategory === 'SMS') && (
                <EmailCampaignBuilder template={currentTemplate} />
            )}
        </>

    );
};

export default CampaignBuilder;