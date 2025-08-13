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
    const [showTeaser, setShowTeaser] = useState(false);
    const [teaserText, setTeaserText] = useState('Show Offer');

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
            // Initialize showTeaser from existing campaign data
            if (currentTemplate?.showTeaser !== undefined) {
                setShowTeaser(currentTemplate.showTeaser);
            }
            // Initialize teaserText from existing campaign data
            if (currentTemplate?.teaserText) {
                setTeaserText(currentTemplate.teaserText);
            }
        } else if (currentTemplate?.templateId?.elements && Array.isArray(currentTemplate.templateId.elements)) {
            console.log('Processing elements:', currentTemplate.templateId.elements);
            
            // Convert elements to content and styles format
            const newContent: any = {};
            const newStyles: any = {};
            let hasInputField = false;
            let inputButtonContent = '';
            
            // First pass: check if we have an input field
            currentTemplate.templateId.elements.forEach((element: any) => {
                if (element.type === 'input') {
                    hasInputField = true;
                    console.log('Found input field in template');
                }
            });
            console.log('Has input field:', hasInputField);
            
            // Second pass: process elements
            currentTemplate.templateId.elements.forEach((element: any, index: number) => {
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
                } else if (element.type === 'text') {
                    newContent.subheading = element.content || 'Your Subheading';
                    newStyles.subheading = {
                        color: element.style?.color || '#FFFFFF',
                        fontSize: element.style?.fontSize || 'text-lg',
                        fontFamily: element.style?.fontFamily || 'font-normal'
                    };
                } else if (element.type === 'button') {
                    console.log('Processing button element, hasInputField:', hasInputField, 'existing buttonText:', newContent.buttonText);
                    // Check if this button should be associated with an email input
                    if (hasInputField && !newContent.buttonText) {
                        // If we have an input field and no regular button yet, this becomes the email submit button
                        newContent.emailButtonText = element.content || 'Click Me';
                        newStyles.emailButton = {
                            color: element.style?.color || '#4C1D95',
                            fontSize: element.style?.fontSize || 'text-base',
                            fontFamily: element.style?.fontFamily || 'font-semibold',
                            backgroundColor: element.style?.backgroundColor || '#FACC15'
                        };
                        console.log('Email button content set:', newContent.emailButtonText);
                    } else {
                        // Regular button
                    newContent.buttonText = element.content || 'Get Started';
                    newStyles.buttonText = {
                        color: element.style?.color || '#FFFFFF',
                        fontSize: element.style?.fontSize || 'text-base',
                        fontFamily: element.style?.fontFamily || 'font-semibold'
                    };
                        console.log('Regular button content set:', newContent.buttonText);
                    }
                } else if (element.type === 'link') {
                    newContent.linkText = element.content || 'No thanks';
                    newStyles.linkText = {
                        color: element.style?.color || '#FFFFFF',
                        fontSize: element.style?.fontSize || 'text-sm',
                        fontFamily: element.style?.fontFamily || 'font-normal'
                    };
                } else if (element.type === 'input') {
                    console.log('Found input element, processing...');
                    newContent.emailPlaceholder = element.placeholder || 'Enter your email';
                    newStyles.email = {
                        color: element.style?.color || '#FFFFFF',
                        fontSize: element.style?.fontSize || 'text-base',
                        fontFamily: element.style?.fontFamily || 'font-normal'
                    };
                    console.log('Input content set:', newContent.emailPlaceholder);
                } else if (element.type === 'email') {
                    console.log('Found email element, processing...');
                    newContent.emailPlaceholder = element.placeholder || 'Enter your email';
                    newContent.emailButtonText = element.buttonText || 'Subscribe';
                    newStyles.email = {
                        color: element.style?.color || '#FFFFFF',
                        fontSize: element.style?.fontSize || 'text-base',
                        fontFamily: element.style?.fontFamily || 'font-normal'
                    };
                    console.log('Email content set:', newContent.emailPlaceholder, newContent.emailButtonText);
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
        getData: () => ({ content, styles, popUpContent: getScript(), showTeaser, teaserText })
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
                
                function createMiniButton() {
                    if (document.querySelector('.dynamic-template-mini-btn')) return;
                    
                    const isMobile = window.innerWidth < 600;
                    const miniBtnContainer = document.createElement('div');
                    miniBtnContainer.className = 'dynamic-template-mini-btn';
                    miniBtnContainer.style.cssText = isMobile ? 
                        \`position: fixed; bottom: 0; left: 0; width: 100%; display: flex; justify-content: space-between; align-items: center; background-color: ${currentTemplate?.templateId?.mainColor || '#6B21A8'}; color: #FFFFFF; box-shadow: 0 -2px 5px rgba(0,0,0,0.2); z-index: 99999998; padding: 0.75rem 1rem;\` : 
                        \`position: fixed; bottom: 20px; left: 20px; display: flex; align-items: center; background-color: ${currentTemplate?.templateId?.mainColor || '#6B21A8'}; color: #FFFFFF; border-radius: 0.5rem; overflow: hidden; box-shadow: 0 2px 5px rgba(0,0,0,0.2); z-index: 99999998; transition: all 0.3s ease;\`;

                    // Check for other teasers and add count badge - with better debugging and timing
                    console.log('🔍 DynamicTemplate: Checking for existing teasers...');
                    
                    // Add a small delay to ensure DOM is updated
                    setTimeout(() => {
                        // Use a more specific selector to find only teaser containers
                        const allTeasers = document.querySelectorAll('div[style*="position: fixed"][style*="bottom"][style*="z-index: 99999998"]');
                        console.log('🔍 DynamicTemplate: Found', allTeasers.length, 'existing teaser containers');
                        
                        // Log details of found elements
                        allTeasers.forEach((teaser, index) => {
                            console.log('🔍 DynamicTemplate: Teaser', index, 'style:', teaser.style.cssText.substring(0, 100));
                        });
                        
                        if (allTeasers.length > 0) {
                            console.log('🔍 DynamicTemplate: Adding count badge and hover effects');
                            
                            // Check if a count badge already exists
                            let existingCountBadge = document.querySelector('.teaser-count-badge');
                            if (!existingCountBadge) {
                                // Create count badge only if one doesn't exist
                                const countBadge = document.createElement('div');
                                countBadge.className = 'teaser-count-badge';
                                countBadge.style.cssText = 'position: absolute; top: -8px; right: -8px; background: #FF6B6B; color: white; border-radius: 50%; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; z-index: 99999999; box-shadow: 0 2px 4px rgba(0,0,0,0.3);';
                                countBadge.textContent = allTeasers.length + 1;
                                miniBtnContainer.appendChild(countBadge);
                                console.log('🔍 DynamicTemplate: Created new count badge with number:', allTeasers.length + 1);
                            } else {
                                // Update existing count badge
                                existingCountBadge.textContent = allTeasers.length + 1;
                                console.log('🔍 DynamicTemplate: Updated existing count badge to:', allTeasers.length + 1);
                            }
                            
                            // Add hover effect to spread teasers
                            const addHoverEffects = () => {
                                console.log('🔍 DynamicTemplate: Hover ENTER - spreading teasers');
                                const teasers = document.querySelectorAll('div[style*="position: fixed"][style*="bottom"][style*="z-index: 99999998"]');
                                console.log('🔍 DynamicTemplate: Found', teasers.length, 'teasers to spread');
                                teasers.forEach((teaser, index) => {
                                    if (isMobile) {
                                        const transform = 'translateY(' + (-index * 60) + 'px)';
                                        teaser.style.transform = transform;
                                        console.log('🔍 DynamicTemplate: Mobile teaser', index, 'transform:', transform);
                                    } else {
                                        const transform = 'translateX(' + (index * 30) + 'px) translateY(' + (-index * 15) + 'px)';
                                        teaser.style.transform = transform;
                                        console.log('🔍 DynamicTemplate: Desktop teaser', index, 'transform:', transform);
                                    }
                                    // Ensure all teasers are visible by giving them high z-index values
                                    teaser.style.zIndex = 99999999 + index;
                                    console.log('🔍 DynamicTemplate: Teaser', index, 'z-index:', 99999999 + index);
                                });
                            };
                            
                            const removeHoverEffects = () => {
                                console.log('🔍 DynamicTemplate: Hover LEAVE - resetting teasers');
                                const teasers = document.querySelectorAll('div[style*="position: fixed"][style*="bottom"][style*="z-index: 99999998"]');
                                teasers.forEach((teaser, index) => {
                                    teaser.style.transform = '';
                                    teaser.style.zIndex = '99999998';
                                    console.log('🔍 DynamicTemplate: Reset teaser', index, 'transform and z-index');
                                });
                            };
                            
                            // Add hover effects to this teaser
                            miniBtnContainer.addEventListener('mouseenter', addHoverEffects);
                            miniBtnContainer.addEventListener('mouseleave', removeHoverEffects);
                            console.log('🔍 DynamicTemplate: Added hover effects to new teaser');
                            
                            // Add hover effects to all existing teasers
                            allTeasers.forEach((teaser, index) => {
                                teaser.addEventListener('mouseenter', addHoverEffects);
                                teaser.addEventListener('mouseleave', removeHoverEffects);
                                console.log('🔍 DynamicTemplate: Added hover effects to existing teaser', index);
                            });
                        } else {
                            console.log('🔍 DynamicTemplate: No existing teasers found, skipping count badge and hover effects');
                        }
                    }, 100); // 100ms delay

                    const miniBtn = document.createElement('button');
                    miniBtn.textContent = '${teaserText}';
                    miniBtn.style.cssText = isMobile ? 
                        \`font-size: 1rem; font-weight: 600; padding: 0.5rem 1rem; border: none; background: transparent; color: inherit; cursor: pointer; flex: 1; text-align: left;\` : 
                        \`font-size: 1rem; font-weight: 600; padding: 0.5rem 1rem; border: none; background: transparent; color: inherit; cursor: pointer;\`;
                    
                    const divider = document.createElement('span');
                    divider.style.cssText = isMobile ? 
                        \`display: none;\` : 
                        \`width: 1px; height: 20px; background-color: rgba(255,255,255,0.3);\`;

                    const permanentCloseBtn = document.createElement('button');
                    permanentCloseBtn.innerHTML = '×';
                    permanentCloseBtn.style.cssText = isMobile ? 
                        \`font-size: 1.5rem; font-weight: bold; padding: 0 0.75rem; border: none; background: transparent; color: inherit; cursor: pointer; display: flex; align-items: center;\` : 
                        \`font-size: 1.5rem; font-weight: bold; padding: 0 0.75rem; height: 100%; border: none; background: transparent; color: inherit; cursor: pointer; display: flex; align-items: center;\`;
                    permanentCloseBtn.title = 'Permanently close';
                    
                    miniBtn.onclick = () => {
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
                        completelyClosePopup();
                        miniBtnContainer.remove();
                    };
                    
                    miniBtnContainer.appendChild(miniBtn);
                    if (!isMobile) {
                        miniBtnContainer.appendChild(divider);
                    }
                    miniBtnContainer.appendChild(permanentCloseBtn);
                    document.body.appendChild(miniBtnContainer);
                }
                
                function completelyClosePopup() {
                    localStorage.setItem('${campaignId || currentTemplate._id}', 'true');
                    const overlay = document.querySelector('[data-popup="true"]');
                    if (overlay) overlay.remove();
                    document.body.style.overflow = '';
                    popUpShown = false;
                }
                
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
                    
                    const isMobile = window.innerWidth < 600;
                    const miniBtnContainer = document.createElement('div');
                    miniBtnContainer.className = 'dynamic-template-mini-btn';
                    miniBtnContainer.style.cssText = isMobile ? 
                        \`position: fixed; bottom: 0; left: 0; width: 100%; display: flex; justify-content: space-between; align-items: center; background-color: ${currentTemplate?.templateId?.mainColor || '#6B21A8'}; color: #FFFFFF; box-shadow: 0 -2px 5px rgba(0,0,0,0.2); z-index: 99999998; padding: 0.75rem 1rem;\` : 
                        \`position: fixed; bottom: 20px; left: 20px; display: flex; align-items: center; background-color: ${currentTemplate?.templateId?.mainColor || '#6B21A8'}; color: #FFFFFF; border-radius: 0.5rem; overflow: hidden; box-shadow: 0 2px 5px rgba(0,0,0,0.2); z-index: 99999998; transition: all 0.3s ease;\`;

                    // Check for other teasers and add count badge - with better debugging and timing
                    console.log('🔍 DynamicTemplate2: Checking for existing teasers...');
                    
                    // Add a small delay to ensure DOM is updated
                    setTimeout(() => {
                        // Use a more specific selector to find only teaser containers
                        const allTeasers = document.querySelectorAll('div[style*="position: fixed"][style*="bottom"][style*="z-index: 99999998"]');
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
                                const teasers = document.querySelectorAll('div[style*="position: fixed"][style*="bottom"][style*="z-index: 99999998"]');
                                console.log('🔍 DynamicTemplate2: Found', teasers.length, 'teasers to spread');
                                teasers.forEach((teaser, index) => {
                                    if (isMobile) {
                                        const transform = 'translateY(' + (-index * 60) + 'px)';
                                        teaser.style.transform = transform;
                                        console.log('🔍 DynamicTemplate2: Mobile teaser', index, 'transform:', transform);
                                    } else {
                                        const transform = 'translateX(' + (index * 30) + 'px) translateY(' + (-index * 15) + 'px)';
                                        teaser.style.transform = transform;
                                        console.log('🔍 DynamicTemplate2: Desktop teaser', index, 'transform:', transform);
                                    }
                                    // Ensure all teasers are visible by giving them high z-index values
                                    teaser.style.zIndex = 99999999 + index;
                                    console.log('🔍 DynamicTemplate2: Teaser', index, 'z-index:', 99999999 + index);
                                });
                            };
                            
                            const removeHoverEffects = () => {
                                console.log('🔍 DynamicTemplate2: Hover LEAVE - resetting teasers');
                                const teasers = document.querySelectorAll('div[style*="position: fixed"][style*="bottom"][style*="z-index: 99999998"]');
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
                    miniBtn.style.cssText = isMobile ? 
                        \`font-size: 1rem; font-weight: 600; padding: 0.5rem 1rem; border: none; background: transparent; color: inherit; cursor: pointer; flex: 1; text-align: left;\` : 
                        \`font-size: 1rem; font-weight: 600; padding: 0.5rem 1rem; border: none; background: transparent; color: inherit; cursor: pointer;\`;
                    
                    const divider = document.createElement('span');
                    divider.style.cssText = isMobile ? 
                        \`display: none;\` : 
                        \`width: 1px; height: 20px; background-color: rgba(255,255,255,0.3);\`;

                    const permanentCloseBtn = document.createElement('button');
                    permanentCloseBtn.innerHTML = '×';
                    permanentCloseBtn.style.cssText = isMobile ? 
                        \`font-size: 1.5rem; font-weight: bold; padding: 0 0.75rem; border: none; background: transparent; color: inherit; cursor: pointer; display: flex; align-items: center;\` : 
                        \`font-size: 1.5rem; font-weight: bold; padding: 0 0.75rem; height: 100%; border: none; background: transparent; color: inherit; cursor: pointer; display: flex; align-items: center;\`;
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
                    if (!isMobile) {
                        miniBtnContainer.appendChild(divider);
                    }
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
                            headline.style.fontSize = '${elementStyles.fontSize || '1.5rem'}';
                            headline.style.fontWeight = '${elementStyles.fontWeight || 'bold'}';
                            headline.style.fontFamily = '${elementStyles.fontFamily || 'Arial'}';
                            headline.style.marginBottom = '1rem';
                            headline.style.color = '${color}';
                            headline.innerHTML = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            `;
                        } else if (key === 'subheading') {
                            return `
                            const subtext = document.createElement('div');
                            subtext.style.fontSize = '${elementStyles.fontSize || '1rem'}';
                            subtext.style.fontWeight = '${elementStyles.fontWeight || 'normal'}';
                            subtext.style.fontFamily = '${elementStyles.fontFamily || 'Sans-serif'}';
                            subtext.style.marginBottom = '1.5rem';
                            subtext.style.color = '${color}';
                            subtext.textContent = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            `;
                        } else if (key === 'text') {
                            return `
                            const textElement = document.createElement('div');
                            textElement.style.fontSize = '${elementStyles.fontSize || '1rem'}';
                            textElement.style.fontWeight = '${elementStyles.fontWeight || 'normal'}';
                            textElement.style.fontFamily = '${elementStyles.fontFamily || 'Sans-serif'}';
                            textElement.style.marginBottom = '1rem';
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
                        } else if (key === 'buttonText') {
                            const buttonStyles = styles.buttonText || {};
                            return `
                            const ctaBtn = document.createElement('button');
                            ctaBtn.textContent = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            ctaBtn.style.backgroundColor = '${buttonStyles.backgroundColor || '#FACC15'}';
                            ctaBtn.style.color = '${buttonStyles.color || '#4C1D95'}';
                            ctaBtn.style.fontSize = '${buttonStyles.fontSize || '1rem'}';
                            ctaBtn.style.fontWeight = '${buttonStyles.fontWeight || '600'}';
                            ctaBtn.style.padding = '${buttonStyles.padding || '0.75rem 1.5rem'}';
                            ctaBtn.style.borderRadius = '${buttonStyles.borderRadius || '9999px'}';
                            ctaBtn.style.marginBottom = '${buttonStyles.marginBottom || '1rem'}';
                            ctaBtn.style.border = '${buttonStyles.border || 'none'}';
                            ctaBtn.style.cursor = 'pointer';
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
                            emailContainer.style.marginBottom = '1rem';
                            
                            const emailInput = document.createElement('input');
                            emailInput.type = 'email';
                            emailInput.placeholder = '${elementContent.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                            emailInput.style.width = '100%';
                            emailInput.style.padding = '0.75rem';
                            emailInput.style.borderRadius = '0.5rem';
                            emailInput.style.border = '1px solid #e5e7eb';
                            emailInput.style.fontSize = '${elementStyles.fontSize || '1rem'}';
                            emailInput.style.fontFamily = '${elementStyles.fontFamily || 'Sans-serif'}';
                            emailInput.style.marginBottom = '0.5rem';
                            emailInput.style.boxSizing = 'border-box';
                            
                            const emailButton = document.createElement('button');
                            emailButton.textContent = '${content.emailButtonText || 'Subscribe'}';
                            emailButton.style.width = '100%';
                            emailButton.style.padding = '0.75rem 1.5rem';
                            emailButton.style.backgroundColor = '#FBBF24';
                            emailButton.style.color = '#4C1D95';
                            emailButton.style.border = 'none';
                            emailButton.style.borderRadius = '9999px';
                            emailButton.style.fontSize = '${elementStyles.fontSize || '1rem'}';
                            emailButton.style.fontWeight = '600';
                            emailButton.style.cursor = 'pointer';
                            emailButton.style.fontFamily = '${elementStyles.fontFamily || 'Sans-serif'}';
                            emailButton.style.marginTop = '0.5rem';
                            emailButton.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                            
                            emailContainer.appendChild(emailInput);
                            emailContainer.appendChild(emailButton);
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
                                // Completely close the campaign (no teaser)
                                completelyClosePopup();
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
                                        console.log('📧 Dynamic Template: Making API call to:', 'https://urlptapi.technians.in/api/visitors/email-submission');
                                        
                                        const emailResponse = await fetch('https://urlptapi.technians.in/api/visitors/email-submission', {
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
                                            console.log('📧 Dynamic Template: Making API call to (Enter):', 'https://urlptapi.technians.in/api/visitors/email-submission');
                                            
                                            const emailResponse = await fetch('https://urlptapi.technians.in/api/visitors/email-submission', {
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
                        if (key === 'emailPlaceholder') return 'container.appendChild(emailContainer);';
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
        console.log('Email placeholder in content:', content.emailPlaceholder);
        console.log('Email button text in content:', content.emailButtonText);
        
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
                                <button
                                    className="w-full bg-yellow-400 text-purple-900 py-3 px-6 rounded-full font-semibold hover:bg-yellow-500 transition"
                                    style={{ fontSize: elementStyles.fontSize || '1rem' }}
                                    onClick={() => handleSelect(key)}
                                >
                                    {content.emailButtonText || 'Subscribe'}
                                </button>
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