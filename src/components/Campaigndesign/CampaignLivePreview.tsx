import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import apiCall from '../../utils/apiInterceptor';
import { Monitor, Smartphone } from 'lucide-react';

export default function CampaignLivePreview() {
    const { id } = useParams();
    const [campaign, setCampaign] = useState<any>(null);
    const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');

    useEffect(() => {
        const fetchCampaign = async () => {
            try {
                const res: any = await apiCall.get(`/campaign/get-campaign/${id}`);
                if (res.success) {
                    setCampaign(res.data);
                }
            } catch (error) {
                console.error(error);
            }
        };

        const previewScript = localStorage.getItem('previewScript');
        if (previewScript) {
            setCampaign({ _id: id, popUpContent: previewScript });
            localStorage.removeItem('previewScript');
        } else if (id) {
            fetchCampaign();
        }
    }, [id]);

    useEffect(() => {
        if (campaign && campaign.popUpContent) {
            localStorage.removeItem(campaign._id);
            localStorage.removeItem(campaign._id + '_teaser');
            if (campaign.templateId && campaign.templateId._id) {
                localStorage.removeItem(campaign.templateId._id);
                localStorage.removeItem(campaign.templateId._id + '_teaser');
            }

            const toaster = document.createElement('div');
            toaster.innerHTML = `
                <div style="display: flex; align-items: center; gap: 12px;">
                    <div style="background-color: rgba(59, 130, 246, 0.1); padding: 8px; border-radius: 50%;">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="12" y1="16" x2="12" y2="12"></line>
                            <line x1="12" y1="8" x2="12.01" y2="8"></line>
                        </svg>
                    </div>
                    <div style="display: flex; flex-direction: column;">
                        <span style="color: #ffffff; font-weight: 600; font-size: 14px; letter-spacing: 0.3px;">Live Preview Active</span>
                        <span style="color: #9ca3af; font-size: 12px; margin-top: 2px;">This is how users will see your campaign.</span>
                    </div>
                </div>
                <div style="position: absolute; bottom: 0; left: 0; height: 3px; background-color: #3b82f6; width: 100%; border-radius: 0 0 12px 12px; animation: shrink 10s linear forwards;"></div>
            `;
            
            const styleEl = document.createElement('style');
            styleEl.innerHTML = `
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes shrink {
                    from { width: 100%; }
                    to { width: 0%; }
                }
            `;
            document.head.appendChild(styleEl);

            toaster.style.position = 'fixed';
            toaster.style.top = '24px';
            toaster.style.right = '24px';
            toaster.style.backgroundColor = 'rgba(17, 24, 39, 0.95)';
            toaster.style.backdropFilter = 'blur(10px)';
            toaster.style.border = '1px solid rgba(255, 255, 255, 0.1)';
            toaster.style.padding = '16px 20px';
            toaster.style.borderRadius = '12px';
            toaster.style.zIndex = '99999999';
            toaster.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 10px 10px -5px rgba(0, 0, 0, 0.1)';
            toaster.style.fontFamily = 'system-ui, -apple-system, sans-serif';
            toaster.style.transition = 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
            toaster.style.animation = 'slideInRight 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards';
            toaster.style.minWidth = '300px';
            toaster.style.overflow = 'hidden';
            
            document.body.appendChild(toaster);

            let timeoutId = setTimeout(() => {
                toaster.style.opacity = '0';
                toaster.style.transform = 'translateY(-20px) scale(0.95)';
                setTimeout(() => {
                    if (document.body.contains(toaster)) toaster.remove();
                    if (document.head.contains(styleEl)) styleEl.remove();
                }, 500);
            }, 10000);

            toaster.addEventListener('mouseenter', () => {
                clearTimeout(timeoutId);
                const bar = toaster.querySelector('div:last-child') as HTMLElement;
                if (bar) bar.style.animationPlayState = 'paused';
            });
            
            toaster.addEventListener('mouseleave', () => {
                const bar = toaster.querySelector('div:last-child') as HTMLElement;
                if (bar) bar.style.animationPlayState = 'running';
                timeoutId = setTimeout(() => {
                    toaster.style.opacity = '0';
                    toaster.style.transform = 'translateY(-20px) scale(0.95)';
                    setTimeout(() => {
                        if (document.body.contains(toaster)) toaster.remove();
                        if (document.head.contains(styleEl)) styleEl.remove();
                    }, 500);
                }, 2000);
            });

            return () => {
                if (document.body.contains(toaster)) toaster.remove();
                if (document.head.contains(styleEl)) styleEl.remove();
            };
        }
    }, [campaign]);

    if (!campaign) {
        return <div className="p-4">Loading preview...</div>;
    }

    const srcDoc = `
<!DOCTYPE html>
<html>
<head>
    <style>
        body, html { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; }
        iframe { width: 100%; height: 100%; border: none; }
    </style>
</head>
<body>
    <iframe src="http://localhost:3001/"></iframe>
    <script>
        ${campaign.popUpContent}
    </script>
</body>
</html>
    `;

    return (
        <div className="w-full h-screen bg-gray-100 relative overflow-hidden flex flex-col items-center justify-center">
            {/* Bottom Right Toolbar */}
            <div className="absolute bottom-6 right-6 z-[9999999] bg-white rounded-lg shadow-lg border border-gray-200 p-1 flex items-center">
                <button
                    className={`px-4 py-2 rounded-md text-sm flex items-center gap-2 transition-all ${viewMode === "desktop"
                        ? "bg-blue-600 text-white shadow"
                        : "text-gray-600 hover:bg-gray-100"
                        }`}
                    onClick={() => setViewMode("desktop")}
                >
                    <Monitor size={16} />
                    <span className="font-medium">Desktop</span>
                </button>
                <button
                    className={`px-4 py-2 rounded-md text-sm flex items-center gap-2 transition-all ${viewMode === "mobile"
                        ? "bg-blue-600 text-white shadow"
                        : "text-gray-600 hover:bg-gray-100"
                        }`}
                    onClick={() => setViewMode("mobile")}
                >
                    <Smartphone size={16} />
                    <span className="font-medium">Mobile</span>
                </button>
            </div>

            {/* Preview Frame */}
            <div className={`transition-all duration-500 ease-in-out ${
                viewMode === 'mobile' 
                ? 'w-[375px] h-[812px] shadow-2xl rounded-[3rem] overflow-hidden border-[14px] border-gray-900 mt-16 bg-white relative' 
                : 'w-full h-full relative'
            }`}>
                <iframe 
                    srcDoc={srcDoc}
                    className="w-full h-full border-0 bg-white"
                    title="Live Preview Website"
                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                />
            </div>
        </div>
    );
}
