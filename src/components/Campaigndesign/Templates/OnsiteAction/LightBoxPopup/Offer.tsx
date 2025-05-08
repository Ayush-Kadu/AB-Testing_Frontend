import { useImperativeHandle, forwardRef, useState } from 'react';
const Offer = forwardRef((_, contentRef) => {
    // State for content and styling
    const [selectedElement, setSelectedElement] = useState<any>(null);
    const [content, setContent] = useState<any>({
        heading: "WAIT, WE HAVE A\nSPECIAL OFFER FOR YOU!",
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
        const scriptData = `
            document.addEventListener('DOMContentLoaded', function () {
                (function () {
                    // Disable scroll
                    document.body.style.overflow = 'hidden';

                    // Create overlay
                    const overlay = document.createElement('div');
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
                    headline.innerHTML = '${content.heading.replace(/\n/g, '<br>')}';

                    // Subtext
                    const subtext = document.createElement('div');
                    subtext.style.fontSize = '1rem';
                    subtext.style.fontWeight = 'normal';
                    subtext.style.marginBottom = '1.5rem';
                    subtext.textContent = '${content.subheading}';

                    // CTA Button
                    const ctaBtn = document.createElement('button');
                    ctaBtn.textContent = '${content.buttonText}';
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
                    noThanks.textContent = "${content.linkText}";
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

                    closeBtn.onclick = () => {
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
                })();
                });
        `
        return scriptData
    }


    return (
        <div className="flex flex-col md:flex-row w-full min-h-screen bg-gray-100">
            {/* Preview Area */}
            <div className="w-full md:w-1/2 p-4 flex items-center justify-center bg-gray-200">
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
            </div>

            {/* Editor Area */}
            <div className="w-full md:w-1/2 p-4 bg-white overflow-y-auto">
                <div className="bg-white p-4 rounded shadow-md">
                    <h2 className="text-xl font-bold mb-4">Edit Offer Component</h2>

                    {selectedElement ? (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-gray-700 mb-2 font-medium">Content</label>
                                <textarea
                                    className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                                    value={content[selectedElement]}
                                    onChange={(e) => handleContentChange(selectedElement, e.target.value)}
                                    rows={selectedElement === 'heading' ? 3 : 2}
                                />
                            </div>

                            <div>
                                <label className="block text-gray-700 mb-2 font-medium">Font Color</label>
                                <input
                                    type="color"
                                    className="w-full h-10 border rounded p-1"
                                    value={styles[selectedElement].color}
                                    onChange={(e) => handleStyleChange(selectedElement, 'color', e.target.value)}
                                />
                            </div>

                            <div>
                                <label className="block text-gray-700 mb-2 font-medium">Font Size</label>
                                <select
                                    className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                                    value={styles[selectedElement].fontSize}
                                    onChange={(e) => handleStyleChange(selectedElement, 'fontSize', e.target.value)}
                                >
                                    {fontSizeOptions.map((option: any) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-gray-700 mb-2 font-medium">Font Weight</label>
                                <select
                                    className="w-full p-2 border rounded focus:ring focus:ring-blue-300 focus:outline-none"
                                    value={styles[selectedElement].fontFamily}
                                    onChange={(e) => handleStyleChange(selectedElement, 'fontFamily', e.target.value)}
                                >
                                    {fontFamilyOptions.map((option: any) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    ) : (
                        <div className="text-gray-600 italic">
                            Click on any element in the preview to edit its properties
                        </div>
                    )}
                </div>
            </div>

        </div>
    );
});

export default Offer;
