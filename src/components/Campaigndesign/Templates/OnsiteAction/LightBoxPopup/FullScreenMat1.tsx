import { useImperativeHandle, forwardRef, useState, useEffect } from 'react';
import EditorPanel from '../../EditorPanel';
import { getTrigger } from '../../../CampaignUtils/triggers';

type WelcomeMatProps = {
    currentTemplate: any; // Replace `any` with the proper type
};

const WelcomeMat = forwardRef<any, WelcomeMatProps>(({ currentTemplate }, contentRef) => {
    const [selectedElement, setSelectedElement] = useState<any>(null);
    const [content, setContent] = useState<any>({
        heading: "Welcome to Our Website!",
        subheading: "Explore Our Features and Start Your Journey Today!",
        buttonText: "Discover Now!",
        linkText: "Continue to Site"
    });

    const [styles, setStyles] = useState<any>({
        heading: {
            color: "#1F2937",
            fontSize: "text-4xl",
            fontFamily: "font-bold"
        },
        subheading: {
            color: "#4B5563",
            fontSize: "text-xl",
            fontFamily: "font-normal"
        },
        buttonText: {
            color: "#FFFFFF",
            fontSize: "text-lg",
            fontFamily: "font-semibold"
        },
        linkText: {
            color: "#3B82F6",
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
                function main() {
                    document.body.style.overflow = 'hidden';
                    const overlay = document.createElement('div');
                    overlay.setAttribute('data-welcome-mat', 'true');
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

                    // Create content container
                    const container = document.createElement('div');
                    container.style.backgroundColor = '#FFFFFF';
                    container.style.borderRadius = '1rem';
                    container.style.padding = '3rem';
                    container.style.width = '90%';
                    container.style.maxWidth = '600px';
                    container.style.textAlign = 'center';
                    container.style.position = 'relative';
                    container.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.1)';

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

                    // CTA Button
                    const ctaBtn = document.createElement('button');
                    ctaBtn.textContent = '${content.buttonText}';
                    ctaBtn.style.background = 'linear-gradient(90deg, #3B82F6 0%, #8B5CF6 100%)';
                    ctaBtn.style.color = '${styles.buttonText.color}';
                    ctaBtn.style.fontSize = '1.125rem';
                    ctaBtn.style.fontWeight = '600';
                    ctaBtn.style.padding = '1rem 2rem';
                    ctaBtn.style.borderRadius = '9999px';
                    ctaBtn.style.marginBottom = '1.5rem';
                    ctaBtn.style.border = 'none';
                    ctaBtn.style.cursor = 'pointer';
                    ctaBtn.style.transition = 'transform 0.2s';
                    ctaBtn.onmouseover = () => { ctaBtn.style.transform = 'scale(1.05)'; };
                    ctaBtn.onmouseout = () => { ctaBtn.style.transform = 'scale(1)'; };

                    // Continue Link
                    const continueLink = document.createElement('div');
                    continueLink.textContent = '${content.linkText}';
                    continueLink.style.fontSize = '1rem';
                    continueLink.style.fontWeight = 'normal';
                    continueLink.style.color = '${styles.linkText.color}';
                    continueLink.style.textDecoration = 'underline';
                    continueLink.style.cursor = 'pointer';

                    // Close Button
                    const closeBtn = document.createElement('div');
                    closeBtn.innerHTML = '×';
                    closeBtn.style.position = 'absolute';
                    closeBtn.style.top = '1rem';
                    closeBtn.style.right = '1rem';
                    closeBtn.style.fontSize = '1.5rem';
                    closeBtn.style.cursor = 'pointer';
                    closeBtn.style.color = '#6B7280';

                    closeBtn.onclick = () => {
                        document.body.style.overflow = '';
                        overlay.remove();
                    };
                    continueLink.onclick = closeBtn.onclick;

                    // Assemble welcome mat
                    container.appendChild(closeBtn);
                    container.appendChild(headline);
                    container.appendChild(subtext);
                    container.appendChild(ctaBtn);
                    container.appendChild(continueLink);
                    overlay.appendChild(container);
                    document.body.appendChild(overlay);
                    welcomeMatShown = true;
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
            <div className="w-full md:w-1/2 p-4 flex items-center justify-center bg-gray-200">
                <div className="relative bg-white rounded-lg shadow-lg p-12 w-full max-w-lg text-center">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-purple-100 opacity-30 rounded-lg pointer-events-none"></div>

                    <div
                        className={`w-full ${styles.heading.fontSize} ${styles.heading.fontFamily} mb-6 leading-tight whitespace-pre-wrap cursor-pointer ${selectedElement === 'heading' ? 'ring-2 ring-blue-500' : ''}`}
                        style={{ color: styles.heading.color, pointerEvents: 'auto', position: 'relative', zIndex: 10 }}
                        onClick={handleSelect('heading')}
                    >
                        {content.heading}
                    </div>

                    <div
                        className={`w-full ${styles.subheading.fontSize} ${styles.subheading.fontFamily} mb-8 cursor-pointer ${selectedElement === 'subheading' ? 'ring-2 ring-blue-500' : ''}`}
                        style={{ color: styles.subheading.color, pointerEvents: 'auto', position: 'relative', zIndex: 10 }}
                        onClick={handleSelect('subheading')}
                    >
                        {content.subheading}
                    </div>

                    <button
                        className={`w-full bg-gradient-to-r from-blue-500 to-purple-500 ${styles.buttonText.fontSize} ${styles.buttonText.fontFamily} py-4 px-8 rounded-full mb-6 hover:from-blue-600 hover:to-purple-600 transition cursor-pointer ${selectedElement === 'buttonText' ? 'ring-2 ring-blue-500' : ''}`}
                        style={{ color: styles.buttonText.color, pointerEvents: 'auto', position: 'relative', zIndex: 10 }}
                        onClick={handleSelect('buttonText')}
                    >
                        {content.buttonText}
                    </button>

                    <div
                        className={`w-full ${styles.linkText.fontSize} ${styles.linkText.fontFamily} cursor-pointer hover:underline ${selectedElement === 'linkText' ? 'ring-2 ring-blue-500' : ''}`}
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

export default WelcomeMat;