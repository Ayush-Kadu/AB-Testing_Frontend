import { useImperativeHandle, forwardRef, useState, useEffect } from 'react';
import EditorPanel from '../../EditorPanel';
import { getTrigger } from '../../../CampaignUtils/triggers';
import WireFrame from '../../WireFrame';

const baseURL = 'https://urlptapi.technians.in';

type OfferProps = {
    currentTemplate: any;
};

const NewProducts = forwardRef<any, OfferProps>(({ currentTemplate }, contentRef) => {
    const [selectedElement, setSelectedElement] = useState<any>(null);
    const [content, setContent] = useState({
        welcomeText: "WELCOME BACK USER",
        heading: "Have you seen our new products?",
        subheading: "Grab one now. We only have few of items in stock.",
        buttonText: "Show me now",
    });

    const [styles, setStyles] = useState<any>({
        welcomeText: {
            color: "#1AB6CF",
            fontSize: "text-base",
            fontFamily: "font-semibold",
        },
        heading: {
            color: "#000000",
            fontSize: "text-2xl",
            fontFamily: "font-extrabold",
            fontWeight: 800
        },
        subheading: {
            color: "#000000",
            fontSize: "text-sm",
            fontFamily: "font-normal",
            fontWeight: 300
        },
        buttonText: {
            color: "#FFFFFF",
            fontSize: "text-base",
            fontFamily: "font-semibold",
            buttonColor: "#1AB6CF"
        },
    });

    const fontSizeOptions = [
        { label: "Extra Small", value: "text-xs" },
        { label: "Small", value: "text-sm" },
        { label: "Base", value: "text-base" },
        { label: "Large", value: "text-lg" },
        { label: "Extra Large", value: "text-xl" },
        { label: "2XL", value: "text-2xl" },
        { label: "3XL", value: "text-3xl" },
        { label: "4XL", value: "text-4xl" },
    ];

    const fontFamilyOptions = [
        { label: "Normal", value: "font-normal" },
        { label: "Medium", value: "font-medium" },
        { label: "Semi Bold", value: "font-semibold" },
        { label: "Bold", value: "font-bold" },
        { label: "Extra Bold", value: "font-extrabold" },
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
        getData: () => ({ content, styles, popUpContent: getScript() }),
    }));

    const handleSelect = (element: any) => {
        setSelectedElement(element);
    };

    const handleContentChange = (element: any, value: any) => {
        setContent((prev) => ({
            ...prev,
            [element]: value,
        }));
    };

    const handleStyleChange = (element: any, styleType: any, value: any) => {
        setStyles((prev: any) => ({
            ...prev,
            [element]: {
                ...prev[element],
                [styleType]: value,
            },
        }));
    };

    const getScript = () => {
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
                
                async function postData(body) {
                    fetch('${baseURL}/api/campaign/increase-counter', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(body)
                    })
                    .then(response => response.json())
                    .then(data => console.log(data))
                    .catch(error => console.error('Error:', error));
                }

                function createMiniButton() {
                    const miniBtnContainer = document.createElement('div');
                    miniBtnContainer.style.cssText = \`
                        position: fixed;
                        bottom: 20px;
                        left: 20px;
                        display: flex;
                        align-items: center;
                        background-color: ${styles.buttonText.buttonColor};
                        color: ${styles.buttonText.color};
                        border-radius: 0.5rem;
                        overflow: hidden;
                        box-shadow: 0 2px 5px rgba(0,0,0,0.2);
                        z-index: 99999998;
                        transition: all 0.3s ease;
                    \`;

                    // Check for other teasers and add count badge - with better debugging and timing
                    console.log('🔍 NewProdcuts: Checking for existing teasers...');
                    
                    // Add a small delay to ensure DOM is updated
                    setTimeout(() => {
                        // Use a more specific selector to find only teaser containers
                        const allTeasers = document.querySelectorAll('.urlpt-teaser-container, .dynamic-template-mini-btn, .content-unlock-mini-btn');
                        console.log('🔍 NewProdcuts: Found', allTeasers.length, 'existing teaser containers');
                        
                        // Log details of found elements
                        allTeasers.forEach((teaser, index) => {
                            console.log('🔍 NewProdcuts: Teaser', index, 'style:', teaser.style.cssText.substring(0, 100));
                        });
                        
                        if (allTeasers.length > 0) {
                            console.log('🔍 NewProdcuts: Adding count badge and hover effects');
                            
                            // Check if a count badge already exists
                            let existingCountBadge = document.querySelector('.teaser-count-badge');
                            if (!existingCountBadge) {
                                // Create count badge only if one doesn't exist
                                const countBadge = document.createElement('div');
                                countBadge.className = 'teaser-count-badge';
                                countBadge.style.cssText = 'position: absolute; top: -8px; right: -8px; background: #FF6B6B; color: white; border-radius: 50%; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; z-index: 99999999; box-shadow: 0 2px 4px rgba(0,0,0,0.3);';
                                countBadge.textContent = allTeasers.length + 1;
                                miniBtnContainer.appendChild(countBadge);
                                console.log('🔍 NewProdcuts: Created new count badge with number:', allTeasers.length + 1);
                            } else {
                                // Update existing count badge
                                existingCountBadge.textContent = allTeasers.length + 1;
                                console.log('🔍 NewProdcuts: Updated existing count badge to:', allTeasers.length + 1);
                            }
                            
                            // Add hover effect to spread teasers
                            const addHoverEffects = () => {
                                console.log('🔍 NewProdcuts: Hover ENTER - spreading teasers');
                                const teasers = document.querySelectorAll('.urlpt-teaser-container, .dynamic-template-mini-btn, .content-unlock-mini-btn');
                                console.log('🔍 NewProdcuts: Found', teasers.length, 'teasers to spread');
                                teasers.forEach((teaser, index) => {
                                    const isMobile = window.innerWidth < 600;
                                    if (isMobile) {
                                        const transform = 'translateY(' + (-index * 60) + 'px)';
                                        teaser.style.transform = transform;
                                        console.log('🔍 NewProdcuts: Mobile teaser', index, 'transform:', transform);
                                    } else {
                                        const transform = 'translateX(' + (index * 30) + 'px) translateY(' + (-index * 15) + 'px)';
                                        teaser.style.transform = transform;
                                        console.log('🔍 NewProdcuts: Desktop teaser', index, 'transform:', transform);
                                    }
                                    // Ensure all teasers are visible by giving them high z-index values
                                    teaser.style.zIndex = 99999999 + index;
                                    console.log('🔍 NewProdcuts: Teaser', index, 'z-index:', 99999999 + index);
                                });
                            };
                            
                            const removeHoverEffects = () => {
                                console.log('🔍 NewProdcuts: Hover LEAVE - resetting teasers');
                                const teasers = document.querySelectorAll('.urlpt-teaser-container, .dynamic-template-mini-btn, .content-unlock-mini-btn');
                                teasers.forEach((teaser, index) => {
                                    teaser.style.transform = '';
                                    teaser.style.zIndex = '99999998';
                                    console.log('🔍 NewProdcuts: Reset teaser', index, 'transform and z-index');
                                });
                            };
                            
                            // Add hover effects to this teaser
                            miniBtnContainer.addEventListener('mouseenter', addHoverEffects);
                            miniBtnContainer.addEventListener('mouseleave', removeHoverEffects);
                            console.log('🔍 NewProdcuts: Added hover effects to new teaser');
                            
                            // Add hover effects to all existing teasers
                            allTeasers.forEach((teaser, index) => {
                                teaser.addEventListener('mouseenter', addHoverEffects);
                                teaser.addEventListener('mouseleave', removeHoverEffects);
                                console.log('🔍 NewProdcuts: Added hover effects to existing teaser', index);
                            });
                        } else {
                            console.log('🔍 NewProdcuts: No existing teasers found, skipping count badge and hover effects');
                        }
                    }, 100); // 100ms delay
                    
                    const miniBtn = document.createElement('button');
                    miniBtn.textContent = 'Show new products';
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
                    localStorage.setItem('${currentTemplate._id}', 'true');
                    const overlay = document.querySelector('div[data-popup="true"]');
                    if (overlay) overlay.remove();
                    document.body.style.overflow = '';
                }
                
                function main() {
                    if (popUpShown || completelyClosed) return;
                    popUpShown = true;
                    
                    // Track popup appearance
                    fetch('${baseURL}/api/campaign/increase-appear', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            "campaignId": '${currentTemplate._id}',
                            visitorId, 
                            visitId
                        })
                    })
                    .then(response => response.json())
                    .then(data => console.log(data))
                    .catch(error => console.error('Error:', error));

                    document.body.style.overflow = 'hidden';
                    const overlay = document.createElement('div');
                    overlay.setAttribute('data-popup', 'true');
                    overlay.style.cssText = \`
                        position: fixed;
                        top: 0;
                        left:0;
                        width: 100vw;
                        height: 100vh;
                        background-color: rgba(0, 0, 0, 0.5);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        z-index: 99999999;
                    \`;

                    const container = document.createElement('div');
                    container.style.cssText = \`
                        display: flex;
                        border-radius: 1rem;
                        width: 90%;
                        max-width: 600px;
                        overflow: hidden;
                        box-shadow: 0 0 20px rgba(0, 0, 0, 0.3);
                        position: relative;
                    \`;

                    const leftSection = document.createElement('div');
                    leftSection.style.cssText = \`
                        width: 50%;
                        padding: 2rem;
                        background-color: #FFFFFF;
                        display: flex;
                        flex-direction: column;
                        justify-content: space-between;
                    \`;

                    const welcomeText = document.createElement('div');
                    welcomeText.style.cssText = \`
                        color: ${styles.welcomeText.color};
                        font-size: ${styles.welcomeText.fontSize === 'text-xs' ? '0.75rem' : 
                                      styles.welcomeText.fontSize === 'text-sm' ? '0.875rem' : 
                                      styles.welcomeText.fontSize === 'text-base' ? '1rem' : 
                                      styles.welcomeText.fontSize === 'text-lg' ? '1.125rem' : 
                                      styles.welcomeText.fontSize === 'text-xl' ? '1.25rem' : 
                                      styles.welcomeText.fontSize === 'text-2xl' ? '1.5rem' : 
                                      styles.welcomeText.fontSize === 'text-3xl' ? '1.875rem' : 
                                      styles.welcomeText.fontSize === 'text-4xl' ? '2.25rem' : '1rem'};
                        font-weight: ${styles.welcomeText.fontFamily === 'font-normal' ? '400' : 
                                      styles.welcomeText.fontFamily === 'font-medium' ? '500' : 
                                      styles.welcomeText.fontFamily === 'font-semibold' ? '600' : 
                                      styles.welcomeText.fontFamily === 'font-bold' ? '700' : 
                                      styles.welcomeText.fontFamily === 'font-extrabold' ? '800' : '600'};
                        text-transform: uppercase;
                    \`;
                    welcomeText.textContent = '${content.welcomeText.replace(/'/g, "\\'").replace(/"/g, '\\"')}';

                    const headline = document.createElement('div');
                    headline.style.cssText = \`
                        color: ${styles.heading.color};
                        font-size: ${styles.heading.fontSize === 'text-xs' ? '0.75rem' : 
                                      styles.heading.fontSize === 'text-sm' ? '0.875rem' : 
                                      styles.heading.fontSize === 'text-base' ? '1rem' : 
                                      styles.heading.fontSize === 'text-lg' ? '1.125rem' : 
                                      styles.heading.fontSize === 'text-xl' ? '1.25rem' : 
                                      styles.heading.fontSize === 'text-2xl' ? '1.5rem' : 
                                      styles.heading.fontSize === 'text-3xl' ? '1.875rem' : 
                                      styles.heading.fontSize === 'text-4xl' ? '2.25rem' : '1.875rem'};
                        font-weight: ${styles.heading.fontFamily === 'font-normal' ? '400' : 
                                      styles.heading.fontFamily === 'font-medium' ? '500' : 
                                      styles.heading.fontFamily === 'font-semibold' ? '600' : 
                                      styles.heading.fontFamily === 'font-bold' ? '700' : 
                                      styles.heading.fontFamily === 'font-extrabold' ? '800' : styles.heading.fontWeight || '700'};
                        margin-top: 0.5rem;
                    \`;
                    headline.textContent = '${content.heading.replace(/'/g, "\\'").replace(/"/g, '\\"')}';

                    const subtext = document.createElement('div');
                    subtext.style.cssText = \`
                        color: ${styles.subheading.color};
                        font-size: ${styles.subheading.fontSize === 'text-xs' ? '0.75rem' : 
                                      styles.subheading.fontSize === 'text-sm' ? '0.875rem' : 
                                      styles.subheading.fontSize === 'text-base' ? '1rem' : 
                                      styles.subheading.fontSize === 'text-lg' ? '1.125rem' : 
                                      styles.subheading.fontSize === 'text-xl' ? '1.25rem' : 
                                      styles.subheading.fontSize === 'text-2xl' ? '1.5rem' : 
                                      styles.subheading.fontSize === 'text-3xl' ? '1.875rem' : 
                                      styles.subheading.fontSize === 'text-4xl' ? '2.25rem' : '1rem'};
                        font-weight: ${styles.subheading.fontFamily === 'font-normal' ? '400' : 
                                      styles.subheading.fontFamily === 'font-medium' ? '500' : 
                                      styles.subheading.fontFamily === 'font-semibold' ? '600' : 
                                      styles.subheading.fontFamily === 'font-bold' ? '700' : 
                                      styles.subheading.fontFamily === 'font-extrabold' ? '800' : styles.subheading.fontWeight || '300'};
                        margin-top: 1rem;
                        border-top: 1px dashed #E5E7EB;
                        padding-top: 1rem;
                    \`;
                    subtext.textContent = '${content.subheading.replace(/'/g, "\\'").replace(/"/g, '\\"')}';

                    const ctaBtn = document.createElement('button');
                    ctaBtn.textContent = '${content.buttonText.replace(/'/g, "\\'").replace(/"/g, '\\"')}';
                    ctaBtn.style.cssText = \`
                        background-color: ${styles.buttonText.buttonColor};
                        color: ${styles.buttonText.color};
                        font-size: ${styles.buttonText.fontSize === 'text-xs' ? '0.75rem' : 
                                      styles.buttonText.fontSize === 'text-sm' ? '0.875rem' : 
                                      styles.buttonText.fontSize === 'text-base' ? '1rem' : 
                                      styles.buttonText.fontSize === 'text-lg' ? '1.125rem' : 
                                      styles.buttonText.fontSize === 'text-xl' ? '1.25rem' : 
                                      styles.buttonText.fontSize === 'text-2xl' ? '1.5rem' : 
                                      styles.buttonText.fontSize === 'text-3xl' ? '1.875rem' : 
                                      styles.buttonText.fontSize === 'text-4xl' ? '2.25rem' : '1rem'};
                        font-weight: ${styles.buttonText.fontFamily === 'font-normal' ? '400' : 
                                      styles.buttonText.fontFamily === 'font-medium' ? '500' : 
                                      styles.buttonText.fontFamily === 'font-semibold' ? '600' : 
                                      styles.buttonText.fontFamily === 'font-bold' ? '700' : 
                                      styles.buttonText.fontFamily === 'font-extrabold' ? '800' : '600'};
                        padding: 0.5rem 1rem;
                        border-radius: 0.5rem;
                        border: none;
                        cursor: pointer;
                        margin-top: 1.5rem;
                    \`;

                    const rightSection = document.createElement('div');
                    rightSection.style.cssText = \`
                        width: 50%;
                        background-image: url("https://urlpt-assets.s3.ap-south-1.amazonaws.com/template-assets/new_products.jpg");
                        background-repeat: no-repeat;
                        background-size: cover;
                        background-position: center;
                    \`;

                    const closeBtn = document.createElement('div');
                    closeBtn.innerHTML = '×';
                    closeBtn.style.cssText = \`
                        position: absolute;
                        top: 0.75rem;
                        right: 0.75rem;
                        font-size: 1.5rem;
                        cursor: pointer;
                        color: #6B7280;
                        z-index: 10;
                    \`;

                    closeBtn.onclick = async () => {
                        const payload = {
                            campaignId: '${currentTemplate._id}',
                            buttonValue: '✕',
                            visitorId, 
                            visitId
                        };
                        
                        await postData(payload);
                        document.body.style.overflow = '';
                        overlay.remove();
                        popUpShown = false;
                        createMiniButton();
                    };

                    ctaBtn.addEventListener('click', async() => {
                        const payload = {
                            campaignId: '${currentTemplate._id}',
                            buttonValue: ctaBtn.textContent,
                            visitorId, 
                            visitId
                        };
                        
                        await postData(payload);
                        document.body.style.overflow = '';
                        overlay.remove();
                        popUpShown = false;
                    });

                    leftSection.appendChild(welcomeText);
                    leftSection.appendChild(headline);
                    leftSection.appendChild(subtext);
                    leftSection.appendChild(ctaBtn);
                    container.appendChild(leftSection);
                    container.appendChild(rightSection);
                    container.appendChild(closeBtn);
                    overlay.appendChild(container);
                    document.body.appendChild(overlay);
                }

                if (document.readyState === 'loading') {
                    document.addEventListener('DOMContentLoaded', function () {
                        ${trigger}
                    });
                } else {
                    ${trigger}
                }
            })();
        `;
        return scriptData;
    };

    return (
        <div className="flex flex-col md:flex-row w-full">
            <WireFrame>
                <div className="relative max-w-2xl rounded-lg shadow-lg overflow-hidden">
                    {/* Close Button */}
                    <button
                        className="absolute top-2 right-2 text-gray-600 bg-white rounded-full p-1 shadow-md cursor-pointer opacity-50"
                        aria-label="Close"
                    >
                        &#x2715;
                    </button>

                    <div className="flex">
                        <div className="w-1/2 p-6 bg-white flex flex-col justify-between">
                            <div>
                                <div
                                    className={`text-teal-500 uppercase ${styles.welcomeText.fontSize} ${styles.welcomeText.fontFamily} cursor-pointer ${selectedElement === 'welcomeText' ? 'ring-2 ring-blue-500' : ''
                                        }`}
                                    style={{
                                        color: styles.welcomeText.color,
                                        fontFamily: 'Poppins, sans-serif',
                                    }}
                                    onClick={() => handleSelect('welcomeText')}
                                >
                                    {content.welcomeText}
                                </div>
                                <div
                                    className={`${styles.heading.fontSize} ${styles.heading.fontFamily} mt-2 cursor-pointer ${selectedElement === 'heading' ? 'ring-2 ring-blue-500' : ''
                                        }`}
                                    style={{
                                        color: styles.heading.color,
                                        fontFamily: 'Poppins, sans-serif',
                                        fontWeight: styles.heading.fontWeight,
                                    }}
                                    onClick={() => handleSelect('heading')}
                                >
                                    {content.heading}
                                </div>
                                <div
                                    className={`${styles.subheading.fontSize} ${styles.subheading.fontFamily} mt-4 border-t border-dashed pt-4 cursor-pointer ${selectedElement === 'subheading' ? 'ring-2 ring-blue-500' : ''
                                        }`}
                                    style={{
                                        color: styles.subheading.color,
                                        fontFamily: 'Poppins, sans-serif',
                                        fontWeight: 300,
                                    }}
                                    onClick={() => handleSelect('subheading')}
                                >
                                    {content.subheading}
                                </div>
                            </div>
                            <button
                                className={`bg-teal-500 ${styles.buttonText.fontSize} ${styles.buttonText.fontFamily} py-2 px-4 rounded-lg mt-6 hover:bg-teal-600 transition cursor-pointer ${selectedElement === 'buttonText' ? 'ring-2 ring-blue-500' : ''
                                    }`}
                                style={{
                                    color: styles.buttonText.color,
                                    backgroundColor: '#1AB6CF',
                                    fontFamily: 'Poppins, sans-serif',
                                    fontWeight: 600,
                                }}
                                onClick={() => handleSelect('buttonText')}
                            >
                                {content.buttonText}
                            </button>
                        </div>
                        <div className="w-1/2">
                            <img
                                src="https://urlpt-assets.s3.ap-south-1.amazonaws.com/template-assets/new_products.jpg"
                                alt="Products"
                                className="w-full h-full object-cover"
                            />
                        </div>
                    </div>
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

export default NewProducts;