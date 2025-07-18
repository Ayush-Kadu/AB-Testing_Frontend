import { useImperativeHandle, forwardRef, useState, useEffect, ForwardedRef } from 'react';
import EditorPanel from './Templates/EditorPanel';
import { getTrigger } from './CampaignUtils/triggers';
import WireFrame from './Templates/WireFrame';

const baseURL = 'https://urlptapi.technians.in';

interface DynamicTemplateRendererProps {
    currentTemplate: any;
    campaignId?: string; // Add campaignId prop
}

const DynamicTemplateRenderer = forwardRef<any, DynamicTemplateRendererProps>(({ currentTemplate, campaignId }, contentRef: ForwardedRef<any>) => {
    const [selectedElement, setSelectedElement] = useState<any>(null);
    const [content, setContent] = useState<any>({});
    const [styles, setStyles] = useState<any>({});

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

    // Initialize content and styles from template data
    useEffect(() => {
        console.log('DynamicTemplateRenderer - currentTemplate:', currentTemplate);
        console.log('Template elements:', currentTemplate?.templateId?.elements);
        console.log('Template mainColor:', currentTemplate?.templateId?.mainColor);
        
        if (currentTemplate?.hasContent) {
            if (currentTemplate?.content) {
                setContent(currentTemplate.content);
            }
            if (currentTemplate?.styles) {
                setStyles(currentTemplate.styles);
            }
        } else if (currentTemplate?.templateId?.elements && Array.isArray(currentTemplate.templateId.elements)) {
            console.log('Processing elements:', currentTemplate.templateId.elements);
            
            // Convert elements to content and styles format
            const newContent: any = {};
            const newStyles: any = {};
            
            currentTemplate.templateId.elements.forEach((element: any, index: number) => {
                console.log('Processing element:', element);
                
                if (element.type === 'heading') {
                    newContent.heading = element.content || 'Your Heading';
                    newStyles.heading = {
                        color: element.style?.color || '#FFFFFF',
                        fontSize: element.style?.fontSize || 'text-3xl',
                        fontFamily: element.style?.fontFamily || 'font-bold'
                    };
                } else if (element.type === 'text') {
                    newContent.subheading = element.content || 'Your Subheading';
                    newStyles.subheading = {
                        color: element.style?.color || '#FFFFFF',
                        fontSize: element.style?.fontSize || 'text-lg',
                        fontFamily: element.style?.fontFamily || 'font-normal'
                    };
                } else if (element.type === 'button') {
                    newContent.buttonText = element.content || 'Get Started';
                    newStyles.buttonText = {
                        color: element.style?.color || '#FFFFFF',
                        fontSize: element.style?.fontSize || 'text-base',
                        fontFamily: element.style?.fontFamily || 'font-semibold'
                    };
                } else if (element.type === 'link') {
                    newContent.linkText = element.content || 'No thanks';
                    newStyles.linkText = {
                        color: element.style?.color || '#FFFFFF',
                        fontSize: element.style?.fontSize || 'text-sm',
                        fontFamily: element.style?.fontFamily || 'font-normal'
                    };
                } else if (element.type === 'image') {
                    newContent.image = element.src || '';
                    newContent.imageAlt = element.alt || 'Image';
                    newStyles.image = {
                        width: element.style?.width || '100%',
                        height: element.style?.height || 'auto',
                        margin: element.style?.margin || '16px 0',
                        borderRadius: element.style?.borderRadius || '8px'
                    };
                }
            });
            
            console.log('Converted content:', newContent);
            console.log('Converted styles:', newStyles);
            
            setContent(newContent);
            setStyles(newStyles);
        } else {
            // Set default content if no elements found
            console.log('No elements found, setting defaults');
            setContent({
                heading: 'Welcome to Our Offer!',
                subheading: 'Get amazing deals today',
                buttonText: 'Get Started',
                linkText: 'No thanks'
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
                }
            });
        }
    }, [currentTemplate]);

    useImperativeHandle(contentRef, () => ({
        getData: () => ({ content, styles, popUpContent: getScript() })
    }));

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

    const getScript = (): string => {
        const trigger = getTrigger(currentTemplate);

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
                    miniBtnContainer.style.cssText = \`
                        position: fixed;
                        bottom: 20px;
                        left: 20px;
                        display: flex;
                        align-items: center;
                        background-color: #5CE1E6;
                        color: #FFFFFF;
                        border-radius: 0.5rem;
                        overflow: hidden;
                        box-shadow: 0 2px 5px rgba(0,0,0,0.2);
                        z-index: 99999998;
                    \`;
                    
                    const miniBtn = document.createElement('button');
                    miniBtn.textContent = 'Show Offer';
                    miniBtn.style.cssText = \`
                        font-size: 0.875rem;
                        font-weight: 500;
                        padding: 0.5rem 1rem;
                        border: none;
                        background: transparent;
                        color: inherit;
                        cursor: pointer;
                    \`;
                    
                    const divider = document.createElement('span');
                    divider.style.cssText = \`
                        width: 1px;
                        height: 20px;
                        background-color: rgba(255,255,255,0.3);
                    \`;
                    
                    const permanentCloseBtn = document.createElement('button');
                    permanentCloseBtn.innerHTML = '×';
                    permanentCloseBtn.style.cssText = \`
                        font-size: 1rem;
                        font-weight: bold;
                        padding: 0 0.75rem;
                        height: 100%;
                        border: none;
                        background: transparent;
                        color: inherit;
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                    \`;
                    permanentCloseBtn.title = 'Permanently close';
                    
                    miniBtn.onclick = () => {
                        main();
                        miniBtnContainer.remove();
                    };
                    
                    permanentCloseBtn.onclick = (e) => {
                        e.stopPropagation();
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
                    if (popUpShown || completelyClosed) return;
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

                    document.body.style.overflow = 'hidden';
                    const overlay = document.createElement('div');
                    overlay.setAttribute('data-popup', 'true');
                    overlay.style.position = 'fixed';
                    overlay.style.top = '0';
                    overlay.style.left = '0';
                    overlay.style.width = '100vw';
                    overlay.style.height = '100vh';
                    overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
                    overlay.style.display = 'flex';
                    overlay.style.alignItems = 'center';
                    overlay.style.justifyContent = 'center';
                    overlay.style.zIndex = '99999999';

                    const container = document.createElement('div');
                    container.style.backgroundColor = '${currentTemplate?.templateId?.mainColor || '#6B21A8'}';
                    container.style.borderRadius = '1rem';
                    container.style.padding = '2rem';
                    container.style.width = '90%';
                    container.style.maxWidth = '400px';
                    container.style.textAlign = 'center';
                    container.style.color = 'white';
                    container.style.position = 'relative';
                    container.style.overflow = 'hidden';
                    container.style.boxShadow = '0 0 20px rgba(0, 0, 0, 0.3)';

                    // Decorative circles
                    const circleTopLeft = document.createElement('div');
                    circleTopLeft.style.position = 'absolute';
                    circleTopLeft.style.top = '0';
                    circleTopLeft.style.left = '0';
                    circleTopLeft.style.width = '8rem';
                    circleTopLeft.style.height = '8rem';
                    circleTopLeft.style.backgroundColor = '#FB923C';
                    circleTopLeft.style.borderRadius = '9999px';
                    circleTopLeft.style.transform = 'translate(-50%, -50%)';
                    circleTopLeft.style.opacity = '0.5';

                    const circleBottomRight = document.createElement('div');
                    circleBottomRight.style.position = 'absolute';
                    circleBottomRight.style.bottom = '0';
                    circleBottomRight.style.right = '0';
                    circleBottomRight.style.width = '10rem';
                    circleBottomRight.style.height = '10rem';
                    circleBottomRight.style.backgroundColor = '#F472B6';
                    circleBottomRight.style.borderBottomLeftRadius = '100%';
                    circleBottomRight.style.transform = 'translate(25%, 25%)';
                    circleBottomRight.style.opacity = '0.5';

                    // Dynamic content rendering
                    ${Object.keys(content).map(key => {
                        const elementContent = content[key];
                        const elementStyles = styles[key] || {};
                        const fontSize = elementStyles.fontSize || 'text-lg';
                        const fontFamily = elementStyles.fontFamily || 'font-normal';
                        const color = elementStyles.color || '#FFFFFF';
                        
                        if (key === 'heading') {
                            return `
                            const headline = document.createElement('div');
                            headline.style.whiteSpace = 'pre-wrap';
                            headline.style.fontSize = '1.5rem';
                            headline.style.fontWeight = 'bold';
                            headline.style.marginBottom = '1rem';
                            headline.style.color = '${color}';
                            headline.innerHTML = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            `;
                        } else if (key === 'subheading') {
                            return `
                            const subtext = document.createElement('div');
                            subtext.style.fontSize = '1rem';
                            subtext.style.fontWeight = 'normal';
                            subtext.style.marginBottom = '1.5rem';
                            subtext.style.color = '${color}';
                            subtext.textContent = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            `;
                        } else if (key === 'text') {
                            return `
                            const textElement = document.createElement('div');
                            textElement.style.fontSize = '1rem';
                            textElement.style.fontWeight = 'normal';
                            textElement.style.marginBottom = '1rem';
                            textElement.style.color = '${color}';
                            textElement.textContent = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            `;
                        } else if (key === 'image') {
                            return `
                            const imageElement = document.createElement('img');
                            imageElement.src = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            imageElement.alt = '${content.imageAlt || 'Template Image'}';
                            imageElement.style.width = '100%';
                            imageElement.style.height = 'auto';
                            imageElement.style.margin = '1rem 0';
                            imageElement.style.borderRadius = '0.5rem';
                            imageElement.style.maxWidth = '100%';
                            `;
                        } else if (key === 'buttonText') {
                            return `
                            const ctaBtn = document.createElement('button');
                            ctaBtn.textContent = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            ctaBtn.style.backgroundColor = '#FACC15';
                            ctaBtn.style.color = '#4C1D95';
                            ctaBtn.style.fontSize = '1rem';
                            ctaBtn.style.fontWeight = '600';
                            ctaBtn.style.padding = '0.75rem 1.5rem';
                            ctaBtn.style.borderRadius = '9999px';
                            ctaBtn.style.marginBottom = '1rem';
                            ctaBtn.style.border = 'none';
                            ctaBtn.style.cursor = 'pointer';
                            `;
                        } else if (key === 'linkText') {
                            return `
                            const noThanks = document.createElement('div');
                            noThanks.textContent = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            noThanks.style.color = '${color}';
                            noThanks.style.fontSize = '0.875rem';
                            noThanks.style.cursor = 'pointer';
                            noThanks.style.textDecoration = 'underline';
                            noThanks.style.marginTop = '0.5rem';
                            `;
                        }
                        return '';
                    }).join('\n')}

                    // Close button
                    const closeBtn = document.createElement('button');
                    closeBtn.innerHTML = '×';
                    closeBtn.style.position = 'absolute';
                    closeBtn.style.top = '10px';
                    closeBtn.style.right = '10px';
                    closeBtn.style.background = 'none';
                    closeBtn.style.border = 'none';
                    closeBtn.style.color = 'white';
                    closeBtn.style.fontSize = '1.5rem';
                    closeBtn.style.cursor = 'pointer';
                    closeBtn.style.fontWeight = 'bold';
                    closeBtn.style.zIndex = '1';

                    closeBtn.addEventListener('click', () => {
                        document.body.style.overflow = '';
                        overlay.remove();
                        popUpShown = false;
                    });

                    // Add event listeners for buttons
                    ${Object.keys(content).map(key => {
                        if (key === 'buttonText') {
                            return `
                            ctaBtn.addEventListener('click', async() => {
                                const payload = {
                                    campaignId: '${campaignId || currentTemplate._id}',
                                    buttonValue: ctaBtn.textContent,
                                    visitorId, 
                                    visitId
                                };
                                
                                await postData('increase-counter', payload);
                                document.body.style.overflow = '';
                                overlay.remove();
                                popUpShown = false;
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
                                document.body.style.overflow = '';
                                overlay.remove();
                                popUpShown = false;
                            };
                            `;
                        }
                        return '';
                    }).join('\n')}

                    // Assemble popup
                    container.appendChild(circleTopLeft);
                    container.appendChild(circleBottomRight);
                    container.appendChild(closeBtn);
                    ${Object.keys(content).map(key => {
                        if (key === 'heading') return 'container.appendChild(headline);';
                        if (key === 'subheading') return 'container.appendChild(subtext);';
                        if (key === 'text') return 'container.appendChild(textElement);';
                        if (key === 'image') return 'container.appendChild(imageElement);';
                        if (key === 'buttonText') return 'container.appendChild(ctaBtn);';
                        if (key === 'linkText') return 'container.appendChild(noThanks);';
                        return '';
                    }).join('\n')}
                    overlay.appendChild(container);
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
        
        return (
            <div 
                className="relative rounded-lg shadow-lg p-8 w-96 text-center overflow-hidden"
                style={{ backgroundColor: currentTemplate?.templateId?.mainColor || '#6B21A8' }}
            >
                <div className="absolute top-0 left-0 w-32 h-32 bg-orange-400 rounded-full -translate-x-16 -translate-y-16 opacity-50"></div>
                <div className="absolute bottom-0 right-0 w-40 h-40 bg-pink-400 rounded-bl-full translate-x-12 translate-y-12 opacity-50"></div>

                {Object.keys(content).map(key => {
                    const elementContent = content[key];
                    const elementStyles = styles[key] || {};
                    
                    console.log(`Rendering element ${key}:`, elementContent, elementStyles);
                    
                    if (key === 'heading') {
                        return (
                            <div
                                key={key}
                                className={`w-full ${elementStyles.fontSize || 'text-3xl'} ${elementStyles.fontFamily || 'font-bold'} mb-4 leading-tight whitespace-pre-wrap cursor-pointer ${selectedElement === key ? 'ring-2 ring-blue-500' : ''}`}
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
                                className={`w-full ${elementStyles.fontSize || 'text-lg'} ${elementStyles.fontFamily || 'font-normal'} mb-6 cursor-pointer ${selectedElement === key ? 'ring-2 ring-blue-500' : ''}`}
                                style={{ color: elementStyles.color || '#FFFFFF' }}
                                onClick={() => handleSelect(key)}
                            >
                                {elementContent}
                            </div>
                        );
                    } else if (key === 'text') {
                        return (
                            <div
                                key={key}
                                className={`w-full ${elementStyles.fontSize || 'text-base'} ${elementStyles.fontFamily || 'font-normal'} mb-4 cursor-pointer ${selectedElement === key ? 'ring-2 ring-blue-500' : ''}`}
                                style={{ color: elementStyles.color || '#FFFFFF' }}
                                onClick={() => handleSelect(key)}
                            >
                                {elementContent}
                            </div>
                        );
                    } else if (key === 'buttonText') {
                        return (
                            <button
                                key={key}
                                className={`w-full bg-yellow-400 ${elementStyles.fontSize || 'text-base'} ${elementStyles.fontFamily || 'font-semibold'} py-3 px-6 rounded-full mb-4 hover:bg-yellow-500 transition cursor-pointer ${selectedElement === key ? 'ring-2 ring-blue-500' : ''}`}
                                style={{ color: elementStyles.color || '#4C1D95' }}
                                onClick={() => handleSelect(key)}
                            >
                                {elementContent}
                            </button>
                        );
                    } else if (key === 'linkText') {
                        return (
                            <div
                                key={key}
                                className={`w-full ${elementStyles.fontSize || 'text-sm'} ${elementStyles.fontFamily || 'font-normal'} cursor-pointer hover:underline ${selectedElement === key ? 'ring-2 ring-blue-500' : ''}`}
                                style={{ color: elementStyles.color || '#FFFFFF' }}
                                onClick={() => handleSelect(key)}
                            >
                                {elementContent}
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
                    }
                    return null;
                })}
            </div>
        );
    };

    return (
        <div className="flex flex-col md:flex-row w-full">
            <WireFrame>
                {renderTemplatePreview()}
            </WireFrame>

            <div className="w-full md:w-1/3 p-4 bg-white overflow-y-auto">
                <EditorPanel
                    selectedElement={selectedElement}
                    content={content}
                    styles={styles}
                    fontSizeOptions={fontSizeOptions}
                    fontFamilyOptions={fontFamilyOptions}
                    onContentChange={handleContentChange}
                    onStyleChange={handleStyleChange}
                />
            </div>
        </div>
    );
});

export default DynamicTemplateRenderer; 