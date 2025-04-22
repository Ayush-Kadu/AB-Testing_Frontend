import React, { useEffect, useState } from 'react';
import { Trash2, Plus, Monitor, Smartphone, Save } from 'lucide-react';
import apiCall from '../../utils/apiInterceptor';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import { getFilterScript } from './CampaignUtils/campaignFilters';
import { setMilliseconds } from 'date-fns';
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
    const [secondaryFont, setSecondaryFont] = useState<string>('Sans-serif');

    const getTriggerCode = (triggerData: any) => {
        if (triggerData?.triggerType === "Time On Page") {
            return `setTimeout(() => {
                showPopUp()
            }, Number('${triggerData.timeOnPage}') * 1000);`

        }
        if (triggerData.triggerType === "Exit intent") {
            return `        
                document.addEventListener("mouseout", function (evt) {
                    if (popUpShown) return;
                    if (evt.toElement == null && evt.relatedTarget == null) {
                        popUpShown = true;
                        showPopUp();
                    }
                });
            `;
        }
        if (triggerData.triggerType === "scroll") {
            return `
                if (popUpShown) return;
                window.addEventListener("scroll", () => {
               
                const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
                const scrollPercentage = (window.scrollY / scrollableHeight) * 100;

                if (!popUpShown && scrollPercentage >= ${triggerData.scroll}) {
                    showPopUp();
                }
            });
                        `;
        }
        if (triggerData.triggerType === "Date And Time") {
            return `
                function checkTimeForPopup() {
                const startTime = new Date("${triggerData?.startTime}").getTime();
                const endTime = new Date("${triggerData?.endTime}").getTime();
        
                function showOrHidePopup() {
                    const currentTime = new Date().getTime();
                    
                    if (currentTime >= startTime && currentTime <= endTime) {
                        if (!popUpShown) {
                            showPopUp();
                        }
                    } else if (currentTime > endTime && popUpShown) {
                        const popup = document.querySelector('[data-popup="true"]');
                        if (popup) {
                            document.body.removeChild(popup);
                            popUpShown = false;
                        }
                    }
                }
        
                // Run check every second
                setInterval(showOrHidePopup, 1000);
            }
        
            checkTimeForPopup();
                        `;
        }


        return `showPopUp()`
    }


    function generateWidgetScript(elements: any) {
        const safeJson = JSON.stringify(elements);
        const trigger = getTriggerCode(currentTemplate)


        // const filterScript = getFilterScript(filters);
        // const hasFilterScript = filterScript && filterScript.trim() !== "";

        return `(function () {
                const elements = ${safeJson};
        
                const main = () => {
                    let popUpShown = false
                    var showPopUp = () => {
                        const container = document.createElement('div');
                        container.id = 'custom-widget-container';
                        container.setAttribute('data-popup', 'true');
                        container.style.position = 'fixed';  // Fixed position for the popup
                        container.style.top = '50%';         // Centered vertically
                        container.style.left = '50%';        // Centered horizontally
                        container.style.transform = 'translate(-50%, -50%)'; // Adjustment for centering
                        container.style.zIndex = '9999';     // Ensure the popup is above other content
                        container.style.maxWidth = '400px';
                        container.style.width = '90%';
                        container.style.margin = '20px auto';
                        container.style.padding = '20px';
                        container.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
                        container.style.borderRadius = '8px';
                        container.style.fontFamily = 'Arial, sans-serif';
                        container.style.backgroundColor = '${currentTemplate.mainColor}';
    
                        const applyStyles = (el, styles) => {
                            for (let key in styles) {
                                el.style[key] = styles[key];
                            }
                        };
    
                        elements.forEach(item => {
                            let el;
                            switch (item.type) {
                                case 'heading':
                                    el = document.createElement('h2');
                                    el.textContent = item.content;
                                    break;
                                case 'image':
                                    el = document.createElement('img');
                                    el.src = item.src;
                                    el.alt = item.alt || '';
                                    break;
                                case 'input':
                                    el = document.createElement('input');
                                    el.placeholder = item.placeholder || '';
                                    break;
                                case 'button':
                                    el = document.createElement('button');
                                    el.textContent = item.content;
                                    break;
                                default:
                                    return;
                            }
    
                            el.id = item.id;
                            applyStyles(el, item.style || {});
                            container.appendChild(el);
                    });
    
                    document.body.appendChild(container);
                    popUpShown = true
                }
    
                ${trigger}
            };
        
                if (document.readyState === 'loading') {
                    document.addEventListener('DOMContentLoaded', main);
                } else {
                    main();
                }
            })();`;
    }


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
                        setElements(mainTemp?.data?.elements);
                    }
                }
                setMainColor(template?.mainColor)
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


    const moveElement = (id: string, direction: 'up' | 'down') => {
        setElements((prev) => {
            const index = prev.findIndex((el) => el.id === id);
            if (index === -1) return prev;

            const newIndex = direction === 'up' ? index - 1 : index + 1;
            if (newIndex < 0 || newIndex >= prev.length) return prev;

            const newElements = [...prev];
            const [movedItem] = newElements.splice(index, 1);
            newElements.splice(newIndex, 0, movedItem);
            return newElements;
        });
    };

    // Get the currently selected element
    const selectedElement = elements.find(el => el.id === selectedId);

    // Update an element's properties
    const updateElement = (id: string, updates: Partial<Element>) => {
        setElements(elements.map((el: any) =>
            el.id === id ? { ...el, ...updates } : el
        ));
    };

    // Add a new element
    const addElement = (type: 'heading' | 'text' | 'image' | 'input' | 'button') => {
        const newId = `${type}-${elements.length + 1}`;

        let newElement: Element;

        switch (type) {
            case 'heading':
                newElement = {
                    id: newId,
                    type: 'heading',
                    content: 'New Heading',
                    style: { color: '#333333', fontSize: '24px', fontFamily: mainFont }
                };
                break;
            case 'text':
                newElement = {
                    id: newId,
                    type: 'text',
                    content: 'New text paragraph',
                    style: { color: '#333333', fontSize: '16px', fontFamily: secondaryFont }
                };
                break;
            case 'image':
                newElement = {
                    id: newId,
                    type: 'image',
                    src: '/api/placeholder/400/300',
                    alt: 'placeholder',
                    style: { width: '100%', margin: '10px 0' }
                };
                break;
            case 'input':
                newElement = {
                    id: newId,
                    type: 'input',
                    placeholder: 'Enter text...',
                    style: { width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd' }
                };
                break;
            case 'button':
                newElement = {
                    id: newId,
                    type: 'button',
                    content: 'Button',
                    style: { width: '100%', padding: '10px', backgroundColor: mainColor, color: '#ffffff', border: 'none', borderRadius: '4px', cursor: 'pointer' }
                };
                break;
            default:
                // TypeScript will complain if we don't handle all cases
                throw new Error(`Unsupported element type: ${type}`);
        }

        setElements([...elements, newElement]);
        setSelectedId(newId);
    };

    // Remove an element
    const removeElement = (id: string) => {
        setElements(elements.filter(el => el.id !== id));
        if (selectedId === id) setSelectedId(null);
    };


    const handleSave = async () => {
        try {


            const payload = {
                "elements": elements,
                "isActive": false,
                "templateId": templateId,
                "mainColor": mainColor
            }
            if (currentTemplate?._id) {
                const endpoint = `/campaign/update-campaign/${currentTemplate?._id}`
                const res: any = await apiCall.put(endpoint, payload)
                console.log('res: ', res);
                if (res.success) {
                    toast.success('Progress saved')
                    setCurrentTemplate(res?.data)
                }
            } else {
                const res: any = await apiCall.post('/campaign/create-campaign', payload)
                if (res.success) {
                    toast.success('Progress saved')
                    setCurrentTemplate(res?.data)
                    const id = res.data?._id
                    navigate(`/create-campaign/${id}`)
                }
            }

        } catch (err) {
            console.error("Save failed:", err);
            alert("Failed to save layout.");
        }
    };

    const handleNext = async () => {

        if (currentTemplate._id) {
            const payload = {
                popUpContent: generateWidgetScript(currentTemplate.elements)
            }
            const res: any = await apiCall.put('/campaign/script-update/' + currentTemplate._id, payload)
            console.log('res: ', res);


            navigate(`/campaign`)
        } else {
            toast.info("Please save the progress before proceeds.")
        }
    }

    return (
        <div className="flex h-screen bg-gray-100">
            <ToastContainer />
            {/* Left Sidebar - Design Options */}
            <div className="w-64 bg-white border-r border-gray-200 overflow-y-auto p-4">
                <h2 className="font-medium text-lg mb-4">Theme</h2>
                <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Main color</label>
                    <div className="flex items-center">
                        <input
                            type="color"
                            value={mainColor}
                            onChange={(e) => setMainColor(e.target.value)}
                            className="w-12 h-12 p-0 border rounded cursor-pointer"
                            style={{ backgroundColor: mainColor }}
                        />
                        <span className="ml-4 text-sm">{mainColor}</span>
                    </div>
                </div>

                {/* <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Secondary colors</label>
                    <div className="flex space-x-2">
                        <div className="w-12 h-12 bg-gray-200 rounded cursor-pointer" />
                        <div className="w-12 h-12 bg-gray-300 rounded cursor-pointer" />
                        <div className="w-12 h-12 bg-gray-400 rounded cursor-pointer" />
                    </div>
                </div> */}

                <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Main font</label>
                    <select
                        className="w-full p-2 border rounded"
                        value={mainFont}
                        onChange={(e) => setMainFont(e.target.value)}
                    >
                        <option>Arial</option>
                        <option>Helvetica</option>
                        <option>Times New Roman</option>
                        <option>Playfair Display</option>
                    </select>
                </div>

                <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Secondary font</label>
                    <select
                        className="w-full p-2 border rounded"
                        value={secondaryFont}
                        onChange={(e) => setSecondaryFont(e.target.value)}
                    >
                        <option>Sans-serif</option>
                        <option>Georgia</option>
                        <option>Verdana</option>
                        <option>Hind</option>
                    </select>
                </div>

                <hr className="my-4" />

                <h2 className="font-medium text-lg mb-2">Add Elements</h2>
                <div className="flex flex-col space-y-2">
                    <button
                        className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded"
                        onClick={() => addElement('heading')}
                    >
                        <Plus size={16} className="mr-2" /> Heading
                    </button>
                    <button
                        className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded"
                        onClick={() => addElement('text')}
                    >
                        <Plus size={16} className="mr-2" /> Text
                    </button>
                    <button
                        className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded"
                        onClick={() => addElement('image')}
                    >
                        <Plus size={16} className="mr-2" /> Image
                    </button>
                    <button
                        className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded"
                        onClick={() => addElement('input')}
                    >
                        <Plus size={16} className="mr-2" /> Input
                    </button>
                    <button
                        className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded"
                        onClick={() => addElement('button')}
                    >
                        <Plus size={16} className="mr-2" /> Button
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col">
                {/* Top Navigation */}
                <div className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4">


                    <div className="flex items-center space-x-4 relative left-0 right-0 mx-auto"
                    >
                        <div className="flex items-center m-auto border rounded p-1">
                            <button
                                className={`p-1 rounded ${viewMode === 'desktop' ? 'bg-blue-100 text-blue-600' : ''}`}
                                onClick={() => setViewMode('desktop')}
                            >
                                <Monitor size={18} />
                            </button>
                            <button
                                className={`p-1 rounded ${viewMode === 'mobile' ? 'bg-blue-100 text-blue-600' : ''}`}
                                onClick={() => setViewMode('mobile')}
                            >
                                <Smartphone size={18} />
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center space-x-2">
                        {/* <button className="px-4 py-2 text-sm bg-white border rounded">Back</button> */}
                        <button className="px-4 py-2 text-sm bg-orange-500 text-white rounded"
                            onClick={handleNext}
                        >Next</button>
                    </div>
                </div>

                {/* Editor Area */}
                <div className="flex-1 flex">
                    {/* Preview Panel */}
                    <div className="flex-1 bg-gray-200 flex items-center justify-center p-4 overflow-auto">
                        <div
                            className={`bg-gray-600 ${viewMode === 'desktop' ? 'w-3/4' : 'w-64'} rounded overflow-hidden shadow-lg`}
                        >


                            <div className="bg-black p-6"
                                style={{ backgroundColor: mainColor }}
                            >
                                {elements.map(element => (
                                    <div
                                        key={element.id}
                                        className={`mb-3 ${selectedId === element.id ? 'ring-2 ring-blue-500' : ''}`}
                                        onClick={() => setSelectedId(element.id)}
                                    >
                                        {element.type === 'heading' && (
                                            <h2 style={element.style}>{element.content}</h2>
                                        )}
                                        {element.type === 'text' && (
                                            <p style={element.style}>{element.content}</p>
                                        )}
                                        {element.type === 'image' && (
                                            <img src={element.src} alt={element.alt} style={element.style} />
                                        )}
                                        {element.type === 'input' && (
                                            <input
                                                type="text"
                                                placeholder={element.placeholder}
                                                style={element.style}
                                                className="outline-none"
                                                onChange={() => { }} // React wants an onChange handler for controlled inputs
                                            />
                                        )}
                                        {element.type === 'button' && (
                                            <button style={element.style}>{element.content}</button>
                                        )}
                                    </div>
                                ))}
                            </div>
                            <div className="bg-gray-800 p-1 text-xs text-gray-400 text-center">
                                Powered by @ Technians
                            </div>
                        </div>
                    </div>

                    {/* Right Sidebar - Properties */}
                    {selectedElement && (
                        <div className="w-72 bg-white border-l border-gray-200 overflow-y-auto">
                            <div className="p-4">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="font-medium">{selectedElement.type.charAt(0).toUpperCase() + selectedElement.type.slice(1)}</h2>
                                    <button
                                        className="text-red-500"
                                        onClick={() => removeElement(selectedId as string)}
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>

                                <div className="mb-4">
                                    <label className="block text-sm font-medium mb-1">Style</label>
                                    <div className="relative">
                                        <select
                                            className="w-full p-2 pr-8 border rounded appearance-none"
                                            value={selectedElement.style.fontFamily || mainFont}
                                            onChange={(e) => updateElement(selectedId as string, {
                                                style: { ...selectedElement.style, fontFamily: e.target.value }
                                            })}
                                        >
                                            <option>Heading 1</option>
                                            <option>Heading 2</option>
                                            <option>Body text</option>
                                            <option>Custom</option>
                                        </select>
                                    </div>
                                </div>

                                {(selectedElement.type === 'heading' || selectedElement.type === 'text' || selectedElement.type === 'button') && (
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium mb-1">Content</label>
                                        <input
                                            type="text"
                                            className="w-full p-2 border rounded"
                                            value={'content' in selectedElement ? selectedElement.content : ''}
                                            onChange={(e) => updateElement(selectedId as string, { content: e.target.value } as Partial<Element>)}
                                        />
                                    </div>
                                )}

                                {selectedElement.type === 'input' && (
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium mb-1">Placeholder</label>
                                        <input
                                            type="text"
                                            className="w-full p-2 border rounded"
                                            value={'placeholder' in selectedElement ? selectedElement.placeholder : ''}
                                            onChange={(e) => updateElement(selectedId as string, { placeholder: e.target.value } as Partial<Element>)}
                                        />
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-2 mb-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-1">Text color</label>
                                        <div className="flex items-center border rounded p-1">
                                            <input
                                                type="color"
                                                className="w-6 h-6 border rounded-full cursor-pointer mr-2 p-0"
                                                value={selectedElement.style.color || '#000000'}
                                                onChange={(e) =>
                                                    updateElement(selectedId as string, {
                                                        style: { ...selectedElement.style, color: e.target.value },
                                                    } as Partial<Element>)
                                                }
                                            />
                                            <span className="text-sm">{selectedElement.style.color || '#000000'}</span>
                                        </div>

                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium mb-1">Weight</label>
                                        <select
                                            className="w-full p-2 border rounded"
                                            value={selectedElement.style.fontWeight || 'normal'}
                                            onChange={(e) => updateElement(selectedId as string, {
                                                style: { ...selectedElement.style, fontWeight: e.target.value }
                                            } as Partial<Element>)}
                                        >
                                            <option value="normal">Normal</option>
                                            <option value="bold">Bold</option>
                                            <option value="lighter">Light</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2 mb-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-1">Font</label>
                                        <select
                                            className="w-full p-2 border rounded"
                                            value={selectedElement.style.fontFamily || mainFont}
                                            onChange={(e) => updateElement(selectedId as string, {
                                                style: { ...selectedElement.style, fontFamily: e.target.value }
                                            } as Partial<Element>)}
                                        >
                                            <option>Arial</option>
                                            <option>Helvetica</option>
                                            <option>Playfair Display</option>
                                            <option>Times New Roman</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium mb-1">Size</label>
                                        <select
                                            className="w-full p-2 border rounded"
                                            value={selectedElement.style.fontSize || '16px'}
                                            onChange={(e) => updateElement(selectedId as string, {
                                                style: { ...selectedElement.style, fontSize: e.target.value }
                                            } as Partial<Element>)}
                                        >
                                            <option value="12px">12px</option>
                                            <option value="14px">14px</option>
                                            <option value="16px">16px</option>
                                            <option value="18px">18px</option>
                                            <option value="24px">24px</option>
                                            <option value="32px">32px</option>
                                            <option value="42px">42px</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <label className="block text-sm font-medium mb-1">Spacing</label>
                                    <div className="border rounded p-2">
                                        <div className="flex items-center justify-between mb-2">
                                            <label className="text-xs">Width</label>
                                            <div className="relative w-24">
                                                <select
                                                    className="w-full p-1 text-sm border rounded appearance-none"
                                                    value={selectedElement.style.width || '100%'}
                                                    onChange={(e) => updateElement(selectedId as string, {
                                                        style: { ...selectedElement.style, width: e.target.value }
                                                    } as Partial<Element>)}
                                                >
                                                    <option>100%</option>
                                                    <option>75%</option>
                                                    <option>50%</option>
                                                    <option>Auto</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-4 gap-2">
                                            <div>
                                                <label className="block text-xs mb-1">Top</label>
                                                <input
                                                    type="text"
                                                    className="w-full p-1 text-sm border rounded text-center"
                                                    value={selectedElement.style.marginTop?.replace('px', '') || "0"}
                                                    onChange={(e) => updateElement(selectedId as string, {
                                                        style: { ...selectedElement.style, marginTop: `${e.target.value}px` }
                                                    } as Partial<Element>)}
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs mb-1">Right</label>
                                                <input
                                                    type="text"
                                                    className="w-full p-1 text-sm border rounded text-center"
                                                    value={selectedElement.style.marginRight?.replace('px', '') || "0"}
                                                    onChange={(e) => updateElement(selectedId as string, {
                                                        style: { ...selectedElement.style, marginRight: `${e.target.value}px` }
                                                    } as Partial<Element>)}
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs mb-1">Bottom</label>
                                                <input
                                                    type="text"
                                                    className="w-full p-1 text-sm border rounded text-center"
                                                    value={selectedElement.style.marginBottom?.replace('px', '') || "0"}
                                                    onChange={(e) => updateElement(selectedId as string, {
                                                        style: { ...selectedElement.style, marginBottom: `${e.target.value}px` }
                                                    } as Partial<Element>)}
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs mb-1">Left</label>
                                                <input
                                                    type="text"
                                                    className="w-full p-1 text-sm border rounded text-center"
                                                    value={selectedElement.style.marginLeft?.replace('px', '') || "0"}
                                                    onChange={(e) => updateElement(selectedId as string, {
                                                        style: { ...selectedElement.style, marginLeft: `${e.target.value}px` }
                                                    } as Partial<Element>)}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium mb-1">Position</label>
                                    <div className="flex gap-2 mb-4">
                                        <button
                                            className="text-xs px-2 py-1 border rounded"
                                            onClick={() => moveElement(selectedId as string, 'up')}
                                        >
                                            ↑ Move Up
                                        </button>
                                        <button
                                            className="text-xs px-2 py-1 border rounded"
                                            onClick={() => moveElement(selectedId as string, 'down')}
                                        >
                                            ↓ Move Down
                                        </button>
                                    </div>
                                </div>

                                {selectedElement.type === 'button' && (
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium mb-1">Background color</label>
                                        <div className="flex items-center border rounded p-1">
                                            <input
                                                type="color"
                                                className="w-6 h-6 border rounded-full cursor-pointer mr-2 p-0"
                                                value={selectedElement.style.backgroundColor || '#000000'}
                                                onChange={(e) =>
                                                    updateElement(selectedId as string, {
                                                        style: { ...selectedElement.style, backgroundColor: e.target.value },
                                                    } as Partial<Element>)
                                                }
                                            />
                                            <span className="text-sm">{selectedElement.style.backgroundColor || '#000000'}</span>
                                        </div>



                                    </div>

                                )}

                                <details className="mb-4">
                                    <summary className="cursor-pointer font-medium">Advanced</summary>
                                    <div className="mt-2 pt-2 border-t">
                                        {/* Additional advanced properties could go here */}
                                        <div className="mb-2">
                                            <label className="block text-sm mb-1">Border radius</label>
                                            <input
                                                type="text"
                                                className="w-full p-2 border rounded"
                                                value={selectedElement.style.borderRadius?.replace('px', '') || "0"}
                                                onChange={(e) => updateElement(selectedId as string, {
                                                    style: { ...selectedElement.style, borderRadius: `${e.target.value}px` }
                                                } as Partial<Element>)}
                                            />
                                        </div>
                                    </div>
                                </details>
                            </div>
                        </div>
                    )}
                </div>

                {/* Bottom Navigation */}
                {/* <div className="h-12 bg-white border-t border-gray-200 flex items-center justify-between px-4">
                    <div className="flex items-center space-x-4">
                        <button className="px-3 py-1 border rounded text-sm">Main page</button>
                        <button className="px-3 py-1 border-b-2 border-blue-500 text-blue-500 text-sm">Thank you</button>
                        <button className="px-3 py-1 text-sm text-gray-400">Teaser</button>
                    </div>

                    <button className="flex items-center px-3 py-1 border rounded bg-gray-50 text-sm">
                        <Plus size={16} className="mr-1" /> Add new page
                    </button>
                </div> */}
            </div>

            {/* Save/Export Button (Fixed) */}
            <div className="fixed bottom-6 right-6">
                <button
                    className="bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 transition-colors"
                    onClick={handleSave}
                >
                    <Save size={20} />
                </button>
            </div>
        </div>
    );
};

export default CampaignBuilder;