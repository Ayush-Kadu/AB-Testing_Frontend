import { useImperativeHandle, forwardRef, useState, useEffect } from 'react';
import EditorPanel from '../../EditorPanel';
import { getTrigger } from '../../../CampaignUtils/triggers';
import WireFrame from '../../WireFrame';

type NewsletterBarProps = {
    currentTemplate: any; // Replace `any` with the proper type
};

const NewsletterBar = forwardRef<any, NewsletterBarProps>(({ currentTemplate }, contentRef) => {
    const [selectedElement, setSelectedElement] = useState<any>(null);
    const [content, setContent] = useState<any>({
        heading: "Join Our Newsletter!",
        subheading: "", // Not used in UI, kept for compatibility
        buttonText: "Subscribe",
        linkText: "No thanks"
    });

    const [styles, setStyles] = useState<any>({
        heading: {
            color: "#1F2937",
            fontSize: "text-base",
            fontFamily: "font-semibold"
        },
        subheading: {
            color: "#4B5563",
            fontSize: "text-sm",
            fontFamily: "font-normal"
        },
        buttonText: {
            color: "#FFFFFF",
            fontSize: "text-sm",
            fontFamily: "font-semibold"
        },
        linkText: {
            color: "#6B7280",
            fontSize: "text-sm",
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
                
                console.log('🔧 Floating Bar (Template Builder): Script initialized');
                console.log('🔧 Floating Bar (Template Builder): visitorId =', visitorId);
                console.log('🔧 Floating Bar (Template Builder): visitId =', visitId);
                
                async function postData(endpoint, body) {
                    try {
                        console.log('📡 API Call:', endpoint, body);
                        const response = await fetch('http://localhost:5008/api/campaign/' + endpoint, {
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
                    console.log('🚀 Floating Bar (Template Builder): main() called');
                    
                    // Check if popup was permanently closed
                    if (localStorage.getItem('{{CAMPAIGN_ID}}') === 'true') {
                        console.log('⚠️ Floating Bar (Template Builder): Popup permanently closed, returning');
                        return;
                    }
                    
                    // Check if campaign is in teaser state
                    if (localStorage.getItem('{{CAMPAIGN_ID}}_teaser') === 'true') {
                        console.log('⚠️ Floating Bar (Template Builder): Campaign in teaser state, showing teaser');
                        createMiniButton();
                        return;
                    }
                    
                    if (popUpShown) {
                        console.log('⚠️ Floating Bar (Template Builder): Popup already shown, returning');
                        return;
                    }
                    console.log('✅ Floating Bar (Template Builder): Setting popUpShown = true');
                    popUpShown = true;
                    
                    // Track popup appearance only once per session
                    if (!sessionShown) {
                        console.log('📊 Floating Bar (Template Builder): Tracking appearance');
                        postData('increase-appear', {
                            campaignId: '{{CAMPAIGN_ID}}',
                            visitorId, 
                            visitId
                        });
                        sessionShown = true;
                        console.log('✅ Floating Bar (Template Builder): Appearance tracked successfully');
                    }
                    
                    document.body.style.overflow = 'auto';
                    const bar = document.createElement('div');
                    bar.setAttribute('data-newsletter-bar', 'true');
                    bar.style.position = 'fixed';
                    bar.style.bottom = '20px';
                    bar.style.left = '50%';
                    bar.style.transform = 'translateX(-50%)';
                    bar.style.width = '90%';
                    bar.style.maxWidth = '600px';
                    bar.style.backgroundColor = '#FFFFFF';
                    bar.style.padding = '0.75rem';
                    bar.style.display = 'flex';
                    bar.style.alignItems = 'center';
                    bar.style.justifyContent = 'center';
                    bar.style.zIndex = '1000';
                    bar.style.borderRadius = '12px';
                    bar.style.boxShadow = '0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.15)';

                    // Create content container
                    const container = document.createElement('div');
                    container.style.display = 'flex';
                    container.style.alignItems = 'center';
                    container.style.maxWidth = '768px';
                    container.style.width = '100%';
                    container.style.gap = '0.75rem';
                    container.style.flexWrap = 'wrap';
                    container.style.justifyContent = 'center';

                    // Headline text
                    const headline = document.createElement('div');
                    headline.style.whiteSpace = 'pre-wrap';
                    headline.style.fontSize = '1rem';
                    headline.style.fontWeight = '600';
                    headline.style.color = '${styles.heading.color}';
                    headline.innerHTML = '${content.heading}';

                    // Email Input
                    const emailInput = document.createElement('input');
                    emailInput.type = 'email';
                    emailInput.placeholder = 'Your email';
                    emailInput.style.padding = '0.5rem';
                    emailInput.style.border = '1px solid #D1D5DB';
                    emailInput.style.borderRadius = '0.25rem';
                    emailInput.style.backgroundColor = '#F9FAFB';
                    emailInput.style.color = '#1F2937';
                    emailInput.style.fontSize = '0.875rem';
                    emailInput.style.maxWidth = '180px';
                    emailInput.style.width = '100%';

                    // CTA Button
                    const ctaBtn = document.createElement('button');
                    ctaBtn.textContent = '${content.buttonText}';
                    ctaBtn.style.backgroundColor = '#3B82F6';
                    ctaBtn.style.color = '${styles.buttonText.color}';
                    ctaBtn.style.fontSize = '0.875rem';
                    ctaBtn.style.fontWeight = '600';
                    ctaBtn.style.padding = '0.5rem 1rem';
                    ctaBtn.style.borderRadius = '0.25rem';
                    ctaBtn.style.border = 'none';
                    ctaBtn.style.cursor = 'pointer';
                    ctaBtn.style.transition = 'background-color 0.2s';

                    ctaBtn.onmouseover = () => { ctaBtn.style.backgroundColor = '#2563EB'; };
                    ctaBtn.onmouseout = () => { ctaBtn.style.backgroundColor = '#3B82F6'; };

                    // Add click tracking to CTA button
                    ctaBtn.addEventListener('click', async () => {
                        const email = emailInput.value;
                        if (!email) {
                            alert('Please enter your email address.');
                            return;
                        }
                        
                        console.log('📊 Floating Bar (Template Builder): Tracking CTA button click');
                        const trackingPayload = {
                            campaignId: '{{CAMPAIGN_ID}}',
                            buttonValue: ctaBtn.textContent,
                            visitorId, 
                            visitId
                        };
                        
                        await postData('increase-counter', trackingPayload);
                        console.log('✅ Floating Bar (Template Builder): CTA button tracked successfully');

                        // Store email submission
                        try {
                            console.log('📧 Floating Bar (Template Builder): Storing email submission -', email);
                            await fetch("http://localhost:5008/api/visitors/email-submission", {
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
                            console.log("✅ Floating Bar (Template Builder): Content unlocked for:", email);
                        } catch (error) {
                            console.error("❌ Floating Bar (Template Builder): Error storing email submission:", error);
                        }

                        // Completely close the campaign (no teaser)
                        completelyClosePopup();
                        console.log('Subscribed with:', email);
                    });

                    // "No thanks" button
                    const noThanksBtn = document.createElement('button');
                    noThanksBtn.textContent = '${content.linkText}';
                    noThanksBtn.style.backgroundColor = 'transparent';
                    noThanksBtn.style.color = '${styles.linkText.color}';
                    noThanksBtn.style.fontSize = '0.875rem';
                    noThanksBtn.style.fontWeight = '400';
                    noThanksBtn.style.padding = '0.5rem 1rem';
                    noThanksBtn.style.border = 'none';
                    noThanksBtn.style.cursor = 'pointer';
                    noThanksBtn.style.textDecoration = 'underline';
                    
                    // Add click tracking to "No thanks" button
                    noThanksBtn.addEventListener('click', async () => {
                        console.log('📊 Floating Bar (Template Builder): Tracking "No thanks" button click');
                        const trackingPayload = {
                            campaignId: '{{CAMPAIGN_ID}}',
                            buttonValue: noThanksBtn.textContent,
                            visitorId, 
                            visitId
                        };
                        
                        await postData('increase-counter', trackingPayload);
                        console.log('✅ Floating Bar (Template Builder): "No thanks" button tracked successfully');
                        
                        // Completely close the campaign (no teaser)
                        completelyClosePopup();
                    });

                    // X Close button
                    const closeBtn = document.createElement('button');
                    closeBtn.innerHTML = '×';
                    closeBtn.style.backgroundColor = 'transparent';
                    closeBtn.style.color = '#6B7280';
                    closeBtn.style.fontSize = '1.25rem';
                    closeBtn.style.fontWeight = 'bold';
                    closeBtn.style.padding = '0.5rem';
                    closeBtn.style.border = 'none';
                    closeBtn.style.cursor = 'pointer';
                    closeBtn.style.marginLeft = '0.5rem';

                    // Add click tracking to X close button
                    closeBtn.addEventListener('click', async () => {
                        console.log('📊 Floating Bar (Template Builder): Tracking X close button click');
                        const trackingPayload = {
                            campaignId: '{{CAMPAIGN_ID}}',
                            buttonValue: '✕',
                            visitorId, 
                            visitId
                        };
                        
                        await postData('increase-counter', trackingPayload);
                        console.log('✅ Floating Bar (Template Builder): X close button tracked successfully');
                        
                        // Check if teaser is enabled
                        if ({{SHOW_TEASER}}) {
                            // Store teaser state in localStorage
                            localStorage.setItem('{{CAMPAIGN_ID}}_teaser', 'true');
                            // Create teaser instead of completely closing
                            popUpShown = false; // Reset so teaser can reopen
                            createMiniButton();
                            bar.remove();
                        } else {
                            // Completely close the popup
                            completelyClosePopup();
                        }
                    });

                    // Assemble newsletter bar
                    container.appendChild(headline);
                    container.appendChild(emailInput);
                    container.appendChild(ctaBtn);
                    container.appendChild(noThanksBtn);
                    container.appendChild(closeBtn);
                    bar.appendChild(container);
                    document.body.appendChild(bar);
                }

                function createMiniButton() {
                    if (document.querySelector('.floating-bar-mini-btn')) return;
                    
                    const isMobile = window.innerWidth < 600;
                    const miniBtnContainer = document.createElement('div');
                    miniBtnContainer.className = 'floating-bar-mini-btn';
                    miniBtnContainer.style.cssText = isMobile ? 
                        'position: fixed; bottom: 0; left: 0; width: 100%; display: flex; justify-content: space-between; align-items: center; background-color: #6B21A8; color: #FFFFFF; box-shadow: 0 -2px 5px rgba(0,0,0,0.2); z-index: 99999998; padding: 0.75rem 1rem;' : 
                        'position: fixed; bottom: 20px; left: 20px; display: flex; align-items: center; background-color: #6B21A8; color: #FFFFFF; border-radius: 0.5rem; overflow: hidden; box-shadow: 0 2px 5px rgba(0,0,0,0.2); z-index: 99999998; transition: all 0.3s ease;';

                    // Check for other teasers and add count badge - with better debugging and timing
                    console.log('🔍 FloatingBar: Checking for existing teasers...');
                    
                    // Add a small delay to ensure DOM is updated
                    setTimeout(() => {
                        // Use a more specific selector to find only teaser containers
                        const allTeasers = document.querySelectorAll('.urlpt-teaser-container, .dynamic-template-mini-btn, .content-unlock-mini-btn');
                        console.log('🔍 FloatingBar: Found', allTeasers.length, 'existing teaser containers');
                        
                        // Log details of found elements
                        allTeasers.forEach((teaser, index) => {
                            console.log('🔍 FloatingBar: Teaser', index, 'style:', teaser.style.cssText.substring(0, 100));
                        });
                        
                        if (allTeasers.length > 0) {
                            console.log('🔍 FloatingBar: Adding count badge and hover effects');
                            
                            // Check if a count badge already exists
                            let existingCountBadge = document.querySelector('.teaser-count-badge');
                            if (!existingCountBadge) {
                                // Create count badge only if one doesn't exist
                                const countBadge = document.createElement('div');
                                countBadge.className = 'teaser-count-badge';
                                countBadge.style.cssText = 'position: absolute; top: -8px; right: -8px; background: #FF6B6B; color: white; border-radius: 50%; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; z-index: 99999999; box-shadow: 0 2px 4px rgba(0,0,0,0.3);';
                                countBadge.textContent = allTeasers.length + 1;
                                miniBtnContainer.appendChild(countBadge);
                                console.log('🔍 FloatingBar: Created new count badge with number:', allTeasers.length + 1);
                            } else {
                                // Update existing count badge
                                existingCountBadge.textContent = allTeasers.length + 1;
                                console.log('🔍 FloatingBar: Updated existing count badge to:', allTeasers.length + 1);
                            }
                            
                            // Add hover effect to spread teasers
                            const addHoverEffects = () => {
                                console.log('🔍 FloatingBar: Hover ENTER - spreading teasers');
                                const teasers = document.querySelectorAll('.urlpt-teaser-container, .dynamic-template-mini-btn, .content-unlock-mini-btn');
                                console.log('🔍 FloatingBar: Found', teasers.length, 'teasers to spread');
                                teasers.forEach((teaser, index) => {
                                    if (isMobile) {
                                        const transform = 'translateY(' + (-index * 60) + 'px)';
                                        teaser.style.transform = transform;
                                        console.log('🔍 FloatingBar: Mobile teaser', index, 'transform:', transform);
                                    } else {
                                        const transform = 'translateX(' + (index * 30) + 'px) translateY(' + (-index * 15) + 'px)';
                                        teaser.style.transform = transform;
                                        console.log('🔍 FloatingBar: Desktop teaser', index, 'transform:', transform);
                                    }
                                    // Ensure all teasers are visible by giving them high z-index values
                                    teaser.style.zIndex = 99999999 + index;
                                    console.log('🔍 FloatingBar: Teaser', index, 'z-index:', 99999999 + index);
                                });
                            };
                            
                            const removeHoverEffects = () => {
                                console.log('🔍 FloatingBar: Hover LEAVE - resetting teasers');
                                const teasers = document.querySelectorAll('.urlpt-teaser-container, .dynamic-template-mini-btn, .content-unlock-mini-btn');
                                teasers.forEach((teaser, index) => {
                                    teaser.style.transform = '';
                                    teaser.style.zIndex = '99999998';
                                    console.log('🔍 FloatingBar: Reset teaser', index, 'transform and z-index');
                                });
                            };
                            
                            // Add hover effects to this teaser
                            miniBtnContainer.addEventListener('mouseenter', addHoverEffects);
                            miniBtnContainer.addEventListener('mouseleave', removeHoverEffects);
                            console.log('🔍 FloatingBar: Added hover effects to new teaser');
                            
                            // Add hover effects to all existing teasers
                            allTeasers.forEach((teaser, index) => {
                                teaser.addEventListener('mouseenter', addHoverEffects);
                                teaser.addEventListener('mouseleave', removeHoverEffects);
                                console.log('🔍 FloatingBar: Added hover effects to existing teaser', index);
                            });
                        } else {
                            console.log('🔍 FloatingBar: No existing teasers found, skipping count badge and hover effects');
                        }
                    }, 100); // 100ms delay

                    const miniBtn = document.createElement('button');
                    miniBtn.textContent = 'Still Interested?';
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
                        // Clear teaser state when user clicks "Still Interested?"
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
                    const bar = document.querySelector('[data-newsletter-bar="true"]');
                    if (bar) bar.remove();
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
            <WireFrame>
                <div className="w-full md:w-1/2 p-4 flex items-center justify-center bg-gray-200">
                    <div className="w-full max-w-md bg-white p-3 flex items-center justify-center gap-3 shadow-lg flex-wrap">
                        <div
                            className={`flex-shrink-0 ${styles.heading.fontSize} ${styles.heading.fontFamily} whitespace-pre-wrap cursor-pointer ${selectedElement === 'heading' ? 'ring-2 ring-blue-500' : ''}`}
                            style={{ color: styles.heading.color, pointerEvents: 'auto', position: 'relative', zIndex: 10 }}
                            onClick={handleSelect('heading')}
                        >
                            {content.heading}
                        </div>

                        <input
                            type="email"
                            placeholder="Your email"
                            className="p-2 border border-gray-300 rounded bg-gray-50 text-sm max-w-[180px] w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                            disabled
                        />

                        <button
                            className={`bg-blue-500 ${styles.buttonText.fontSize} ${styles.buttonText.fontFamily} py-2 px-4 rounded hover:bg-blue-600 transition cursor-pointer ${selectedElement === 'buttonText' ? 'ring-2 ring-blue-500' : ''}`}
                            style={{ color: styles.buttonText.color, pointerEvents: 'auto', position: 'relative', zIndex: 10 }}
                            onClick={handleSelect('buttonText')}
                        >
                            {content.buttonText}
                        </button>

                        <div
                            className={`ml-2 ${styles.linkText.fontSize} ${styles.linkText.fontFamily} cursor-pointer hover:underline ${selectedElement === 'linkText' ? 'ring-2 ring-blue-500' : ''}`}
                            style={{ color: styles.linkText.color, pointerEvents: 'auto', position: 'relative', zIndex: 10 }}
                            onClick={handleSelect('linkText')}
                        >
                            {content.linkText}
                        </div>

                        <div
                            className="ml-2 text-gray-500 cursor-pointer"
                            style={{ pointerEvents: 'auto', position: 'relative', zIndex: 10 }}
                            onClick={() => console.log('Close clicked')} // Non-editable close button
                        >
                            ×
                        </div>
                    </div>
                </div>
            </WireFrame>

            {/* Editor Area */}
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

export default NewsletterBar;