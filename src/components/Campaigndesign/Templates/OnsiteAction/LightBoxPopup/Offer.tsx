import { useImperativeHandle, forwardRef, useState, useEffect } from 'react';
import EditorPanel from '../../EditorPanel';
import { getTrigger } from '../../../CampaignUtils/triggers';
import WireFrame from '../../WireFrame';

const baseURL = ihttps://urlpt-api.onrender.comACKEND_URL;

type OfferProps = {
    currentTemplate: any;
};

const Offer = forwardRef<any, OfferProps>(({ currentTemplate }, contentRef) => {
    const [selectedElement, setSelectedElement] = useState<any>(null);
    const [content, setContent] = useState<any>({
        heading: "WAIT, WE HAVE A SPECIAL OFFER FOR YOU!",
        subheading: "Get Your 50% Discount Now!",
        buttonText: "GET MY 50% OFF NOW!",
        linkText: "No thanks, I'd prefer to pay full price"
    });

    const [styles, setStyles] = useState<any>({
        heading: {
            color: "#FFFFFF",
            fontSize: "text-3xl",
            fontFamily: "font-bold"
        },
        subheading: {
            color: "#FFFFFF",
            fontSize: "text-lg",
            fontFamily: "font-normal"
        },
        buttonText: {
            color: "#4C1D95",
            fontSize: "text-base",
            fontFamily: "font-semibold"
        },
        linkText: {
            color: "#FFFFFF",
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
                setContent(currentTemplate.content)
            }
            if (currentTemplate.styles) {
                setStyles(currentTemplate.styles)
            }
        }
    }, [])

    useImperativeHandle(contentRef, () => ({
        getData: () => ({ content, styles, popUpContent: getScript() })
    }))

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

    const getScript = () => {
        const trigger = getTrigger(currentTemplate)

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

                function main() {
                    document.body.style.overflow = 'hidden';
                    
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
                
                    // Create popup container
                    const container = document.createElement('div');
                    container.style.backgroundColor = '#6B21A8';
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
                
                    // Headline text
                    const headline = document.createElement('div');
                    headline.style.whiteSpace = 'pre-wrap';
                    headline.style.fontSize = '1.5rem';
                    headline.style.fontWeight = 'bold';
                    headline.style.marginBottom = '1rem';
                    headline.innerHTML = ${JSON.stringify(content.heading || "")};
                
                    // Subtext
                    const subtext = document.createElement('div');
                    subtext.style.fontSize = '1rem';
                    subtext.style.fontWeight = 'normal';
                    subtext.style.marginBottom = '1.5rem';
                    subtext.textContent = ${JSON.stringify(content.subheading || "")};
                
                    // CTA Button
                    const ctaBtn = document.createElement('button');
                    ctaBtn.textContent = ${JSON.stringify(content.buttonText || "")};
                    ctaBtn.style.backgroundColor = '#FACC15';
                    ctaBtn.style.color = '#4C1D95';
                    ctaBtn.style.fontSize = '1rem';
                    ctaBtn.style.fontWeight = '600';
                    ctaBtn.style.padding = '0.75rem 1.5rem';
                    ctaBtn.style.borderRadius = '9999px';
                    ctaBtn.style.marginBottom = '1rem';
                    ctaBtn.style.border = 'none';
                    ctaBtn.style.cursor = 'pointer';
                
                    // No Thanks Link
                    const noThanks = document.createElement('div');
                    noThanks.textContent = ${JSON.stringify(content.linkText || "")};
                    noThanks.style.fontSize = '0.875rem';
                    noThanks.style.fontWeight = 'normal';
                    noThanks.style.textDecoration = 'underline';
                    noThanks.style.cursor = 'pointer';
                
                    // Close Button
                    const closeBtn = document.createElement('div');
                    closeBtn.innerHTML = '&times;';
                    closeBtn.style.position = 'absolute';
                    closeBtn.style.top = '0.5rem';
                    closeBtn.style.right = '0.75rem';
                    closeBtn.style.fontSize = '1.5rem';
                    closeBtn.style.cursor = 'pointer';
                    closeBtn.style.color = '#fff';
                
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
                    });

                    noThanks.onclick = async () => {
                        const payload = {
                            campaignId: '${currentTemplate._id}',
                            buttonValue: noThanks.textContent,
                            visitorId, 
                            visitId
                        };
                        
                        await postData(payload);
                        document.body.style.overflow = '';
                        overlay.remove();
                    };
                
                    // Assemble popup
                    container.appendChild(circleTopLeft);
                    container.appendChild(circleBottomRight);
                    container.appendChild(closeBtn);
                    container.appendChild(headline);
                    container.appendChild(subtext);
                    container.appendChild(ctaBtn);
                    container.appendChild(noThanks);
                    overlay.appendChild(container);
                    document.body.appendChild(overlay);
                    popUpShown = true;
                }

                if (document.readyState === 'loading') {
                    document.addEventListener('DOMContentLoaded', function () {
                        ${trigger}
                    });
                } else {
                    ${trigger}
                }
            })();
        `
        return scriptData
    }

    return (
        <div className="flex flex-col md:flex-row w-full">
            {/* Preview Area */}
            <WireFrame>
                <div className="relative bg-purple-700 rounded-lg shadow-lg p-8 w-96 text-center overflow-hidden">
                    <div className="absolute top-0 left-0 w-32 h-32 bg-orange-400 rounded-full -translate-x-16 -translate-y-16 opacity-50"></div>
                    <div className="absolute bottom-0 right-0 w-40 h-40 bg-pink-400 rounded-bl-full translate-x-12 translate-y-12 opacity-50"></div>

                    <div
                        className={`w-full ${styles.heading.fontSize} ${styles.heading.fontFamily} mb-4 leading-tight whitespace-pre-wrap cursor-pointer ${selectedElement === 'heading' ? 'ring-2 ring-blue-500' : ''}`}
                        style={{ color: styles.heading.color }}
                        onClick={() => handleSelect('heading')}
                    >
                        {content.heading}
                    </div>

                    <div
                        className={`w-full ${styles.subheading.fontSize} ${styles.subheading.fontFamily} mb-6 cursor-pointer ${selectedElement === 'subheading' ? 'ring-2 ring-blue-500' : ''}`}
                        style={{ color: styles.subheading.color }}
                        onClick={() => handleSelect('subheading')}
                    >
                        {content.subheading}
                    </div>

                    <button
                        className={`w-full bg-yellow-400 ${styles.buttonText.fontSize} ${styles.buttonText.fontFamily} py-3 px-6 rounded-full mb-4 hover:bg-yellow-500 transition cursor-pointer ${selectedElement === 'buttonText' ? 'ring-2 ring-blue-500' : ''}`}
                        style={{ color: styles.buttonText.color }}
                        onClick={() => handleSelect('buttonText')}
                    >
                        {content.buttonText}
                    </button>

                    <div
                        className={`w-full ${styles.linkText.fontSize} ${styles.linkText.fontFamily} cursor-pointer hover:underline ${selectedElement === 'linkText' ? 'ring-2 ring-blue-500' : ''}`}
                        style={{ color: styles.linkText.color }}
                        onClick={() => handleSelect('linkText')}
                    >
                        {content.linkText}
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

export default Offer;