import { useImperativeHandle, forwardRef, useState, useEffect, useRef } from 'react';
import EditorPanel from '../../EditorPanel';
import { getTrigger } from '../../../CampaignUtils/triggers';

type SpinWheelProps = {
    currentTemplate: any; // Replace with proper type
};

const SpinWheel = forwardRef<any, SpinWheelProps>(({ currentTemplate }, wheelRef) => {
    const [selectedElement, setSelectedElement] = useState<any>(null);
    const [content, setContent] = useState<any>({
        heading: "Spin to Win!",
        subheading: "Try your luck for exclusive prizes!",
        buttonText: "Spin Now",
        segments: [
            { text: "10% Off", probability: 20 },
            { text: "Free Gift", probability: 15 },
            { text: "Try Again", probability: 25 },
            { text: "$5 Coupon", probability: 10 },
            { text: "50% Off", probability: 5 },
            { text: "Free Shipping", probability: 15 },
            { text: "No Prize", probability: 10 },
            { text: "$10 Coupon", probability: 10 },
        ],
    });

    const [styles, setStyles] = useState<any>({
        heading: {
            color: "#FFFFFF",
            fontSize: "text-3xl",
            fontFamily: "font-bold",
        },
        subheading: {
            color: "#FFFFFF",
            fontSize: "text-lg",
            fontFamily: "font-normal",
        },
        buttonText: {
            color: "#FFFFFF",
            fontSize: "text-lg",
            fontFamily: "font-semibold",
        },
        segments: {
            colors: ["#FF5733", "#33FF57", "#3357FF", "#FF33A1", "#FFC107", "#8B33FF", "#33FFF5", "#FF8333"],
            textColor: "#FFFFFF",
            textSize: "text-base",
        },
    });

    const [rotation, setRotation] = useState<number>(0);
    const [isSpinning, setIsSpinning] = useState<boolean>(false);
    const [result, setResult] = useState<string | null>(null);
    const [isExpired, setIsExpired] = useState<boolean>(false);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const fontSizeOptions: any = [
        { label: "Extra Small", value: "text-xs" },
        { label: "Small", value: "text-sm" },
        { label: "Base", value: "text-base" },
        { label: "Large", value: "text-lg" },
        { label: "Extra Large", value: "text-xl" },
        { label: "2XL", value: "text-2xl" },
        { label: "3XL", value: "text-3xl" },
        { label: "4XL", value: "text-4xl" },
    ];

    const fontFamilyOptions: any = [
        { label: "Normal", value: "font-normal" },
        { label: "Medium", value: "font-medium" },
        { label: "Semi Bold", value: "font-semibold" },
        { label: "Bold", value: "font-bold" },
        { label: "Extra Bold", value: "font-extrabold" },
    ];

    const buildSegmentsFromOptions = (options: string[]) => {
        const probability = Math.max(1, Math.floor(100 / options.length));
        return options.map((text) => ({ text, probability }));
    };

    const getElementsForTemplate = () => {
        const templateElements = Array.isArray(currentTemplate?.templateId?.elements)
            ? currentTemplate.templateId.elements
            : [];
        const campaignElements = Array.isArray(currentTemplate?.elements) ? currentTemplate.elements : [];
        return [...campaignElements, ...templateElements];
    };

    const applyTemplateElements = (elements: any[]) => {
        const spinEl = elements.find((el: any) => el.type === 'spinwheel');
        if (!spinEl && currentTemplate?.subCategory !== 'Spin and win Coupon wheel') return;

        const headingEl = elements.find((el: any) => el.type === 'heading' || el.type === 'paintHeading');
        const textEl = elements.find((el: any) => el.type === 'text' || el.type === 'subheading');
        const options = Array.isArray(spinEl?.options) && spinEl.options.length
            ? spinEl.options
            : ['Option 1', 'Option 2', 'Option 3', 'Option 4'];

        setContent({
            heading: headingEl?.content || headingEl?.placeholder || 'Spin to Win!',
            subheading: textEl?.content || textEl?.placeholder || 'Try your luck for exclusive prizes!',
            buttonText: spinEl?.placeholder || spinEl?.content || 'Spin Now',
            segments: buildSegmentsFromOptions(options),
        });

        setStyles((prev: any) => ({
            ...prev,
            heading: {
                ...prev.heading,
                color: headingEl?.style?.color || prev.heading.color,
            },
            subheading: {
                ...prev.subheading,
                color: textEl?.style?.color || prev.subheading.color,
            },
        }));
    };

    const getSavedSpinSegments = () => {
        if (Array.isArray(currentTemplate?.content?.segments) && currentTemplate.content.segments.length) {
            return currentTemplate.content.segments;
        }
        if (Array.isArray(currentTemplate?.content?.spinwheel) && currentTemplate.content.spinwheel.length) {
            return buildSegmentsFromOptions(currentTemplate.content.spinwheel);
        }
        return null;
    };

    // Check if the spin window is still active
    const getIsExpired = () => {
        if (!currentTemplate?.timerTime) {
            return false;
        }
        if (!currentTemplate?.updatedAt) {
            return false;
        }
        const updatedAt = new Date(currentTemplate.updatedAt).getTime();
        const timerTimeInSeconds = currentTemplate.timerTime * 3600;
        const endTime = updatedAt + timerTimeInSeconds * 1000;
        return Date.now() > endTime;
    };

    // Initialize expiration status
    useEffect(() => {
        setIsExpired(getIsExpired());
    }, [currentTemplate]);

    // Update content and styles when currentTemplate changes
    useEffect(() => {
        console.log('SpinWheel - useEffect: currentTemplate changed', currentTemplate);

        if (currentTemplate?.hasContent) {
            console.log('SpinWheel - hasContent is true');
            const savedSegments = getSavedSpinSegments();
            console.log('SpinWheel - savedSegments:', savedSegments);

            if (savedSegments) {
                console.log('SpinWheel - Setting content with savedSegments');
                setContent((prev: any) => ({
                    ...prev,
                    ...currentTemplate.content,
                    segments: savedSegments,
                }));
            } else if (currentTemplate.content) {
                console.log('SpinWheel - Setting content from currentTemplate.content');
                setContent(currentTemplate.content);
            }
            if (currentTemplate.styles) {
                setStyles(currentTemplate.styles);
            }
            return;
        }

        console.log('SpinWheel - hasContent is false, checking for elements');
        const elements = getElementsForTemplate();
        console.log('SpinWheel - elements:', elements);
        if (Array.isArray(elements) && elements.length > 0) {
            console.log('SpinWheel - Applying template elements');
            applyTemplateElements(elements);
        } else {
            console.log('SpinWheel - No elements found, using default content');
        }
    }, [currentTemplate]);

    // Draw the wheel
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) {
            console.log('SpinWheel - Canvas ref not available');
            return;
        }

        const ctx = canvas.getContext('2d');
        if (!ctx) {
            console.log('SpinWheel - Canvas context not available');
            return;
        }

        const segments = content.segments;

        if (!segments || segments.length === 0) {
            console.log('SpinWheel - No segments to draw:', segments);
            return;
        }

        console.log('SpinWheel - Drawing wheel with segments:', segments);

        // Use canvas display size
        const displayWidth = canvas.offsetWidth || 300;
        const displayHeight = canvas.offsetHeight || 300;
        const dpr = window.devicePixelRatio || 1;

        // Set canvas resolution
        if (canvas.width !== displayWidth * dpr || canvas.height !== displayHeight * dpr) {
            canvas.width = displayWidth * dpr;
            canvas.height = displayHeight * dpr;
            ctx.scale(dpr, dpr);
        }

        const radius = Math.min(displayWidth, displayHeight) / 2;
        const centerX = displayWidth / 2;
        const centerY = displayHeight / 2;
        const segmentAngle = (2 * Math.PI) / segments.length;

        // Clear canvas
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(0, 0, displayWidth, displayHeight);

        // Save and translate
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate((rotation * Math.PI) / 180);

        // Draw wheel segments
        segments.forEach((segment: any, index: number) => {
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, radius - 10, index * segmentAngle, (index + 1) * segmentAngle);
            ctx.fillStyle = styles.segments.colors[index % styles.segments.colors.length];
            ctx.fill();
            ctx.strokeStyle = "#FFFFFF";
            ctx.lineWidth = 2;
            ctx.stroke();

            // Draw segment text
            ctx.save();
            ctx.rotate(index * segmentAngle + segmentAngle / 2);
            ctx.fillStyle = styles.segments.textColor;
            ctx.font = `bold 13px Arial`;
            ctx.textAlign = "right";
            ctx.textBaseline = "middle";
            ctx.fillText(segment.text, radius - 25, 0);
            ctx.restore();
        });

        ctx.restore();

        // Draw center pointer
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.beginPath();
        ctx.moveTo(-8, -12);
        ctx.lineTo(8, -12);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fillStyle = "#FF0000";
        ctx.fill();
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
    }, [rotation, content.segments, styles.segments]);

    const spinWheel = () => {
        if (isSpinning || isExpired) return;

        setIsSpinning(true);
        setResult(null);

        // Calculate winning segment based on probabilities
        const totalProbability = content.segments.reduce((sum: number, seg: any) => sum + (seg.probability || 0), 0);
        const useProbabilities = totalProbability > 0;
        let winningIndex: number;

        if (useProbabilities) {
            const rand = Math.random() * totalProbability;
            let cumulative = 0;
            winningIndex = content.segments.findIndex((seg: any) => {
                cumulative += seg.probability || 0;
                return rand <= cumulative;
            });
        } else {
            winningIndex = Math.floor(Math.random() * content.segments.length);
        }

        // Calculate target rotation (center of winning segment)
        const segmentAngle = 360 / content.segments.length;
        const targetRotation = 360 * 3 + (winningIndex * segmentAngle + segmentAngle / 2); // 3 full spins + segment center

        // Animate spin
        let startTime: number;
        const duration = 4000; // 4 seconds

        const animate = (time: number) => {
            if (!startTime) startTime = time;
            const progress = (time - startTime) / duration;
            if (progress < 1) {
                const easedProgress = 1 - Math.pow(1 - progress, 3); // Cubic ease-out
                setRotation(easedProgress * targetRotation);
                requestAnimationFrame(animate);
            } else {
                setRotation(targetRotation % 360);
                setIsSpinning(false);
                setResult(content.segments[winningIndex].text);
            }
        };

        requestAnimationFrame(animate);
    };

    useImperativeHandle(wheelRef, () => ({
        getData: () => ({ content, styles, popUpContent: getScript() }),
    }));

    const handleSelect = (element: any) => (e: React.MouseEvent) => {
        e.stopPropagation();
        setSelectedElement(element);
    };

    const handleContentChange = (element: any, value: any) => {
        setContent((prev: any) => ({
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
                var popUpShown = false;
                function main() {
                    if (popUpShown) return;
                    popUpShown = true;

                    // Check if spin is still available (only when a timer is configured)
                    const timerHours = ${currentTemplate.timerTime || 0};
                    if (timerHours > 0 && '${currentTemplate.updatedAt || ''}') {
                        const updatedAt = new Date('${currentTemplate.updatedAt}').getTime();
                        const endTime = updatedAt + timerHours * 3600 * 1000;
                        if (Date.now() > endTime) {
                            alert('This offer has expired!');
                            return;
                        }
                    }

                    document.body.style.overflow = 'hidden';
                    const overlay = document.createElement('div');
                    overlay.setAttribute('data-spin-wheel', 'true');
                    overlay.style.position = 'fixed';
                    overlay.style.top = '0';
                    overlay.style.left = '0';
                    overlay.style.width = '100vw';
                    overlay.style.height = '100vh';
                    overlay.style.background = 'rgba(0, 0, 0, 0.5)';
                    overlay.style.display = 'flex';
                    overlay.style.alignItems = 'center';
                    overlay.style.justifyContent = 'center';
                    overlay.style.zIndex = '99999999';

                    // Create content container
                    const container = document.createElement('div');
                    container.style.background = '${styles.templateContainer?.background || currentTemplate?.templateId?.mainColor || currentTemplate?.mainColor || '#2A1A36'}';
                    container.style.borderRadius = '1rem';
                    container.style.padding = '2rem';
                    container.style.width = '90%';
                    container.style.maxWidth = '400px';
                    container.style.maxHeight = '90vh';
                    container.style.overflowY = 'auto';
                    container.style.overflowX = 'hidden';
                    container.style.textAlign = 'center';
                    container.style.position = 'relative';

                    // Close Button
                    const closeBtn = document.createElement('div');
                    closeBtn.innerHTML = '×';
                    closeBtn.style.position = 'absolute';
                    closeBtn.style.top = '1rem';
                    closeBtn.style.right = '1rem';
                    closeBtn.style.fontSize = '1.5rem';
                    closeBtn.style.cursor = 'pointer';
                    closeBtn.style.color = '#FFFFFF';
                    closeBtn.onclick = () => {
                        document.body.style.overflow = '';
                        overlay.remove();
                    };

                    // Headline text
                    const headline = document.createElement('div');
                    headline.style.whiteSpace = 'pre-wrap';
                    headline.style.fontSize = '1.875rem';
                    headline.style.fontWeight = 'bold';
                    headline.style.marginBottom = '1rem';
                    headline.style.color = '${styles.heading.color}';
                    headline.innerHTML = ${JSON.stringify(content.heading || "")};

                    // Subtext
                    const subtext = document.createElement('div');
                    subtext.style.fontSize = '1rem';
                    subtext.style.fontWeight = 'normal';
                    subtext.style.marginBottom = '1.5rem';
                    subtext.style.color = '${styles.subheading.color}';
                    subtext.textContent = ${JSON.stringify(content.subheading || "")};

                    // Wheel Canvas
                    const canvas = document.createElement('canvas');
                    canvas.width = 300;
                    canvas.height = 300;
                    canvas.style.width = '100%';
                    canvas.style.maxWidth = '300px';
                    canvas.style.height = 'auto';
                    canvas.style.aspectRatio = '1/1';
                    canvas.style.marginBottom = '2rem';
                    const ctx = canvas.getContext('2d');

                    const segments = ${JSON.stringify(content.segments)};
                    const segmentColors = ${JSON.stringify(styles.segments.colors)};
                    const radius = canvas.width / 2;
                    const segmentAngle = (2 * Math.PI) / segments.length;
                    let rotation = 0;
                    let isSpinning = false;
                    let resultText = null;

                    function drawWheel() {
                        ctx.clearRect(0, 0, canvas.width, canvas.height);
                        ctx.save();
                        ctx.translate(radius, radius);
                        ctx.rotate(rotation);

                        segments.forEach((segment, index) => {
                            ctx.beginPath();
                            ctx.moveTo(0, 0);
                            ctx.arc(0, 0, radius, index * segmentAngle, (index + 1) * segmentAngle);
                            ctx.fillStyle = segmentColors[index % segmentColors.length];
                            ctx.fill();
                            ctx.strokeStyle = '#FFFFFF';
                            ctx.lineWidth = 2;
                            ctx.stroke();

                            ctx.save();
                            ctx.rotate(index * segmentAngle + segmentAngle / 2);
                            ctx.fillStyle = '${styles.segments.textColor}';
                            ctx.font = '16px Arial';
                            ctx.textAlign = 'right';
                            ctx.textBaseline = 'middle';
                            ctx.fillText(segment.text, radius - 20, 0);
                            ctx.restore();
                        });

                        ctx.restore();
                        ctx.beginPath();
                        ctx.moveTo(radius - 10, 10);
                        ctx.lineTo(radius + 10, 10);
                        ctx.lineTo(radius, 30);
                        ctx.closePath();
                        ctx.fillStyle = '#FF0000';
                        ctx.fill();
                        ctx.restore();
                    }

                    function spinWheel() {
                        if (isSpinning) return;
                        isSpinning = true;

                        const totalProbability = segments.reduce((sum, seg) => sum + (seg.probability || 0), 0);
                        const useProbabilities = totalProbability > 0;
                        let winningIndex;

                        if (useProbabilities) {
                            const rand = Math.random() * totalProbability;
                            let cumulative = 0;
                            winningIndex = segments.findIndex((seg) => {
                                cumulative += seg.probability || 0;
                                return rand <= cumulative;
                            });
                        } else {
                            winningIndex = Math.floor(Math.random() * segments.length);
                        }

                        const segmentAngleDeg = 360 / segments.length;
                        const targetRotation = 360 * 3 + (winningIndex * segmentAngleDeg + segmentAngleDeg / 2);

                        let startTime;
                        const duration = 4000;

                        function animate(time) {
                            if (!startTime) startTime = time;
                            const progress = (time - startTime) / duration;
                            if (progress < 1) {
                                const easedProgress = 1 - Math.pow(1 - progress, 3);
                                rotation = (easedProgress * targetRotation * Math.PI) / 180;
                                drawWheel();
                                requestAnimationFrame(animate);
                            } else {
                                rotation = ((targetRotation % 360) * Math.PI) / 180;
                                drawWheel();
                                isSpinning = false;
                                resultText = segments[winningIndex].text;
                                const resultDiv = document.createElement('div');
                                resultDiv.textContent = 'You won: ' + resultText;
                                resultDiv.style.color = '#FFFFFF';
                                resultDiv.style.marginTop = '1rem';
                                container.appendChild(resultDiv);
                            }
                        }

                        requestAnimationFrame(animate);
                    }

                    drawWheel();

                    // Spin Button
                    const spinBtn = document.createElement('button');
                    spinBtn.textContent = ${JSON.stringify(content.buttonText || "")};
                    spinBtn.style.backgroundColor = '#FF5733';
                    spinBtn.style.color = '${styles.buttonText.color}';
                    spinBtn.style.fontSize = '1.125rem';
                    spinBtn.style.fontWeight = '600';
                    spinBtn.style.padding = '0.75rem 2rem';
                    spinBtn.style.borderRadius = '0.5rem';
                    spinBtn.style.border = 'none';
                    spinBtn.style.cursor = 'pointer';
                    spinBtn.style.transition = 'background-color 0.2s';
                    spinBtn.onmouseover = () => {
                        spinBtn.style.backgroundColor = '#E04E2D';
                    };
                    spinBtn.onmouseout = () => {
                        spinBtn.style.backgroundColor = '#FF5733';
                    };
                    spinBtn.onclick = spinWheel;

                    // Assemble wheel
                    container.appendChild(closeBtn);
                    container.appendChild(headline);
                    container.appendChild(subtext);
                    container.appendChild(canvas);
                    container.appendChild(spinBtn);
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
        <div className="flex flex-col md:flex-row w-full min-h-screen bg-gray-100">
            {/* Preview Area */}
            <div className="w-full md:w-1/2 p-4 flex items-center justify-center bg-gray-200">
                <div
                    className="relative rounded-lg shadow-lg p-8 w-full max-w-sm text-center"
                    style={{ background: styles.templateContainer?.background || currentTemplate?.templateId?.mainColor || currentTemplate?.mainColor || '#2A1A36' }}
                >
                    <div
                        className="absolute top-4 right-4 text-white text-2xl cursor-pointer"
                        style={{ pointerEvents: 'auto', position: 'relative', zIndex: 10 }}
                    >
                        ×
                    </div>

                    <div
                        className={`w-full ${styles.heading.fontSize} ${styles.heading.fontFamily} mb-4 leading-tight whitespace-pre-wrap cursor-pointer ${selectedElement === 'heading' ? 'ring-2 ring-white' : ''
                            }`}
                        style={{ color: styles.heading.color, pointerEvents: 'auto', position: 'relative', zIndex: 10 }}
                        onClick={handleSelect('heading')}
                    >
                        {content.heading}
                    </div>

                    <div
                        className={`w-full ${styles.subheading.fontSize} ${styles.subheading.fontFamily} mb-6 cursor-pointer ${selectedElement === 'subheading' ? 'ring-2 ring-white' : ''
                            }`}
                        style={{ color: styles.subheading.color, pointerEvents: 'auto', position: 'relative', zIndex: 10 }}
                        onClick={handleSelect('subheading')}
                    >
                        {content.subheading}
                    </div>

                    <canvas
                        ref={canvasRef}
                        width={300}
                        height={300}
                        className="mb-8 mx-auto border-2 border-white rounded-full"
                        style={{
                            backgroundColor: '#1a1a1a',
                            display: 'block',
                            width: '300px',
                            height: '300px'
                        }}
                    />

                    <button
                        className={`w-full bg-[#FF5733] ${styles.buttonText.fontSize} ${styles.buttonText.fontFamily
                            } py-3 px-6 rounded-lg hover:bg-[#E04E2D] transition cursor-pointer ${selectedElement === 'buttonText' ? 'ring-2 ring-white' : ''
                            } ${isSpinning || isExpired ? 'opacity-50 cursor-not-allowed' : ''}`}
                        style={{ color: styles.buttonText.color, pointerEvents: 'auto', position: 'relative', zIndex: 10 }}
                        onClick={spinWheel}
                        disabled={isSpinning || isExpired}
                    >
                        {isExpired ? 'Offer Expired' : content.buttonText}
                    </button>

                    {result && (
                        <div className="mt-4 text-white text-lg">
                            You won: {result}
                        </div>
                    )}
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

export default SpinWheel;