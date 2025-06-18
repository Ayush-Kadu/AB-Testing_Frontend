import { useImperativeHandle, forwardRef, useState, useEffect, ForwardedRef } from 'react';
import EditorPanel from '../../EditorPanel';
import { getTrigger } from '../../../CampaignUtils/triggers';
import WireFrame from '../../WireFrame';

const baseURL = import.meta.env.VITE_API_URL;

const NewProducts = forwardRef((props: any, contentRef: ForwardedRef<any>) => {
    const { currentTemplate } = props;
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
        try {
            const trigger = getTrigger(currentTemplate);
            // Map Tailwind classes to CSS values
            const fontSizeMap: { [key: string]: string } = {
                'text-xs': '0.75rem',
                'text-sm': '0.875rem',
                'text-base': '1rem',
                'text-lg': '1.125rem',
                'text-xl': '1.25rem',
                'text-2xl': '1.5rem',
                'text-3xl': '1.875rem',
                'text-4xl': '2.25rem',
            };

            const fontWeightMap: { [key: string]: string } = {
                'font-normal': '400',
                'font-medium': '500',
                'font-semibold': '600',
                'font-bold': '700',
                'font-extrabold': '800',
            };

            // Escape content strings to prevent XSS
            const escapeString = (str: string) => {
                return str.replace(/'/g, "\\'").replace(/"/g, '\\"');
            };

            // Get visitor and visit IDs from cookies
            const getCookieScript = `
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
        `;

            // API call function
            const postDataScript = `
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
        `;

            return `
            (function () {
                try {
                    ${getCookieScript}
                    
                    var popUpShown = false;
                    var completelyClosed = false;
                    
                    // Check localStorage for completely closed state
                    if (localStorage.getItem('${currentTemplate._id}') === 'true') {
                        return;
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
                        \`;
                        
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
                            font-size: ${fontSizeMap[styles.welcomeText.fontSize] || '0.875rem'};
                            font-weight: ${fontWeightMap[styles.welcomeText.fontFamily] || '600'};
                            text-transform: uppercase;
                        \`;
                        welcomeText.textContent = '${escapeString(content.welcomeText)}';

                        const headline = document.createElement('div');
                        headline.style.cssText = \`
                            color: ${styles.heading.color};
                            font-size: ${fontSizeMap[styles.heading.fontSize] || '1.875rem'};
                            font-weight: ${fontWeightMap[styles.heading.fontFamily] || styles.heading.fontWeight || '700'};
                            margin-top: 0.5rem;
                        \`;
                        headline.textContent = '${escapeString(content.heading)}';

                        const subtext = document.createElement('div');
                        subtext.style.cssText = \`
                            color: ${styles.subheading.color};
                            font-size: ${fontSizeMap[styles.subheading.fontSize] || '1rem'};
                            font-weight: ${fontWeightMap[styles.subheading.fontFamily] || styles.subheading.fontWeight || '300'};
                            margin-top: 1rem;
                            border-top: 1px dashed #E5E7EB;
                            padding-top: 1rem;
                        \`;
                        subtext.textContent = '${escapeString(content.subheading)}';

                        const ctaBtn = document.createElement('button');
                        ctaBtn.textContent = '${escapeString(content.buttonText)}';
                        ctaBtn.style.cssText = \`
                            background-color: ${styles.buttonText.buttonColor};
                            color: ${styles.buttonText.color};
                            font-size: ${fontSizeMap[styles.buttonText.fontSize] || '1rem'};
                            font-weight: ${fontWeightMap[styles.buttonText.fontFamily] || '600'};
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

                        ${postDataScript}

                        closeBtn.onclick = async () => {
                            const payload = {
                                campaignId: '${currentTemplate._id}',
                                buttonValue: closeBtn.textContent,
                                visitorId, 
                                visitId
                            }
                            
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
                            }
                            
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
                } catch (error) {
                    console.error('Popup initialization failed:', error);
                }
            })();
        `;
        } catch (error) {
            console.error('Error generating popup script:', error);
            return '';
        }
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