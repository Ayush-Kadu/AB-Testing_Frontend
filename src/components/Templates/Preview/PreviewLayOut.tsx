import { useEffect, useState } from "react";
import apiCall from "../../../utils/apiInterceptor";
import { useNavigate } from "react-router-dom";

interface TemplatePreviewLayoutProps {
    selectedTemplate?: any;
    setSelectedTemplate: any;
    campaignId?: any
}

export default function TemplatePreviewLayout({ selectedTemplate, setSelectedTemplate, campaignId }: TemplatePreviewLayoutProps) {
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

    return (
        <div className="fixed inset-0 flex items-center justify-center z-[2147483647] p-4">
            <div className="w-[98%] h-[95%] bg-white shadow-lg rounded-lg flex flex-col">
                {/* Top div: 10% height for close button */}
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
                <div className="h-[73%] bg-gray-50 p-4">
                    <div className="flex flex-row items-stretch flex-col gap-4 h-full">
                        {/* Desktop Preview Section - 60% */}
                        <section
                            className="relative w-[60%] h-full"
                            style={{
                                backgroundImage: `url('https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/wireframe_new.png')`,
                                backgroundRepeat: 'no-repeat',
                                backgroundSize: 'contain',
                                backgroundPosition: 'center',
                            }}
                        >
                            {/* Overlay */}
                            <div className="absolute inset-0 bg-black opacity-50 z-0 rounded-[8px]" />

                            {/* Image */}
                            <div className={`relative h-full w-full flex ${currentPage === 'teaser-page' ? 'items-end justify-start' : 'items-center justify-center'}`}>
                                <img
                                    src={currentImage}
                                    alt="Preview"
                                    className={`z-10 rounded-[8px] object-contain transition-all duration-300 ${currentPage === 'teaser-page' ? 'w-[40%] h-[10%] mb-4 ml-4' : 'w-[80%] h-[70%]'
                                        }`}
                                />
                            </div>
                        </section>

                        {/* Mobile Preview Section - 25% */}
                        <section className="relative w-[20%] h-full m-[5px]">
                            <div className="absolute inset-0 bg-black opacity-50 z-0 rounded-[8px]" />
                            <div className="relative h-full w-full">
                                <img
                                    src={currentImage}
                                    alt="Preview"
                                    className={`z-10 rounded-[8px] object-contain p-2 h-full w-full transition-all duration-300 ${currentPage === 'teaser-page' ? 'object-left-bottom' : 'object-center'
                                        }`}
                                />
                            </div>
                        </section>

                        {/* Button and Description - 15% */}
                        <div className="w-[15%] flex flex-col justify-between">
                            <div>
                                {/* <p className="text-sm text-gray-600">
                                    {selectedTemplate?.description}
                                </p> */}
                                {selectedTemplate.trackingElement && selectedTemplate.trackingElement.length > 0 && (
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
                                                style={{ top: 0 }}
                                            />

                                            <h2 className="text-[12px] font-semibold text-left flex items-start">
                                                Following tracking detail will be available
                                            </h2>

                                        </div>
                                        <ul className="list-disc list-inside text-sm text-black-500">
                                            {selectedTemplate.trackingElement.map((item: string, index: number) => (
                                                <li key={index}>{item}</li>
                                            ))}
                                        </ul>
                                    </>
                                )}

                            </div>

                            {campaignId && (
                                <button className="bg-blue-600 text-white font-medium py-2 px-4 rounded-lg hover:bg-blue-700 transition duration-200 w-full"
                                    onClick={handleUse}
                                >
                                    Use Template
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Bottom div: 20% height */}
                <div className="h-[22%] bg-green-100 flex flex-row items-center gap-3 p-2 overflow-hidden">
                    {/* First Column */}
                    <div
                        className="flex flex-col items-center gap-1 h-full cursor-pointer"
                        onClick={showMain}
                    >
                        <div className="h-[calc(100%-24px)] w-[166px] bg-[#505763] rounded flex items-center justify-center overflow-hidden">
                            <img
                                src={selectedTemplate?.previewImage}
                                alt="Preview"
                                className="h-full w-full object-contain"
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
                        <div className="relative h-[calc(100%-24px)] w-[166px] bg-[#343a40] rounded flex items-center justify-center overflow-hidden">
                            <img
                                src={selectedTemplate?.teaserImage}
                                alt="Teaser Image"
                                className="absolute bottom-0 left-2 h-[30px] w-[80px] object-contain"
                            />
                        </div>
                        <div className="text-sm font-medium h-6">Teaser</div>
                    </div>
                </div>
            </div>
        </div>
    );
}