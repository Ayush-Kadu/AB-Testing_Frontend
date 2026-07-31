import { useImperativeHandle, forwardRef, useState, useEffect, ForwardedRef } from 'react';
import EditorPanel from './Templates/EditorPanel';
import { getTrigger } from './CampaignUtils/triggers';
import WireFrame from './Templates/WireFrame';
import SpinWheelPreview from '../Templates/SpinWheel';
import { Monitor, Smartphone, Eye } from 'lucide-react';
import React from "react";


const baseURL = typeof window !== 'undefined' && (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.host.includes('localhost')
)
    ? 'https://urlpt-api.onrender.comE_BACKEND_URL}'
    : 'https://api.mimz.com';

interface DynamicTemplateRendererProps {
    currentTemplate: any;
    campaignId?: string; // Add campaignId prop
}

const DynamicTemplateRenderer = forwardRef<any, DynamicTemplateRendererProps>(({ currentTemplate, campaignId }, contentRef: ForwardedRef<any>) => {
    const [selectedElement, setSelectedElement] = useState<any>(null);
    const [content, setContent] = useState<any>({});
    const [styles, setStyles] = useState<any>({});
    const [elementDefs, setElementDefs] = useState<any[]>([]);
    const [showTeaser, setShowTeaser] = useState(false);
    const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');
    const [teaserText, setTeaserText] = useState('Show Offer');
    const [radioLayout, setRadioLayout] = useState<'row' | 'column'>('column');

    const selectedIndex = elementDefs.findIndex((def: any) => def.key === selectedElement);
    const canMoveUp = selectedIndex > 0;
    const canMoveDown = selectedIndex >= 0 && selectedIndex < elementDefs.length - 1;

    const fontSizeOptions: any = [
        { label: "Extra Small", value: "text-xs" },
        { label: "Small", value: "text-sm" },
        { label: "Base", value: "text-base" },
        { label: "Large", value: "text-lg" },
        { label: "Extra Large", value: "text-xl" },
        { label: "2XL", value: "text-2xl" },
        { label: "3XL", value: "text-3xl" },
        { label: "4XL", value: "text-4xl" },
        { label: "5XL", value: "text-5xl" }
    ];

    const fontFamilyOptions: any = [
        { label: "Normal", value: "font-normal" },
        { label: "Medium", value: "font-medium" },
        { label: "Semi Bold", value: "font-semibold" },
        { label: "Bold", value: "font-bold" },
        { label: "Extra Bold", value: "font-extrabold" },
        { label: "Custom Bernard", value: "custom-bernard" }
    ];

    const TimerPreview = ({ durationSeconds, elementStyles, selected, onClick }: { durationSeconds: number; elementStyles: any; selected?: boolean; onClick?: () => void }) => {
        const [secondsLeft, setSecondsLeft] = useState(durationSeconds);

        useEffect(() => {
            setSecondsLeft(durationSeconds);
            const intervalId = window.setInterval(() => {
                setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
            }, 1000);
            return () => window.clearInterval(intervalId);
        }, [durationSeconds]);

        const hours = Math.floor(secondsLeft / 3600);
        const minutes = Math.floor((secondsLeft % 3600) / 60);
        const seconds = secondsLeft % 60;

        return (
            <div
                className={`w-full flex flex-wrap justify-center gap-3 mb-4 rounded-xl cursor-pointer ${selected ? 'ring-2 ring-blue-500' : ''}`}
                style={{
                    padding: elementStyles.padding || '1rem',
                    borderRadius: elementStyles.borderRadius || '1rem',
                    color: elementStyles.color || '#ffffff'
                }}
                onClick={onClick}
            >
                {[
                    { label: 'DD', value: Math.floor(hours / 24) },
                    { label: 'HH', value: hours % 24 },
                    { label: 'MM', value: minutes },
                    { label: 'SS', value: seconds }
                ].map((unit, index, arr) => {
                    const strValue = unit.value.toString().padStart(2, '0');
                    return (
                        <React.Fragment key={unit.label}>
                            <div className="flex gap-1">
                                <div
                                    className="flex items-center justify-center rounded-lg"
                                    style={{
                                        minWidth: '36px',
                                        minHeight: '48px',
                                        backgroundColor: elementStyles.backgroundColor || 'transparent',
                                        color: elementStyles.color || '#FFFFFF',
                                        fontSize: '1.25rem',
                                        fontWeight: '700'
                                    }}
                                >
                                    {strValue[0]}
                                </div>
                                <div
                                    className="flex items-center justify-center rounded-lg"
                                    style={{
                                        minWidth: '36px',
                                        minHeight: '48px',
                                        backgroundColor: elementStyles.backgroundColor || 'transparent',
                                        color: elementStyles.color || '#FFFFFF',
                                        fontSize: '1.25rem',
                                        fontWeight: '700'
                                    }}
                                >
                                    {strValue[1]}
                                </div>
                            </div>
                            {index < arr.length - 1 && (
                                <div className="flex items-center justify-center font-bold text-xl" style={{ color: elementStyles.color || '#4C1D95' }}>
                                    :
                                </div>
                            )}
                        </React.Fragment>
                    );
                })}
            </div>
        );
    };

    // Initialize content and styles from template data
    useEffect(() => {
        console.log('DynamicTemplateRenderer - currentTemplate:', currentTemplate);
        console.log('Template elements:', currentTemplate?.templateId?.elements);
        console.log('Template mainColor:', currentTemplate?.templateId?.mainColor);

        // First, handle existing content from previously saved campaigns
        if (currentTemplate?.hasContent && currentTemplate?.content) {
            setContent(currentTemplate.content);
            if (currentTemplate?.styles) {
                setStyles(currentTemplate.styles);
            }
            // Initialize showTeaser from existing campaign data
            if (currentTemplate?.showTeaser !== undefined) {
                setShowTeaser(currentTemplate.showTeaser);
            }
            // Initialize teaserText from existing campaign data
            if (currentTemplate?.teaserText) {
                setTeaserText(currentTemplate.teaserText);
            }
        }

        // ALWAYS process template elements if they exist - from either templateId.elements or campaign elements
        const templateElements = Array.isArray(currentTemplate?.templateId?.elements)
            ? currentTemplate.templateId.elements
            : Array.isArray(currentTemplate?.elements)
                ? currentTemplate.elements
                : null;

        if (templateElements && Array.isArray(templateElements)) {
            console.log('Processing template elements:', templateElements);

            // Convert elements to content and styles format
            const newContent: any = {};
            const newStyles: any = {};
            const newElementDefs: any[] = [];
            let hasInputField = false;

            // First pass: check if we have an input field
            templateElements.forEach((element: any) => {
                if (element.type === 'input') {
                    hasInputField = true;
                    console.log('Found input field in template');
                }
            });
            console.log('Has input field:', hasInputField);

            const isEmailForm = currentTemplate.templateId.elements.some((element: any) => {
                const placeholder = (element.placeholder || element.content || '').toString().toLowerCase();
                return (
                    element.type === 'email' ||
                    placeholder.includes('email') ||
                    placeholder.includes('subscribe') ||
                    element.type === 'input' && placeholder.includes('@')
                );
            });
            console.log('Is email form:', isEmailForm);

            // Second pass: process elements
            currentTemplate.templateId.elements.forEach((element: any) => {
                console.log('Processing element:', element);
                console.log('Element type:', element.type);
                console.log('Element content:', element.content);
                console.log('Element placeholder:', element.placeholder);
                console.log('Element buttonText:', element.buttonText);

                if (element.type === 'heading') {
                    newContent.heading = element.content || 'Your Heading';
                    newStyles.heading = {
                        color: element.style?.color || '#FFFFFF',
                        fontSize: element.style?.fontSize || 'text-3xl',
                        fontFamily: element.style?.fontFamily || 'font-bold'
                    };
                    newElementDefs.push({ key: 'heading', type: 'heading', element });
                } else if (element.type === 'text') {
                    newContent.subheading = element.content || 'Your Subheading';
                    newStyles.subheading = {
                        color: element.style?.color || '#FFFFFF',
                        fontSize: element.style?.fontSize || 'text-lg',
                        fontFamily: element.style?.fontFamily || 'font-normal'
                    };
                    newElementDefs.push({ key: 'subheading', type: 'text', element });
                } else if (element.type === 'button') {
                    const buttonKey = element.id || `button-${Date.now()}`;
                    console.log('Processing button element, isEmailForm:', isEmailForm, 'existing buttonText:', newContent.buttonText, 'existing emailButtonText:', newContent.emailButtonText);
                    if (isEmailForm && !newContent.buttonText && !newContent.emailButtonText) {
                        newContent.emailButtonText = element.content || '';
                        newStyles.emailButton = {
                            color: element.style?.color || '#4C1D95',
                            fontSize: element.style?.fontSize || 'text-base',
                            fontFamily: element.style?.fontFamily || 'font-semibold',
                            backgroundColor: element.style?.backgroundColor || '#FACC15'
                        };
                        newElementDefs.push({ key: 'emailButtonText', type: 'button', element });
                        console.log('Email button content set:', newContent.emailButtonText);
                    } else {
                        newContent[buttonKey] = element.content || '';
                        newStyles[buttonKey] = {
                            color: element.style?.color || '#FFFFFF',
                            fontSize: element.style?.fontSize || 'text-base',
                            fontFamily: element.style?.fontFamily || 'font-semibold',
                            backgroundColor: element.style?.backgroundColor || '#FACC15',
                            padding: element.style?.padding || '0.75rem 1.5rem',
                            borderRadius: element.style?.borderRadius || '9999px',
                            border: element.style?.border || 'none',
                            marginBottom: element.style?.marginBottom || '1rem'
                        };
                        newElementDefs.push({ key: buttonKey, type: 'button', element });
                        console.log('Generic button content set:', newContent[buttonKey]);
                    }
                } else if (element.type === 'link') {
                    newContent.linkText = element.content || 'No thanks';
                    newStyles.linkText = {
                        color: element.style?.color || '#FFFFFF',
                        fontSize: element.style?.fontSize || 'text-sm',
                        fontFamily: element.style?.fontFamily || 'font-normal'
                    };
                    newElementDefs.push({ key: 'linkText', type: 'link', element });
                } else if (element.type === 'input') {
                    if (isEmailForm && !newContent.emailPlaceholder) {
                        console.log('Found email input element, processing as email form...');
                        newContent.emailPlaceholder = element.placeholder || 'Enter your email';
                        newStyles.email = {
                            color: element.style?.color || '#FFFFFF',
                            fontSize: element.style?.fontSize || 'text-base',
                            fontFamily: element.style?.fontFamily || 'font-normal'
                        };
                        newElementDefs.push({ key: 'emailPlaceholder', type: 'email', element });
                        console.log('Email input content set:', newContent.emailPlaceholder);
                    } else {
                        const inputKey = element.id || `input-${Date.now()}`;
                        newContent[inputKey] = element.placeholder || element.content || '';
                        newStyles[inputKey] = {
                            color: element.style?.color || '#000000',
                            fontSize: element.style?.fontSize || 'text-base',
                            fontFamily: element.style?.fontFamily || 'font-normal',
                            backgroundColor: element.style?.backgroundColor || '#FFFFFF',
                            padding: element.style?.padding || '0.75rem',
                            borderRadius: element.style?.borderRadius || '0.5rem',
                            border: element.style?.border || '1px solid #d1d5db',
                            width: element.style?.width || '100%',
                            marginBottom: element.style?.marginBottom || '1rem'
                        };
                        newElementDefs.push({ key: inputKey, type: 'input', element });
                        console.log('Generic input field content set:', newContent[inputKey]);
                    }
                } else if (element.type === 'textarea') {
                    const textAreaKey = element.id || `textarea-${Date.now()}`;
                    newContent[textAreaKey] = element.placeholder || element.content || 'Enter your response';
                    newStyles[textAreaKey] = {
                        color: element.style?.color || '#000000',
                        fontSize: element.style?.fontSize || 'text-base',
                        fontFamily: element.style?.fontFamily || 'font-normal',
                        backgroundColor: element.style?.backgroundColor || '#FFFFFF',
                        padding: element.style?.padding || '0.75rem',
                        borderRadius: element.style?.borderRadius || '0.5rem',
                        border: element.style?.border || '1px solid #d1d5db',
                        width: element.style?.width || '100%',
                        marginBottom: element.style?.marginBottom || '1rem',
                        minHeight: element.style?.minHeight || '120px',
                        resize: element.style?.resize || 'vertical'
                    };
                    console.log('Textarea field content set:', newContent[textAreaKey]);
                    newElementDefs.push({ key: textAreaKey, type: 'textarea', element });
                } else if (element.type === 'timer') {
                    const timerKey = element.id || `timer-${Date.now()}`;
                    const timerDuration = element.duration || ((element.hours || 0) * 3600 + (element.minutes || 0) * 60 + (element.seconds || 0));
                    newContent[timerKey] = element.placeholder || '00:05:00';
                    newStyles[timerKey] = {
                        color: element.style?.color || '#000000',
                        fontSize: element.style?.fontSize || 'text-base',
                        fontFamily: element.style?.fontFamily || 'font-semibold',
                        backgroundColor: element.style?.backgroundColor || 'transparent',
                        padding: element.style?.padding || '0.75rem',
                        borderRadius: element.style?.borderRadius || '0.5rem',
                        border: element.style?.border || 'none',
                        width: element.style?.width || '100%',
                        marginBottom: element.style?.marginBottom || '1rem',
                        duration: timerDuration
                    };
                    console.log('Timer field content set:', newContent[timerKey], 'duration:', newStyles[timerKey].duration);
                    newElementDefs.push({ key: timerKey, type: 'timer', element });
                } else if (element.type === 'image') {
                    newContent.image = element.src || '';
                    newContent.imageAlt = element.alt || 'Image';
                    newStyles.image = {
                        width: element.style?.width || '100%',
                        height: element.style?.height || 'auto',
                        margin: element.style?.margin || '16px 0',
                        borderRadius: element.style?.borderRadius || '8px'
                    };
                    newElementDefs.push({ key: 'image', type: 'image', element });
                } else if (element.type === 'spinwheel') {
                    newContent.spinwheel = element.options || ['Option 1', 'Option 2', 'Option 3', 'Option 4'];
                    newStyles.spinwheel = element.style || { marginBottom: '16px' };
                    newElementDefs.push({ key: 'spinwheel', type: 'spinwheel', element });
                } else if (element.type === 'radio') {
                    const radioKey = element.id || `radio-${Date.now()}`;
                    newContent[radioKey] = element.label || element.content || 'Radio Option';
                    newStyles[radioKey] = {
                        color: element.style?.color || '#FFFFFF',
                        fontSize: element.style?.fontSize || 'text-base',
                        fontFamily: element.style?.fontFamily || 'font-normal',
                        margin: element.style?.margin || '8px 0',
                        position: element.style?.position || 'relative'
                    };
                    newElementDefs.push({ key: radioKey, type: 'radio', element });
                } else if (element.type === 'checkbox') {
                    const checkboxKey = element.id || `checkbox-${Date.now()}`;
                    newContent[checkboxKey] = element.label || element.content || 'Checkbox Option';
                    newStyles[checkboxKey] = {
                        color: element.style?.color || '#FFFFFF',
                        fontSize: element.style?.fontSize || 'text-base',
                        fontFamily: element.style?.fontFamily || 'font-normal',
                        margin: element.style?.margin || '8px 0',
                        position: element.style?.position || 'relative'
                    };
                    newElementDefs.push({ key: checkboxKey, type: 'checkbox', element });
                } else if (element.type === 'divider') {
                    const dividerKey = element.id || `divider-${Date.now()}`;
                    newStyles[dividerKey] = {
                        height: element.style?.height || '2px',
                        backgroundColor: element.style?.backgroundColor || '#FFFFFF',
                        margin: element.style?.margin || '16px 0',
                        width: element.style?.width || '100%'
                    };
                    newElementDefs.push({ key: dividerKey, type: 'divider', element });
                } else if (element.type === 'video') {
                    const videoKey = element.id || `video-${Date.now()}`;
                    newContent[videoKey] = element.src || '';
                    newStyles[videoKey] = {
                        width: element.style?.width || '100%',
                        height: element.style?.height || 'auto',
                        margin: element.style?.margin || '16px 0',
                        borderRadius: element.style?.borderRadius || '8px'
                    };
                    newElementDefs.push({ key: videoKey, type: 'video', element });
                } else if (element.type === 'productUrl') {
                    const urlKey = element.id || `productUrl-${Date.now()}`;
                    newContent[urlKey] = element.content || element.placeholder || 'https://example.com';
                    newStyles[urlKey] = {
                        color: element.style?.color || '#2563EB',
                        fontSize: element.style?.fontSize || 'text-base',
                        fontFamily: element.style?.fontFamily || 'font-normal',
                        textDecoration: element.style?.textDecoration || 'underline',
                        marginBottom: element.style?.marginBottom || '1rem',
                        width: element.style?.width || '100%',
                        backgroundColor: element.style?.backgroundColor || 'transparent'
                    };
                    newElementDefs.push({ key: urlKey, type: 'productUrl', element });
                } else if (element.type === 'price') {
                    const priceKey = element.id || `price-${Date.now()}`;
                    newContent[priceKey] = element.content ?? element.placeholder ?? '0';
                    newStyles[priceKey] = {
                        color: element.style?.color || '#FFFFFF',
                        fontSize: element.style?.fontSize || 'text-base',
                        fontFamily: element.style?.fontFamily || 'font-semibold',
                        backgroundColor: element.style?.backgroundColor || 'rgba(255,255,255,0.12)',
                        padding: element.style?.padding || '0.75rem',
                        borderRadius: element.style?.borderRadius || '0.75rem',
                        border: element.style?.border || '1px solid rgba(255,255,255,0.35)',
                        marginBottom: element.style?.marginBottom || '1rem'
                    };
                    newElementDefs.push({ key: priceKey, type: 'price', element });
                } else if (element.type === 'discount') {
                    const discountKey = element.id || `discount-${Date.now()}`;
                    newContent[discountKey] = element.content ?? element.placeholder ?? '0';
                    newStyles[discountKey] = {
                        color: element.style?.color || '#FFFFFF',
                        fontSize: element.style?.fontSize || 'text-base',
                        fontFamily: element.style?.fontFamily || 'font-semibold',
                        backgroundColor: element.style?.backgroundColor || 'rgba(255,255,255,0.12)',
                        padding: element.style?.padding || '0.75rem',
                        borderRadius: element.style?.borderRadius || '0.75rem',
                        border: element.style?.border || '1px solid rgba(255,255,255,0.35)',
                        marginBottom: element.style?.marginBottom || '1rem'
                    };
                    newElementDefs.push({ key: discountKey, type: 'discount', element });
                } else if (element.type === 'gst') {
                    const gstKey = element.id || `gst-${Date.now()}`;
                    newContent[gstKey] = element.content ?? element.placeholder ?? '0';
                    newStyles[gstKey] = {
                        color: element.style?.color || '#FFFFFF',
                        fontSize: element.style?.fontSize || 'text-base',
                        fontFamily: element.style?.fontFamily || 'font-semibold',
                        backgroundColor: element.style?.backgroundColor || 'rgba(255,255,255,0.12)',
                        padding: element.style?.padding || '0.75rem',
                        borderRadius: element.style?.borderRadius || '0.75rem',
                        border: element.style?.border || '1px solid rgba(255,255,255,0.35)',
                        marginBottom: element.style?.marginBottom || '1rem'
                    };
                    newElementDefs.push({ key: gstKey, type: 'gst', element });
                } else if (element.type === 'social') {
                    const socialKey = element.id || `social-${Date.now()}`;
                    newContent[socialKey] = element.content || element.placeholder || 'https://example.com';
                    newStyles[socialKey] = {
                        color: element.style?.color || '#FFFFFF',
                        fontSize: element.style?.fontSize || 'text-base',
                        fontFamily: element.style?.fontFamily || 'font-normal',
                        backgroundColor: element.style?.backgroundColor || 'rgba(255,255,255,0.12)',
                        padding: element.style?.padding || '0.75rem',
                        borderRadius: element.style?.borderRadius || '9999px',
                        border: element.style?.border || '1px solid rgba(255,255,255,0.35)',
                        marginBottom: element.style?.marginBottom || '1rem',
                        display: element.style?.display || 'inline-flex',
                        alignItems: element.style?.alignItems || 'center',
                        justifyContent: element.style?.justifyContent || 'center'
                    };
                    newElementDefs.push({ key: socialKey, type: 'social', element });
                } else if (element.type === 'feedback') {
                    // Feedback element contains multiple sub-elements
                    // Store the entire feedback element as a complex element
                    const feedbackKey = element.id || `feedback-${Date.now()}`;
                    newContent[feedbackKey] = element;
                    newStyles[feedbackKey] = element.style || {};
                    newElementDefs.push({ key: feedbackKey, type: 'feedback', element });
                }
            });

            console.log('Converted content:', newContent);
            console.log('Converted styles:', newStyles);

            // Merge template elements with previously saved content
            // Previously saved values should override template values
            let finalContent = { ...newContent };
            let finalStyles = { ...newStyles };

            // If there was previously saved content, merge it in (it takes precedence)
            if (currentTemplate?.hasContent && currentTemplate?.content) {
                finalContent = { ...finalContent, ...currentTemplate.content };
            }

            // If there were previously saved styles, merge them in (they take precedence)
            if (currentTemplate?.styles) {
                finalStyles = { ...finalStyles, ...currentTemplate.styles };
            }

            console.log('Final merged content:', finalContent);
            console.log('Final merged styles:', finalStyles);

            setContent(finalContent);
            setStyles(finalStyles);
            setElementDefs(newElementDefs);

            // Retrieve radioLayout from saved styles
            let foundRadioLayout: 'row' | 'column' | null = null;
            newElementDefs.forEach((def: any) => {
                if (def.type === 'radio' && finalStyles[def.key]?.flexDirection) {
                    foundRadioLayout = finalStyles[def.key].flexDirection;
                }
            });
            if (foundRadioLayout) {
                setRadioLayout(foundRadioLayout);
            }
        } else {
            // Set default content if no elements found
            console.log('No elements found, setting defaults');
            setContent({
                heading: 'Welcome to Our Offer!',
                subheading: 'Get amazing deals today',
                buttonText: 'Get Started',
                linkText: 'No thanks',
                emailPlaceholder: 'Enter your email',
                emailButtonText: 'Subscribe'
            });
            setStyles({
                heading: {
                    color: '#FFFFFF',
                    fontSize: 'text-3xl',
                    fontFamily: 'font-bold'
                },
                subheading: {
                    color: '#FFFFFF',
                    fontSize: 'text-lg',
                    fontFamily: 'font-normal'
                },
                buttonText: {
                    color: '#4C1D95',
                    fontSize: 'text-base',
                    fontFamily: 'font-semibold'
                },
                linkText: {
                    color: '#FFFFFF',
                    fontSize: 'text-sm',
                    fontFamily: 'font-normal'
                },
                email: {
                    color: '#FFFFFF',
                    fontSize: 'text-base',
                    fontFamily: 'font-normal'
                }
            });
        }
    }, [currentTemplate]);

    useImperativeHandle(contentRef, () => ({
        getData: () => {
            const updatedElements = elementDefs.map((def: any) => {
                const newElement = { ...def.element };
                const key = def.key;

                if (content[key] !== undefined) {
                    if (['input', 'textarea', 'email'].includes(def.type)) {
                        newElement.placeholder = content[key];
                    } else {
                        newElement.content = content[key];
                    }
                }

                if (styles[key]) {
                    newElement.style = { ...(newElement.style || {}), ...styles[key] };
                    if (styles[key].duration) {
                        newElement.duration = styles[key].duration;
                    }
                }
                return newElement;
            });
            return {
                content,
                styles,
                popUpContent: getScript(),
                showTeaser,
                teaserText,
                elements: updatedElements,
            };
        }
    }));

    const getElementType = (key: string) => {
        const def = elementDefs.find((item: any) => item.key === key);
        return def ? def.type : null;
    };

    const getElementDef = (key: string) => {
        return elementDefs.find((item: any) => item.key === key);
    };

    const getTimerDuration = (key: string, elementStyles: any) => {
        const def = getElementDef(key);
        const timerElement = def?.element;

        const duration = Number(
            elementStyles?.duration ||
            content?.[key]?.duration ||
            timerElement?.duration ||
            0
        );

        if (duration > 0) return duration;

        const hours = Number(timerElement?.hours || 0);
        const minutes = Number(timerElement?.minutes || 0);
        const seconds = Number(timerElement?.seconds || 0);

        const totalFromParts = hours * 3600 + minutes * 60 + seconds;
        if (totalFromParts > 0) return totalFromParts;

        return 0;
    };

    const handleSelect = (element: any) => {
        setSelectedElement(element);
    };

    const handleContentChange = (element: any, value: any) => {
        setContent((prev: any) => ({
            ...prev,
            [element]: value
        }));
    };

    const handleStyleChange = (element: any, styleType: any, value: any) => {
        setStyles((prev: any) => ({
            ...prev,
            [element]: {
                ...prev[element],
                [styleType]: value
            }
        }));
    };

    const handleMoveUp = () => {
        if (!canMoveUp) return;
        setElementDefs((prev: any[]) => {
            const next = [...prev];
            [next[selectedIndex - 1], next[selectedIndex]] = [next[selectedIndex], next[selectedIndex - 1]];
            return next;
        });
    };

    const handleMoveDown = () => {
        if (!canMoveDown) return;
        setElementDefs((prev: any[]) => {
            const next = [...prev];
            [next[selectedIndex + 1], next[selectedIndex]] = [next[selectedIndex], next[selectedIndex + 1]];
            return next;
        });
    };

    const handleRadioLayoutChange = (value: 'row' | 'column') => {
        setRadioLayout(value);
        setStyles((prev: any) => {
            const next = { ...prev };
            elementDefs.forEach((def: any) => {
                if (def.type === 'radio') {
                    next[def.key] = {
                        ...next[def.key],
                        flexDirection: value
                    };
                }
            });
            return next;
        });
    };

    const getScript = (): string => {
        const trigger = getTrigger(currentTemplate);
        const floatPosScript = styles.templateContainer?.floatPosition || currentTemplate?.templateId?.floatPosition || "";
        const isFloatingBar = floatPosScript
            ? (floatPosScript === "top" || floatPosScript === "bottom")
            : (currentTemplate?.templateId?.subCategory === "Floating Bar" || currentTemplate?.subCategory === "Floating Bar");

        const scriptData = `
            (function () {
                function getCookie(name) {
                    const nameEQ = name + '=';
                    const ca = document.cookie.split(';');
                    for (let i = 0; i < ca.length; i++) {
                        let c = ca[i];
                        while (c.charAt(0) === ' ') c = c.substring(1);
                        if (c.indexOf(nameEQ) === 0) return decodeURIComponent(c.substring(nameEQ.length));
                    }
                    return null;
                }

                var visitorId = getCookie('visitorId');
                var visitId = getCookie('visitId');
                var popUpShown = false;
                var completelyClosed = false;
                var sessionShown = false;
                
                async function postData(endpoint, body) {
                    try {
                        const response = await fetch('${baseURL}/api/campaign/' + endpoint, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify(body)
                        });
                        return await response.json();
                    } catch (error) {
                        console.error('Error:', error);
                    }
                }

                function createMiniButton() {
                    if (document.querySelector('.dynamic-template-mini-btn')) return;
                    
                    const miniBtnContainer = document.createElement('div');
                    miniBtnContainer.className = 'dynamic-template-mini-btn';
                    miniBtnContainer.style.cssText = "position: fixed; bottom: 20px; left: 20px; display: flex; align-items: center; background: ${styles.templateContainer?.background || currentTemplate?.templateId?.mainColor || currentTemplate?.mainColor || '#6B21A8'}; color: #FFFFFF; border-radius: 0.5rem; overflow: hidden; box-shadow: 0 2px 5px rgba(0,0,0,0.2); z-index: 99999998; transition: all 0.3s ease;";
                    // Check for other teasers and add count badge - with better debugging and timing
                    console.log('🔍 DynamicTemplate2: Checking for existing teasers...');
                    
                    // Add a small delay to ensure DOM is updated
                    setTimeout(() => {
                        // Use class-based selector to find all teaser containers
                        const allTeasers = document.querySelectorAll('.urlpt-teaser-container, .dynamic-template-mini-btn');
                        console.log('🔍 DynamicTemplate2: Found', allTeasers.length, 'existing teaser containers');
                        
                        // Log details of found elements
                        allTeasers.forEach((teaser, index) => {
                            console.log('🔍 DynamicTemplate2: Teaser', index, 'style:', teaser.style.cssText.substring(0, 100));
                        });
                        
                        if (allTeasers.length > 0) {
                            console.log('🔍 DynamicTemplate2: Adding count badge and hover effects');
                            
                            // Check if a count badge already exists
                            let existingCountBadge = document.querySelector('.teaser-count-badge');
                            if (!existingCountBadge) {
                                // Create count badge only if one doesn't exist
                                const countBadge = document.createElement('div');
                                countBadge.className = 'teaser-count-badge';
                                countBadge.style.cssText = 'position: absolute; top: -8px; right: -8px; background: #FF6B6B; color: white; border-radius: 50%; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; z-index: 99999999; box-shadow: 0 2px 4px rgba(0,0,0,0.3);';
                                countBadge.textContent = allTeasers.length + 1;
                                miniBtnContainer.appendChild(countBadge);
                                console.log('🔍 DynamicTemplate2: Created new count badge with number:', allTeasers.length + 1);
                            } else {
                                // Update existing count badge
                                existingCountBadge.textContent = allTeasers.length + 1;
                                console.log('🔍 DynamicTemplate2: Updated existing count badge to:', allTeasers.length + 1);
                            }
                            
                            // Add hover effect to spread teasers
                            const addHoverEffects = () => {
                                console.log('🔍 DynamicTemplate2: Hover ENTER - spreading teasers');
                                const teasers = document.querySelectorAll('.urlpt-teaser-container, .dynamic-template-mini-btn');
                                console.log('🔍 DynamicTemplate2: Found', teasers.length, 'teasers to spread');
                                teasers.forEach((teaser, index) => {
                                    const transform = 'translateX(' + (index * 30) + 'px) translateY(' + (-index * 15) + 'px)';
                                    teaser.style.transform = transform;
                                    console.log('🔍 DynamicTemplate2: Teaser', index, 'transform:', transform);
                                    // Ensure all teasers are visible by giving them high z-index values
                                    teaser.style.zIndex = 99999999 + index;
                                    console.log('🔍 DynamicTemplate2: Teaser', index, 'z-index:', 99999999 + index);
                                });
                            };
                            
                            const removeHoverEffects = () => {
                                console.log('🔍 DynamicTemplate2: Hover LEAVE - resetting teasers');
                                const teasers = document.querySelectorAll('.urlpt-teaser-container, .dynamic-template-mini-btn');
                                teasers.forEach((teaser, index) => {
                                    teaser.style.transform = '';
                                    teaser.style.zIndex = '99999998';
                                    console.log('🔍 DynamicTemplate2: Reset teaser', index, 'transform and z-index');
                                });
                            };
                            
                            // Add hover effects to this teaser
                            miniBtnContainer.addEventListener('mouseenter', addHoverEffects);
                            miniBtnContainer.addEventListener('mouseleave', removeHoverEffects);
                            console.log('🔍 DynamicTemplate2: Added hover effects to new teaser');
                            
                            // Add hover effects to all existing teasers
                            allTeasers.forEach((teaser, index) => {
                                teaser.addEventListener('mouseenter', addHoverEffects);
                                teaser.addEventListener('mouseleave', removeHoverEffects);
                                console.log('🔍 DynamicTemplate2: Added hover effects to existing teaser', index);
                            });
                        } else {
                            console.log('🔍 DynamicTemplate2: No existing teasers found, skipping count badge and hover effects');
                        }
                    }, 100); // 100ms delay

                    const miniBtn = document.createElement('button');
                    miniBtn.textContent = '${teaserText}';
                    miniBtn.style.cssText = \`font-size: 1rem; font-weight: 600; padding: 0.5rem 1rem; border: none; background: transparent; color: inherit; cursor: pointer;\`;
                    
                    const divider = document.createElement('span');
                    divider.style.cssText = \`width: 1px; height: 20px; background-color: rgba(255,255,255,0.3);\`;

                    const permanentCloseBtn = document.createElement('button');
                    permanentCloseBtn.innerHTML = '×';
                    permanentCloseBtn.style.cssText = \`font-size: 1.5rem; font-weight: bold; padding: 0 0.75rem; height: 100%; border: none; background: transparent; color: inherit; cursor: pointer; display: flex; align-items: center;\`;
                    permanentCloseBtn.title = 'Permanently close';
                    
                    miniBtn.onclick = () => {
                        // Clear teaser state when user clicks "Still Interested?"
                        localStorage.removeItem('${campaignId || currentTemplate._id}_teaser');
                        main();
                        miniBtnContainer.remove();
                    };
                    
                    permanentCloseBtn.onclick = async (e) => {
                        e.stopPropagation();
                        
                        // Track permanent close event
                        const payload = {
                            campaignId: '${campaignId || currentTemplate._id}',
                            buttonValue: '✕',
                            visitorId, 
                            visitId
                        };
                        
                        await postData('increase-counter', payload);
                        // Clear teaser state when permanently closing
                        localStorage.removeItem('${campaignId || currentTemplate._id}_teaser');
                        completelyClosePopup();
                        miniBtnContainer.remove();
                    };
                    
                    miniBtnContainer.appendChild(miniBtn);
                    miniBtnContainer.appendChild(divider);
                    miniBtnContainer.appendChild(permanentCloseBtn);
                    document.body.appendChild(miniBtnContainer);
                }
                
                function completelyClosePopup() {
                    completelyClosed = true;
                    localStorage.setItem('${campaignId || currentTemplate._id}', 'true');
                    const overlay = document.querySelector('div[data-popup="true"]');
                    if (overlay) overlay.remove();
                    document.body.style.overflow = '';
                }

                function main() {
                    console.log('🚀 Dynamic Template: main() called');
                    // Check if popup was permanently closed
                    if (localStorage.getItem('${campaignId || currentTemplate._id}') === 'true') {
                        console.log('⚠️ Dynamic Template: Popup permanently closed, returning');
                        return;
                    }
                    
                    // Check if campaign is in teaser state
                    if (localStorage.getItem('${campaignId || currentTemplate._id}_teaser') === 'true') {
                        console.log('⚠️ Dynamic Template: Campaign in teaser state, showing teaser');
                        createMiniButton();
                        return;
                    }
                    
                    if (popUpShown || completelyClosed) {
                        console.log('⚠️ Dynamic Template: Popup already shown or completely closed, returning');
                        return;
                    }
                    popUpShown = true;
                    
                    // Track popup appearance only once per session
                    if (!sessionShown) {
                        postData('increase-appear', {
                            campaignId: '${campaignId || currentTemplate._id}',
                            visitorId, 
                            visitId
                        });
                        sessionShown = true;
                    }

                    const floatPosition = '${styles.templateContainer?.floatPosition || currentTemplate?.templateId?.floatPosition || ""}'.toLowerCase().trim().replace(/\\s+/g, '-');
                    const isFloatingBar = floatPosition === 'top' || floatPosition === 'bottom';
                    const isSideBar = floatPosition === 'left' || floatPosition === 'right';
                    const isWelcomeMat = '${currentTemplate?.templateId?.subCategory || currentTemplate?.subCategory || ""}' === 'Full Screen Welcome Mat';
                    const borderRadius = '${currentTemplate?.templateId?.canvasBorderRadius || "1rem"}';

                    if (!isFloatingBar && !isSideBar) {
                        document.body.style.overflow = 'hidden';
                    }

                    const hasSplitElement = ${elementDefs.some((def: any) => def.element?.splitPosition === 'left')};
                    if (hasSplitElement && !document.getElementById('urlpt-split-layout-styles')) {
                        const splitStyles = document.createElement('style');
                        splitStyles.id = 'urlpt-split-layout-styles';
                        splitStyles.innerHTML = \`
                            .urlpt-split-container {
                                display: flex;
                                flex-direction: column;
                                width: 100%;
                                gap: 16px;
                                align-items: center;
                            }
                            @media (min-width: 600px) {
                                .urlpt-split-container {
                                    flex-direction: row !important;
                                
                                    text-align: left !important;
                                }
                                .urlpt-split-col-left {
                                    flex: 1 !important;
                                    display: flex !important;
                                    justify-content: center !important;
                                    min-width: 0 !important;
                                }
                                .urlpt-split-col-right {
                                    flex: 1 !important;
                                    display: flex !important;
                                    flex-direction: column !important;
                                    gap: 12px !important;
                                    min-width: 0 !important;
                                    align-items: stretch !important;
                                }
                            }
                        \`;
                        document.head.appendChild(splitStyles);
                    }

                    if (!document.getElementById('urlpt-campaign-animations')) {
                        const animStyle = document.createElement('style');
                        animStyle.id = 'urlpt-campaign-animations';
                        animStyle.innerHTML = \`
                            @keyframes urlpt-fade-in {
                                from { opacity: 0; }
                                to { opacity: 1; }
                            }
                            @keyframes urlpt-zoom-in {
                                from { transform: scale(0.95); opacity: 0; }
                                to { transform: scale(1); opacity: 1; }
                            }
                            @keyframes urlpt-zoom-in-centered {
                                from { transform: translate(-50%, -50%) scale(0.95); opacity: 0; }
                                to { transform: translate(-50%, -50%) scale(1); opacity: 1; }
                            }
                            @keyframes urlpt-slide-up-floating {
                                from { transform: translateX(-50%) translateY(100px); opacity: 0; }
                                to {  opacity: 1; }
                            }
                            @keyframes urlpt-slide-down-floating {
                                from { transform: translateX(-50%) translateY(-100px); opacity: 0; }
                                to {opacity: 1; }
                            }
                            @keyframes urlpt-slide-up-corner {
                                from { transform: translateY(40px); opacity: 0; }
                                to { transform: translateY(0); opacity: 1; }
                            }
                            @keyframes urlpt-slide-down-corner {
                                from { transform: translateY(-40px); opacity: 0; }
                                to { transform: translateY(0); opacity: 1; }
                            }
                            @keyframes urlpt-slide-in-left {
                                from { transform: translateX(-100%); opacity: 0; }
                                to { transform: translateX(0); opacity: 1; }
                            }
                            @keyframes urlpt-slide-in-right {
                                from { transform: translateX(100%); opacity: 0; }
                                to { transform: translateX(0); opacity: 1; }
                            }
                            @keyframes urlpt-element-entrance {
                                from { opacity: 0; transform: translateY(15px); }
                                to { opacity: 1; transform: translateY(0); }
                            }
                            @keyframes urlpt-shake-smooth {
                                0%, 75%, 100% { transform: rotate(0deg) translate(0, 0); }
                                80% { transform: rotate(-0.5deg) translate(-1px, -0.5px); }
                                85% { transform: rotate(0.5deg) translate(1px, 0.5px); }
                                90% { transform: rotate(-0.3deg) translate(-0.5px, 0.5px); }
                                95% { transform: rotate(0.3deg) translate(0.5px, -0.5px); }
                            }
                            [data-popup="true"] > div > div > *:not(.urlpt-close-btn) {
                                animation: urlpt-element-entrance 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
                            }
                            [data-popup="true"] > div > div > *:not(.urlpt-close-btn):nth-child(2) { animation-delay: 0.05s; }
                            [data-popup="true"] > div > div > *:not(.urlpt-close-btn):nth-child(3) { animation-delay: 0.12s; }
                            [data-popup="true"] > div > div > *:not(.urlpt-close-btn):nth-child(4) { animation-delay: 0.19s; }
                            [data-popup="true"] > div > div > *:not(.urlpt-close-btn):nth-child(5) { animation-delay: 0.26s; }
                            [data-popup="true"] > div > div > *:not(.urlpt-close-btn):nth-child(6) { animation-delay: 0.33s; }
                            [data-popup="true"] > div > div > *:not(.urlpt-close-btn):nth-child(7) { animation-delay: 0.40s; }
                            [data-popup="true"] > div > div > *:not(.urlpt-close-btn):nth-child(8) { animation-delay: 0.47s; }
                            [data-popup="true"] > div > div > *:not(.urlpt-close-btn):nth-child(9) { animation-delay: 0.54s; }
                            [data-popup="true"] > div > div > *:not(.urlpt-close-btn):nth-child(10) { animation-delay: 0.61s; }
                        \`;
                        document.head.appendChild(animStyle);
                    }

                    const overlay = document.createElement('div');
                    overlay.setAttribute('data-popup', 'true');
                    overlay.style.position = 'fixed';
                    overlay.style.top = '0';
                    overlay.style.left = '0';
                    overlay.style.width = '100vw';
                    overlay.style.height = '100vh';
                    if (isFloatingBar || isSideBar) {
                        overlay.style.backgroundColor = 'transparent';
                        overlay.style.pointerEvents = 'none';
                    } else {
                        overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
                    }
                    overlay.style.display = 'flex';
                    overlay.style.alignItems = 'center';
                    overlay.style.justifyContent = 'center';
                    overlay.style.zIndex = '99999999';
                    overlay.style.animation = 'urlpt-fade-in 0.25s ease-out forwards';

                    const posWrapper = document.createElement('div');
                    posWrapper.style.position = 'fixed';
                    posWrapper.style.zIndex = '99999999';
                    if (isFloatingBar || isSideBar) {
                        posWrapper.style.pointerEvents = 'none';
                    }

                    const container = document.createElement('div');
                    container.style.background = '${styles.templateContainer?.background || currentTemplate?.templateId?.mainColor || currentTemplate?.mainColor || '#6B21A8'}';
                    container.style.color = 'white';
                    container.style.position = 'relative';
                    container.style.overflow = 'hidden';
                    container.style.boxShadow = '0 10px 25px -5px rgba(0,0,0,0.15), 0 8px 10px -6px rgba(0,0,0,0.15)';
                    container.style.boxSizing = 'border-box';
                    container.style.textAlign = 'center';
                    container.style.pointerEvents = 'auto';

                    if (isFloatingBar) {
                        const fp = floatPosition || 'top';
                        posWrapper.style.width = '100%';
                        posWrapper.style.position = 'fixed';
                        posWrapper.style.left = '0';
                        posWrapper.style.right = '0';
                        if (fp === 'top') {
                            posWrapper.style.top = '0';
                            posWrapper.style.animation = 'urlpt-slide-down-floating 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards';
                        } else {
                            posWrapper.style.bottom = '0';
                            posWrapper.style.animation = 'urlpt-slide-up-floating 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards';
                        }

                        container.style.width = '100%';
                        container.style.padding = window.innerWidth < 600 ? '12px' : '12px 40px 12px 0px';
                        container.style.borderRadius = '0';
                        container.style.display = 'flex';
                        container.style.flexDirection = window.innerWidth < 600 ? 'column' : 'row';
                        container.style.justifyContent = 'center';
                        container.style.alignItems = 'center';
                        container.style.gap = window.innerWidth < 600 ? '8px' : '16px';
                        container.style.animation = 'urlpt-shake-smooth 6s ease-in-out infinite';
                    } else if (isSideBar) {
                        const fp = floatPosition || 'left';
                        posWrapper.style.width = '100%';
                        posWrapper.style.maxWidth = '360px';
                        posWrapper.style.position = 'fixed';

                        const gapVal = '0px';
                        if (fp === 'right') {
                            posWrapper.style.right = '0';
                            posWrapper.style.top = '0';
                            posWrapper.style.bottom = '0';
                            posWrapper.style.height = '100vh';
                            posWrapper.style.maxHeight = '100vh';
                            posWrapper.style.animation = 'urlpt-slide-in-right 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards';

                            container.style.width = '100%';
                            container.style.height = '100%';
                            container.style.borderRadius = '0';
                        } else if (fp === 'top-left') {
                            posWrapper.style.left = gapVal;
                            posWrapper.style.top = gapVal;
                            posWrapper.style.height = 'auto';
                            posWrapper.style.maxHeight = '100vh';
                            posWrapper.style.animation = 'urlpt-slide-in-left 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards';

                            container.style.width = '100%';
                            container.style.height = '100%';
                            container.style.borderRadius = borderRadius;
                        } else if (fp === 'bottom-left') {
                            posWrapper.style.left = gapVal;
                            posWrapper.style.bottom = gapVal;
                            posWrapper.style.height = 'auto';
                            posWrapper.style.maxHeight = '100vh';
                            posWrapper.style.animation = 'urlpt-slide-in-left 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards';

                            container.style.width = '100%';
                            container.style.height = '100%';
                            container.style.borderRadius = borderRadius;
                        } else if (fp === 'top-right') {
                            posWrapper.style.right = gapVal;
                            posWrapper.style.top = gapVal;
                            posWrapper.style.height = 'auto';
                            posWrapper.style.maxHeight = '100vh';
                            posWrapper.style.animation = 'urlpt-slide-in-right 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards';

                            container.style.width = '100%';
                            container.style.height = '100%';
                            container.style.borderRadius = borderRadius;
                        } else if (fp === 'bottom-right') {
                            posWrapper.style.right = gapVal;
                            posWrapper.style.bottom = gapVal;
                            posWrapper.style.height = 'auto';
                            posWrapper.style.maxHeight = '100vh';
                            posWrapper.style.animation = 'urlpt-slide-in-right 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards';

                            container.style.width = '100%';
                            container.style.height = '100%';
                            container.style.borderRadius = borderRadius;
                        } else { // default to 'left'
                            posWrapper.style.left = '0';
                            posWrapper.style.top = '0';
                            posWrapper.style.bottom = '0';
                            posWrapper.style.height = '100vh';
                            posWrapper.style.maxHeight = '100vh';
                            posWrapper.style.animation = 'urlpt-slide-in-left 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards';

                            container.style.width = '100%';
                            container.style.height = '100%';
                            container.style.borderRadius = '0';
                        }

                        container.style.overflowY = 'auto';
                        container.style.overflowX = 'hidden';
                        container.style.display = 'flex';
                        container.style.flexDirection = 'column';
                        container.style.justifyContent = 'flex-start';
                        container.style.alignItems = 'stretch';
                        container.style.padding = '2rem 1rem';
                        container.style.boxShadow = '2px 2px 16px rgba(0,0,0,0.08)';
                        container.style.animation = 'urlpt-shake-smooth 6s ease-in-out infinite';
                    } else {
                        posWrapper.style.position = 'fixed';
                        posWrapper.style.zIndex = '99999999';
                        if (isWelcomeMat) {
                            posWrapper.style.width = '100%';
                            posWrapper.style.maxWidth = '100%';
                            posWrapper.style.height = '100vh';
                            posWrapper.style.maxHeight = '100vh';
                            posWrapper.style.top = '0';
                            posWrapper.style.left = '0';
                            posWrapper.style.transform = 'none';
                            posWrapper.style.animation = 'urlpt-fade-in 0.4s ease-out forwards';
                        } else {
                            posWrapper.style.boxSizing = 'border-box';
                            if (hasSplitElement && window.innerWidth >= 600) {
                                posWrapper.style.width = '750px';
                                posWrapper.style.maxWidth = '100vw';
                            } else {
                                posWrapper.style.maxWidth = '100vw';
                                if (window.innerWidth < 600) {
                                    posWrapper.style.width = '240px';
                                }
                            }
                            posWrapper.style.maxHeight = '100vh';
                            
                            const fp = floatPosition || 'center';
                            const mobileGap = window.innerWidth < 600 ? '12px' : '0px';
                            switch (fp) {
                                    case 'left':
                                        posWrapper.style.left = mobileGap;
                                        posWrapper.style.top = '50%';
                                        posWrapper.style.transform = 'translateY(-50%)';
                                        posWrapper.style.animation = 'urlpt-slide-in-left 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards';
                                        break;
                                    case 'right':
                                        posWrapper.style.right = mobileGap;
                                        posWrapper.style.top = '50%';
                                        posWrapper.style.transform = 'translateY(-50%)';
                                        posWrapper.style.animation = 'urlpt-slide-in-right 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards';
                                        break;
                                    case 'top':
                                        posWrapper.style.top = mobileGap;
                                        posWrapper.style.left = '50%';
                                        posWrapper.style.transform = 'translateX(-50%)';
                                        posWrapper.style.animation = 'urlpt-slide-down-floating 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards';
                                        break;
                                    case 'bottom':
                                        posWrapper.style.bottom = mobileGap;
                                        posWrapper.style.left = '50%';
                                        posWrapper.style.transform = 'translateX(-50%)';
                                        posWrapper.style.animation = 'urlpt-slide-up-floating 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards';
                                        break;
                                    case 'top-left':
                                        posWrapper.style.top = mobileGap;
                                        posWrapper.style.left = mobileGap;
                                        posWrapper.style.transform = 'none';
                                        posWrapper.style.animation = 'urlpt-slide-down-corner 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards';
                                        break;
                                    case 'bottom-left':
                                        posWrapper.style.bottom = mobileGap;
                                        posWrapper.style.left = mobileGap;
                            
                                        posWrapper.style.transform = 'none';
                                        posWrapper.style.animation = 'urlpt-slide-up-corner 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards';
                                        break;
                                    case 'top-right':
                                        posWrapper.style.top = mobileGap;
                                        posWrapper.style.right = mobileGap;
                                        posWrapper.style.transform = 'none';
                                        posWrapper.style.animation = 'urlpt-slide-down-corner 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards';
                                        break;
                                    case 'bottom-right':
                                        posWrapper.style.bottom = mobileGap;
                                        posWrapper.style.right = mobileGap;
                                        posWrapper.style.transform = 'none';
                                        posWrapper.style.animation = 'urlpt-slide-up-corner 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards';
                                        break;
                                    case 'center':
                                    default:
                                        posWrapper.style.top = '50%';
                                        posWrapper.style.left = '50%';
                                        posWrapper.style.transform = 'translate(-50%, -50%)';
                                        posWrapper.style.animation = 'urlpt-zoom-in-centered 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards';
                                        break;
                                }
                        }

                        container.style.width = '100%';
                        container.style.height = '100%';
                        container.style.borderRadius = isWelcomeMat ? '0' : borderRadius;
                        container.style.padding = isWelcomeMat ? '4rem 2rem' : '2rem';
                        container.style.overflowY = 'auto';
                        container.style.overflowX = 'hidden';
                        if (isWelcomeMat) {
                            container.style.display = 'flex';
                            container.style.flexDirection = 'column';
                            container.style.justifyContent = 'center';
                            container.style.alignItems = 'center';
                            container.style.gap = '1.5rem';
                        } else {
                            container.style.animation = 'urlpt-shake-smooth 6s ease-in-out infinite';
                        }
                    }

                    // Dynamic content rendering
                    ${elementDefs.map((def: any, index: number) => {
            const key = def.key;
            const type = def.type;
            const elementContent = content[key];
            const elementStyles = styles[key] || {};
            const color = elementStyles.color || '#FFFFFF';

            if (key === 'heading') {
                return `
                            const headline = document.createElement('div');
                            headline.style.whiteSpace = 'pre-wrap';
                            headline.style.fontSize = '${elementStyles.fontSize || '1.5rem'}';
                            headline.style.fontWeight = '${elementStyles.fontWeight || 'bold'}';
                            headline.style.fontFamily = '${elementStyles.fontFamily || 'Arial'}';
                            headline.style.marginBottom = isFloatingBar ? '0px' : '1rem';
                            headline.style.display = isFloatingBar ? 'inline-block' : 'block';
                            headline.style.width = isFloatingBar ? 'auto' : '100%';
                            headline.style.color = '${color}';
                            headline.innerHTML = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            `;
            } else if (key === 'subheading') {
                return `
                            const subtext = document.createElement('div');
                            subtext.style.fontSize = '${elementStyles.fontSize || '1rem'}';
                            subtext.style.fontWeight = '${elementStyles.fontWeight || 'normal'}';
                            subtext.style.fontFamily = '${elementStyles.fontFamily || 'Sans-serif'}';
                            subtext.style.marginBottom = isFloatingBar ? '0px' : '1.5rem';
                            subtext.style.display = isFloatingBar ? 'inline-block' : 'block';
                            subtext.style.width = isFloatingBar ? 'auto' : '100%';
                            subtext.style.color = '${color}';
                            subtext.textContent = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            `;
            } else if (key === 'text') {
                return `
                            const textElement = document.createElement('div');
                            textElement.style.fontSize = '${elementStyles.fontSize || '1rem'}';
                            textElement.style.fontWeight = '${elementStyles.fontWeight || 'normal'}';
                            textElement.style.fontFamily = '${elementStyles.fontFamily || 'Sans-serif'}';
                            textElement.style.marginBottom = isFloatingBar ? '0px' : '1rem';
                            textElement.style.display = isFloatingBar ? 'inline-block' : 'block';
                            textElement.style.width = isFloatingBar ? 'auto' : '100%';
                            textElement.style.color = '${color}';
                            textElement.textContent = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            `;
            } else if (key === 'image') {
                const imageStyles = styles.image || {};
                return `
                            const imageElement = document.createElement('img');
                            imageElement.src = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            imageElement.alt = '${content.imageAlt || 'Template Image'}';
                            imageElement.style.width = '${imageStyles.width || '100%'}';
                            imageElement.style.height = '${imageStyles.height || 'auto'}';
                            imageElement.style.margin = '${imageStyles.margin || '1rem 0'}';
                            imageElement.style.borderRadius = '${imageStyles.borderRadius || '0.5rem'}';
                            imageElement.style.maxWidth = '100%';
                            `;
            } else if (key === 'spinwheel') {
                const spinOptions = Array.isArray(elementContent) ? elementContent : [];
                return `
                            const spinWheelContainer = document.createElement('div');
                            spinWheelContainer.style.margin = '1rem auto';
                            spinWheelContainer.style.display = 'flex';
                            spinWheelContainer.style.flexDirection = 'column';
                            spinWheelContainer.style.alignItems = 'center';

                            const spinCanvas = document.createElement('canvas');
                            spinCanvas.width = 280;
                            spinCanvas.height = 280;
                            spinCanvas.style.width = '100%';
                            spinCanvas.style.maxWidth = '280px';
                            spinCanvas.style.height = 'auto';
                            spinCanvas.style.aspectRatio = '1/1';
                            spinCanvas.style.marginBottom = '1rem';

                            const spinOptions = ${JSON.stringify(spinOptions)};
                            const spinColors = ['#facc15', '#3b82f6', '#ef4444', '#22c55e', '#a855f7', '#f97316', '#06b6d4', '#ec4899'];
                            const spinCtx = spinCanvas.getContext('2d');
                            const spinRadius = spinCanvas.width / 2;
                            const spinSegmentAngle = (2 * Math.PI) / spinOptions.length;
                            let spinRotation = 0;
                            let spinIsAnimating = false;
                            let spinResultDiv = null;

                            function drawSpinWheel() {
                                spinCtx.clearRect(0, 0, spinCanvas.width, spinCanvas.height);
                                spinCtx.save();
                                spinCtx.translate(spinRadius, spinRadius);
                                spinCtx.rotate(spinRotation);
                                spinOptions.forEach(function(option, index) {
                                    spinCtx.beginPath();
                                    spinCtx.moveTo(0, 0);
                                    spinCtx.arc(0, 0, spinRadius, index * spinSegmentAngle, (index + 1) * spinSegmentAngle);
                                    spinCtx.fillStyle = spinColors[index % spinColors.length];
                                    spinCtx.fill();
                                    spinCtx.strokeStyle = '#FFFFFF';
                                    spinCtx.lineWidth = 2;
                                    spinCtx.stroke();
                                    spinCtx.save();
                                    spinCtx.rotate(index * spinSegmentAngle + spinSegmentAngle / 2);
                                    spinCtx.fillStyle = '#FFFFFF';
                                    spinCtx.font = 'bold 14px Arial';
                                    spinCtx.textAlign = 'right';
                                    spinCtx.textBaseline = 'middle';
                                    spinCtx.fillText(option, spinRadius - 16, 0);
                                    spinCtx.restore();
                                });
                                spinCtx.restore();
                                spinCtx.beginPath();
                                spinCtx.moveTo(spinRadius - 8, 8);
                                spinCtx.lineTo(spinRadius + 8, 8);
                                spinCtx.lineTo(spinRadius, 24);
                                spinCtx.closePath();
                                spinCtx.fillStyle = '#FF0000';
                                spinCtx.fill();
                            }

                            function runSpinWheel() {
                                if (spinIsAnimating) return;
                                spinIsAnimating = true;
                                if (spinResultDiv) {
                                    spinResultDiv.remove();
                                    spinResultDiv = null;
                                }
                                const winningIndex = Math.floor(Math.random() * spinOptions.length);
                                const segmentAngleDeg = 360 / spinOptions.length;
                                // The pointer is at the top (270 degrees). We need to rotate the wheel so the winning segment ends up at 270 degrees.
                                const targetRotation = 360 * 4 + 270 - (winningIndex * segmentAngleDeg + segmentAngleDeg / 2);
                                let spinStartTime;
                                const spinDuration = 4000;
                                
                                // Track spin outcome immediately on click
                                const spinPayload = {
                                    campaignId: '${campaignId || currentTemplate._id}',
                                    buttonValue: "Spin Result: " + spinOptions[winningIndex],
                                    visitorId, 
                                    visitId
                                };
                                if (typeof postData === 'function') {
                                    postData('increase-counter', spinPayload).catch(console.error);
                                } else if (typeof fetch === 'function') {
                                    fetch('${baseURL}/api/campaign/increase-counter', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify(spinPayload)
                                    }).catch(console.error);
                                }

                                function animateSpin(time) {
                                    if (!spinStartTime) spinStartTime = time;
                                    const progress = (time - spinStartTime) / spinDuration;
                                    if (progress < 1) {
                                        const easedProgress = 1 - Math.pow(1 - progress, 3);
                                        spinRotation = (easedProgress * targetRotation * Math.PI) / 180;
                                        drawSpinWheel();
                                        requestAnimationFrame(animateSpin);
                                    } else {
                                        spinRotation = ((targetRotation % 360) * Math.PI) / 180;
                                        drawSpinWheel();
                                        spinIsAnimating = false;
                                        spinResultDiv = document.createElement('div');
                                        spinResultDiv.textContent = 'You won: ' + spinOptions[winningIndex];
                                        spinResultDiv.style.color = '#FFFFFF';
                                        spinResultDiv.style.marginTop = '0.75rem';
                                        spinResultDiv.style.fontWeight = 'bold';
                                        spinWheelContainer.appendChild(spinResultDiv);
                                        
                                        // Firecracker animation
                                        const confettiScript = document.createElement('script');
                                        confettiScript.src = 'https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js';
                                        confettiScript.onload = () => {
                                            if (window.confetti) {
                                                const duration = 3000;
                                                const end = Date.now() + duration;
                                                const frame = () => {
                                                    window.confetti({
                                                        particleCount: 7,
                                                        angle: 60,
                                                        spread: 70,
                                                        origin: { x: 0 },
                                                        colors: ['#FFC700', '#FF0000', '#2E3192', '#1BFFFF', '#FF007F']
                                                    });
                                                    window.confetti({
                                                        particleCount: 7,
                                                        angle: 120,
                                                        spread: 70,
                                                        origin: { x: 1 },
                                                        colors: ['#FFC700', '#FF0000', '#2E3192', '#1BFFFF', '#FF007F']
                                                    });
                                                    if (Date.now() < end) requestAnimationFrame(frame);
                                                };
                                                frame();
                                            }
                                        };
                                        document.body.appendChild(confettiScript);
                                    }
                                }
                                requestAnimationFrame(animateSpin);
                            }

                            const spinActionBtn = document.createElement('button');
                            spinActionBtn.textContent = 'Spin Now';
                            spinActionBtn.style.backgroundColor = '#22c55e';
                            spinActionBtn.style.color = '#FFFFFF';
                            spinActionBtn.style.fontSize = '1rem';
                            spinActionBtn.style.fontWeight = '600';
                            spinActionBtn.style.padding = '0.75rem 1.5rem';
                            spinActionBtn.style.borderRadius = '9999px';
                            spinActionBtn.style.border = 'none';
                            spinActionBtn.style.cursor = 'pointer';
                            spinActionBtn.onclick = runSpinWheel;

                            drawSpinWheel();
                            spinWheelContainer.appendChild(spinCanvas);
                            spinWheelContainer.appendChild(spinActionBtn);
                            `;
            } else if (type === 'input') {
                const safeKey = key.replace(/[^a-zA-Z0-9_]/g, '_');
                return `
                            const inputContainer_${safeKey} = document.createElement('div');
                            inputContainer_${safeKey}.style.marginBottom = '1rem';
                            const inputElement_${safeKey} = document.createElement('input');
                            inputElement_${safeKey}.type = 'text';
                            inputElement_${safeKey}.placeholder = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            inputElement_${safeKey}.style.width = '${elementStyles.width || '100%'}';
                            inputElement_${safeKey}.style.padding = '${elementStyles.padding || '0.9rem 1rem'}';
                            inputElement_${safeKey}.style.borderRadius = '${elementStyles.borderRadius || '0.75rem'}';
                            inputElement_${safeKey}.style.border = '${elementStyles.border || '1px solid rgba(229,231,235,0.8)'}';
                            inputElement_${safeKey}.style.marginBottom = '${elementStyles.marginBottom || '1rem'}';
                            inputElement_${safeKey}.style.backgroundColor = '${elementStyles.backgroundColor || 'rgba(255,255,255,0.12)'}';
                            inputElement_${safeKey}.style.color = '${elementStyles.color || '#111111'}';
                            inputElement_${safeKey}.style.fontFamily = '${elementStyles.fontFamily || 'Arial, sans-serif'}';
                            inputElement_${safeKey}.style.fontSize = '${elementStyles.fontSize || '1rem'}';
                            inputElement_${safeKey}.style.outline = 'none';
                            inputElement_${safeKey}.style.boxSizing = 'border-box';
                            inputContainer_${safeKey}.appendChild(inputElement_${safeKey});
                            `;
            } else if (type === 'textarea') {
                const safeKey = key.replace(/[^a-zA-Z0-9_]/g, '_');
                return `
                            const textareaContainer_${safeKey} = document.createElement('div');
                            textareaContainer_${safeKey}.style.marginBottom = '1rem';
                            const textareaElement_${safeKey} = document.createElement('textarea');
                            textareaElement_${safeKey}.placeholder = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            textareaElement_${safeKey}.rows = 4;
                            textareaElement_${safeKey}.style.width = '${elementStyles.width || '100%'}';
                            textareaElement_${safeKey}.style.minHeight = '${elementStyles.minHeight || '140px'}';
                            textareaElement_${safeKey}.style.padding = '${elementStyles.padding || '1rem'}';
                            textareaElement_${safeKey}.style.borderRadius = '${elementStyles.borderRadius || '0.75rem'}';
                            textareaElement_${safeKey}.style.border = '${elementStyles.border || '1px solid rgba(229,231,235,0.8)'}';
                            textareaElement_${safeKey}.style.backgroundColor = '${elementStyles.backgroundColor || 'rgba(255,255,255,0.12)'}';
                            textareaElement_${safeKey}.style.color = '${elementStyles.color || '#111111'}';
                            textareaElement_${safeKey}.style.fontFamily = '${elementStyles.fontFamily || 'Arial, sans-serif'}';
                            textareaElement_${safeKey}.style.fontSize = '${elementStyles.fontSize || '1rem'}';
                            textareaElement_${safeKey}.style.resize = '${elementStyles.resize || 'vertical'}';
                            textareaElement_${safeKey}.style.outline = 'none';
                            textareaElement_${safeKey}.style.boxSizing = 'border-box';
                            textareaContainer_${safeKey}.appendChild(textareaElement_${safeKey});
                            `;
            } else if (type === 'productUrl') {
                const safeKey = key.replace(/[^a-zA-Z0-9_]/g, '_');
                return `
                            const link_${safeKey} = document.createElement('a');
                            link_${safeKey}.href = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            link_${safeKey}.target = '_blank';
                            link_${safeKey}.rel = 'noopener noreferrer';
                            link_${safeKey}.textContent = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            link_${safeKey}.style.display = 'inline-block';
                            link_${safeKey}.style.marginBottom = '1rem';
                            link_${safeKey}.style.color = '${elementStyles.color || '#2563EB'}';
                            link_${safeKey}.style.textDecoration = '${elementStyles.textDecoration || 'underline'}';
                            link_${safeKey}.style.fontSize = '${elementStyles.fontSize || '1rem'}';
                            link_${safeKey}.style.fontFamily = '${elementStyles.fontFamily || 'Arial, sans-serif'}';
                            `;
            } else if (type === 'price') {
                const safeKey = key.replace(/[^a-zA-Z0-9_]/g, '_');
                return `
                            const price_${safeKey} = document.createElement('div');
                            price_${safeKey}.textContent = '${elementContent.toString().replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            price_${safeKey}.style.color = '${elementStyles.color || '#FFFFFF'}';
                            price_${safeKey}.style.backgroundColor = '${elementStyles.backgroundColor || 'rgba(255,255,255,0.12)'}';
                            price_${safeKey}.style.padding = '${elementStyles.padding || '0.75rem'}';
                            price_${safeKey}.style.borderRadius = '${elementStyles.borderRadius || '0.75rem'}';
                            price_${safeKey}.style.border = '${elementStyles.border || '1px solid rgba(255,255,255,0.35)'}';
                            price_${safeKey}.style.marginBottom = '1rem';
                            price_${safeKey}.style.fontSize = '${elementStyles.fontSize || '1rem'}';
                            price_${safeKey}.style.fontFamily = '${elementStyles.fontFamily || 'Arial, sans-serif'}';
                            `;
            } else if (type === 'discount') {
                const safeKey = key.replace(/[^a-zA-Z0-9_]/g, '_');
                return `
                            const discount_${safeKey} = document.createElement('div');
                            discount_${safeKey}.textContent = '${elementContent.toString().replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            discount_${safeKey}.style.color = '${elementStyles.color || '#FFFFFF'}';
                            discount_${safeKey}.style.backgroundColor = '${elementStyles.backgroundColor || 'rgba(255,255,255,0.12)'}';
                            discount_${safeKey}.style.padding = '${elementStyles.padding || '0.75rem'}';
                            discount_${safeKey}.style.borderRadius = '${elementStyles.borderRadius || '0.75rem'}';
                            discount_${safeKey}.style.border = '${elementStyles.border || '1px solid rgba(255,255,255,0.35)'}';
                            discount_${safeKey}.style.marginBottom = '1rem';
                            discount_${safeKey}.style.fontSize = '${elementStyles.fontSize || '1rem'}';
                            discount_${safeKey}.style.fontFamily = '${elementStyles.fontFamily || 'Arial, sans-serif'}';
                            `;
            } else if (type === 'gst') {
                const safeKey = key.replace(/[^a-zA-Z0-9_]/g, '_');
                return `
                            const gst_${safeKey} = document.createElement('div');
                            gst_${safeKey}.textContent = '${elementContent.toString().replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            gst_${safeKey}.style.color = '${elementStyles.color || '#FFFFFF'}';
                            gst_${safeKey}.style.backgroundColor = '${elementStyles.backgroundColor || 'rgba(255,255,255,0.12)'}';
                            gst_${safeKey}.style.padding = '${elementStyles.padding || '0.75rem'}';
                            gst_${safeKey}.style.borderRadius = '${elementStyles.borderRadius || '0.75rem'}';
                            gst_${safeKey}.style.border = '${elementStyles.border || '1px solid rgba(255,255,255,0.35)'}';
                            gst_${safeKey}.style.marginBottom = '1rem';
                            gst_${safeKey}.style.fontSize = '${elementStyles.fontSize || '1rem'}';
                            gst_${safeKey}.style.fontFamily = '${elementStyles.fontFamily || 'Arial, sans-serif'}';
                            `;
            } else if (type === 'social') {
                const safeKey = key.replace(/[^a-zA-Z0-9_]/g, '_');
                return `
                            const social_${safeKey} = document.createElement('div');
                            social_${safeKey}.textContent = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            social_${safeKey}.style.color = '${elementStyles.color || '#FFFFFF'}';
                            social_${safeKey}.style.backgroundColor = '${elementStyles.backgroundColor || 'rgba(255,255,255,0.12)'}';
                            social_${safeKey}.style.padding = '${elementStyles.padding || '0.75rem'}';
                            social_${safeKey}.style.borderRadius = '${elementStyles.borderRadius || '9999px'}';
                            social_${safeKey}.style.border = '${elementStyles.border || '1px solid rgba(255,255,255,0.35)'}';
                            social_${safeKey}.style.marginBottom = '1rem';
                            social_${safeKey}.style.fontSize = '${elementStyles.fontSize || '1rem'}';
                            social_${safeKey}.style.fontFamily = '${elementStyles.fontFamily || 'Arial, sans-serif'}';
                            social_${safeKey}.style.display = '${elementStyles.display || 'inline-flex'}';
                            social_${safeKey}.style.alignItems = '${elementStyles.alignItems || 'center'}';
                            `;
            } else if (type === 'timer') {
                const safeKey = key.replace(/[^a-zA-Z0-9_]/g, '_');
                const durationSeconds = getTimerDuration(key, elementStyles);
                return `
                            const timerContainer_${safeKey} = document.createElement('div');
                            timerContainer_${safeKey}.style.marginBottom = '1.5rem';
                            timerContainer_${safeKey}.style.display = 'flex';
                            timerContainer_${safeKey}.style.justifyContent = 'center';
                            timerContainer_${safeKey}.style.flexWrap = 'wrap';
                            timerContainer_${safeKey}.style.gap = '0.75rem';

                            const timerUnits_${safeKey} = ['DD', 'HH', 'MM', 'SS'];
                            const timerBoxes_${safeKey} = {};
                            const timerStorageKey_${safeKey} = '${campaignId || currentTemplate._id}_timer_${safeKey}';

                            timerUnits_${safeKey}.forEach(function(unit, index, arr) {
                                const unitWrapper = document.createElement('div');
                                unitWrapper.style.display = 'flex';
                                unitWrapper.style.gap = '4px';

                                const tensBox = document.createElement('div');
                                tensBox.style.minWidth = '36px';
                                tensBox.style.minHeight = '48px';
                                tensBox.style.borderRadius = '0.5rem';
                                tensBox.style.backgroundColor = '${elementStyles.backgroundColor || 'transparent'}';
                                tensBox.style.color = '${elementStyles.color || '#FFFFFF'}';
                                tensBox.style.display = 'flex';
                                tensBox.style.alignItems = 'center';
                                tensBox.style.justifyContent = 'center';
                                tensBox.style.fontFamily = '${elementStyles.fontFamily || 'Arial'}';
                                tensBox.style.fontWeight = '${elementStyles.fontWeight || 'bold'}';
                                tensBox.style.fontSize = '1.25rem';
                                tensBox.textContent = '0';

                                const unitsBox = tensBox.cloneNode(true);
                                unitsBox.textContent = '0';

                                unitWrapper.appendChild(tensBox);
                                unitWrapper.appendChild(unitsBox);
                                timerContainer_${safeKey}.appendChild(unitWrapper);
                                
                                timerBoxes_${safeKey}[unit] = { tens: tensBox, units: unitsBox };

                                if (index < arr.length - 1) {
                                    const colon = document.createElement('div');
                                    colon.textContent = ':';
                                    colon.style.display = 'flex';
                                    colon.style.alignItems = 'center';
                                    colon.style.justifyContent = 'center';
                                    colon.style.fontWeight = 'bold';
                                    colon.style.fontSize = '1.5rem';
                                    colon.style.color = '${elementStyles.color || '#4C1D95'}';
                                    timerContainer_${safeKey}.appendChild(colon);
                                }
                            });

                            let existingEndTime_${safeKey} = parseInt(localStorage.getItem(timerStorageKey_${safeKey}), 10);
                            if (isNaN(existingEndTime_${safeKey}) || existingEndTime_${safeKey} <= Date.now()) {
                                existingEndTime_${safeKey} = Date.now() + ${durationSeconds} * 1000;
                                localStorage.setItem(timerStorageKey_${safeKey}, existingEndTime_${safeKey}.toString());
                            }
                            let timerSeconds_${safeKey} = Math.max(0, Math.ceil((existingEndTime_${safeKey} - Date.now()) / 1000));

                            function updateTimer_${safeKey}() {
                                const now = Date.now();
                                if (existingEndTime_${safeKey} <= now) {
                                    timerSeconds_${safeKey} = 0;
                                    ['DD', 'HH', 'MM', 'SS'].forEach(function(u) {
                                        timerBoxes_${safeKey}[u].tens.textContent = '0';
                                        timerBoxes_${safeKey}[u].units.textContent = '0';
                                    });
                                    return;
                                }
                                timerSeconds_${safeKey} = Math.max(0, Math.ceil((existingEndTime_${safeKey} - now) / 1000));
                                const days = Math.floor(timerSeconds_${safeKey} / 86400);
                                const hours = Math.floor((timerSeconds_${safeKey} % 86400) / 3600);
                                const minutes = Math.floor((timerSeconds_${safeKey} % 3600) / 60);
                                const seconds = timerSeconds_${safeKey} % 60;
                                const dStr = days.toString().padStart(2, '0');
                                const hStr = hours.toString().padStart(2, '0');
                                const mStr = minutes.toString().padStart(2, '0');
                                const sStr = seconds.toString().padStart(2, '0');
                                timerBoxes_${safeKey}['DD'].tens.textContent = dStr[0];
                                timerBoxes_${safeKey}['DD'].units.textContent = dStr[1];
                                timerBoxes_${safeKey}['HH'].tens.textContent = hStr[0];
                                timerBoxes_${safeKey}['HH'].units.textContent = hStr[1];
                                timerBoxes_${safeKey}['MM'].tens.textContent = mStr[0];
                                timerBoxes_${safeKey}['MM'].units.textContent = mStr[1];
                                timerBoxes_${safeKey}['SS'].tens.textContent = sStr[0];
                                timerBoxes_${safeKey}['SS'].units.textContent = sStr[1];
                            }

                            updateTimer_${safeKey}();
                            const timerInterval_${safeKey} = setInterval(function () {
                                if (existingEndTime_${safeKey} <= Date.now()) {
                                    clearInterval(timerInterval_${safeKey});
                                    updateTimer_${safeKey}();
                                    return;
                                }
                                updateTimer_${safeKey}();
                            }, 1000);
                            `;
            }
            if (key === 'buttonText') {
                const buttonStyles = styles.buttonText || {};
                return `
                            const ctaBtn = document.createElement('button');
                            ctaBtn.textContent = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            ctaBtn.style.backgroundColor = '${buttonStyles.backgroundColor || '#FACC15'}';
                            ctaBtn.style.color = '${buttonStyles.color || '#4C1D95'}';
                            ctaBtn.style.fontSize = '${buttonStyles.fontSize || '1rem'}';
                            ctaBtn.style.fontWeight = '${buttonStyles.fontWeight || '600'}';
                            ctaBtn.style.padding = isFloatingBar ? '0.25rem 1rem' : '${buttonStyles.padding || '0.75rem 1.5rem'}';
                            ctaBtn.style.borderRadius = '${buttonStyles.borderRadius || '9999px'}';
                            ctaBtn.style.marginBottom = isFloatingBar ? '0px' : '${buttonStyles.marginBottom || '1rem'}';
                            ctaBtn.style.width = (isFloatingBar || isWelcomeMat) ? 'auto' : '100%';
                            ctaBtn.style.border = '${buttonStyles.border || 'none'}';
                            ctaBtn.style.cursor = 'pointer';
                            `;
            } else if (type === 'button' && key !== 'buttonText' && key !== 'emailButtonText') {
                const safeKey = key.replace(/[^a-zA-Z0-9_]/g, '_');
                return `
                            const button_${safeKey} = document.createElement('button');
                            button_${safeKey}.textContent = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            button_${safeKey}.style.backgroundColor = '${elementStyles.backgroundColor || '#FACC15'}';
                            button_${safeKey}.style.color = '${elementStyles.color || '#FFFFFF'}';
                            button_${safeKey}.style.fontSize = '${elementStyles.fontSize || '1rem'}';
                            button_${safeKey}.style.fontFamily = '${elementStyles.fontFamily || 'Arial'}';
                            button_${safeKey}.style.fontWeight = '${elementStyles.fontWeight || '600'}';
                            button_${safeKey}.style.padding = isFloatingBar ? '0.25rem 1rem' : '${elementStyles.padding || '0.75rem 1.5rem'}';
                            button_${safeKey}.style.borderRadius = '${elementStyles.borderRadius || '9999px'}';
                            button_${safeKey}.style.border = '${elementStyles.border || 'none'}';
                            button_${safeKey}.style.cursor = 'pointer';
                            button_${safeKey}.style.marginBottom = isFloatingBar ? '0px' : '${elementStyles.marginBottom || '1rem'}';
                            button_${safeKey}.style.width = (isFloatingBar || isWelcomeMat) ? 'auto' : '100%';
                            `;
            } else if (key === 'linkText') {
                return `
                            const noThanks = document.createElement('div');
                            noThanks.textContent = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            noThanks.style.color = '${color}';
                            noThanks.style.fontSize = '${elementStyles.fontSize || '0.875rem'}';
                            noThanks.style.fontWeight = '${elementStyles.fontWeight || 'normal'}';
                            noThanks.style.fontFamily = '${elementStyles.fontFamily || 'Sans-serif'}';
                            noThanks.style.cursor = 'pointer';
                            noThanks.style.textDecoration = 'underline';
                            noThanks.style.marginTop = '0.5rem';
                            `;
            } else if (key === 'emailPlaceholder') {
                return `
                            const emailContainer = document.createElement('div');
                            emailContainer.style.marginBottom = isFloatingBar ? '0px' : '1rem';
                            emailContainer.style.display = isFloatingBar ? 'flex' : 'block';
                            emailContainer.style.flexDirection = (isFloatingBar && window.innerWidth >= 600) ? 'row' : 'column';
                            emailContainer.style.gap = (isFloatingBar && window.innerWidth >= 600) ? '8px' : '4px';
                            emailContainer.style.alignItems = (isFloatingBar && window.innerWidth >= 600) ? 'center' : 'stretch';
                            
                            const emailInput = document.createElement('input');
                            emailInput.type = 'email';
                            emailInput.placeholder = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            emailInput.style.width = (isFloatingBar && window.innerWidth >= 600) ? 'auto' : '100%';
                            emailInput.style.padding = '0.75rem';
                            emailInput.style.borderRadius = '0.5rem';
                            emailInput.style.border = '1px solid #e5e7eb';
                            emailInput.style.fontSize = '${elementStyles.fontSize || '1rem'}';
                            emailInput.style.fontFamily = '${elementStyles.fontFamily || 'Sans-serif'}';
                            emailInput.style.marginBottom = (isFloatingBar && window.innerWidth >= 600) ? '0px' : '0.5rem';
                            emailInput.style.boxSizing = 'border-box';
                            
                            const emailButton = document.createElement('button');
                            emailButton.textContent = '${content.emailButtonText || 'Subscribe'}';
                            emailButton.style.width = (isFloatingBar && window.innerWidth >= 600) ? 'auto' : '100%';
                            emailButton.style.padding = isFloatingBar ? '0.25rem 1rem' : '0.75rem 1.5rem';
                            emailButton.style.backgroundColor = '#FBBF24';
                            emailButton.style.color = '#4C1D95';
                            emailButton.style.border = 'none';
                            emailButton.style.borderRadius = '9999px';
                            emailButton.style.fontSize = '${elementStyles.fontSize || '1rem'}';
                            emailButton.style.fontWeight = '600';
                            emailButton.style.cursor = 'pointer';
                            emailButton.style.fontFamily = '${elementStyles.fontFamily || 'Sans-serif'}';
                            emailButton.style.marginTop = isFloatingBar ? '0px' : '0.5rem';
                            emailButton.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                            
                            emailContainer.appendChild(emailInput);
                            emailContainer.appendChild(emailButton);
                            `;
            } else if (type === 'radio') {
                const safeKey = key.replace(/[^a-zA-Z0-9_]/g, '_');
                const isRadioStart = index === 0 || elementDefs[index - 1]?.type !== 'radio';

                let groupStartIndex = index;
                if (!isRadioStart) {
                    for (let i = index - 1; i >= 0; i--) {
                        if (elementDefs[i].type === 'radio') {
                            groupStartIndex = i;
                        } else {
                            break;
                        }
                    }
                }

                return `
                            ${isRadioStart ? `
                            const radioGroupContainer_${groupStartIndex} = document.createElement('div');
                            radioGroupContainer_${groupStartIndex}.style.width = '100%';
                            radioGroupContainer_${groupStartIndex}.style.display = 'flex';
                            radioGroupContainer_${groupStartIndex}.style.flexDirection = '${radioLayout}';
                            radioGroupContainer_${groupStartIndex}.style.flexWrap = 'wrap';
                            radioGroupContainer_${groupStartIndex}.style.gap = '${radioLayout === 'row' ? '0.4rem' : '0.75rem'}';
                            radioGroupContainer_${groupStartIndex}.style.alignItems = '${radioLayout === 'row' ? 'center' : 'flex-start'}';
                            radioGroupContainer_${groupStartIndex}.style.justifyContent = 'center';
                            radioGroupContainer_${groupStartIndex}.style.position = 'relative';
                            radioGroupContainer_${groupStartIndex}.style.zIndex = '10';
                            radioGroupContainer_${groupStartIndex}.style.marginBottom = '1rem';
                            ` : ''}

                            const radioContainer_${safeKey} = document.createElement('div');
                            radioContainer_${safeKey}.style.display = 'flex';
                            radioContainer_${safeKey}.style.alignItems = 'center';
                            radioContainer_${safeKey}.style.cursor = 'pointer';
                            radioContainer_${safeKey}.style.padding = '${radioLayout === 'row' ? '0.3rem 0.5rem' : (elementStyles.padding || '0.75rem')}';
                            radioContainer_${safeKey}.style.backgroundColor = '${elementStyles.backgroundColor || 'rgba(255,255,255,0.08)'}';
                            radioContainer_${safeKey}.style.borderRadius = '${elementStyles.borderRadius || '0.75rem'}';
                            radioContainer_${safeKey}.style.margin = '${elementStyles.margin || '0px'}';
                            radioContainer_${safeKey}.style.whiteSpace = '${radioLayout === 'row' ? 'nowrap' : 'normal'}';
                            radioContainer_${safeKey}.style.position = 'relative';
                            radioContainer_${safeKey}.style.zIndex = '10';
                            
                            const radioInput_${safeKey} = document.createElement('input');
                            radioInput_${safeKey}.type = 'radio';
                            radioInput_${safeKey}.name = 'radioGroup_${groupStartIndex}';
                            radioInput_${safeKey}.style.marginRight = '0.5rem';
                            radioInput_${safeKey}.style.cursor = 'pointer';
                            radioInput_${safeKey}.style.width = '${radioLayout === 'row' ? '12px' : '16px'}';
                            radioInput_${safeKey}.style.height = '${radioLayout === 'row' ? '12px' : '16px'}';
                            radioInput_${safeKey}.style.position = 'relative';
                            radioInput_${safeKey}.style.zIndex = '11';
                            
                            const radioLabel_${safeKey} = document.createElement('label');
                            radioLabel_${safeKey}.textContent = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            radioLabel_${safeKey}.style.color = '${color}';
                            radioLabel_${safeKey}.style.fontSize = '${radioLayout === 'row' ? '0.7rem' : (elementStyles.fontSize || '1rem')}';
                            radioLabel_${safeKey}.style.fontFamily = '${elementStyles.fontFamily || 'Arial, sans-serif'}';
                            radioLabel_${safeKey}.style.cursor = 'pointer';
                            radioLabel_${safeKey}.style.margin = '0';
                            radioLabel_${safeKey}.style.position = 'relative';
                            radioLabel_${safeKey}.style.zIndex = '11';
                            
                            radioContainer_${safeKey}.appendChild(radioInput_${safeKey});
                            radioContainer_${safeKey}.appendChild(radioLabel_${safeKey});
                            
                            // Click handler to select option
                            radioContainer_${safeKey}.onclick = function(e) {
                                if (e.target !== radioInput_${safeKey}) {
                                    radioInput_${safeKey}.checked = true;
                                }
                            };

                            radioGroupContainer_${groupStartIndex}.appendChild(radioContainer_${safeKey});
                            `;
            } else if (type === 'checkbox') {
                const safeKey = key.replace(/[^a-zA-Z0-9_]/g, '_');
                return `
                            const checkboxContainer_${safeKey} = document.createElement('div');
                            checkboxContainer_${safeKey}.style.marginBottom = '${elementStyles.margin || '0.5rem'}';
                            checkboxContainer_${safeKey}.style.display = 'flex';
                            checkboxContainer_${safeKey}.style.alignItems = 'center';
                            
                            const checkboxInput_${safeKey} = document.createElement('input');
                            checkboxInput_${safeKey}.type = 'checkbox';
                            checkboxInput_${safeKey}.style.marginRight = '0.5rem';
                            checkboxInput_${safeKey}.style.cursor = 'pointer';
                            
                            const checkboxLabel_${safeKey} = document.createElement('label');
                            checkboxLabel_${safeKey}.textContent = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            checkboxLabel_${safeKey}.style.color = '${color}';
                            checkboxLabel_${safeKey}.style.fontSize = '${elementStyles.fontSize || '1rem'}';
                            checkboxLabel_${safeKey}.style.fontFamily = '${elementStyles.fontFamily || 'Arial'}';
                            checkboxLabel_${safeKey}.style.cursor = 'pointer';
                            
                            checkboxContainer_${safeKey}.appendChild(checkboxInput_${safeKey});
                            checkboxContainer_${safeKey}.appendChild(checkboxLabel_${safeKey});
                            `;
            } else if (type === 'divider') {
                const safeKey = key.replace(/[^a-zA-Z0-9_]/g, '_');
                return `
                            const divider_${safeKey} = document.createElement('div');
                            divider_${safeKey}.style.height = '${elementStyles.height || '2px'}';
                            divider_${safeKey}.style.backgroundColor = '${elementStyles.backgroundColor || '#FFFFFF'}';
                            divider_${safeKey}.style.margin = '${elementStyles.margin || '1rem 0'}';
                            divider_${safeKey}.style.width = '${elementStyles.width || '100%'}';
                            divider_${safeKey}.style.opacity = '0.5';
                            `;
            } else if (type === 'video') {
                const safeKey = key.replace(/[^a-zA-Z0-9_]/g, '_');
                return `
                            const videoContainer_${safeKey} = document.createElement('div');
                            videoContainer_${safeKey}.style.marginBottom = '${elementStyles.margin || '1rem'}';
                            videoContainer_${safeKey}.style.width = '${elementStyles.width || '100%'}';
                            
                            const videoElement_${safeKey} = document.createElement('video');
                            videoElement_${safeKey}.src = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            videoElement_${safeKey}.controls = true;
                            videoElement_${safeKey}.style.width = '100%';
                            videoElement_${safeKey}.style.height = '${elementStyles.height || 'auto'}';
                            videoElement_${safeKey}.style.borderRadius = '${elementStyles.borderRadius || '8px'}';
                            
                            videoContainer_${safeKey}.appendChild(videoElement_${safeKey});
                            `;
            } else if (type === 'feedback') {
                const safeKey = key.replace(/[^a-zA-Z0-9_]/g, '_');
                const feedbackElement = elementContent;
                const feedbackArray = Array.isArray(feedbackElement) ? feedbackElement : [];
                const feedbackScript = feedbackArray.map((item: any, idx: number) => {
                    const itemSafeKey = `${safeKey}_${idx}`;
                    if (item.type === 'input') {
                        return `
                            const feedbackInput_${itemSafeKey} = document.createElement('input');
                            feedbackInput_${itemSafeKey}.type = 'text';
                            feedbackInput_${itemSafeKey}.placeholder = '${(item.placeholder || item.content || '').replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            feedbackInput_${itemSafeKey}.style.width = isFloatingBar ? 'auto' : '100%';
                            feedbackInput_${itemSafeKey}.style.padding = '0.75rem';
                            feedbackInput_${itemSafeKey}.style.marginBottom = isFloatingBar ? '0px' : '0.75rem';
                            feedbackInput_${itemSafeKey}.style.borderRadius = '0.5rem';
                            feedbackInput_${itemSafeKey}.style.border = '1px solid rgba(229,231,235,0.8)';
                            feedbackInput_${itemSafeKey}.style.fontSize = '${item.style?.fontSize || '1rem'}';
                            feedbackInput_${itemSafeKey}.style.backgroundColor = '${item.style?.backgroundColor || 'rgba(255,255,255,0.9)'}';
                            feedbackInput_${itemSafeKey}.style.color = '${item.style?.color || '#111111'}';
                            feedbackContainer_${safeKey}.appendChild(feedbackInput_${itemSafeKey});
                        `;
                    } else if (item.type === 'textarea') {
                        return `
                            const feedbackTextarea_${itemSafeKey} = document.createElement('textarea');
                            feedbackTextarea_${itemSafeKey}.placeholder = '${(item.placeholder || item.content || '').replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            feedbackTextarea_${itemSafeKey}.rows = 3;
                            feedbackTextarea_${itemSafeKey}.style.width = isFloatingBar ? 'auto' : '100%';
                            feedbackTextarea_${itemSafeKey}.style.padding = '0.75rem';
                            feedbackTextarea_${itemSafeKey}.style.marginBottom = isFloatingBar ? '0px' : '0.75rem';
                            feedbackTextarea_${itemSafeKey}.style.borderRadius = '0.5rem';
                            feedbackTextarea_${itemSafeKey}.style.border = '1px solid rgba(229,231,235,0.8)';
                            feedbackTextarea_${itemSafeKey}.style.fontSize = '${item.style?.fontSize || '1rem'}';
                            feedbackTextarea_${itemSafeKey}.style.backgroundColor = '${item.style?.backgroundColor || 'rgba(255,255,255,0.9)'}';
                            feedbackTextarea_${itemSafeKey}.style.color = '${item.style?.color || '#111111'}';
                            feedbackContainer_${safeKey}.appendChild(feedbackTextarea_${itemSafeKey});
                        `;
                    } else if (item.type === 'button') {
                        return `
                            const feedbackBtn_${itemSafeKey} = document.createElement('button');
                            feedbackBtn_${itemSafeKey}.textContent = '${(item.content || 'Submit').replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            feedbackBtn_${itemSafeKey}.style.width = isFloatingBar ? 'auto' : '100%';
                            feedbackBtn_${itemSafeKey}.style.padding = '0.75rem';
                            feedbackBtn_${itemSafeKey}.style.backgroundColor = '${item.style?.backgroundColor || '#FACC15'}';
                            feedbackBtn_${itemSafeKey}.style.color = '${item.style?.color || '#4C1D95'}';
                            feedbackBtn_${itemSafeKey}.style.border = 'none';
                            feedbackBtn_${itemSafeKey}.style.borderRadius = '0.5rem';
                            feedbackBtn_${itemSafeKey}.style.fontSize = '${item.style?.fontSize || '1rem'}';
                            feedbackBtn_${itemSafeKey}.style.fontWeight = '600';
                            feedbackBtn_${itemSafeKey}.style.cursor = 'pointer';
                            feedbackBtn_${itemSafeKey}.addEventListener('click', async () => {
                                const inputs = feedbackContainer_${safeKey}.querySelectorAll('input');
                                const textareas = feedbackContainer_${safeKey}.querySelectorAll('textarea');
                                
                                let email = '';
                                let name = '';
                                const feedbackData = {};
                                
                                inputs.forEach(inp => {
                                    const val = inp.value.trim();
                                    const placeholder = (inp.placeholder || '').toLowerCase();
                                    if (inp.type === 'email' || placeholder.includes('email') || val.includes('@')) {
                                        email = val;
                                    } else if (placeholder.includes('name') || inp.name.toLowerCase().includes('name')) {
                                        name = val;
                                    } else {
                                        const fieldKey = inp.placeholder || inp.name || 'input';
                                        feedbackData[fieldKey] = val;
                                    }
                                });
                                
                                textareas.forEach(ta => {
                                    const val = ta.value.trim();
                                    const fieldKey = ta.placeholder || ta.name || 'feedback';
                                    feedbackData[fieldKey] = val;
                                });
                                
                                if (!email) {
                                    email = getCookie('email') || ('anonymous_feedback_' + visitorId + '@urlpt.com');
                                }
                                
                                if (!name) {
                                    name = getCookie('fname') || '';
                                }
                                
                                const emailPayload = {
                                    campaignId: '${campaignId || currentTemplate._id}',
                                    clientId: '{{USER_ID}}',
                                    email: email,
                                    name: name,
                                    visitorId,
                                    visitId,
                                    campaignType: 'dynamic_template',
                                    campaignAction: 'feedback_submission',
                                    feedbackData: feedbackData
                                };
                                
                                try {
                                    await fetch('${baseURL}/api/visitors/email-submission', {
                                        method: 'POST',
                                        headers: {
                                            'Content-Type': 'application/json'
                                        },
                                        body: JSON.stringify(emailPayload)
                                    });
                                } catch (err) {
                                    console.error('Error submitting feedback:', err);
                                }

                                const payload = {
                                    campaignId: '${campaignId || currentTemplate._id}',
                                    buttonValue: feedbackBtn_${itemSafeKey}.textContent,
                                    visitorId,
                                    visitId
                                };
                                await postData('increase-counter', payload);
                                completelyClosePopup();
                            });
                            feedbackContainer_${safeKey}.appendChild(feedbackBtn_${itemSafeKey});
                        `;
                    }
                    return '';
                }).join('\n');

                return `
                            const feedbackContainer_${safeKey} = document.createElement('div');
                            feedbackContainer_${safeKey}.style.marginBottom = isFloatingBar ? '0px' : '1rem';
                            feedbackContainer_${safeKey}.style.padding = isFloatingBar ? '0px' : '1rem';
                            feedbackContainer_${safeKey}.style.backgroundColor = isFloatingBar ? 'transparent' : 'rgba(255,255,255,0.1)';
                            feedbackContainer_${safeKey}.style.borderRadius = '0.75rem';
                            feedbackContainer_${safeKey}.style.display = isFloatingBar ? 'flex' : 'block';
                            feedbackContainer_${safeKey}.style.flexDirection = (isFloatingBar && window.innerWidth >= 600) ? 'row' : 'column';
                            feedbackContainer_${safeKey}.style.alignItems = isFloatingBar ? 'center' : 'stretch';
                            feedbackContainer_${safeKey}.style.gap = isFloatingBar ? '8px' : '0px';
                            ${feedbackScript}
                            `;
            }
            return '';
        }).join('\n')}

                    // Close button
                    const closeBtn = document.createElement('button');
                    closeBtn.className = 'urlpt-close-btn';
                    closeBtn.innerHTML = '×';
                    closeBtn.style.position = 'absolute';
                    closeBtn.style.top = isFloatingBar ? '50%' : '10px';
                    closeBtn.style.transform = isFloatingBar ? 'translateY(-50%)' : 'none';
                    closeBtn.style.right = '10px';
                    closeBtn.style.background = 'none';
                    closeBtn.style.border = 'none';
                    closeBtn.style.color = 'white';
                    closeBtn.style.fontSize = '1.5rem';
                    closeBtn.style.cursor = 'pointer';
                    closeBtn.style.fontWeight = 'bold';
                    closeBtn.style.zIndex = '1';

                    closeBtn.addEventListener('click', async () => {
                        // Track close event
                        const payload = {
                            campaignId: '${campaignId || currentTemplate._id}',
                            buttonValue: '✕',
                            visitorId, 
                            visitId
                        };
                        
                        await postData('increase-counter', payload);
                        
                        // Check if teaser is enabled
                        if (${showTeaser}) {
                            // Store teaser state in localStorage
                            localStorage.setItem('${campaignId || currentTemplate._id}_teaser', 'true');
                            // Create teaser instead of completely closing
                            popUpShown = false; // Reset so teaser can reopen
                            createMiniButton();
                        document.body.style.overflow = '';
                        overlay.remove();
                        } else {
                            // Completely close the popup
                            completelyClosePopup();
                        }
                    });

                    // Add event listeners for buttons
                    ${elementDefs.map((def: any) => {
            const key = def.key;
            const type = def.type;
            if (key === 'buttonText') {
                const isLink = def.element?.isLink;
                const linkUrl = def.element?.url;
                return `
                            ctaBtn.addEventListener('click', async() => {
                                const payload = {
                                    campaignId: '${campaignId || currentTemplate._id}',
                                    buttonValue: ctaBtn.textContent,
                                    visitorId, 
                                    visitId
                                };
                                
                                await postData('increase-counter', payload);
                                
                                ${isLink && linkUrl ? `
                                // Navigate to the specified URL
                                let finalUrl = '${linkUrl}';
                                if (finalUrl && !finalUrl.startsWith('http://') && !finalUrl.startsWith('https://')) {
                                    finalUrl = 'https://' + finalUrl;
                                }
                                window.location.href = finalUrl;
                                ` : `
                                // Completely close the campaign (no teaser)
                                completelyClosePopup();
                                `}
                            });
                            `;
            } else if (type === 'button' && key !== 'buttonText' && key !== 'emailButtonText') {
                const safeKey = key.replace(/[^a-zA-Z0-9_]/g, '_');
                // Detect feedback submit buttons by key pattern (e.g. "feedback-xxx-submit")
                const isFeedbackSubmit = key.includes('feedback') && key.includes('submit');
                if (isFeedbackSubmit) {
                    return `
                            button_${safeKey}.addEventListener('click', async () => {
                                // Collect all inputs and textareas from the popup container
                                const allInputs = container.querySelectorAll('input[type="text"], input[type="email"], input');
                                const allTextareas = container.querySelectorAll('textarea');

                                let email = '';
                                let name = '';
                                const feedbackData = {};

                                allInputs.forEach(inp => {
                                    const val = inp.value.trim();
                                    const placeholder = (inp.placeholder || '').toLowerCase();
                                    if (inp.type === 'email' || placeholder.includes('email') || val.includes('@')) {
                                        email = val;
                                    } else if (placeholder.includes('name') || (inp.name || '').toLowerCase().includes('name')) {
                                        name = val;
                                    } else {
                                        feedbackData[inp.placeholder || inp.name || 'input'] = val;
                                    }
                                });

                                allTextareas.forEach(ta => {
                                    feedbackData[ta.placeholder || ta.name || 'feedback'] = ta.value.trim();
                                });

                                if (!email) {
                                    email = getCookie('email') || 'N/A';
                                }
                                if (!name) {
                                    name = getCookie('fname') || 'N/A';
                                }

                                const emailPayload = {
                                    campaignId: '${campaignId || currentTemplate._id}',
                                    clientId: '{{USER_ID}}',
                                    email: email,
                                    name: name,
                                    visitorId,
                                    visitId,
                                    campaignType: 'dynamic_template',
                                    campaignAction: 'feedback_submission',
                                    feedbackData: feedbackData
                                };

                                try {
                                    await fetch('${baseURL}/api/visitors/email-submission', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify(emailPayload)
                                    });
                                } catch (err) {
                                    console.error('Error submitting feedback:', err);
                                }

                                const payload = {
                                    campaignId: '${campaignId || currentTemplate._id}',
                                    buttonValue: button_${safeKey}.textContent,
                                    visitorId,
                                    visitId
                                };
                                await postData('increase-counter', payload);
                                completelyClosePopup();
                            });
                            `;
                }
                const isLink = def.element?.isLink;
                const linkUrl = def.element?.url;
                return `
                            button_${safeKey}.addEventListener('click', async () => {
                                const payload = {
                                    campaignId: '${campaignId || currentTemplate._id}',
                                    buttonValue: button_${safeKey}.textContent,
                                    visitorId,
                                    visitId
                                };
                                await postData('increase-counter', payload);
                                
                                ${isLink && linkUrl ? `
                                // Navigate to the specified URL
                                let finalUrl = '${linkUrl}';
                                if (finalUrl && !finalUrl.startsWith('http://') && !finalUrl.startsWith('https://')) {
                                    finalUrl = 'https://' + finalUrl;
                                }
                                window.location.href = finalUrl;
                                ` : `
                                completelyClosePopup();
                                `}
                            });
                            `;
            } else if (key === 'linkText') {
                return `
                            noThanks.onclick = async () => {
                                const payload = {
                                    campaignId: '${campaignId || currentTemplate._id}',
                                    buttonValue: noThanks.textContent,
                                    visitorId, 
                                    visitId
                                };
                                
                                await postData('increase-counter', payload);
                                // Completely close the campaign (no teaser)
                                completelyClosePopup();
                            };
                            `;
            } else if (key === 'emailPlaceholder') {
                return `
                            console.log('🔧 Dynamic Template: Setting up email button event listener');
                            emailButton.addEventListener('click', async () => {
                                console.log('📧 Dynamic Template: Email button clicked');
                                const email = emailInput.value.trim();
                                console.log('📧 Dynamic Template: Email value:', email);
                                
                                // Basic email validation
                                const isValidEmail = email && email.includes('@') && email.includes('.') && email.indexOf('@') > 0 && email.indexOf('.') > email.indexOf('@') + 1;
                                console.log('📧 Dynamic Template: Email validation result:', isValidEmail);
                                console.log('📧 Dynamic Template: Email length:', email.length);
                                console.log('📧 Dynamic Template: Email contains @:', email.includes('@'));
                                console.log('📧 Dynamic Template: Email contains .:', email.includes('.'));
                                console.log('📧 Dynamic Template: @ position:', email.indexOf('@'));
                                console.log('📧 Dynamic Template: . position:', email.indexOf('.'));
                                if (!isValidEmail) {
                                    console.log('❌ Dynamic Template: Invalid email format');
                                    // Show validation error
                                    emailInput.style.borderColor = '#EF4444';
                                    emailInput.style.boxShadow = '0 0 0 2px rgba(239, 68, 68, 0.2)';
                                    
                                    setTimeout(() => {
                                        emailInput.style.borderColor = '#e5e7eb';
                                        emailInput.style.boxShadow = 'none';
                                    }, 2000);
                                    return;
                                }
                                
                                if (email) {
                                    console.log('📧 Dynamic Template: Valid email, proceeding with submission');
                                    // Show loading state
                                    const originalText = emailButton.textContent;
                                    emailButton.textContent = 'Submitting...';
                                    emailButton.disabled = true;
                                    emailButton.style.opacity = '0.7';
                                    
                                    try {
                                        // Track email submission
                                        const emailPayload = {
                                            campaignId: '${campaignId || currentTemplate._id}',
                                            clientId: '{{USER_ID}}',
                                            email: email,
                                            visitorId, 
                                            visitId,
                                            campaignType: 'dynamic_template',
                                            campaignAction: 'email_submission'
                                        };
                                        
                                        console.log('📧 Dynamic Template: Email payload:', emailPayload);
                                        console.log('📧 Dynamic Template: Making API call to:', '${baseURL}/api/visitors/email-submission');
                                        
                                        const emailResponse = await fetch('${baseURL}/api/visitors/email-submission', {
                                            method: 'POST',
                                            headers: {
                                                'Content-Type': 'application/json'
                                            },
                                            body: JSON.stringify(emailPayload)
                                        });
                                        
                                        console.log('📧 Dynamic Template: Email API response status:', emailResponse.status);
                                        const emailResult = await emailResponse.json();
                                        console.log('📧 Dynamic Template: Email API response:', emailResult);
                                        
                                        // Track button click
                                        const buttonPayload = {
                                            campaignId: '${campaignId || currentTemplate._id}',
                                            buttonValue: originalText,
                                            visitorId, 
                                            visitId
                                        };
                                        
                                        console.log('📧 Dynamic Template: Button payload:', buttonPayload);
                                        await postData('increase-counter', buttonPayload);
                                        
                                        // Show success message briefly
                                        emailButton.textContent = 'Thank you!';
                                        emailButton.style.backgroundColor = '#10B981';
                                        emailButton.style.color = 'white';
                                        
                                        setTimeout(() => {
                                            // Completely close the campaign (no teaser)
                                            completelyClosePopup();
                                        }, 1000);
                                    } catch (error) {
                                        console.error('❌ Dynamic Template: Email submission error:', error);
                                        // Show error state
                                        emailButton.textContent = 'Error - Try Again';
                                        emailButton.style.backgroundColor = '#EF4444';
                                        emailButton.style.color = 'white';
                                        emailButton.disabled = false;
                                        emailButton.style.opacity = '1';
                                        
                                        setTimeout(() => {
                                            emailButton.textContent = originalText;
                                            emailButton.style.backgroundColor = '#FBBF24';
                                            emailButton.style.color = '#4C1D95';
                                            emailButton.disabled = false;
                                            emailButton.style.opacity = '1';
                                        }, 2000);
                                    }
                                }
                            });
                            
                            // Allow Enter key to submit email
                            console.log('🔧 Dynamic Template: Setting up email input Enter key listener');
                            emailInput.addEventListener('keypress', async (e) => {
                                if (e.key === 'Enter') {
                                    console.log('📧 Dynamic Template: Enter key pressed');
                                    const email = emailInput.value.trim();
                                    console.log('📧 Dynamic Template: Email value (Enter):', email);
                                    
                                    // Basic email validation
                                    const isValidEmail = email && email.includes('@') && email.includes('.') && email.indexOf('@') > 0 && email.indexOf('.') > email.indexOf('@') + 1;
                                    console.log('📧 Dynamic Template: Email validation result (Enter):', isValidEmail);
                                    console.log('📧 Dynamic Template: Email length (Enter):', email.length);
                                    console.log('📧 Dynamic Template: Email contains @ (Enter):', email.includes('@'));
                                    console.log('📧 Dynamic Template: Email contains . (Enter):', email.includes('.'));
                                    console.log('📧 Dynamic Template: @ position (Enter):', email.indexOf('@'));
                                    console.log('📧 Dynamic Template: . position (Enter):', email.indexOf('.'));
                                    if (!isValidEmail) {
                                        console.log('❌ Dynamic Template: Invalid email format (Enter)');
                                        // Show validation error
                                        emailInput.style.borderColor = '#EF4444';
                                        emailInput.style.boxShadow = '0 0 0 2px rgba(239, 68, 68, 0.2)';
                                        
                                        setTimeout(() => {
                                            emailInput.style.borderColor = '#e5e7eb';
                                            emailInput.style.boxShadow = 'none';
                                        }, 2000);
                                        return;
                                    }
                                    
                                    if (email) {
                                        console.log('📧 Dynamic Template: Valid email, proceeding with submission (Enter)');
                                        // Show loading state
                                        const originalText = emailButton.textContent;
                                        emailButton.textContent = 'Submitting...';
                                        emailButton.disabled = true;
                                        emailButton.style.opacity = '0.7';
                                        
                                        try {
                                            // Track email submission
                                            const emailPayload = {
                                                campaignId: '${campaignId || currentTemplate._id}',
                                                clientId: '{{USER_ID}}',
                                                email: email,
                                                visitorId, 
                                                visitId,
                                                campaignType: 'dynamic_template',
                                                campaignAction: 'email_submission'
                                            };
                                            
                                            console.log('📧 Dynamic Template: Email payload (Enter):', emailPayload);
                                            console.log('📧 Dynamic Template: Making API call to (Enter):', '${baseURL}/api/visitors/email-submission');
                                            
                                            const emailResponse = await fetch('${baseURL}/api/visitors/email-submission', {
                                                method: 'POST',
                                                headers: {
                                                    'Content-Type': 'application/json'
                                                },
                                                body: JSON.stringify(emailPayload)
                                            });
                                            
                                            console.log('📧 Dynamic Template: Email API response status (Enter):', emailResponse.status);
                                            const emailResult = await emailResponse.json();
                                            console.log('📧 Dynamic Template: Email API response (Enter):', emailResult);
                                            
                                            // Track button click
                                            const buttonPayload = {
                                                campaignId: '${campaignId || currentTemplate._id}',
                                                buttonValue: originalText,
                                                visitorId, 
                                                visitId
                                            };
                                            
                                            console.log('📧 Dynamic Template: Button payload (Enter):', buttonPayload);
                                            await postData('increase-counter', buttonPayload);
                                            
                                            // Show success message briefly
                                            emailButton.textContent = 'Thank you!';
                                            emailButton.style.backgroundColor = '#10B981';
                                            emailButton.style.color = 'white';
                                            
                                            setTimeout(() => {
                                                // Completely close the campaign (no teaser)
                                                completelyClosePopup();
                                            }, 1000);
                                        } catch (error) {
                                            console.error('❌ Dynamic Template: Email submission error (Enter):', error);
                                            // Show error state
                                            emailButton.textContent = 'Error - Try Again';
                                            emailButton.style.backgroundColor = '#EF4444';
                                            emailButton.style.color = 'white';
                                            emailButton.disabled = false;
                                            emailButton.style.opacity = '1';
                                            
                                            setTimeout(() => {
                                                emailButton.textContent = originalText;
                                                emailButton.style.backgroundColor = '#FBBF24';
                                                emailButton.style.color = '#4C1D95';
                                                emailButton.disabled = false;
                                                emailButton.style.opacity = '1';
                                            }, 2000);
                                        }
                                    }
                                }
                            });
                            `;
            }
            return '';
        }).join('\n')}

                    // Assemble popup
                    container.appendChild(closeBtn);
                    
                    let targetContainer = container;
                    let leftCol = null;
                    let rightCol = null;
                    
                    if (hasSplitElement) {
                        const innerWrapper = document.createElement('div');
                        innerWrapper.className = 'urlpt-split-container';
                        innerWrapper.style.width = '100%';
                        
                        leftCol = document.createElement('div');
                        leftCol.className = 'urlpt-split-col-left';
                        
                        rightCol = document.createElement('div');
                        rightCol.className = 'urlpt-split-col-right';
                        
                        innerWrapper.appendChild(leftCol);
                        innerWrapper.appendChild(rightCol);
                        container.appendChild(innerWrapper);
                    }
                    
                    ${elementDefs.map((def: any, idx: number) => {
            const key = def.key;
            const type = def.type;
            const safeKey = key.replace(/[^a-zA-Z0-9_]/g, '_');
            const isSplit = def.element?.splitPosition === 'left';

            let appendCode = '';
            if (key === 'heading') appendCode = 'headline';
            else if (key === 'subheading') appendCode = 'subtext';
            else if (key === 'text') appendCode = 'textElement';
            else if (key === 'image') appendCode = 'imageElement';
            else if (key === 'spinwheel') appendCode = 'spinWheelContainer';
            else if (type === 'input') appendCode = `inputContainer_${safeKey}`;
            else if (type === 'textarea') appendCode = `textareaContainer_${safeKey}`;
            else if (type === 'timer') appendCode = `timerContainer_${safeKey}`;
            else if (type === 'button' && key !== 'buttonText' && key !== 'emailButtonText') appendCode = `button_${safeKey}`;
            else if (type === 'radio') {
                const isRadioStart = idx === 0 || elementDefs[idx - 1]?.type !== 'radio';
                if (isRadioStart) {
                    appendCode = `radioGroupContainer_${idx}`;
                }
            }
            else if (type === 'checkbox') appendCode = `checkboxContainer_${safeKey}`;
            else if (type === 'divider') appendCode = `divider_${safeKey}`;
            else if (type === 'video') appendCode = `videoContainer_${safeKey}`;
            else if (type === 'feedback') appendCode = `feedbackContainer_${safeKey}`;
            else if (type === 'price') appendCode = `price_${safeKey}`;
            else if (type === 'discount') appendCode = `discount_${safeKey}`;
            else if (type === 'gst') appendCode = `gst_${safeKey}`;
            else if (type === 'productUrl') appendCode = `link_${safeKey}`;
            else if (type === 'social') appendCode = `social_${safeKey}`;
            else if (key === 'buttonText') appendCode = 'ctaBtn';
            else if (key === 'linkText') appendCode = 'noThanks';
            else if (key === 'emailPlaceholder') appendCode = 'emailContainer';

            if (!appendCode) return '';

            return `
                            if (hasSplitElement) {
                                if (${isSplit}) {
                                    if (leftCol && ${appendCode}) leftCol.appendChild(${appendCode});
                                } else {
                                    if (rightCol && ${appendCode}) rightCol.appendChild(${appendCode});
                                }
                            } else {
                                if (container && ${appendCode}) container.appendChild(${appendCode});
                            }
            `;
        }).join('\n')}
        
                    const watermark = document.createElement('div');
                    watermark.innerHTML = 'Made with <span style="color: #ef4444;">❤️</span> by Mimz';
                    const isWelcomeMatType = '${currentTemplate?.templateId?.subCategory || currentTemplate?.subCategory || ""}' === 'Full Screen Welcome Mat';
                    
                    watermark.style.cssText = "padding: 4px; font-size: 15px; color: #9ca3af; text-align: left; padding-left: 8px; display: flex; align-items: center; gap: 4px; align-self: flex-start; box-sizing: border-box; " + 
                    (isWelcomeMatType ? "width: 100%; position: absolute; bottom: 4px; left: 8px; z-index: 20;" : 
                    isFloatingBar ? "width: auto; margin-top: 0px; position: relative;" : 
                    "width: 100%; margin-top: auto; position: relative;");
                    container.appendChild(watermark);
                    
                    posWrapper.appendChild(container);
                    overlay.appendChild(posWrapper);
                    document.body.appendChild(overlay);
                }

                // Check if popup was permanently closed
                if (localStorage.getItem('${campaignId || currentTemplate._id}') === 'true') {
                    completelyClosed = true;
                } else {
                    if (document.readyState === 'loading') {
                        document.addEventListener('DOMContentLoaded', function () {
                            ${trigger}
                        });
                    } else {
                        ${trigger}
                    }
                }
            })();
        `;
        return scriptData;
    };

    // Render the template preview
    const renderTemplatePreview = () => {
        console.log('Rendering template preview with content:', content);
        console.log('Rendering template preview with styles:', styles);
        console.log('Template mainColor:', currentTemplate?.templateId?.mainColor);
        console.log('Email placeholder in content:', content.emailPlaceholder);
        console.log('Email button text in content:', content.emailButtonText);

        const floatPosition = styles.templateContainer?.floatPosition || currentTemplate?.templateId?.floatPosition || "";
        const isFloatingBar = currentTemplate?.templateId?.subCategory === "Floating Bar" || currentTemplate?.subCategory === "Floating Bar" || floatPosition === "top" || floatPosition === "bottom";
        const isSideBar = currentTemplate?.templateId?.subCategory === "Side Bar" || currentTemplate?.subCategory === "Side Bar" || floatPosition === "left" || floatPosition === "right";
        const borderRadius = currentTemplate?.templateId?.canvasBorderRadius || '0.5rem';

        let containerStyles: React.CSSProperties = {
            background: styles.templateContainer?.background || currentTemplate?.templateId?.backgroundColor || currentTemplate?.templateId?.mainColor || currentTemplate?.backgroundColor || currentTemplate?.mainColor || '#6B21A8',
            minHeight: '100%',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
        };

        let containerClasses = "relative shadow-lg p-8 text-center overflow-visible urlpt-preview-container";

        const isWelcomeMat = currentTemplate?.templateId?.subCategory === "Full Screen Welcome Mat" || currentTemplate?.subCategory === "Full Screen Welcome Mat";
        const normalizePosition = (pos: string) => {
            if (!pos) return "";
            return pos.toLowerCase().trim().replace(/\s+/g, "-");
        };

        if (isFloatingBar) {
            const fp = normalizePosition(floatPosition) || "top";
            containerStyles.position = "absolute";
            containerStyles.left = "0";
            containerStyles.width = "100%";
            containerStyles.maxWidth = "100%";
            containerStyles.borderRadius = "0";
            containerStyles.boxShadow = "0 10px 25px -5px rgba(0,0,0,0.15), 0 8px 10px -6px rgba(0,0,0,0.15)";
            containerStyles.minHeight = "auto";
            if (fp.includes("top")) {
                containerStyles.top = "0";
            } else {
                containerStyles.bottom = "0";
            }
            containerStyles.flexDirection = "row";
            containerStyles.justifyContent = "center";
            containerStyles.alignItems = "center";
            containerStyles.gap = "24px";
            containerStyles.padding = "12px 24px";
            containerClasses += " flex flex-row justify-center items-center gap-4";
        } else if (isSideBar) {
            const fp = normalizePosition(floatPosition) || "left";
            if (["left", "right"].includes(fp)) {
                containerStyles.minHeight = "100%";
            } else {
                containerStyles.minHeight = "auto";
            }
            containerStyles.position = "absolute";
            containerStyles.width = "100%";
            containerStyles.maxWidth = "360px";
            containerStyles.display = "flex";
            containerStyles.flexDirection = "column";
            containerStyles.justifyContent = "flex-start";
            containerStyles.alignItems = "stretch";
            containerStyles.padding = "2rem 1rem";
            containerStyles.overflowY = "auto";
            containerStyles.boxShadow = "2px 2px 16px rgba(0,0,0,0.08)";

            const gapVal = "0px";
            if (fp === "right") {
                containerStyles.right = 0;
                containerStyles.top = 0;
                containerStyles.bottom = 0;
                containerStyles.height = "100%";
                containerStyles.borderRadius = "0";
            } else if (fp === "top-left") {
                containerStyles.left = gapVal;
                containerStyles.top = gapVal;

                containerStyles.height = "auto";
                containerStyles.maxHeight = "100%";
                containerStyles.borderRadius = borderRadius;
            } else if (fp === "bottom-left") {
                containerStyles.left = gapVal;
                containerStyles.bottom = gapVal;

                containerStyles.height = "auto";
                containerStyles.maxHeight = "100%";
                containerStyles.borderRadius = borderRadius;
            } else if (fp === "top-right") {
                containerStyles.right = gapVal;
                containerStyles.top = gapVal;
                containerStyles.height = "auto";
                containerStyles.maxHeight = "100%";
                containerStyles.borderRadius = borderRadius;
            } else if (fp === "bottom-right") {
                containerStyles.right = gapVal;
                containerStyles.bottom = gapVal;
                containerStyles.height = "auto";
                containerStyles.maxHeight = "100%";
                containerStyles.borderRadius = borderRadius;
            } else { // default to 'left'
                containerStyles.left = 0;
                containerStyles.top = 0;
                containerStyles.bottom = 0;
                containerStyles.height = "100%";
                containerStyles.borderRadius = "0";
            }
            containerClasses += " flex flex-col justify-start items-stretch";
        } else if (isWelcomeMat) {
            containerStyles.position = "absolute";
            containerStyles.left = 0;
            containerStyles.right = 0;
            containerStyles.top = 0;
            containerStyles.bottom = 0;
            containerStyles.width = "100%";
            containerStyles.height = "100%";
            containerStyles.borderRadius = "0";
            containerStyles.display = "flex";
            containerStyles.flexDirection = "column";
            containerStyles.justifyContent = "center";
            containerStyles.alignItems = "center";
            containerStyles.gap = "1.5rem";
            containerStyles.padding = "2rem";
            containerClasses += " w-full h-full";
        } else {
            const hasSplitElement = elementDefs.some((def: any) => def.element?.splitPosition === 'left');
            const fp = normalizePosition(floatPosition) || "center";
            containerStyles.position = "absolute";
            containerStyles.minHeight = "auto";
            containerStyles.boxSizing = "border-box";
            if (viewMode === 'mobile') {
                containerStyles.width = fp === 'center' ? "100%" : "auto";
                containerStyles.maxWidth = "100%";
            } else if (hasSplitElement) {
                containerStyles.width = "750px";
                containerStyles.maxWidth = "100%";
            } else {
                containerStyles.maxWidth = "100%";
            }
            containerStyles.maxHeight = "100%";
            containerStyles.borderRadius = borderRadius;
            containerStyles.overflowY = "auto";

            switch (fp) {
                case "left":
                    containerStyles.left = "0px";
                    containerStyles.top = "50%";
                    containerStyles.transform = "translateY(-50%)";
                    break;
                case "right":
                    containerStyles.right = "0px";
                    containerStyles.top = "50%";
                    containerStyles.transform = "translateY(-50%)";
                    break;
                case "top":
                    containerStyles.top = "0px";
                    containerStyles.left = "50%";
                    containerStyles.transform = "translateX(-50%)";
                    break;
                case "bottom":
                    containerStyles.bottom = "0px";
                    containerStyles.left = "50%";
                    containerStyles.transform = "translateX(-50%)";
                    break;
                case "top-left":
                    containerStyles.top = "0px";
                    containerStyles.left = "0px";

                    containerStyles.transform = "none";
                    break;
                case "bottom-left":
                    containerStyles.bottom = "0px";
                    containerStyles.left = "0px";
                    containerStyles.transform = "none";
                    break;
                case "top-right":
                    containerStyles.top = "0px";
                    containerStyles.right = "0px";
                    containerStyles.transform = "none";
                    break;
                case "bottom-right":
                    containerStyles.bottom = "0px";
                    containerStyles.right = "0px";
                    containerStyles.transform = "none";
                    break;
                case "center":
                default:
                    containerStyles.top = "50%";
                    containerStyles.left = "50%";
                    containerStyles.transform = "translate(-50%, -50%)";
                    break;
            }
        }


        const fp = normalizePosition(floatPosition) || "";
        if (isFloatingBar) {
            const pos = fp || "top";
            if (pos.includes("top")) {
                containerStyles.animation = "preview-slide-down-floating 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards";
            } else {
                containerStyles.animation = "preview-slide-up-floating 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards";
            }
        } else if (isSideBar) {
            const pos = fp || "left";
            if (["right", "top-right", "bottom-right"].includes(pos)) {
                containerStyles.animation = "preview-slide-in-right 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards";
            } else {
                containerStyles.animation = "preview-slide-in-left 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards";
            }
        } else if (isWelcomeMat) {
            containerStyles.animation = "preview-fade-in 0.35s ease-out forwards";
        } else {
            const fp = normalizePosition(floatPosition) || "center";
            if (fp === "center" || !fp) {
                containerStyles.animation = "preview-zoom-in 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards";
            } else if (["left", "top-left", "bottom-left"].includes(fp)) {
                containerStyles.animation = "preview-slide-in-left 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards";
            } else if (["right", "top-right", "bottom-right"].includes(fp)) {
                containerStyles.animation = "preview-slide-in-right 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards";
            } else if (fp === "top") {
                containerStyles.animation = "preview-slide-down-floating 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards";
            } else if (fp === "bottom") {
                containerStyles.animation = "preview-slide-up-floating 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards";
            }
        }

        const hasSplitElement = elementDefs.some((def: any) => def.element?.splitPosition === 'left');

        const renderSinglePreviewElement = (def: any) => {
            const index = elementDefs.findIndex((item: any) => item.key === def.key);
            const key = def.key;
            const elementContent = content[key];
            const elementStyles = styles[key] || {};
            const elementType = def.type;
            const isRadioStart = elementType === 'radio' && (index === 0 || elementDefs[index - 1]?.type !== 'radio');
            if (elementType === 'radio' && !isRadioStart) {
                return null;
            }

            const radioGroupDefs = [] as any[];
            if (elementType === 'radio') {
                for (let i = index; i < elementDefs.length; i += 1) {
                    if (elementDefs[i].type !== 'radio') break;
                    radioGroupDefs.push(elementDefs[i]);
                }
            }

            if (elementType === 'radio') {
                return (
                    <div
                        key={`radio-group-${key}`}
                        className="w-full"
                        style={{
                            display: 'flex',
                            flexDirection: radioLayout,
                            flexWrap: 'wrap',
                            gap: radioLayout === 'row' ? '0.4rem' : '0.75rem',
                            alignItems: radioLayout === 'row' ? 'center' : 'flex-start',
                            position: 'relative',
                            zIndex: 10
                        }}
                    >
                        {radioGroupDefs.map((radioDef: any) => {
                            const radioKey = radioDef.key;
                            const radioContent = content[radioKey];
                            const radioStyles = styles[radioKey] || {};
                            const isRowLayout = radioLayout === 'row';
                            return (
                                <div
                                    key={radioKey}
                                    className={`flex items-center cursor-pointer rounded-xl ${selectedElement === radioKey ? 'ring-2 ring-blue-500' : ''}`}
                                    style={{
                                        padding: isRowLayout ? '0.3rem 0.5rem' : (radioStyles.padding || '0.75rem'),
                                        backgroundColor: radioStyles.backgroundColor || 'rgba(255,255,255,0.08)',
                                        borderRadius: radioStyles.borderRadius || '0.75rem',
                                        margin: radioStyles.margin || '0',
                                        whiteSpace: isRowLayout ? 'nowrap' : 'normal',
                                        position: 'relative',
                                        zIndex: 10
                                    }}
                                    onClick={() => handleSelect(radioKey)}
                                >
                                    <input
                                        type="radio"
                                        name="options"
                                        className="mr-1"
                                        style={{ cursor: 'pointer', width: isRowLayout ? '12px' : '16px', height: isRowLayout ? '12px' : '16px', position: 'relative', zIndex: 11 }}
                                    />
                                    <label
                                        style={{
                                            color: radioStyles.color || '#FFFFFF',
                                            fontSize: isRowLayout ? '0.7rem' : (radioStyles.fontSize || '1rem'),
                                            fontFamily: radioStyles.fontFamily || 'Arial, sans-serif',
                                            cursor: 'pointer',
                                            margin: '0',
                                            position: 'relative',
                                            zIndex: 11
                                        }}
                                    >
                                        {radioContent}
                                    </label>
                                </div>
                            );
                        })}
                    </div>
                );
            }

            if (key === 'heading') {
                return (
                    <div
                        key={key}
                        className={`${isFloatingBar ? 'w-auto' : 'w-full'} ${elementStyles.fontSize || 'text-3xl'} ${elementStyles.fontFamily || 'font-bold'} ${isFloatingBar ? 'mb-0' : 'mb-4'} leading-tight whitespace-pre-wrap cursor-pointer ${selectedElement === key ? 'ring-2 ring-blue-500' : ''}`}
                        style={{ color: elementStyles.color || '#FFFFFF' }}
                        onClick={() => handleSelect(key)}
                    >
                        {elementContent}
                    </div>
                );
            } else if (key === 'subheading') {
                return (
                    <div
                        key={key}
                        className={`${isFloatingBar ? 'w-auto' : 'w-full'} ${elementStyles.fontSize || 'text-lg'} ${elementStyles.fontFamily || 'font-normal'} ${isFloatingBar ? 'mb-0' : 'mb-6'} cursor-pointer ${selectedElement === key ? 'ring-2 ring-blue-500' : ''}`}
                        style={{ color: elementStyles.color || '#FFFFFF', whiteSpace: isFloatingBar ? 'nowrap' : 'normal' }}
                        onClick={() => handleSelect(key)}
                    >
                        {elementContent}
                    </div>
                );
            } else if (key === 'text') {
                return (
                    <div
                        key={key}
                        className={`${isFloatingBar ? 'w-auto' : 'w-full'} ${elementStyles.fontSize || 'text-base'} ${elementStyles.fontFamily || 'font-normal'} ${isFloatingBar ? 'mb-0' : 'mb-4'} cursor-pointer ${selectedElement === key ? 'ring-2 ring-blue-500' : ''}`}
                        style={{ color: elementStyles.color || '#FFFFFF', whiteSpace: isFloatingBar ? 'nowrap' : 'normal' }}
                        onClick={() => handleSelect(key)}
                    >
                        {elementContent}
                    </div>
                );
            } else if (key === 'buttonText') {
                return (
                    <button
                        key={key}
                        className={`${isFloatingBar ? 'mb-0' : 'mb-4'} hover:opacity-90 transition cursor-pointer ${selectedElement === key ? 'ring-2 ring-blue-500' : ''}`}
                        style={{
                            color: elementStyles.color || '#4C1D95',
                            backgroundColor: elementStyles.backgroundColor || '#FACC15',
                            fontSize: elementStyles.fontSize || '1rem',
                            fontFamily: elementStyles.fontFamily || 'Arial, sans-serif',
                            fontWeight: elementStyles.fontWeight || '600',
                            border: elementStyles.border || 'none',
                            borderRadius: elementStyles.borderRadius || '9999px',
                            padding: isFloatingBar ? '0.25rem 1rem' : elementStyles.padding || '0.75rem 1.5rem',
                            width: (isFloatingBar || isWelcomeMat) ? 'auto' : elementStyles.width || '100%',
                            whiteSpace: isFloatingBar ? 'nowrap' : 'normal',
                            textAlign: 'center',
                            marginLeft: isWelcomeMat ? 'auto' : undefined,
                            marginRight: isWelcomeMat ? 'auto' : undefined
                        }}
                        onClick={() => handleSelect(key)}
                    >
                        {elementContent}
                    </button>
                );
            } else if (key === 'linkText') {
                return (
                    <div
                        key={key}
                        className={`${isFloatingBar ? 'w-auto' : 'w-full'} cursor-pointer hover:underline ${selectedElement === key ? 'ring-2 ring-blue-500' : ''}`}
                        style={{
                            color: elementStyles.color || '#FFFFFF',
                            fontSize: elementStyles.fontSize || '0.9rem',
                            fontFamily: elementStyles.fontFamily || 'Arial, sans-serif',
                            fontWeight: elementStyles.fontWeight || '400',
                            marginBottom: isFloatingBar ? '0px' : '0px',
                            whiteSpace: isFloatingBar ? 'nowrap' : 'normal'
                        }}
                        onClick={() => handleSelect(key)}
                    >
                        {elementContent}
                    </div>
                );
            } else if (key === 'productUrl') {
                return (
                    <a
                        key={key}
                        href={elementContent}
                        target="_blank"
                        rel="noreferrer"
                        className={`w-full block text-sm mb-4 ${selectedElement === key ? 'ring-2 ring-blue-500 rounded-lg' : ''}`}
                        style={{
                            color: elementStyles.color || '#2563EB',
                            textDecoration: elementStyles.textDecoration || 'underline',
                            fontFamily: elementStyles.fontFamily || 'Arial, sans-serif',
                            fontSize: elementStyles.fontSize || '1rem'
                        }}
                        onClick={() => handleSelect(key)}
                    >
                        {elementContent}
                    </a>
                );
            } else if (elementType === 'productUrl') {
                return (
                    <a
                        key={key}
                        href={elementContent || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-block text-blue-600 underline mb-4 cursor-pointer ${selectedElement === key ? 'ring-2 ring-blue-500 rounded' : ''}`}
                        style={{
                            color: elementStyles.color || '#2563EB',
                            textDecoration: elementStyles.textDecoration || 'underline',
                            fontSize: elementStyles.fontSize || '1rem'
                        }}
                        onClick={() => handleSelect(key)}
                    >
                        {elementContent}
                    </a>
                );
            } else if (elementType === 'price' || elementType === 'discount' || elementType === 'gst') {
                const label = elementType === 'price' ? 'Price' : elementType === 'discount' ? 'Discount' : 'GST';
                return (
                    <div
                        key={key}
                        className={`w-full text-left mb-4 ${selectedElement === key ? 'ring-2 ring-blue-500 rounded-xl' : ''}`}
                        style={{
                            color: elementStyles.color || '#FFFFFF',
                            backgroundColor: elementStyles.backgroundColor || 'rgba(255,255,255,0.12)',
                            border: elementStyles.border || '1px solid rgba(255,255,255,0.35)',
                            borderRadius: elementStyles.borderRadius || '0.75rem',
                            padding: elementStyles.padding || '0.75rem',
                            fontFamily: elementStyles.fontFamily || 'Arial, sans-serif'
                        }}
                        onClick={() => handleSelect(key)}
                    >
                        <div className="text-xs uppercase opacity-80 mb-2">{label}</div>
                        <input
                            type="text"
                            readOnly
                            value={elementContent}
                            className="w-full rounded-lg border border-white/30 bg-white/10 px-3 py-2 text-white"
                            style={{
                                backgroundColor: elementStyles.inputBackgroundColor || 'rgba(255,255,255,0.12)',
                                color: elementStyles.color || '#FFFFFF',
                                fontSize: elementStyles.fontSize || '1rem',
                                fontFamily: elementStyles.fontFamily || 'Arial, sans-serif',
                                borderRadius: elementStyles.borderRadius || '0.75rem',
                                border: elementStyles.border || '1px solid rgba(255,255,255,0.35)'
                            }}
                        />
                    </div>
                );
            } else if (key === 'social') {
                return (
                    <div
                        key={key}
                        className={`inline-flex items-center gap-2 mb-4 ${selectedElement === key ? 'ring-2 ring-blue-500 rounded-full' : ''}`}
                        style={{
                            color: elementStyles.color || '#FFFFFF',
                            backgroundColor: elementStyles.backgroundColor || 'rgba(255,255,255,0.12)',
                            border: elementStyles.border || '1px solid rgba(255,255,255,0.35)',
                            borderRadius: elementStyles.borderRadius || '9999px',
                            padding: elementStyles.padding || '0.75rem 1rem',
                            fontSize: elementStyles.fontSize || '1rem',
                            fontFamily: elementStyles.fontFamily || 'Arial, sans-serif',
                            display: 'inline-flex',
                            alignItems: 'center'
                        }}
                        onClick={() => handleSelect(key)}
                    >
                        {elementContent}
                    </div>
                );
            } else if (elementType === 'input') {
                return (
                    <div key={key} className={`${isFloatingBar ? 'w-auto' : 'w-full'} ${selectedElement === key ? 'ring-2 ring-blue-500 rounded-xl' : ''}`} style={{ marginBottom: isFloatingBar ? '0px' : (elementStyles.marginBottom || '1rem'), margin: elementStyles.margin }}>
                        <input
                            type="text"
                            placeholder={elementContent}
                            className={`${isFloatingBar ? 'w-auto' : 'w-full'} rounded-2xl border border-white/40 bg-white/10 p-4 text-white placeholder:text-white/70`}
                            style={{
                                width: isFloatingBar ? 'auto' : (elementStyles.width || '100%'),
                                backgroundColor: elementStyles.backgroundColor || 'rgba(255,255,255,0.12)',
                                color: elementStyles.color || '#FFFFFF',
                                borderRadius: elementStyles.borderRadius || '16px',
                                border: elementStyles.border || '1px solid rgba(255,255,255,0.35)',
                                padding: elementStyles.padding || '1rem',
                                fontSize: elementStyles.fontSize || '1rem',
                                fontFamily: elementStyles.fontFamily || 'Arial, sans-serif'
                            }}
                            onClick={() => handleSelect(key)}
                        />
                    </div>
                );
            } else if (elementType === 'textarea') {
                return (
                    <div key={key} className={`${isFloatingBar ? 'w-auto' : 'w-full'} ${selectedElement === key ? 'ring-2 ring-blue-500 rounded-xl' : ''}`} style={{ marginBottom: isFloatingBar ? '0px' : (elementStyles.marginBottom || '1rem'), margin: elementStyles.margin }}>
                        <textarea
                            placeholder={elementContent}
                            className={`${isFloatingBar ? 'w-auto' : 'w-full'} rounded-2xl border border-white/40 bg-white/10 p-4 text-white placeholder:text-white/70`}
                            style={{
                                width: isFloatingBar ? 'auto' : (elementStyles.width || '100%'),
                                minHeight: elementStyles.minHeight || '140px',
                                backgroundColor: elementStyles.backgroundColor || 'rgba(255,255,255,0.12)',
                                color: elementStyles.color || '#FFFFFF',
                                borderRadius: elementStyles.borderRadius || '16px',
                                border: elementStyles.border || '1px solid rgba(255,255,255,0.35)',
                                padding: elementStyles.padding || '1rem',
                                resize: elementStyles.resize || 'vertical',
                                fontSize: elementStyles.fontSize || '1rem',
                                fontFamily: elementStyles.fontFamily || 'Arial, sans-serif'
                            }}
                            onClick={() => handleSelect(key)}
                        />
                    </div>
                );
            } else if (elementType === 'timer') {
                const timerDuration = getTimerDuration(key, elementStyles);
                return (
                    <TimerPreview
                        key={key}
                        durationSeconds={timerDuration}
                        elementStyles={elementStyles}
                        selected={selectedElement === key}
                        onClick={() => handleSelect(key)}
                    />
                );
            } else if (elementType === 'button' && key !== 'buttonText' && key !== 'emailButtonText') {
                return (
                    <button
                        key={key}
                        className={`${isFloatingBar ? 'mb-0' : 'mb-4'} transition cursor-pointer ${selectedElement === key ? 'ring-2 ring-blue-500' : ''}`}
                        style={{
                            backgroundColor: elementStyles.backgroundColor || '#FACC15',
                            color: elementStyles.color || '#4C1D95',
                            border: elementStyles.border || 'none',
                            borderRadius: elementStyles.borderRadius || '9999px',
                            padding: isFloatingBar ? '0.25rem 1rem' : elementStyles.padding || '0.75rem 1.5rem',
                            width: (isFloatingBar || isWelcomeMat) ? 'auto' : elementStyles.width || '100%',
                            textAlign: 'center',
                            marginLeft: isWelcomeMat ? 'auto' : undefined,
                            marginRight: isWelcomeMat ? 'auto' : undefined
                        }}
                        onClick={() => handleSelect(key)}
                    >
                        {elementContent}
                    </button>
                );
            } else if (key === 'emailPlaceholder') {
                return (
                    <div key={key} className={`w-full ${selectedElement === key ? 'ring-2 ring-blue-500' : ''}`}>
                        <input
                            type="email"
                            placeholder={elementContent}
                            className="w-full p-3 rounded-lg border border-gray-300 mb-2 text-gray-800"
                            style={{ fontSize: elementStyles.fontSize || '1rem' }}
                            onClick={() => handleSelect(key)}
                        />
                        {content.emailButtonText &&
                            <button
                                className="w-full bg-yellow-400 text-purple-900 py-3 px-6 rounded-full font-semibold hover:bg-yellow-500 transition"
                                style={{ fontSize: elementStyles.fontSize || '1rem' }}
                                onClick={() => handleSelect(key)}
                            >
                                {content.emailButtonText}
                            </button>
                        }
                    </div>
                );
            } else if (key === 'image') {
                return (
                    <div
                        key={key}
                        className={`w-full cursor-pointer ${selectedElement === key ? 'ring-2 ring-blue-500' : ''}`}
                        onClick={() => handleSelect(key)}
                    >
                        <img
                            src={elementContent}
                            alt={content.imageAlt || 'Template Image'}
                            className="w-full h-auto"
                            style={{
                                width: elementStyles.width || '100%',
                                height: elementStyles.height || 'auto',
                                margin: elementStyles.margin || '16px 0',
                                borderRadius: elementStyles.borderRadius || '8px'
                            }}
                            onError={(e) => {
                                console.error('Image failed to load:', elementContent);
                                e.currentTarget.style.display = 'none';
                            }}
                        />
                    </div>
                );
            } else if (key === 'spinwheel') {
                const options = Array.isArray(elementContent) ? elementContent : [];
                return (
                    <div key={key} className="w-full flex justify-center my-4">
                        <SpinWheelPreview options={options} />
                    </div>
                );
            } else if (elementType === 'checkbox') {
                return (
                    <div
                        key={key}
                        className={`w-full flex items-center mb-2 cursor-pointer ${selectedElement === key ? 'ring-2 ring-blue-500 rounded' : ''}`}
                        style={{ padding: elementStyles.margin || '8px 0' }}
                        onClick={() => handleSelect(key)}
                    >
                        <input
                            type="checkbox"
                            className="mr-2"
                            style={{ cursor: 'pointer' }}
                        />
                        <label
                            style={{
                                color: elementStyles.color || '#FFFFFF',
                                fontSize: elementStyles.fontSize || '1rem',
                                fontFamily: elementStyles.fontFamily || 'Arial, sans-serif',
                                cursor: 'pointer'
                            }}
                        >
                            {elementContent}
                        </label>
                    </div>
                );
            } else if (elementType === 'divider') {
                return (
                    <div
                        key={key}
                        className={`w-full ${selectedElement === key ? 'ring-2 ring-blue-500' : ''}`}
                        style={{
                            height: elementStyles.height || '2px',
                            backgroundColor: elementStyles.backgroundColor || '#FFFFFF',
                            margin: elementStyles.margin || '16px 0',
                            width: elementStyles.width || '100%'
                        }}
                        onClick={() => handleSelect(key)}
                    />
                );
            } else if (elementType === 'video') {
                const videoSrc = elementContent || '';
                return (
                    <div
                        key={key}
                        className={`w-full cursor-pointer ${selectedElement === key ? 'ring-2 ring-blue-500' : ''}`}
                        onClick={() => handleSelect(key)}
                    >
                        {videoSrc ? (
                            <video
                                width={elementStyles.width || '100%'}
                                height={elementStyles.height || 'auto'}
                                style={{
                                    margin: elementStyles.margin || '16px 0',
                                    borderRadius: elementStyles.borderRadius || '8px',
                                    width: elementStyles.width || '100%',
                                    height: elementStyles.height || 'auto'
                                }}
                                controls
                            >
                                <source src={videoSrc} />
                                Your browser does not support the video tag.
                            </video>
                        ) : (
                            <div
                                className="bg-gray-300 rounded flex items-center justify-center"
                                style={{
                                    width: elementStyles.width || '100%',
                                    height: elementStyles.height || '200px',
                                    margin: elementStyles.margin || '16px 0',
                                    borderRadius: elementStyles.borderRadius || '8px'
                                }}
                            >
                                <span className="text-gray-600">Video Placeholder</span>
                            </div>
                        )}
                    </div>
                );
            } else if (elementType === 'feedback') {
                const feedbackElement = elementContent;
                return (
                    <div
                        key={key}
                        className={`${isFloatingBar ? 'w-auto p-0 flex flex-row items-center gap-2' : 'w-full p-4 border border-gray-300 rounded mb-4'} ${selectedElement === key ? 'ring-2 ring-blue-500' : ''}`}
                        onClick={() => handleSelect(key)}
                    >
                        {!isFloatingBar && (
                            <h4 className="font-semibold mb-3" style={{ color: elementStyles.color || '#FFFFFF' }}>
                                Feedback Form
                            </h4>
                        )}
                        <div className={isFloatingBar ? "flex flex-row items-center gap-2" : "space-y-3"}>
                            {Array.isArray(feedbackElement) ? feedbackElement.map((item: any, index: number) => (
                                <div key={index}>
                                    {item.type === 'input' && (
                                        <input
                                            type="text"
                                            placeholder={item.placeholder || 'Input'}
                                            className={`${isFloatingBar ? 'w-auto' : 'w-full'} p-2 rounded border border-gray-300 text-gray-800`}
                                            disabled
                                        />
                                    )}
                                    {item.type === 'textarea' && (
                                        <textarea
                                            placeholder={item.placeholder || 'Textarea'}
                                            className={`${isFloatingBar ? 'w-auto' : 'w-full'} p-2 rounded border border-gray-300 text-gray-800`}
                                            rows={isFloatingBar ? 1 : 3}
                                            disabled
                                        />
                                    )}
                                    {item.type === 'button' && (
                                        <button
                                            className={`${isFloatingBar ? 'w-auto' : 'w-full'} p-2 rounded bg-yellow-400 text-purple-900 font-semibold`}
                                            disabled
                                        >
                                            {item.content || 'Submit'}
                                        </button>
                                    )}
                                </div>
                            )) : feedbackElement?.id ? (
                                <div className="text-gray-600 text-sm">Feedback form element</div>
                            ) : null}
                        </div>
                    </div>
                );
            }
            return null;
        };

        return (
            <div
                className={containerClasses}
                style={containerStyles}
            >
                <style dangerouslySetInnerHTML={{
                    __html: `
                        @keyframes preview-zoom-in {
                            from { transform: translate(-50%, -50%) scale(0.95); opacity: 0; }
                            to { transform: translate(-50%, -50%) scale(1); opacity: 1; }
                        }
                        @keyframes preview-slide-up-floating {
                            from { transform: translateX(-50%) translateY(30px); opacity: 0; }
                            to { transform: translateX(-50%) translateY(0); opacity: 1; }
                        }
                        @keyframes preview-slide-down-floating {
                            from { transform: translateX(-50%) translateY(-30px); opacity: 0; }
                            to { transform: translateX(-50%) translateY(0); opacity: 1; }
                        }
                        @keyframes preview-slide-in-left {
                            from { transform: translateX(-30px); opacity: 0; }
                            to { transform: translateX(0); opacity: 1; }
                        }
                        @keyframes preview-slide-in-right {
                            from { transform: translateX(30px); opacity: 0; }
                            to { transform: translateX(0); opacity: 1; }
                        }
                        @keyframes preview-fade-in {
                            from { opacity: 0; }
                            to { opacity: 1; }
                        }
                        @keyframes preview-element-entrance {
                            from { opacity: 0; transform: translateY(15px); }
                            to { opacity: 1; transform: translateY(0); }
                        }
                        .urlpt-preview-container > div,
                        .urlpt-preview-container > button,
                        .urlpt-preview-container > a {
                            animation: preview-element-entrance 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
                        }
                        .urlpt-preview-container > *:nth-child(2) { animation-delay: 0.05s; }
                        .urlpt-preview-container > *:nth-child(3) { animation-delay: 0.12s; }
                        .urlpt-preview-container > *:nth-child(4) { animation-delay: 0.19s; }
                        .urlpt-preview-container > *:nth-child(5) { animation-delay: 0.26s; }
                        .urlpt-preview-container > *:nth-child(6) { animation-delay: 0.33s; }
                        .urlpt-preview-container > *:nth-child(7) { animation-delay: 0.40s; }
                        .urlpt-preview-container > *:nth-child(8) { animation-delay: 0.47s; }
                        .urlpt-preview-container > *:nth-child(9) { animation-delay: 0.54s; }
                        .urlpt-preview-container > *:nth-child(10) { animation-delay: 0.61s; }

                        .urlpt-preview-split {
                            display: flex;
                            flex-direction: column;
                            width: 100%;
                            gap: 16px;
                        }
                        @media (min-width: 640px) {
                            .urlpt-preview-split {
                                flex-direction: row !important;
                        
                                text-align: left !important;
                            }
                            .urlpt-preview-col-left {
                                flex: 1 !important;
                                display: flex !important;
                                justify-content: center !important;
                                min-width: 0 !important;
                            }
                            .urlpt-preview-col-right {
                                flex: 1 !important;
                                display: flex !important;
                                flex-direction: column !important;
                                gap: 12px !important;
                                min-width: 0 !important;
                                align-items: stretch !important;
                            }
                        }
                    `
                }} />
                {hasSplitElement ? (
                    <div className="urlpt-preview-split">
                        <div className="urlpt-preview-col-left">
                            {elementDefs.filter((def: any) => def.element?.splitPosition === 'left').map((def: any) => renderSinglePreviewElement(def))}
                        </div>
                        <div className="urlpt-preview-col-right">
                            {elementDefs.filter((def: any) => def.element?.splitPosition !== 'left').map((def: any) => renderSinglePreviewElement(def))}
                        </div>
                    </div>
                ) : (
                    elementDefs.map((def: any) => renderSinglePreviewElement(def))
                )}

                <div
                    className="p-1 text-[8px] text-gray-400 text-left pl-2 flex items-center gap-1 w-full self-start"
                    style={
                        isWelcomeMat
                            ? { position: "absolute", bottom: "4px", left: "8px", zIndex: 20 }
                            : { marginTop: "auto", position: "relative" }
                    }
                >
                    Made with <span className="text-red-500">❤️</span> by Mimz
                </div>
            </div>
        );
    };

    return (
        <div className="flex flex-col md:flex-row w-full h-[calc(100vh-64px)]">
            <div className="w-full md:w-2/3 flex flex-col bg-gray-100 border-r border-gray-200">
                <div className="bg-white border-b border-gray-200 p-2">
                    <div className="flex items-center space-x-4 ml-4">

                        <div className="flex items-center space-x-2">
                            <button
                                className={`px-3 py-1 rounded text-sm ${viewMode === "desktop"
                                    ? "bg-blue-100 text-blue-600"
                                    : "bg-gray-100 text-gray-600"
                                    }`}
                                onClick={() => setViewMode("desktop")}
                            >
                                <Monitor size={16} />
                            </button>
                            <button
                                className={`px-3 py-1 rounded text-sm ${viewMode === "mobile"
                                    ? "bg-blue-100 text-blue-600"
                                    : "bg-gray-100 text-gray-600"
                                    }`}
                                onClick={() => setViewMode("mobile")}
                            >
                                <Smartphone size={16} />
                            </button>
                            <button
                                className="px-3 py-1 rounded text-sm bg-sky-100 text-sky-600 hover:bg-sky-200 transition-colors flex items-center gap-1 ml-2"
                                onClick={() => {
                                    localStorage.setItem('previewScript', getScript());
                                    const previewUrl = `/campaign/${campaignId || currentTemplate?._id}/preview`;
                                    window.open(previewUrl, '_blank');
                                }}
                                title="Live Preview"
                            >
                                <Eye size={16} />
                                <span>Preview</span>
                            </button>
                        </div>
                    </div>
                </div>
                <div className="flex-1 overflow-auto bg-cover bg-center flex items-center justify-center py-6" style={{ backgroundImage: `url('https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/wireframe_new.png')`, backgroundRepeat: 'no-repeat' }}>
                    <div className={`relative ${viewMode === 'mobile' ? 'w-[360px] h-[640px] border-[12px] border-gray-800 rounded-[2.5rem] shadow-2xl bg-white scale-[0.75] transform origin-center' : 'w-full min-h-[550px] h-[550px]'}`}>
                        <div className="w-full h-full relative rounded-2xl overflow-hidden">
                            {renderTemplatePreview()}
                        </div>
                    </div>
                </div>
            </div>

            <div className="w-full md:w-1/3 p-4 bg-white overflow-y-auto">
                <EditorPanel
                    selectedElement={selectedElement}
                    elementType={selectedElement ? getElementType(selectedElement) : null}
                    content={content}
                    styles={styles}
                    subCategory={currentTemplate?.templateId?.subCategory || currentTemplate?.subCategory}
                    fontSizeOptions={fontSizeOptions}
                    fontFamilyOptions={fontFamilyOptions}
                    onContentChange={handleContentChange}
                    onStyleChange={handleStyleChange}
                    onMoveUp={handleMoveUp}
                    onMoveDown={handleMoveDown}
                    canMoveUp={canMoveUp}
                    canMoveDown={canMoveDown}
                    radioLayout={radioLayout}
                    onRadioLayoutChange={handleRadioLayoutChange}
                />

                {/* Teaser Settings */}
                <div className="mt-6 p-4 border border-gray-200 rounded-lg">
                    <h3 className="text-lg font-semibold mb-4">Campaign Settings</h3>
                    <div className="flex items-center space-x-2 mb-4">
                        <input
                            type="checkbox"
                            id="showTeaser"
                            checked={showTeaser}
                            onChange={(e) => setShowTeaser(e.target.checked)}
                            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <label htmlFor="showTeaser" className="text-sm font-medium text-gray-700">
                            Show teaser when popup is closed
                        </label>
                    </div>

                    {showTeaser && (
                        <div className="mb-4">
                            <label htmlFor="teaserText" className="block text-sm font-medium text-gray-700 mb-2">
                                Teaser Text
                            </label>
                            <input
                                type="text"
                                id="teaserText"
                                value={teaserText}
                                onChange={(e) => setTeaserText(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="Enter teaser text..."
                            />
                        </div>
                    )}

                    <p className="text-xs text-gray-500">
                        When enabled, a small teaser button will appear after the popup is closed, allowing users to reopen it.
                    </p>
                </div>
            </div>
        </div>
    );
});

export default DynamicTemplateRenderer;

