import { useEffect, useState } from "react";
import apiCall from "../../../utils/apiInterceptor";
import { useNavigate } from "react-router-dom";
import SpinWheelPreview from "../SpinWheel";

interface TemplatePreviewLayoutProps {
    selectedTemplate?: any;
    setSelectedTemplate: any;
    campaignId?: any;
    mode?: 'dashboard' | 'live';
}

const CampaignTimerPreview = ({ element }: { element: any }) => {
    let initialSeconds = 0;

    let timeStr = typeof element === 'string' ? element : null;
    if (!timeStr && typeof element?.content === 'string') {
        timeStr = element.content;
    }

    if (timeStr && timeStr.includes(':')) {
        const parts = timeStr.split(':').map(Number);
        if (parts.length === 3) {
            initialSeconds = parts[0] * 3600 + parts[1] * 60 + parts[2];
        } else if (parts.length === 2) {
            initialSeconds = parts[0] * 60 + parts[1];
        }
    } else {
        const days = Number(element?.days) || 0;
        const hours = Number(element?.hours) || 0;
        const minutes = Number(element?.minutes) || 0;
        const seconds = Number(element?.seconds) || 0;

        initialSeconds = days * 24 * 3600 + hours * 3600 + minutes * 60 + seconds;

        if (initialSeconds === 0 && element?.duration) {
            initialSeconds = Number(element.duration);
        }
        if (initialSeconds === 0 && element?.style?.duration) {
            initialSeconds = Number(element.style.duration);
        }
    }
    if (
        initialSeconds === 0 &&
        element?.duration === undefined &&
        element?.style?.duration === undefined
    ) {
        initialSeconds = 3600; // default for preview if 0
    }

    const style = element?.style || {};
    const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        setSecondsLeft(initialSeconds);
    }, [initialSeconds]);

    useEffect(() => {
        if (initialSeconds <= 0 || isPaused) return;

        const interval = setInterval(() => {
            setSecondsLeft((s) => {
                if (s <= 1) {
                    clearInterval(interval);
                    return 0;
                }
                return s - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [initialSeconds, isPaused]);

    const d = Math.floor(secondsLeft / (24 * 3600));
    const h = Math.floor((secondsLeft % (24 * 3600)) / 3600);
    const m = Math.floor((secondsLeft % 3600) / 60);
    const s = secondsLeft % 60;

    return (
        <div
            style={{
                ...style,
                background: "transparent",
                backgroundColor: "transparent",
                display: "flex",
                gap: "4px",
                justifyContent: "center",
                alignItems: "center",
                marginBottom: style.marginBottom || "12px",
                width: "100%",
            }}
        >
            <div
                style={{
                    background: style.backgroundColor || "#fff",
                    color: style.color || "#222",
                    borderRadius: "4px",
                    padding: "4px 6px",
                    minWidth: "32px",
                    textAlign: "center",
                    fontWeight: "bold",
                    fontSize: "12px",
                    border: style.border || "1px solid rgba(0,0,0,0.1)",
                }}
            >
                {d}
                <div style={{ fontSize: "8px", fontWeight: "normal" }}>DD</div>
            </div>
            <div
                style={{
                    background: style.backgroundColor || "#fff",
                    color: style.color || "#222",
                    borderRadius: "4px",
                    padding: "4px 6px",
                    minWidth: "32px",
                    textAlign: "center",
                    fontWeight: "bold",
                    fontSize: "12px",
                    border: style.border || "1px solid rgba(0,0,0,0.1)",
                }}
            >
                {h.toString().padStart(2, "0")}
                <div style={{ fontSize: "8px", fontWeight: "normal" }}>HH</div>
            </div>
            <div
                style={{
                    background: style.backgroundColor || "#fff",
                    color: style.color || "#222",
                    borderRadius: "4px",
                    padding: "4px 6px",
                    minWidth: "32px",
                    textAlign: "center",
                    fontWeight: "bold",
                    fontSize: "12px",
                    border: style.border || "1px solid rgba(0,0,0,0.1)",
                }}
            >
                {m.toString().padStart(2, "0")}
                <div style={{ fontSize: "8px", fontWeight: "normal" }}>MM</div>
            </div>
            <div
                style={{
                    background: style.backgroundColor || "#fff",
                    color: style.color || "#222",
                    borderRadius: "4px",
                    padding: "4px 6px",
                    minWidth: "32px",
                    textAlign: "center",
                    fontWeight: "bold",
                    fontSize: "12px",
                    border: style.border || "1px solid rgba(0,0,0,0.1)",
                }}
            >
                {s.toString().padStart(2, "0")}
                <div style={{ fontSize: "8px", fontWeight: "normal" }}>SS</div>
            </div>
        </div>
    );
};

export default function TemplatePreviewLayout({ selectedTemplate, setSelectedTemplate, campaignId, mode = 'dashboard' }: TemplatePreviewLayoutProps) {
    const [currentPage, setCurrentPage] = useState<any>('main-page');
    const [currentImage, setCurrentImage] = useState<any>('');
    const navigate = useNavigate();

    useEffect(() => {
        // Disable scroll on mount
        document.body.style.overflow = 'hidden';

        if (selectedTemplate?.previewImage) {
            setCurrentImage(selectedTemplate.previewImage);
        }

        // Re-enable scroll on unmount
        return () => {
            document.body.style.overflow = 'auto';
        };
    }, [selectedTemplate]);

    const showTeaser = () => {
        setCurrentPage('teaser-page');
        setCurrentImage('');
        setTimeout(() => {
            setCurrentImage(selectedTemplate?.teaserImage);
        }, 0);
    };

    const showMain = () => {
        setCurrentPage('main-page');
        setCurrentImage(selectedTemplate?.previewImage);
    };

    const handleUse = async () => {
        const templateId = selectedTemplate?._id
        if (campaignId) {
            const data = {
                templateId: templateId
            }
            const endpoint = `/campaign/update-campaign/${campaignId}`
            const res: any = await apiCall.put(endpoint, data)
            if (res.success) {
                navigate(`/campaign/${campaignId}/builder`, { state: { templateId } })
            }
        }
    }

    const getPreviewPositionStyle = (subCat: string, posStr: string): React.CSSProperties => {
        const pos = (posStr || 'bottom-right').toLowerCase().trim();
        const canvasBorderRadius = selectedTemplate?.canvasBorderRadius || '8px';

        if (subCat === 'Full Screen Welcome Mat') {
            return {
                position: 'absolute',
                left: 0,
                right: 0,
                top: 0,
                bottom: 0,
                width: '100%',
                height: '100%',
                animation: 'preview-zoom-in-fullscreen 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards'
            };
        }

        if (pos === 'left' || pos === 'right') {
            // Sidebar layout archetype
            switch (pos) {
                case 'left':
                    return {
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        bottom: 0,
                        width: '260px',
                        height: '100%',
                        borderRadius: 0,
                        animation: 'preview-slide-in-left 0.5s ease-out forwards'
                    };
                case 'right':
                    return {
                        position: 'absolute',
                        right: 0,
                        top: 0,
                        bottom: 0,
                        width: '260px',
                        height: '100%',
                        borderRadius: 0,
                        animation: 'preview-slide-in-right 0.5s ease-out forwards'
                    };
            }
        }

        if (pos === 'top' || pos === 'bottom') {
            // Floating bar layout archetype
            if (pos === 'top') {
                return {
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: 0,
                    width: '100%',
                    animation: 'preview-slide-down-bar 0.5s ease-out forwards'
                };
            } else {
                return {
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    width: '100%',
                    animation: 'preview-slide-up-bar 0.5s ease-out forwards'
                };
            }
        }

        // Corners and center (Popup archetype)
        const baseStyle: React.CSSProperties = {
            position: 'absolute',
            width: subCat === 'Spin and win Coupon wheel' ? '750px' : '360px',
            maxWidth: '100%',
            maxHeight: '100%',
            borderRadius: canvasBorderRadius,
            boxShadow: '0 10px 25px -5px rgba(0,0,0,0.15)',
        };

        switch (pos) {
            case 'left':
                return {
                    ...baseStyle,
                    left: '0px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    animation: 'preview-slide-in-left 0.5s ease-out forwards'
                };
            case 'right':
                return {
                    ...baseStyle,
                    right: '0px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    animation: 'preview-slide-in-right 0.5s ease-out forwards'
                };
            case 'top':
                return {
                    ...baseStyle,
                    top: '0px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    animation: 'preview-slide-down-floating 0.5s ease-out forwards'
                };
            case 'bottom':
                return {
                    ...baseStyle,
                    bottom: '0px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    animation: 'preview-slide-up-floating 0.5s ease-out forwards'
                };
            case 'top-left':
                return { ...baseStyle, top: '0px', left: '0px', transform: 'none' };
            case 'bottom-left':
                return { ...baseStyle, bottom: '0px', left: '0px', transform: 'none' };
            case 'top-right':
                return { ...baseStyle, top: '0px', right: '0px', transform: 'none' };
            case 'bottom-right':
                return { ...baseStyle, bottom: '0px', right: '0px', transform: 'none' };
            case 'center':
            default:
                return {
                    ...baseStyle,
                    left: '50%',
                    top: '50%',
                    transform: 'translate(-50%, -50%)',
                    animation: 'preview-zoom-in-centered 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards'
                };
        }
    };

    const getMobilePreviewStyle = (subCat: string, posStr: string): React.CSSProperties => {
        const pos = (posStr || 'bottom-right').toLowerCase().trim();
        const canvasBorderRadius = selectedTemplate?.canvasBorderRadius || '12px';

        if (subCat === 'Full Screen Welcome Mat') {
            return {
                position: 'absolute',
                left: 0,
                right: 0,
                top: 0,
                bottom: 0,
                width: '100%',
                height: '100%',
                animation: 'preview-zoom-in-fullscreen 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards'
            };
        }

        if (pos === 'left' || pos === 'right') {
            // Sidebar layout archetype on mobile -> bottom sheet
            return {
                position: 'absolute',
                left: '12px',
                right: '12px',
                bottom: '12px',
                width: 'calc(100% - 24px)',
                maxHeight: '80%',
                borderRadius: '12px',
                animation: 'preview-slide-up-floating 0.5s ease-out forwards'
            };
        }

        if (pos === 'top' || pos === 'bottom') {
            // Floating bar layout archetype on mobile
            if (pos === 'top') {
                return {
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: 0,
                    width: '100%',
                    animation: 'preview-slide-down-bar 0.5s ease-out forwards'
                };
            } else {
                return {
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    width: '100%',
                    animation: 'preview-slide-up-bar 0.5s ease-out forwards'
                };
            }
        }

        // Popup archetype on mobile
        const baseStyle: React.CSSProperties = {
            position: 'absolute',
            width: subCat === 'Spin and win Coupon wheel' ? '320px' : '240px',
            maxHeight: '80%',
            borderRadius: canvasBorderRadius,
            boxShadow: '0 4px 15px rgba(0,0,0,0.15)',
        };

        switch (pos) {
            case 'top-left':
                return { ...baseStyle, top: '12px', left: '12px', transform: 'none', animation: 'preview-slide-in-left 0.5s ease-out forwards' };
            case 'bottom-left':
                return { ...baseStyle, bottom: '12px', left: '12px', transform: 'none', animation: 'preview-slide-in-left 0.5s ease-out forwards' };
            case 'top-right':
                return { ...baseStyle, top: '12px', right: '12px', transform: 'none', animation: 'preview-slide-in-right 0.5s ease-out forwards' };
            case 'bottom-right':
                return { ...baseStyle, bottom: '12px', right: '12px', transform: 'none', animation: 'preview-slide-in-right 0.5s ease-out forwards' };
            case 'top':
                return {
                    ...baseStyle,
                    top: '12px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    animation: 'preview-slide-down-floating 0.5s ease-out forwards'
                };
            case 'bottom':
                return {
                    ...baseStyle,
                    bottom: '12px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    animation: 'preview-slide-up-floating 0.5s ease-out forwards'
                };
            case 'left':
                return {
                    ...baseStyle,
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    animation: 'preview-slide-in-left 0.5s ease-out forwards'
                };
            case 'right':
                return {
                    ...baseStyle,
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    animation: 'preview-slide-in-right 0.5s ease-out forwards'
                };
            case 'center':
            default:
                return {
                    ...baseStyle,
                    left: '50%',
                    top: '50%',
                    transform: 'translate(-50%, -50%)',
                    animation: 'preview-zoom-in-centered 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards'
                };
        }
    };

    const renderTemplateElements = (elements: any[], isMobile: boolean) => {
        const subCategory = selectedTemplate.subCategory || selectedTemplate?.templateId?.subCategory || '';
        const defaultPosition = subCategory === 'Side Bar' ? 'left' : subCategory === 'Floating Bar' ? 'top' : 'center';
        const floatPosition = selectedTemplate.floatPosition || selectedTemplate?.templateId?.floatPosition || defaultPosition;
        const mainColor = selectedTemplate?.styles?.templateContainer?.background || selectedTemplate?.backgroundColor || selectedTemplate?.templateId?.backgroundColor || selectedTemplate?.mainColor || selectedTemplate?.templateId?.mainColor || '#2596be';
        const pos = (floatPosition || '').toLowerCase().trim();
        const isFloatingBar = pos === 'top' || pos === 'bottom';
        const isSideBar = pos === 'left' || pos === 'right';
        const isFullScreenMat = subCategory === 'Full Screen Welcome Mat';

        // Find split element
        const splitElement = elements.find((el: any) => el.splitPosition === 'left');

        const getMobileScaledStyle = (style: React.CSSProperties | undefined): React.CSSProperties => {
            if (!style) return {};
            if (!isMobile) return style;

            const scaled: React.CSSProperties = { ...style };

            // Scale font size
            if (typeof style.fontSize === 'string') {
                const val = parseInt(style.fontSize, 10);
                if (!isNaN(val)) {
                    scaled.fontSize = `${Math.max(12, Math.round(val * 0.7))}px`;
                }
            }

            // Scale padding
            if (typeof style.padding === 'string') {
                scaled.padding = style.padding
                    .split(' ')
                    .map(part => {
                        const val = parseInt(part, 10);
                        if (!isNaN(val)) {
                            return `${Math.max(4, Math.round(val * 0.6))}px`;
                        }
                        return part;
                    })
                    .join(' ');
            }

            // Scale margin / marginBottom
            if (typeof style.marginBottom === 'string') {
                const val = parseInt(style.marginBottom, 10);
                if (!isNaN(val)) {
                    scaled.marginBottom = `${Math.max(4, Math.round(val * 0.6))}px`;
                }
            }

            return scaled;
        };

        const renderSingleElement = (element: any, idx: number) => {
            const style = selectedTemplate?.styles?.[element.type] || element.style || {};
            const scaledStyle = getMobileScaledStyle(style);
            
            let content = '';
            if (selectedTemplate?.content) {
                if (element.type === 'heading' && selectedTemplate.content.heading !== undefined) {
                    content = selectedTemplate.content.heading;
                } else if (element.type === 'subheading' && selectedTemplate.content.subheading !== undefined) {
                    content = selectedTemplate.content.subheading;
                } else if (element.type === 'button') {
                    const buttonKeys = Object.keys(selectedTemplate.content).filter(k => k.startsWith('button'));
                    if (buttonKeys.length > 0) {
                        content = selectedTemplate.content[buttonKeys[0]];
                    } else if (selectedTemplate.content.buttonText !== undefined) {
                        content = selectedTemplate.content.buttonText;
                    }
                }
            }
            if (!content) {
                content = element.content || element.placeholder || element.text || '';
            }

            return (
                <span key={idx} className={`${isFloatingBar ? "w-auto inline-block" : "w-full block"} urlpt-animate-entrance`} style={{ animationDelay: `${(idx * 0.08) + 0.15}s`, textAlign: isFullScreenMat ? 'center' : undefined }}>
                    {element.type === 'heading' && (
                        <h3
                            className="text-lg font-bold"
                            style={{
                                color: scaledStyle.color || '#ffffff',
                                textAlign: scaledStyle.textAlign || 'center',
                                fontSize: scaledStyle.fontSize || '1.5rem',
                                fontWeight: scaledStyle.fontWeight || 'bold',
                                marginBottom: isFloatingBar ? '0px' : scaledStyle.marginBottom || '16px',
                                whiteSpace: isFloatingBar ? 'nowrap' : 'normal'
                            }}
                        >
                            {content}
                        </h3>
                    )}
                    {element.type === 'subheading' && (
                        <h4
                            className="text-md font-medium"
                            style={{
                                color: scaledStyle.color || '#374151',
                                textAlign: scaledStyle.textAlign || 'center',
                                fontSize: scaledStyle.fontSize || '1rem',
                                fontWeight: scaledStyle.fontWeight || 'normal',
                                marginBottom: isFloatingBar ? '0px' : scaledStyle.marginBottom || '16px',
                                whiteSpace: isFloatingBar ? 'nowrap' : 'normal'
                            }}
                        >
                            {content}
                        </h4>
                    )}
                    {element.type === 'text' && (
                        <p
                            className="text-sm"
                            style={{
                                color: scaledStyle.color || '#6b7280',
                                textAlign: scaledStyle.textAlign || 'center',
                                fontSize: scaledStyle.fontSize || '0.875rem',
                                fontWeight: scaledStyle.fontWeight || 'normal',
                                marginBottom: isFloatingBar ? '0px' : scaledStyle.marginBottom || '16px',
                                whiteSpace: isFloatingBar ? 'nowrap' : 'normal'
                            }}
                        >
                            {content}
                        </p>
                    )}
                    {element.type === 'spinwheel' && (
                        <div className="flex flex-col items-center justify-center my-4">
                            <SpinWheelPreview options={Array.isArray(element.options) ? element.options : undefined} style={scaledStyle} />
                        </div>
                    )}
                    {element.type === 'timer' && (
                        <CampaignTimerPreview element={{ ...element, style: scaledStyle }} />
                    )}
                    {element.type === 'button' && (
                        <button
                            className={`px-4 py-2 rounded font-medium text-sm ${(isFloatingBar || isFullScreenMat) ? 'w-auto' : 'w-full'}`}
                            style={{
                                backgroundColor: scaledStyle.backgroundColor || '#FACC15',
                                color: scaledStyle.color || '#4C1D95',
                                border: scaledStyle.border || 'none',
                                borderRadius: scaledStyle.borderRadius || '25px',
                                fontSize: scaledStyle.fontSize || '16px',
                                fontWeight: scaledStyle.fontWeight || '600',
                                padding: scaledStyle.padding || '12px 24px',
                                cursor: 'pointer',
                                marginBottom: isFloatingBar ? '0px' : scaledStyle.marginBottom || '16px',
                                whiteSpace: isFloatingBar ? 'nowrap' : 'normal',
                                textAlign: 'center',
                                marginLeft: isFullScreenMat ? 'auto' : undefined,
                                marginRight: isFullScreenMat ? 'auto' : undefined
                            }}
                        >
                            {content || 'Button'}
                        </button>
                    )}
                    {element.type === 'link' && (
                        <a
                            href="#"
                            className="text-sm block text-center"
                            style={{
                                color: scaledStyle.color || '#ffffff',
                                textAlign: scaledStyle.textAlign || 'center',
                                fontSize: scaledStyle.fontSize || '14px',
                                textDecoration: scaledStyle.textDecoration || 'underline',
                                cursor: 'pointer',
                                marginBottom: isFloatingBar ? '0px' : scaledStyle.marginBottom || '16px',
                                whiteSpace: isFloatingBar ? 'nowrap' : 'normal'
                            }}
                        >
                            {content || 'Link'}
                        </a>
                    )}
                    {element.type === 'image' && (
                        <div className="text-center" style={{ marginBottom: scaledStyle.marginBottom || '16px' }}>
                            {element.src ? (
                                <img
                                    src={element.src}
                                    alt={element.alt || 'Campaign Image'}
                                    style={{
                                        width: scaledStyle.width || '100%',
                                        height: scaledStyle.height || 'auto',
                                        borderRadius: scaledStyle.borderRadius || '8px',
                                        margin: scaledStyle.margin || '0'
                                    }}
                                />
                            ) : (
                                <div
                                    className="bg-gray-200 rounded border-2 border-dashed border-gray-400 flex items-center justify-center"
                                    style={{
                                        width: scaledStyle.width || '200px',
                                        height: scaledStyle.height || '150px',
                                        margin: '0 auto'
                                    }}
                                >
                                    <span className="text-gray-500 text-sm">
                                        {content || 'Image Placeholder'}
                                    </span>
                                </div>
                            )}
                        </div>
                    )}
                    {element.type === 'radio' && (
                        <div
                            className="flex items-center mb-2"
                            style={{
                                padding: scaledStyle.margin || '8px 0',
                                color: scaledStyle.color || '#ffffff'
                            }}
                        >
                            <input
                                type="radio"
                                name="options"
                                className="mr-2"
                                style={{ cursor: 'pointer' }}
                            />
                            <label style={{ cursor: 'pointer', fontSize: scaledStyle.fontSize || '1rem' }}>
                                {content}
                            </label>
                        </div>
                    )}
                    {element.type === 'checkbox' && (
                        <div
                            className="flex items-center mb-2"
                            style={{
                                padding: scaledStyle.margin || '8px 0',
                                color: scaledStyle.color || '#ffffff'
                            }}
                        >
                            <input
                                type="checkbox"
                                className="mr-2"
                                style={{ cursor: 'pointer' }}
                            />
                            <label style={{ cursor: 'pointer', fontSize: scaledStyle.fontSize || '1rem' }}>
                                {content}
                            </label>
                        </div>
                    )}
                    {element.type === 'divider' && (
                        <div
                            style={{
                                height: scaledStyle.height || '2px',
                                backgroundColor: scaledStyle.backgroundColor || '#ffffff',
                                margin: scaledStyle.margin || '16px 0',
                                width: scaledStyle.width || '100%'
                            }}
                        />
                    )}
                    {element.type === 'video' && (
                        <div className="text-center" style={{ marginBottom: scaledStyle.marginBottom || '16px' }}>
                            {element.src ? (
                                <video
                                    width={scaledStyle.width || '100%'}
                                    height={scaledStyle.height || 'auto'}
                                    style={{
                                        margin: scaledStyle.margin || '16px 0',
                                        borderRadius: scaledStyle.borderRadius || '8px',
                                        width: scaledStyle.width || '100%',
                                        height: scaledStyle.height || 'auto'
                                    }}
                                    controls
                                >
                                    <source src={element.src} />
                                    Your browser does not support the video tag.
                                </video>
                            ) : (
                                <div
                                    className="bg-gray-300 rounded flex items-center justify-center"
                                    style={{
                                        width: scaledStyle.width || '100%',
                                        height: scaledStyle.height || '200px',
                                        margin: scaledStyle.margin || '16px 0',
                                        borderRadius: scaledStyle.borderRadius || '8px'
                                    }}
                                >
                                    <span className="text-gray-600">Video Placeholder</span>
                                </div>
                            )}
                        </div>
                    )}
                    {element.type === 'input' && (
                        <div className="mb-4">
                            <input
                                type="text"
                                placeholder={element.placeholder || element.content || 'Input'}
                                className="w-full rounded-lg border border-white/40 bg-white/10 p-3 text-white placeholder:text-white/70"
                                style={{
                                    backgroundColor: scaledStyle.backgroundColor || 'rgba(255,255,255,0.12)',
                                    color: scaledStyle.color || '#ffffff',
                                    fontSize: scaledStyle.fontSize || '1rem',
                                    fontFamily: scaledStyle.fontFamily || 'Arial, sans-serif',
                                    borderRadius: scaledStyle.borderRadius || '16px',
                                    border: scaledStyle.border || '1px solid rgba(255,255,255,0.35)'
                                }}
                            />
                        </div>
                    )}
                    {element.type === 'textarea' && (
                        <div className="mb-4">
                            <textarea
                                placeholder={element.placeholder || element.content || 'Enter text'}
                                className="w-full rounded-lg border border-white/40 bg-white/10 p-3 text-white placeholder:text-white/70"
                                style={{
                                    backgroundColor: scaledStyle.backgroundColor || 'rgba(255,255,255,0.12)',
                                    color: scaledStyle.color || '#ffffff',
                                    fontSize: scaledStyle.fontSize || '1rem',
                                    fontFamily: scaledStyle.fontFamily || 'Arial, sans-serif',
                                    borderRadius: scaledStyle.borderRadius || '16px',
                                    border: scaledStyle.border || '1px solid rgba(255,255,255,0.35)',
                                    minHeight: scaledStyle.minHeight || '120px'
                                }}
                            />
                        </div>
                    )}
                </span>
            );
        };

        const renderAllContent = () => {
            if (splitElement && !isMobile) {
                // Desktop split view
                const splitIndex = elements.findIndex((el) => el.id === splitElement.id);
                const otherElements = elements.filter((el) => el.id !== splitElement.id);
                return (
                    <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "24px", width: "100%" }}>
                        <div style={{ flex: "1", display: "flex", justifyContent: "center", minWidth: "0" }}>
                            {renderSingleElement(splitElement, splitIndex)}
                        </div>
                        <div style={{ flex: "1", display: "flex", flexDirection: "column", gap: "12px", minWidth: "0" }}>
                            {otherElements.map((el, i) => renderSingleElement(el, i))}
                        </div>
                    </div>
                );
            }

            // Normal sequential view
            return (
                <div style={{ display: 'flex', flexDirection: (isFloatingBar && !isMobile) ? 'row' : 'column', width: (isFloatingBar && !isMobile) ? 'auto' : '100%', gap: (isFloatingBar && !isMobile) ? '16px' : '8px', alignItems: 'center' }}>
                    {elements.map((el, i) => renderSingleElement(el, i))}
                </div>
            );
        };

        if (isMobile) {
            return (
                <div
                    style={{
                        width: '300px',
                        height: '550px',
                        transform: 'scale(0.5466)',
                        transformOrigin: 'top left',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                    }}
                >
                    <div
                        className={
                            isFloatingBar
                                ? "p-3 flex flex-col justify-center items-center gap-2 overflow-hidden shadow"
                                : isFullScreenMat
                                    ? "p-4 flex flex-col justify-center items-center shadow border border-black/5 overflow-y-auto"
                                    : "p-4 flex flex-col shadow border border-black/5 overflow-y-auto"
                        }
                        style={{
                            background: mainColor,
                            boxSizing: 'border-box',
                            ...getMobilePreviewStyle(subCategory, floatPosition)
                        }}
                    >
                        {renderAllContent()}
                        <div
                            className="p-1 text-[8px] text-gray-400 text-left pl-2 flex items-center gap-1"
                            style={
                                subCategory === "Full Screen Welcome Mat"
                                    ? { position: "absolute", bottom: 0, left: 0, right: 0, zIndex: 20 }
                                    : { marginTop: "auto", width: "100%" }
                            }
                        >
                            Made with <span className="text-red-500">❤️</span> by Mimz
                        </div>
                    </div>
                </div>
            );
        } else {
            return (
                <div
                    style={{
                        width: '250%',
                        height: '250%',
                        transform: 'scale(0.4)',
                        transformOrigin: 'top left',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        pointerEvents: 'none'
                    }}
                >
                    <div
                        className={
                            isFloatingBar
                                ? "p-4 flex flex-row justify-center items-center gap-6 overflow-hidden shadow-2xl w-[100%]"
                                : isSideBar
                                    ? "p-6 flex flex-col justify-start items-stretch shadow-2xl border border-black/10 overflow-y-auto h-full"
                                    : isFullScreenMat
                                        ? "p-6 flex flex-col justify-center items-center shadow-2xl border border-black/10 overflow-y-auto"
                                        : "p-6 flex flex-col shadow-2xl border border-black/10 overflow-y-auto"
                        }
                        style={{
                            background: mainColor,
                            boxSizing: 'border-box',
                            pointerEvents: 'auto',
                            ...getPreviewPositionStyle(subCategory, floatPosition)
                        }}
                    >
                        {renderAllContent()}
                        <div
                            className={`p-1 text-sm text-gray-400 text-left flex items-center gap-1 ${isFloatingBar ? 'w-auto' : 'w-full self-start'}`}
                            style={
                                subCategory === "Full Screen Welcome Mat"
                                    ? { position: "absolute", bottom: "16px", left: "20px", zIndex: 20 }
                                    : { marginTop: isFloatingBar ? "0px" : "16px", position: "relative" }
                            }
                        >
                            Made with <span className="text-red-500">❤️</span> by Mimz
                        </div>
                    </div>
                </div>
            );
        }
    };

    const renderTeaserPreview = (isMobile: boolean) => {
        const mainColor = selectedTemplate?.backgroundColor || selectedTemplate?.templateId?.backgroundColor || selectedTemplate?.mainColor || selectedTemplate?.templateId?.mainColor || '#6B21A8';

        let teaserText = selectedTemplate?.teaserText || 'Show Offer';
        if (teaserText === 'Still Interested?' || teaserText === 'Still Interested') {
            teaserText = 'Show Offer';
        }

        const subCat = (selectedTemplate?.subCategory || '').toLowerCase();
        const name = (selectedTemplate?.name || '').toLowerCase();
        if ((subCat.includes('black friday') || name.includes('black friday')) && !selectedTemplate?.teaserText) {
            teaserText = 'Black Friday Deal';
        }

        return (
            <div
                className="z-10 flex items-center shadow-lg transition-all duration-300 font-sans select-none"
                style={{
                    background: mainColor,
                    color: '#FFFFFF',
                    borderRadius: '0.5rem',
                    padding: isMobile ? '4px 10px' : '6px 16px',
                    marginBottom: isMobile ? '12px' : '16px',
                    marginLeft: isMobile ? '12px' : '16px',
                    fontSize: isMobile ? '10px' : '14px',
                    fontWeight: '600',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: isMobile ? '6px' : '10px',
                }}
            >
                {/* Teaser Text */}
                <span style={{ color: '#FFFFFF', whiteSpace: 'nowrap' }}>{teaserText}</span>

                {/* Divider */}
                <span
                    style={{
                        width: '1px',
                        height: isMobile ? '10px' : '14px',
                        backgroundColor: 'rgba(255,255,255,0.3)'
                    }}
                />

                {/* Close Button */}
                <span
                    style={{
                        fontWeight: 'bold',
                        fontSize: isMobile ? '10px' : '14px',
                        color: 'rgba(255,255,255,0.8)',
                        cursor: 'pointer',
                        paddingRight: isMobile ? '2px' : '4px'
                    }}
                >
                    ✕
                </span>
            </div>
        );
    };

    const elementsToRender = selectedTemplate?.elements?.length > 0
        ? selectedTemplate.elements
        : selectedTemplate?.templateId?.elements;

    const hasLiveElements = elementsToRender && elementsToRender.length > 0;

    if (mode === 'live') {
        return (
            <div className="fixed inset-0 w-full h-full overflow-hidden" style={{ zIndex: 10 }}>
                <div className="absolute inset-0 bg-transparent z-0" />
                <div className="relative w-full h-full z-10">
                    {currentPage === 'teaser-page' ? (
                        renderTeaserPreview(false)
                    ) : currentPage === 'main-page' && hasLiveElements ? (
                        renderTemplateElements(elementsToRender, false)
                    ) : null}
                </div>

                {/* Float controls to switch between main and teaser */}
                <div className="absolute bottom-4 left-4 flex gap-2 z-50 bg-white p-2 rounded shadow-lg border">
                    <button
                        onClick={showMain}
                        className={`px-3 py-1 rounded text-sm ${currentPage === 'main-page' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800'}`}
                    >
                        Main Popup
                    </button>
                    <button
                        onClick={showTeaser}
                        className={`px-3 py-1 rounded text-sm ${currentPage === 'teaser-page' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800'}`}
                    >
                        Teaser
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 flex items-center justify-center z-[2147483647] p-4">
            <div className="w-[98%] h-[95%] bg-white shadow-lg rounded-lg flex flex-col">
                {/* Top div: 5% height for close button */}
                <div className="h-[5%] bg-blue-100 flex justify-end items-center pr-2">
                    <button
                        className="text-gray-500 p-2 rounded-full"
                        onClick={() => setSelectedTemplate(null)}
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Middle div: Main content area */}
                <div className="h-[73%] bg-gray-50 p-4 flex flex-row items-center justify-center gap-6 overflow-hidden border-y border-gray-200">
                    {/* Desktop Preview Container */}
                    <div className="flex flex-col items-center bg-white p-4 border rounded-lg shadow-sm" style={{ width: '55%', height: '100%' }}>
                        <span className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wider font-sans">Desktop View</span>
                        <div
                            className="relative rounded-lg border overflow-hidden bg-gray-100 w-full flex-1"
                            style={{
                                backgroundImage: `url('https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/wireframe_new.png')`,
                                backgroundRepeat: 'no-repeat',
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                            }}
                        >
                            <div className={`relative h-full w-full flex ${currentPage === 'teaser-page' ? 'items-end justify-start' : 'items-center justify-center'}`}>
                                {currentPage === 'teaser-page' ? (
                                    renderTeaserPreview(false)
                                ) : currentPage === 'main-page' && hasLiveElements ? (
                                    renderTemplateElements(elementsToRender, false)
                                ) : (
                                    <img
                                        src={currentImage}
                                        alt="Preview"
                                        className="z-10 rounded-[8px] object-contain transition-all duration-300 w-[80%] h-[70%]"
                                        style={{ 
                                            ...getPreviewPositionStyle(selectedTemplate?.subCategory || selectedTemplate?.templateId?.subCategory || '', selectedTemplate?.floatPosition || selectedTemplate?.templateId?.floatPosition || '')
                                        }}
                                    />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Mobile Preview Container */}
                    <div className="w-[240px] h-full flex flex-col items-center bg-white p-4 border rounded-lg shadow-sm">
                        <span className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wider font-sans">Mobile View</span>
                        <div
                            className="relative rounded-[28px] shadow-md overflow-hidden border-[8px] border-gray-800 bg-white"
                            style={{
                                width: '180px',
                                height: '320px',
                                flexShrink: 0
                            }}
                        >
                            {/* Camera notch */}
                            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 h-2.5 w-16 bg-gray-800 rounded-b-md z-20"></div>

                            <div className="w-full h-full relative bg-gray-100 overflow-hidden"
                                style={{
                                    backgroundImage: `url('https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/wireframe_new.png')`,
                                    backgroundRepeat: 'no-repeat',
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center',
                                }}
                            >
                                <div className={`relative h-full w-full flex ${currentPage === 'teaser-page' ? 'items-end justify-start' : 'items-center justify-center'}`}>
                                    {currentPage === 'teaser-page' ? (
                                        renderTeaserPreview(true)
                                    ) : currentPage === 'main-page' && hasLiveElements ? (
                                        renderTemplateElements(elementsToRender, true)
                                    ) : (
                                        <div style={{ transform: 'scale(0.5466)', transformOrigin: 'top left', width: '300px', height: '550px' }}>
                                            <img
                                                src={currentImage}
                                                alt="Preview"
                                                className="z-10 rounded-[8px] object-contain transition-all duration-300 p-2 h-full w-full"
                                                style={{ 
                                                    ...getMobilePreviewStyle(selectedTemplate?.subCategory || selectedTemplate?.templateId?.subCategory || '', selectedTemplate?.floatPosition || selectedTemplate?.templateId?.floatPosition || '')
                                                }}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Button and Description - 15% */}
                    <div className="w-[20%] h-full flex flex-col justify-between bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                        <div>
                            <>
                                <div className="flex items-center gap-2 mb-2"
                                    style={{
                                        alignItems: 'flex-start',
                                        marginTop: '10px'
                                    }}
                                >
                                    <img
                                        src="https://urlpt-assets.s3.ap-south-1.amazonaws.com/template-assets/analytics_6104042.png"
                                        alt="Tracking Icon"
                                        className="w-[30px] h-[30px] flex items-start"
                                    />

                                    <h2 className="text-[12px] font-semibold text-left flex items-start text-gray-800">
                                        Following tracking detail will be available
                                    </h2>

                                </div>
                                <ul className="list-disc list-inside text-sm text-gray-600">
                                    {(selectedTemplate.trackingElement && selectedTemplate.trackingElement.length > 0
                                        ? selectedTemplate.trackingElement
                                        : ['Close Button', 'Primary Button', 'Teaser']
                                    ).map((item: string, index: number) => (
                                        <li key={index}>{item}</li>
                                    ))}
                                </ul>
                            </>
                        </div>

                        {campaignId && (
                            <button className="bg-blue-600 text-white font-medium py-2 px-4 rounded-lg hover:bg-blue-700 transition duration-200 w-full shadow-sm"
                                onClick={handleUse}
                            >
                                Use Template
                            </button>
                        )}
                    </div>
                </div>

                {/* Bottom div: 22% height */}
                <div className="h-[22%] bg-green-100 flex flex-row items-center gap-3 p-2 overflow-hidden">
                    {/* First Column */}
                    <div
                        className="flex flex-col items-center gap-1 h-full cursor-pointer"
                        onClick={showMain}
                    >
                        <div
                            className="h-[calc(100%-24px)] w-[166px] bg-gray-100 rounded flex items-center justify-center overflow-hidden border border-gray-300 shadow-sm"
                            style={{
                                backgroundImage: `url('https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/wireframe_new.png')`,
                                backgroundRepeat: 'no-repeat',
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                            }}
                        >
                            <img
                                src={selectedTemplate?.previewImage}
                                alt="Preview"
                                className="h-[90%] w-[90%] object-contain"
                            />
                        </div>
                        <div className="text-sm font-medium h-6">Main Page</div>
                    </div>

                    {/* Arrow */}
                    <div className="flex items-center justify-center h-full">
                        <div className="text-xl font-bold text-gray-700">→</div>
                    </div>

                    {/* Second Column */}
                    <div
                        className="flex flex-col items-center gap-1 h-full cursor-pointer"
                        onClick={showTeaser}
                    >
                        <div
                            className="relative h-[calc(100%-24px)] w-[166px] bg-gray-100 rounded flex items-end justify-start overflow-hidden border border-gray-300 shadow-sm"
                            style={{
                                backgroundImage: `url('https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/wireframe_new.png')`,
                                backgroundRepeat: 'no-repeat',
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                            }}
                        >
                            {renderTeaserPreview(true)}
                        </div>
                        <div className="text-sm font-medium h-6">Teaser</div>
                    </div>
                </div>
            </div>
        </div>
    );
}