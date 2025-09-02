import { useImperativeHandle, forwardRef, useState, useEffect } from 'react';
import EditorPanel from '../../EditorPanel';
import { getTrigger } from '../../../CampaignUtils/triggers';

type ContentUnlockProps = {
    currentTemplate: any; // Replace `any` with the proper type
};

const ContentUnlock = forwardRef<any, ContentUnlockProps>(({ currentTemplate }, contentRef) => {
    const [selectedElement, setSelectedElement] = useState<any>(null);
    const [content, setContent] = useState<any>({
        heading: "Unlock Exclusive Content!",
        subheading: "Enter your email to access premium resources.",
        buttonText: "Unlock Now!",
        linkText: "Continue without unlocking"
    });

    const [styles, setStyles] = useState<any>({
        heading: {
            color: "#00F5FF",
            fontSize: "text-4xl",
            fontFamily: "font-bold"
        },
        subheading: {
            color: "#E0E0E0",
            fontSize: "text-xl",
            fontFamily: "font-normal"
        },
        buttonText: {
            color: "#000000",
            fontSize: "text-lg",
            fontFamily: "font-semibold"
        },
        linkText: {
            color: "#FF2E63",
            fontSize: "text-base",
            fontFamily: "font-normal"
        }
    });

    const fontSizeOptions: any = [
        { label: "Extra Small", value: "text-xs" },
        { label: "Small", value: "text-sm" },
        { label: "Base", value: "text-base" },
        { label: "Large", value: "text-lg" },
        { label: "Extra Large", value: "text-xl" },
        { label: "2XL", value: "text-2xl" },
        { label: "3XL", value: "text-3xl" },
        { label: "4XL", value: "text-4xl" }
    ];

    const fontFamilyOptions: any = [
        { label: "Normal", value: "font-normal" },
        { label: "Medium", value: "font-medium" },
        { label: "Semi Bold", value: "font-semibold" },
        { label: "Bold", value: "font-bold" },
        { label: "Extra Bold", value: "font-extrabold" }
    ];

    useEffect(() => {
        if (currentTemplate.hasContent) {
            if (currentTemplate.content) {
                setContent(currentTemplate.content);
            }
            if (currentTemplate.styles) {
                setStyles(currentTemplate.styles);
            }
        }
    }, []);

    useImperativeHandle(contentRef, () => ({
        getData: () => ({ content, styles, popUpContent: getScript() })
    }));

    const handleSelect = (element: any) => (e: React.MouseEvent) => {
        e.stopPropagation();
        console.log('Selected element:', element); // Debug log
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

    const getScript = () => {
        const trigger = getTrigger(currentTemplate);

        const scriptData = `
            (function () {
                var popUpShown = false;
                var sessionShown = false;
                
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
                
                console.log('🔧 Content Unlock (FullScreenMat1): Script initialized');
                console.log('🔧 Content Unlock (FullScreenMat1): visitorId =', visitorId);
                console.log('🔧 Content Unlock (FullScreenMat1): visitId =', visitId);
                
                async function postData(endpoint, body) {
                    try {
                        console.log('📡 API Call:', endpoint, body);
                        const response = await fetch('https://urlptapi.technians.in/api/campaign/' + endpoint, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify(body)
                        });
                        const data = await response.json();
                        console.log('✅ API Response:', endpoint, data);
                        return data;
                    } catch (error) {
                        console.error('❌ API Error:', endpoint, error);
                        throw error;
                    }
                }
                
                function main() {
                    console.log('🚀 Content Unlock (FullScreenMat1): main() called');
                    
                    // Check if popup was permanently closed
                    if (localStorage.getItem('{{CAMPAIGN_ID}}') === 'true') {
                        console.log('⚠️ Content Unlock (FullScreenMat1): Popup permanently closed, returning');
                        return;
                    }
                    
                    // Check if campaign is in teaser state
                    if (localStorage.getItem('{{CAMPAIGN_ID}}_teaser') === 'true') {
                        console.log('⚠️ Content Unlock (FullScreenMat1): Campaign in teaser state, showing teaser');
                        createMiniButton();
                        return;
                    }
                    
                    if (popUpShown) {
                        console.log('⚠️ Content Unlock (FullScreenMat1): Popup already shown, returning');
                        return;
                    }
                    console.log('✅ Content Unlock (FullScreenMat1): Setting popUpShown = true');
                    popUpShown = true;
                    
                    // Track popup appearance only once per session
                    if (!sessionShown) {
                        console.log('📊 Content Unlock (FullScreenMat1): Tracking appearance');
                        postData('increase-appear', {
                            campaignId: '{{CAMPAIGN_ID}}',
                            visitorId, 
                            visitId
                        });
                        sessionShown = true;
                        console.log('✅ Content Unlock (FullScreenMat1): Appearance tracked successfully');
                    }
                    
                    document.body.style.overflow = 'hidden';
                    const overlay = document.createElement('div');
                    overlay.setAttribute('data-content-unlock', 'true');
                    overlay.style.position = 'fixed';
                    overlay.style.top = '0';
                    overlay.style.left = '0';
                    overlay.style.width = '100vw';
                    overlay.style.height = '100vh';
                    overlay.style.background = 'linear-gradient(135deg, #1E1E2F 0%, #2A2A3D 100%)';
                    overlay.style.display = 'flex';
                    overlay.style.alignItems = 'center';
                    overlay.style.justifyContent = 'center';
                    overlay.style.zIndex = '99999999';

                    // Create content container
                    const container = document.createElement('div');
                    container.style.backgroundColor = '#2D2D44';
                    container.style.borderRadius = '1rem';
                    container.style.padding = '3rem';
                    container.style.width = '90%';
                    container.style.maxWidth = '600px';
                    container.style.textAlign = 'center';
                    container.style.position = 'relative';
                    container.style.boxShadow = '0 0 20px rgba(0, 245, 255, 0.3)';
                    container.style.border = '1px solid #00F5FF';

                    // Headline text
                    const headline = document.createElement('div');
                    headline.style.whiteSpace = 'pre-wrap';
                    headline.style.fontSize = '2.25rem';
                    headline.style.fontWeight = 'bold';
                    headline.style.marginBottom = '1.5rem';
                    headline.style.color = '${styles.heading.color}';
                    headline.innerHTML = '${content.heading}';

                    // Subtext
                    const subtext = document.createElement('div');
                    subtext.style.fontSize = '1.25rem';
                    subtext.style.fontWeight = 'normal';
                    subtext.style.marginBottom = '2rem';
                    subtext.style.color = '${styles.subheading.color}';
                    subtext.textContent = '${content.subheading}';

                    // Email Input
                    const emailInput = document.createElement('input');
                    emailInput.type = 'email';
                    emailInput.placeholder = 'Enter your email';
                    emailInput.style.width = '100%';
                    emailInput.style.padding = '0.75rem';
                    emailInput.style.marginBottom = '1.5rem';
                    emailInput.style.border = '1px solid #00F5FF';
                    emailInput.style.borderRadius = '0.5rem';
                    emailInput.style.backgroundColor = '#3A3A55';
                    emailInput.style.color = '#FFFFFF';
                    emailInput.style.fontSize = '1rem';

                    // CTA Button
                    const ctaBtn = document.createElement('button');
                    ctaBtn.textContent = '${content.buttonText}';
                    ctaBtn.style.background = 'linear-gradient(90deg, #00F5FF 0%, #FF2E63 100%)';
                    ctaBtn.style.color = '${styles.buttonText.color}';
                    ctaBtn.style.fontSize = '1.125rem';
                    ctaBtn.style.fontWeight = '600';
                    ctaBtn.style.padding = '1rem 2rem';
                    ctaBtn.style.borderRadius = '9999px';
                    ctaBtn.style.marginBottom = '1.5rem';
                    ctaBtn.style.border = 'none';
                    ctaBtn.style.cursor = 'pointer';
                    ctaBtn.style.transition = 'transform 0.2s, box-shadow 0.2s';
                    ctaBtn.onmouseover = () => { 
                        ctaBtn.style.transform = 'scale(1.05)'; 
                        ctaBtn.style.boxShadow = '0 0 15px rgba(0, 245, 255, 0.5)';
                    };
                    ctaBtn.onmouseout = () => { 
                        ctaBtn.style.transform = 'scale(1)'; 
                        ctaBtn.style.boxShadow = 'none';
                    };

                    // Add click tracking to CTA button
                    ctaBtn.addEventListener('click', async () => {
                        const email = emailInput.value;
                        if (!email) {
                            alert('Please enter your email address.');
                            return;
                        }
                        
                        console.log('📊 Content Unlock (FullScreenMat1): Tracking CTA button click');
                        const trackingPayload = {
                            campaignId: '{{CAMPAIGN_ID}}',
                            buttonValue: ctaBtn.textContent,
                            visitorId, 
                            visitId
                        };
                        
                        await postData('increase-counter', trackingPayload);
                        console.log('✅ Content Unlock (FullScreenMat1): CTA button tracked successfully');

                        // Store email submission
                        try {
                            console.log('📧 Content Unlock (FullScreenMat1): Storing email submission -', email);
                            await fetch("https://urlptapi.technians.in/api/visitors/email-submission", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ 
                                    email, 
                                    clientId: '{{USER_ID}}',
                                    visitorId,
                                    visitId,
                                    campaignId: '{{CAMPAIGN_ID}}'
                                })
                            });
                            console.log("✅ Content Unlock (FullScreenMat1): Content unlocked for:", email);
                        } catch (error) {
                            console.error("❌ Content Unlock (FullScreenMat1): Error storing email submission:", error);
                        }
                        
                        // Completely close the campaign (no teaser)
                        completelyClosePopup();
                        console.log('Content unlocked for:', email);
                    });

                    // Continue Link
                    const continueLink = document.createElement('div');
                    continueLink.textContent = '${content.linkText}';
                    continueLink.style.fontSize = '1rem';
                    continueLink.style.fontWeight = 'normal';
                    continueLink.style.color = '${styles.linkText.color}';
                    continueLink.style.textDecoration = 'underline';
                    continueLink.style.cursor = 'pointer';
                    
                    // Add click tracking to continue link
                    continueLink.addEventListener('click', async () => {
                        console.log('📊 Content Unlock (FullScreenMat1): Tracking continue link click');
                        const trackingPayload = {
                            campaignId: '{{CAMPAIGN_ID}}',
                            buttonValue: continueLink.textContent,
                            visitorId, 
                            visitId
                        };
                        
                        await postData('increase-counter', trackingPayload);
                        console.log('✅ Content Unlock (FullScreenMat1): Continue link tracked successfully');
                        
                        // Completely close the campaign (no teaser)
                        completelyClosePopup();
                    });

                    // Close Button
                    const closeBtn = document.createElement('div');
                    closeBtn.innerHTML = '×';
                    closeBtn.style.position = 'absolute';
                    closeBtn.style.top = '1rem';
                    closeBtn.style.right = '1rem';
                    closeBtn.style.fontSize = '1.5rem';
                    closeBtn.style.cursor = 'pointer';
                    closeBtn.style.color = '#00F5FF';

                    // Add click tracking to close button
                    closeBtn.addEventListener('click', async () => {
                        console.log('📊 Content Unlock (FullScreenMat1): Tracking close button click');
                        const trackingPayload = {
                            campaignId: '{{CAMPAIGN_ID}}',
                            buttonValue: '✕',
                            visitorId, 
                            visitId
                        };
                        
                        await postData('increase-counter', trackingPayload);
                        console.log('✅ Content Unlock (FullScreenMat1): Close button tracked successfully');
                        
                        // Check if teaser is enabled
                        if ({{SHOW_TEASER}}) {
                            // Store teaser state in localStorage
                            localStorage.setItem('{{CAMPAIGN_ID}}_teaser', 'true');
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

                    // Assemble content unlock
                    container.appendChild(closeBtn);
                    container.appendChild(headline);
                    container.appendChild(subtext);
                    container.appendChild(emailInput);
                    container.appendChild(ctaBtn);
                    container.appendChild(continueLink);
                    overlay.appendChild(container);
                    document.body.appendChild(overlay);
                }

                function createMiniButton() {
                    if (document.querySelector('.content-unlock-mini-btn')) return;
                    
                    const isMobile = window.innerWidth < 600;
                    const miniBtnContainer = document.createElement('div');
                    miniBtnContainer.className = 'content-unlock-mini-btn';
                    miniBtnContainer.style.cssText = isMobile ? 
                        'position: fixed; bottom: 0; left: 0; width: 100%; display: flex; justify-content: space-between; align-items: center; background-color: #6B21A8; color: #FFFFFF; box-shadow: 0 -2px 5px rgba(0,0,0,0.2); z-index: 99999998; padding: 0.75rem 1rem;' : 
                        'position: fixed; bottom: 20px; left: 20px; display: flex; align-items: center; background-color: #6B21A8; color: #FFFFFF; border-radius: 0.5rem; overflow: hidden; box-shadow: 0 2px 5px rgba(0,0,0,0.2); z-index: 99999998; transition: all 0.3s ease;';

                    // Check for other teasers and add count badge - with better debugging and timing
                    console.log('🔍 FullScreenMat1: Checking for existing teasers...');
                    
                    // Add a small delay to ensure DOM is updated
                    setTimeout(() => {
                        // Use class-based selector to find all teaser containers
                        const allTeasers = document.querySelectorAll('.urlpt-teaser-container, .dynamic-template-mini-btn, .content-unlock-mini-btn');
                        console.log('🔍 FullScreenMat1: Found', allTeasers.length, 'existing teaser containers');
                        
                        // Log details of found elements
                        allTeasers.forEach((teaser, index) => {
                            console.log('🔍 FullScreenMat1: Teaser', index, 'style:', teaser.style.cssText.substring(0, 100));
                        });
                        
                        if (allTeasers.length > 0) {
                            console.log('🔍 FullScreenMat1: Adding count badge and hover effects');
                            
                            // Check if a count badge already exists
                            let existingCountBadge = document.querySelector('.teaser-count-badge');
                            if (!existingCountBadge) {
                                // Create count badge only if one doesn't exist
                                const countBadge = document.createElement('div');
                                countBadge.className = 'teaser-count-badge';
                                countBadge.style.cssText = 'position: absolute; top: -8px; right: -8px; background: #FF6B6B; color: white; border-radius: 50%; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; z-index: 99999999; box-shadow: 0 2px 4px rgba(0,0,0,0.3);';
                                countBadge.textContent = allTeasers.length + 1;
                                miniBtnContainer.appendChild(countBadge);
                                console.log('🔍 FullScreenMat1: Created new count badge with number:', allTeasers.length + 1);
                            } else {
                                // Update existing count badge
                                existingCountBadge.textContent = allTeasers.length + 1;
                                console.log('🔍 FullScreenMat1: Updated existing count badge to:', allTeasers.length + 1);
                            }
                            
                            // Add hover effect to spread teasers
                            const addHoverEffects = () => {
                                console.log('🔍 FullScreenMat1: Hover ENTER - spreading teasers');
                                const teasers = document.querySelectorAll('.urlpt-teaser-container, .dynamic-template-mini-btn, .content-unlock-mini-btn');
                                console.log('🔍 FullScreenMat1: Found', teasers.length, 'teasers to spread');
                                teasers.forEach((teaser, index) => {
                                    if (isMobile) {
                                        const transform = 'translateY(' + (-index * 60) + 'px)';
                                        teaser.style.transform = transform;
                                        console.log('🔍 FullScreenMat1: Mobile teaser', index, 'transform:', transform);
                                    } else {
                                        const transform = 'translateX(' + (index * 30) + 'px) translateY(' + (-index * 15) + 'px)';
                                        teaser.style.transform = transform;
                                        console.log('🔍 FullScreenMat1: Desktop teaser', index, 'transform:', transform);
                                    }
                                    // Ensure all teasers are visible by giving them high z-index values
                                    teaser.style.zIndex = 99999999 + index;
                                    console.log('🔍 FullScreenMat1: Teaser', index, 'z-index:', 99999999 + index);
                                });
                            };
                            
                            const removeHoverEffects = () => {
                                console.log('🔍 FullScreenMat1: Hover LEAVE - resetting teasers');
                                const teasers = document.querySelectorAll('.urlpt-teaser-container, .dynamic-template-mini-btn, .content-unlock-mini-btn');
                                teasers.forEach((teaser, index) => {
                                    teaser.style.transform = '';
                                    teaser.style.zIndex = '99999998';
                                    console.log('🔍 FullScreenMat1: Reset teaser', index, 'transform and z-index');
                                });
                            };
                            
                            // Add hover effects to this teaser
                            miniBtnContainer.addEventListener('mouseenter', addHoverEffects);
                            miniBtnContainer.addEventListener('mouseleave', removeHoverEffects);
                            console.log('🔍 FullScreenMat1: Added hover effects to new teaser');
                            
                            // Add hover effects to all existing teasers
                            allTeasers.forEach((teaser, index) => {
                                teaser.addEventListener('mouseenter', addHoverEffects);
                                teaser.addEventListener('mouseleave', removeHoverEffects);
                                console.log('🔍 FullScreenMat1: Added hover effects to existing teaser', index);
                            });
                        } else {
                            console.log('🔍 FullScreenMat1: No existing teasers found, skipping count badge and hover effects');
                        }
                    }, 100); // 100ms delay

                    const miniBtn = document.createElement('button');
                    miniBtn.textContent = 'Show Offer';
                    miniBtn.style.cssText = isMobile ? 
                        'font-size: 1rem; font-weight: 600; padding: 0.5rem 1rem; border: none; background: transparent; color: inherit; cursor: pointer; flex: 1; text-align: left;' : 
                        'font-size: 1rem; font-weight: 600; padding: 0.5rem 1rem; border: none; background: transparent; color: inherit; cursor: pointer;';
                    
                    const divider = document.createElement('span');
                    divider.style.cssText = isMobile ? 
                        'display: none;' : 
                        'width: 1px; height: 20px; background-color: rgba(255,255,255,0.3);';

                    const permanentCloseBtn = document.createElement('button');
                    permanentCloseBtn.innerHTML = '×';
                    permanentCloseBtn.style.cssText = isMobile ? 
                        'font-size: 1.5rem; font-weight: bold; padding: 0 0.75rem; border: none; background: transparent; color: inherit; cursor: pointer; display: flex; align-items: center;' : 
                        'font-size: 1.5rem; font-weight: bold; padding: 0 0.75rem; height: 100%; border: none; background: transparent; color: inherit; cursor: pointer; display: flex; align-items: center;';
                    permanentCloseBtn.title = 'Permanently close';
                    
                    miniBtn.onclick = () => {
                        // Clear teaser state when user clicks "Show Offer"
                        localStorage.removeItem('{{CAMPAIGN_ID}}_teaser');
                        main();
                        miniBtnContainer.remove();
                    };
                    
                    permanentCloseBtn.onclick = async (e) => {
                        e.stopPropagation();
                        
                        // Track permanent close event
                        const payload = {
                            campaignId: '{{CAMPAIGN_ID}}',
                            buttonValue: '✕',
                            visitorId, 
                            visitId
                        };
                        
                        await postData('increase-counter', payload);
                        // Clear teaser state when permanently closing
                        localStorage.removeItem('{{CAMPAIGN_ID}}_teaser');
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
                    localStorage.setItem('{{CAMPAIGN_ID}}', 'true');
                    const overlay = document.querySelector('[data-content-unlock="true"]');
                    if (overlay) overlay.remove();
                    document.body.style.overflow = '';
                    popUpShown = false;
                }
                
                ${trigger}
            })();
        `;

        return scriptData;
    };

    return (
        <div className="flex flex-col md:flex-row w-full min-h-screen bg-gray-100">
            {/* Preview Area */}
            <div className="w-full md:w-1/2 p-4 flex items-center justify-center bg-gray-200">
                <div className="relative bg-gray-800 rounded-lg shadow-lg p-12 w-full max-w-lg text-center">
                    <div className="absolute inset-0 bg-gradient-to-br from-cyan-500 to-pink-500 opacity-20 rounded-lg pointer-events-none"></div>

                    <div
                        className={`w-full ${styles.heading.fontSize} ${styles.heading.fontFamily} mb-6 leading-tight whitespace-pre-wrap cursor-pointer ${selectedElement === 'heading' ? 'ring-2 ring-cyan-500' : ''}`}
                        style={{ color: styles.heading.color, pointerEvents: 'auto', position: 'relative', zIndex: 10 }}
                        onClick={handleSelect('heading')}
                    >
                        {content.heading}
                    </div>

                    <div
                        className={`w-full ${styles.subheading.fontSize} ${styles.subheading.fontFamily} mb-8 cursor-pointer ${selectedElement === 'subheading' ? 'ring-2 ring-cyan-500' : ''}`}
                        style={{ color: styles.subheading.color, pointerEvents: 'auto', position: 'relative', zIndex: 10 }}
                        onClick={handleSelect('subheading')}
                    >
                        {content.subheading}
                    </div>

                    <input
                        type="email"
                        placeholder="Enter your email"
                        className="w-full p-3 mb-6 border border-cyan-500 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        disabled
                    />

                    <button
                        className={`w-full bg-gradient-to-r from-cyan-500 to-pink-500 ${styles.buttonText.fontSize} ${styles.buttonText.fontFamily} py-4 px-8 rounded-full mb-6 hover:from-cyan-600 hover:to-pink-600 transition cursor-pointer ${selectedElement === 'buttonText' ? 'ring-2 ring-cyan-500' : ''}`}
                        style={{ color: styles.buttonText.color, pointerEvents: 'auto', position: 'relative', zIndex: 10 }}
                        onClick={handleSelect('buttonText')}
                    >
                        {content.buttonText}
                    </button>

                    <div
                        className={`w-full ${styles.linkText.fontSize} ${styles.linkText.fontFamily} cursor-pointer hover:underline ${selectedElement === 'linkText' ? 'ring-2 ring-cyan-500' : ''}`}
                        style={{ color: styles.linkText.color, pointerEvents: 'auto', position: 'relative', zIndex: 10 }}
                        onClick={handleSelect('linkText')}
                    >
                        {content.linkText}
                    </div>
                </div>
            </div>

            {/* Editor Area */}
            <div className="w-full md:w-1/2 p-4 bg-white overflow-y-auto">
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

export default ContentUnlock;