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
                function main() {
                    document.body.style.overflow = 'auto';
                    const bar = document.createElement('div');
                    bar.setAttribute('data-newsletter-bar', 'true');
                    bar.style.position = 'fixed';
                    bar.style.bottom = '0';
                    bar.style.left = '0';
                    bar.style.width = '100%';
                    bar.style.backgroundColor = '#FFFFFF';
                    bar.style.padding = '0.75rem';
                    bar.style.display = 'flex';
                    bar.style.alignItems = 'center';
                    bar.style.justifyContent = 'center';
                    bar.style.zIndex = '1000';
                    bar.style.boxShadow = '0 -2px 5px rgba(0, 0, 0, 0.1)';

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

                    ctaBtn.onclick = () => {
                        const email = emailInput.value;
                        if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                            bar.remove();
                            console.log('Subscribed with:', email);
                        } else {
                            emailInput.style.borderColor = '#EF4444';
                            emailInput.placeholder = 'Valid email required';
                        }
                    };

                    // Continue Link
                    const continueLink = document.createElement('div');
                    continueLink.textContent = '${content.linkText}';
                    continueLink.style.fontSize = '0.875rem';
                    continueLink.style.color = '${styles.linkText.color}';
                    continueLink.style.textDecoration = 'underline';
                    continueLink.style.cursor = 'pointer';
                    continueLink.style.marginLeft = '0.5rem';

                    // Close Button
                    const closeBtn = document.createElement('div');
                    closeBtn.innerHTML = '×';
                    closeBtn.style.fontSize = '1rem';
                    closeBtn.style.cursor = 'pointer';
                    closeBtn.style.color = '#6B7280';
                    closeBtn.style.marginLeft = '0.5rem';

                    closeBtn.onclick = () => { bar.remove(); };
                    continueLink.onclick = closeBtn.onclick;

                    // Assemble newsletter bar
                    container.appendChild(headline);
                    container.appendChild(emailInput);
                    container.appendChild(ctaBtn);
                    container.appendChild(continueLink);
                    container.appendChild(closeBtn);
                    bar.appendChild(container);
                    document.body.appendChild(bar);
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