import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import apiCall from '../../utils/apiInterceptor';

export default function CampaignLivePreview() {
    const { id } = useParams();
    const [campaign, setCampaign] = useState<any>(null);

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

        // Use the preview script from localStorage if available (allows previewing unsaved changes!)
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
            // Clean up old overlays
            const existingOverlays = document.querySelectorAll('#MimzOverlay, .urlpt-teaser-container, .dynamic-template-mini-btn, [id^="urlpt-"]');
            existingOverlays.forEach(el => el.remove());

            // FORCE clear localStorage flags so that the popup ALWAYS appears,
            // and does not start in teaser or closed mode just because we tested it before
            localStorage.removeItem(`${campaign._id}`);
            localStorage.removeItem(`${campaign._id}_teaser`);
            if (campaign.templateId && campaign.templateId._id) {
                localStorage.removeItem(`${campaign.templateId._id}`);
                localStorage.removeItem(`${campaign.templateId._id}_teaser`);
            }

            // Create script and inject it
            const script = document.createElement('script');
            script.type = 'text/javascript';
            script.innerHTML = campaign.popUpContent;

            document.body.appendChild(script);

            // Create professional toaster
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
            
            // Add keyframes for animation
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
                    if (document.body.contains(toaster)) {
                        toaster.remove();
                    }
                    if (document.head.contains(styleEl)) {
                        styleEl.remove();
                    }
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
                        if (document.body.contains(toaster)) {
                            toaster.remove();
                        }
                        if (document.head.contains(styleEl)) {
                            styleEl.remove();
                        }
                    }, 500);
                }, 2000);
            });

            return () => {
                const overlays = document.querySelectorAll('#MimzOverlay, .urlpt-teaser-container, .dynamic-template-mini-btn, [id^="urlpt-"]');
                overlays.forEach(el => el.remove());
                if (document.body.contains(script)) {
                    document.body.removeChild(script);
                }
                if (document.body.contains(toaster)) {
                    toaster.remove();
                }
                document.body.style.overflow = '';
            };
        }
    }, [campaign]);

    if (!campaign) {
        return <div className="p-4">Loading preview...</div>;
    }

    return (
        <div className="w-full h-screen bg-white relative overflow-hidden">
            <iframe 
                src="http://localhost:3001/"
                className="w-full h-full border-0"
                title="Live Preview Website"
            />
        </div>
    );
}
