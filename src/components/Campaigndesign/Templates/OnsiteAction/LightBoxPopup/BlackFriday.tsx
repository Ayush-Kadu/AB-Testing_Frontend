import { useImperativeHandle, forwardRef, useState, useEffect, ForwardedRef } from 'react';
import EditorPanel from '../../EditorPanel';
import { getTrigger } from '../../../CampaignUtils/triggers';
import WireFrame from '../../WireFrame';

const baseURL = 'https://urlptapi.technians.in';

const BlackFriday = forwardRef((props: any, contentRef: ForwardedRef<any>) => {
    const { currentTemplate } = props;
    const [selectedElement, setSelectedElement] = useState<any>(null);
    const [content, setContent] = useState<any>({
        paintHeading: "BLACK FRIDAY",
        heading: "DEALS HAVE ARRIVED",
        subheading: "SPECIAL OFFERS UP TO 50% OFF",
        buttonText: "Explore Offers",
        secondaryButtonText: "Get Your 50% Discount Now!"
    });

    const [styles, setStyles] = useState<any>({
        paintHeading: {
            color: "#FFFFFF",
            fontSize: "text-5xl",
            fontFamily: "font-extrabold"
        },
        heading: {
            color: "#FFFFFF",
            fontSize: "text-5xl",
            fontFamily: "font-extrabold"
        },
        subheading: {
            color: "#FFFFFF",
            fontSize: "text-base",
            fontFamily: "font-normal"
        },
        buttonText: {
            color: "#FFFFFF",
            fontSize: "text-base",
            fontFamily: "font-semibold"
        },
        secondaryButtonText: {
            color: "#FFFFFF",
            fontSize: "text-base",
            fontFamily: "font-semibold"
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
        { label: "4XL", value: "text-4xl" },
        { label: "5XL", value: "text-5xl" }
    ];

    const fontFamilyOptions: any = [
        { label: "Normal", value: "font-normal" },
        { label: "Medium", value: "font-medium" },
        { label: "Semi Bold", value: "font-semibold" },
        { label: "Bold", value: "font-bold" },
        { label: "Extra Bold", value: "font-extrabold" }
    ];

    useEffect(() => {
        if (currentTemplate?.hasContent) {
            if (currentTemplate?.content) {
                setContent(currentTemplate.content);
            }
            if (currentTemplate?.styles) {
                setStyles(currentTemplate?.styles);
            }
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
                    if (document.querySelector('.black-friday-mini-btn')) return;
                    
                    const miniBtnContainer = document.createElement('div');
                    miniBtnContainer.className = 'black-friday-mini-btn';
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
                        transition: all 0.3s ease;
                    \`;

                    // Check for other teasers and add count badge - with better debugging and timing
                    console.log('🔍 BlackFriday: Checking for existing teasers...');
                    
                    // Add a small delay to ensure DOM is updated
                    setTimeout(() => {
                        // Use a more specific selector to find only teaser containers
                        const allTeasers = document.querySelectorAll('.urlpt-teaser-container, .dynamic-template-mini-btn, .content-unlock-mini-btn');
                        console.log('🔍 BlackFriday: Found', allTeasers.length, 'existing teaser containers');
                        
                        // Log details of found elements
                        allTeasers.forEach((teaser, index) => {
                            console.log('🔍 BlackFriday: Teaser', index, 'style:', teaser.style.cssText.substring(0, 100));
                        });
                        
                        if (allTeasers.length > 0) {
                            console.log('🔍 BlackFriday: Adding count badge and hover effects');
                            
                            // Check if a count badge already exists
                            let existingCountBadge = document.querySelector('.teaser-count-badge');
                            if (!existingCountBadge) {
                                // Create count badge only if one doesn't exist
                                const countBadge = document.createElement('div');
                                countBadge.className = 'teaser-count-badge';
                                countBadge.style.cssText = 'position: absolute; top: -8px; right: -8px; background: #FF6B6B; color: white; border-radius: 50%; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; z-index: 99999999; box-shadow: 0 2px 4px rgba(0,0,0,0.3);';
                                countBadge.textContent = allTeasers.length + 1;
                                miniBtnContainer.appendChild(countBadge);
                                console.log('🔍 BlackFriday: Created new count badge with number:', allTeasers.length + 1);
                            } else {
                                // Update existing count badge
                                existingCountBadge.textContent = allTeasers.length + 1;
                                console.log('🔍 BlackFriday: Updated existing count badge to:', allTeasers.length + 1);
                            }
                            
                            // Add hover effect to spread teasers
                            const addHoverEffects = () => {
                                console.log('🔍 BlackFriday: Hover ENTER - spreading teasers');
                                const teasers = document.querySelectorAll('.urlpt-teaser-container, .dynamic-template-mini-btn, .content-unlock-mini-btn');
                                console.log('🔍 BlackFriday: Found', teasers.length, 'teasers to spread');
                                teasers.forEach((teaser, index) => {
                                    const isMobile = window.innerWidth < 600;
                                    if (isMobile) {
                                        const transform = 'translateY(' + (-index * 60) + 'px)';
                                        teaser.style.transform = transform;
                                        console.log('🔍 BlackFriday: Mobile teaser', index, 'transform:', transform);
                                    } else {
                                        const transform = 'translateX(' + (index * 30) + 'px) translateY(' + (-index * 15) + 'px)';
                                        teaser.style.transform = transform;
                                        console.log('🔍 BlackFriday: Desktop teaser', index, 'transform:', transform);
                                    }
                                    // Ensure all teasers are visible by giving them high z-index values
                                    teaser.style.zIndex = 99999999 + index;
                                    console.log('🔍 BlackFriday: Teaser', index, 'z-index:', 99999999 + index);
                                });
                            };
                            
                            const removeHoverEffects = () => {
                                console.log('🔍 BlackFriday: Hover LEAVE - resetting teasers');
                                const teasers = document.querySelectorAll('.urlpt-teaser-container, .dynamic-template-mini-btn, .content-unlock-mini-btn');
                                teasers.forEach((teaser, index) => {
                                    teaser.style.transform = '';
                                    teaser.style.zIndex = '99999998';
                                    console.log('🔍 BlackFriday: Reset teaser', index, 'transform and z-index');
                                });
                            };
                            
                            // Add hover effects to this teaser
                            miniBtnContainer.addEventListener('mouseenter', addHoverEffects);
                            miniBtnContainer.addEventListener('mouseleave', removeHoverEffects);
                            console.log('🔍 BlackFriday: Added hover effects to new teaser');
                            
                            // Add hover effects to all existing teasers
                            allTeasers.forEach((teaser, index) => {
                                teaser.addEventListener('mouseenter', addHoverEffects);
                                teaser.addEventListener('mouseleave', removeHoverEffects);
                                console.log('🔍 BlackFriday: Added hover effects to existing teaser', index);
                            });
                        } else {
                            console.log('🔍 BlackFriday: No existing teasers found, skipping count badge and hover effects');
                        }
                    }, 100); // 100ms delay
                    
                    const miniBtn = document.createElement('button');
                    miniBtn.textContent = 'Show Black Friday Deals';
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
                        // Clear teaser state when user clicks "Show Black Friday Deals"
                        localStorage.removeItem('{{CAMPAIGN_ID}}_teaser');
                        main();
                        miniBtnContainer.remove();
                    };
                    
                    permanentCloseBtn.onclick = (e) => {
                        e.stopPropagation();
                        // Clear teaser state when permanently closing
                        localStorage.removeItem('{{CAMPAIGN_ID}}_teaser');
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
                    localStorage.setItem('${currentTemplate._id}', 'true');
                    const overlay = document.querySelector('div[data-popup="true"]');
                    if (overlay) overlay.remove();
                    document.body.style.overflow = '';
                }
    
                function main() {
                    // Check if popup was permanently closed
                    if (localStorage.getItem('{{CAMPAIGN_ID}}') === 'true') {
                        return;
                    }
                    
                    // Check if campaign is in teaser state
                    if (localStorage.getItem('{{CAMPAIGN_ID}}_teaser') === 'true') {
                        createMiniButton();
                        return;
                    }
                    
                    if (popUpShown || completelyClosed) return;
                    popUpShown = true;
                    
                    // Track popup appearance only once per session
                    if (!sessionShown) {
                        postData('increase-appear', {
                            campaignId: '{{CAMPAIGN_ID}}',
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
                    container.style.backgroundImage = 'url("https://urlpt-assets.s3.ap-south-1.amazonaws.com/693e81f12d39ec28b2f3fc913a47acfaddb7ac70.jpg")';
                    container.style.backgroundRepeat = 'no-repeat';
                    container.style.backgroundSize = 'cover';
                    container.style.backgroundPosition = 'center';
                    container.style.borderRadius = '1rem';
                    container.style.padding = '2rem';
                    container.style.width = '90%';
                    container.style.maxWidth = '400px';
                    container.style.textAlign = 'center';
                    container.style.position = 'relative';
                    container.style.overflow = 'hidden';
                    container.style.boxShadow = '0 0 20px rgba(0, 0, 0, 0.3)';
    
                    const paintHeading = document.createElement('div');
                    paintHeading.style.whiteSpace = 'pre-wrap';
                    paintHeading.style.color = '${styles.paintHeading.color}';
                    paintHeading.style.fontSize = '2.5rem';
                    paintHeading.style.fontFamily = '${styles.paintHeading.fontFamily === 'custom-bernard' ? 'Bernard MT Condensed, sans-serif' : 'inherit'}';
                    paintHeading.style.marginBottom = '1rem';
                    paintHeading.style.marginTop = '3rem';
                    paintHeading.style.backgroundImage = 'url("https://urlpt-assets.s3.ap-south-1.amazonaws.com/template-assets/svgviewer-output.svg")';
                    paintHeading.style.backgroundRepeat = 'no-repeat';
                    paintHeading.style.backgroundSize = 'cover';
                    paintHeading.style.backgroundPosition = 'center';
                    paintHeading.innerHTML = '${content.paintHeading.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
    
                    const headline = document.createElement('div');
                    headline.style.whiteSpace = 'pre-wrap';
                    headline.style.color = '${styles.heading.color}';
                    headline.style.fontSize = '2.5rem';
                    headline.style.fontFamily = '${styles.heading.fontFamily === 'custom-bernard' ? 'Bernard MT Condensed, sans-serif' : 'inherit'}';
                    headline.style.marginBottom = '1rem';
                    headline.innerHTML = '${content.heading.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
    
                    const subtext = document.createElement('div');
                    subtext.style.color = '${styles.subheading.color}';
                    subtext.style.fontSize = '1rem';
                    subtext.style.fontFamily = 'Poppins, sans-serif';
                    subtext.style.marginBottom = '1.5rem';
                    subtext.textContent = '${content.subheading.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
    
                    const secondaryButton = document.createElement('button');
                    secondaryButton.textContent = '${content.secondaryButtonText.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                    secondaryButton.style.backgroundColor = 'transparent';
                    secondaryButton.style.color = '${styles.secondaryButtonText.color}';
                    secondaryButton.style.fontSize = '1rem';
                    secondaryButton.style.fontWeight = '600';
                    secondaryButton.style.padding = '0.75rem 1.5rem';
                    secondaryButton.style.borderRadius = '0.5rem';
                    secondaryButton.style.border = '2px solid #5CE1E6';
                    secondaryButton.style.cursor = 'pointer';
                    secondaryButton.style.width = '100%';
                    secondaryButton.style.marginBottom = '1rem';
    
                    const ctaBtn = document.createElement('button');
                    ctaBtn.textContent = '${content.buttonText.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                    ctaBtn.style.backgroundColor = '#5CE1E6';
                    ctaBtn.style.color = '${styles.buttonText.color}';
                    ctaBtn.style.fontSize = '1rem';
                    ctaBtn.style.fontWeight = '600';
                    ctaBtn.style.padding = '0.75rem 1.5rem';
                    ctaBtn.style.borderRadius = '0.5rem';
                    ctaBtn.style.border = 'none';
                    ctaBtn.style.cursor = 'pointer';
                    ctaBtn.style.width = '100%';
    
                    const closeBtn = document.createElement('div');
                    closeBtn.innerHTML = '×';
                    closeBtn.style.position = 'absolute';
                    closeBtn.style.top = '0.5rem';
                    closeBtn.style.right = '0.75rem';
                    closeBtn.style.fontSize = '1.5rem';
                    closeBtn.style.cursor = 'pointer';
                    closeBtn.style.color = '#fff';
    
                    closeBtn.onclick = async (e) => {
                        e.stopPropagation();
                        await postData('increase-counter', {
                            campaignId: '{{CAMPAIGN_ID}}',
                            buttonValue: '✕',
                            visitorId, 
                            visitId
                        });
                        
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
                    };
    
                    secondaryButton.onclick = async (e) => {
                        e.stopPropagation();
                        await postData('increase-counter', {
                            campaignId: '{{CAMPAIGN_ID}}',
                            buttonValue: secondaryButton.textContent,
                            visitorId, 
                            visitId
                        });
                        // Completely close the campaign (no teaser)
                        completelyClosePopup();
                    };
    
                    ctaBtn.onclick = async (e) => {
                        e.stopPropagation();
                        await postData('increase-counter', {
                            campaignId: '{{CAMPAIGN_ID}}',
                            buttonValue: ctaBtn.textContent,
                            visitorId, 
                            visitId
                        });
                        // Completely close the campaign (no teaser)
                        completelyClosePopup();
                    };
    
                    container.appendChild(paintHeading);
                    container.appendChild(headline);
                    container.appendChild(subtext);
                    container.appendChild(secondaryButton);
                    container.appendChild(ctaBtn);
                    container.appendChild(closeBtn);
                    overlay.appendChild(container);
                    document.body.appendChild(overlay);
                }

                function completelyClosePopup() {
                    localStorage.setItem('{{CAMPAIGN_ID}}', 'true');
                    const overlay = document.querySelector('[data-popup="true"]');
                    if (overlay) overlay.remove();
                    document.body.style.overflow = '';
                    popUpShown = false;
                }
    
                // Check if popup was permanently closed
                if (localStorage.getItem('{{CAMPAIGN_ID}}') === 'true') {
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

    return (
        <div className="flex flex-col md:flex-row w-full">
            <WireFrame>
                <div className="relative bg-black rounded-lg shadow-lg p-8 w-96 text-center overflow-hidden"
                    style={{
                        backgroundImage: `url("https://urlpt-assets.s3.ap-south-1.amazonaws.com/693e81f12d39ec28b2f3fc913a47acfaddb7ac70.jpg")`,
                        backgroundRepeat: 'no-repeat',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                    }}
                >
                    <div
                        className={`w-full ${styles.paintHeading.fontSize} ${styles.paintHeading.fontFamily} mb-2 mt-6 leading-tight whitespace-pre-wrap cursor-pointer ${selectedElement === 'paintHeading' ? 'ring-2 ring-blue-500' : ''}`}
                        style={{
                            color: styles.paintHeading.color,
                            width: '334.76px',
                            left: 'calc(50% - 334.76px/2 - 0.07px)',
                            top: '36.06%',
                            backgroundImage: `url("https://urlpt-assets.s3.ap-south-1.amazonaws.com/template-assets/svgviewer-output.svg")`,
                            backgroundRepeat: 'no-repeat',
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                        }}
                        onClick={() => handleSelect('paintHeading')}
                    >
                        {content.paintHeading}
                    </div>

                    <div
                        className={`w-full ${styles.heading.fontSize} ${styles.heading.fontFamily} mb-2 mt-6 leading-tight whitespace-pre-wrap cursor-pointer ${selectedElement === 'heading' ? 'ring-2 ring-blue-500' : ''}`}
                        style={{ color: styles.heading.color }}
                        onClick={() => handleSelect('heading')}
                    >
                        {content.heading}
                    </div>

                    <div
                        className={`w-full ${styles.subheading.fontSize} ${styles.subheading.fontFamily} mb-6 cursor-pointer ${selectedElement === 'subheading' ? 'ring-2 ring-blue-500' : ''}`}
                        style={{
                            color: styles.subheading.color,
                            fontFamily: 'Poppins, sans-serif',
                        }}
                        onClick={() => handleSelect('subheading')}
                    >
                        {content.subheading}
                    </div>

                    <button
                        className={`w-full bg-teal-400 ${styles.buttonText.fontSize} ${styles.buttonText.fontFamily} py-3 px-6 rounded-lg hover:bg-teal-500 transition cursor-pointer ${selectedElement === 'buttonText' ? 'ring-2 ring-blue-500' : ''}`}
                        style={{ color: styles.buttonText.color }}
                        onClick={() => handleSelect('buttonText')}
                    >
                        {content.buttonText}
                    </button>
                </div>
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

export default BlackFriday;