import React, { useEffect, useState, useRef } from 'react';
import apiCall from '../../utils/apiInterceptor';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import EmailCampaignBuilder from './SendAction/EmailCampaign';
import Offer from './Templates/OnsiteAction/LightBoxPopup/Offer';
import SidebarOffer from './Templates/OnsiteAction/LightBoxPopup/SidebarOffer';
import WelcomeMat from './Templates/OnsiteAction/LightBoxPopup/FullScreenMat1';
import ContentUnlock from './Templates/OnsiteAction/LightBoxPopup/FullScreenMat1';
import FloatingBar from './Templates/OnsiteAction/LightBoxPopup/FloatingBar';
import CountdownTimer from './Templates/OnsiteAction/LightBoxPopup/CountDownTimer';
import BlackFriday from './Templates/OnsiteAction/LightBoxPopup/BlackFriday';
import NewProducts from './Templates/OnsiteAction/LightBoxPopup/NewProdcuts';
import LeftSidebarOffer from './Templates/OnsiteAction/LightBoxPopup/LeftSidebar';
import BlackFridayBottom from './Templates/OnsiteAction/FloatingBars/BlackFridayBottom';
import DynamicTemplateRenderer from './DynamicTemplateRenderer';
import SpinWheel from './Templates/OnsiteAction/LightBoxPopup/SpinWheel';
import BackButton from '../common/BackButton';

const BUILTIN_TEMPLATE_SLUGS = [
    'offer',
    'sidebar_offer',
    'welcome_screen_mat',
    'content_unlock',
    'floating_bar',
    'countdown_timer',
    'black_friday',
    'new_products',
    'left_sidebar_offer',
    'black_friday_bottom_bar',
];

const templateHasSpinWheel = (template: any) => {
    const subCategory = template?.subCategory?.toString().toLowerCase();
    const slug = template?.templateId?.slug?.toString().toLowerCase();

    // Only treat built-in spin wheel templates as special cases.
    // Custom dynamic templates with a spinwheel element must still render through DynamicTemplateRenderer.
    return (
        subCategory === 'spin and win coupon wheel' ||
        slug === 'spinwheel'
    );
};

const CampaignBuilder: React.FC = () => {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate()
    const [currentTemplate, setCurrentTemplate] = useState<any>({})
    const contentRef: any = useRef({});

    const fetchCampaign = async (campaignId: string) => {
        try {
            if (!campaignId) {
                alert('Please provide a template id')
                return
            }
            let campaign: any = await apiCall.get('/campaign/get-campaign/' + campaignId)
            if (campaign.success) {
                campaign = campaign?.data
                console.log('CampaignBuilder - Fetched campaign:', campaign);
                console.log('CampaignBuilder - Template ID:', campaign?.templateId);
                console.log('CampaignBuilder - Template slug:', campaign?.templateId?.slug);
                
                // Check if templateId exists and fetch full template if needed
                let templateData = campaign?.templateId;

                // If no templateId in campaign data, check location state
                if (!templateData && location.state?.templateId) {
                    console.log('CampaignBuilder - No templateId in campaign, using state:', location.state.templateId);
                    templateData = location.state.templateId;
                }

                const templateIdValue = typeof templateData === 'string'
                    ? templateData
                    : templateData?.id || templateData?._id || null;

                const shouldFetchTemplate = Boolean(templateIdValue) && (
                    typeof templateData === 'string' ||
                    typeof templateData === 'object' && (!Array.isArray(templateData.elements) || templateData.elements.length === 0)
                );

                if (shouldFetchTemplate) {
                    try {
                        const templateRes: any = await apiCall.get('templates/get-template/' + templateIdValue);
                        if (templateRes.success && templateRes.data) {
                            console.log('CampaignBuilder - Fetched full template:', templateRes.data);
                            campaign.templateId = templateRes.data;
                        }
                    } catch (templateError) {
                        console.log('CampaignBuilder - Could not fetch full template:', templateError);
                    }
                } else if (templateData && typeof templateData === 'object' && Array.isArray(templateData.elements) && templateData.elements.length > 0) {
                    campaign.templateId = templateData;
                }
                
                setCurrentTemplate(campaign)
            }
        } catch (error) {
            console.log('error: ', error);

        }
    }

    useEffect(() => {

        if (id) {
            fetchCampaign(id)
        }
    }, [id])

    const handleSubmit = async (status: any) => {
        if (contentRef.current && contentRef.current.getData) {
            const data = contentRef.current.getData();
            const payload: any = {
                popUpContent: data?.popUpContent,
                status: status,
                hasContent: true,
                content: data?.content,
                styles: data?.styles,
                imageUrl: data?.imageUrl,
                subject: data?.subject // Add subject field for email campaigns
            }

            if (data?.elements?.length) {
                payload['elements'] = data.elements
            } else if (Array.isArray(currentTemplate?.elements) && currentTemplate.elements.length) {
                // Preserve existing template elements for spin wheel / dynamic template campaigns.
                payload['elements'] = currentTemplate.elements;
            }

            if (data?.productUrl) {
                payload['productUrl'] = data?.productUrl
            }
            if (data?.teaserText) {
                payload['teaserText'] = data?.teaserText
            }
            if (data?.appName) {
                payload['appName'] = data?.appName
            }
            if (data?.showTeaser !== undefined) {
                payload['showTeaser'] = data?.showTeaser
            }
            if (data?.teaserText) {
                payload['teaserText'] = data?.teaserText
            }
            if (data?.whatsappTemplate) {
                payload['whatsappTemplate'] = data?.whatsappTemplate
            }
            
            // Add filters to payload if they exist
            if (currentTemplate?.filters && currentTemplate.filters.length > 0) {
                payload['filters'] = currentTemplate.filters;
                console.log('🔍 Adding filters to payload:', currentTemplate.filters);
            }
            
            const res: any = await apiCall.put('/campaign/script-update/' + currentTemplate._id, payload)
            if (res.success) {
                toast.success('Campaign saved successfully.')
                setTimeout(() => {
                    navigate(`/campaign`)
                }, 1500);
            }
        }
    }

    return (
        <>
            <div className="sticky top-16 z-50 h-1rem bg-white border-b border-gray-200 flex items-center justify-between px-4 border-t-1 border-[#ddd]">
                <span className="text-sm font-medium text-gray-800">
                    <BackButton/>
                    {`${currentTemplate.category}/${currentTemplate.subCategory}`}
                </span>

                <div className="flex items-center space-x-2">
                    <button
                        className="px-4 py-2 text-sm text-white rounded"
                        style={{ backgroundColor: '#5856d6' }}
                        onClick={() => handleSubmit('draft')}
                    >
                        Draft
                    </button>
                    <button
                        className="px-4 py-2 text-sm text-white rounded"
                        style={{ backgroundColor: '#22c55e' }}
                        onClick={() => handleSubmit('published')}
                    >
                        Publish
                    </button>
                </div>


            </div>


            {currentTemplate.category === 'Onsite Action' && (
                <div className="flex bg-gray-100 h-[100vh]">
                    {currentTemplate?.templateId?.slug === 'offer' && <Offer
                        ref={contentRef}
                        currentTemplate={currentTemplate}
                    />}
                    {currentTemplate?.templateId?.slug === 'sidebar_offer' && <SidebarOffer
                        ref={contentRef}
                        currentTemplate={currentTemplate}
                    />}
                    {currentTemplate?.templateId?.slug === 'welcome_screen_mat' && <WelcomeMat
                        ref={contentRef}
                        currentTemplate={currentTemplate}
                    />}
                    {currentTemplate?.templateId?.slug === 'content_unlock' && <ContentUnlock
                        ref={contentRef}
                        currentTemplate={currentTemplate}
                    />}
                    {currentTemplate?.templateId?.slug === 'floating_bar' && <FloatingBar
                        ref={contentRef}
                        currentTemplate={currentTemplate}
                    />}
                    {currentTemplate?.templateId?.slug === 'countdown_timer' && <CountdownTimer
                        ref={contentRef}
                        currentTemplate={currentTemplate}
                    />}
                    {currentTemplate?.templateId?.slug === 'black_friday' && <BlackFriday
                        ref={contentRef}
                        currentTemplate={currentTemplate}
                    />}
                    {currentTemplate?.templateId?.slug === 'new_products' && <NewProducts
                        ref={contentRef}
                        currentTemplate={currentTemplate}
                    />}
                    {currentTemplate?.templateId?.slug === 'left_sidebar_offer' && <LeftSidebarOffer
                        ref={contentRef}
                        currentTemplate={currentTemplate}
                    />}
                    {currentTemplate?.templateId?.slug === 'black_friday_bottom_bar' && <BlackFridayBottom
                        ref={contentRef}
                        currentTemplate={currentTemplate}
                    />}
                    {templateHasSpinWheel(currentTemplate) && (
                        <SpinWheel
                            ref={contentRef}
                            currentTemplate={currentTemplate}
                        />
                    )}
                    {/* Dynamic template renderer for templates created through template manager */}
                    {currentTemplate?.templateId && !templateHasSpinWheel(currentTemplate) && !BUILTIN_TEMPLATE_SLUGS.includes(currentTemplate?.templateId?.slug) && (
                        <>
                            {console.log('CampaignBuilder - Using DynamicTemplateRenderer for slug:', currentTemplate?.templateId?.slug)}
                            {console.log('CampaignBuilder - Passing template data to DynamicTemplateRenderer:', currentTemplate.templateId)}
                            <DynamicTemplateRenderer
                                ref={contentRef}
                                currentTemplate={currentTemplate}
                                campaignId={currentTemplate._id}
                            />
                        </>
                    )}
                </div>
            )}

            {(currentTemplate?.category === 'Send Action' && currentTemplate.subCategory === 'Email') && (
                <EmailCampaignBuilder ref={contentRef} template={currentTemplate} />
            )}
            {(currentTemplate?.category === 'Send Action' && currentTemplate.subCategory === 'SMS') && (
                <>
                    {console.log('📱 CampaignBuilder - Passing SMS template to EmailCampaignBuilder:', currentTemplate)}
                    {console.log('📱 CampaignBuilder - Template elements:', currentTemplate?.templateId?.elements)}
                    {console.log('📱 CampaignBuilder - Direct elements:', currentTemplate?.elements)}
                    <EmailCampaignBuilder
                        ref={contentRef}
                        template={currentTemplate}
                    />
                </>
            )}
            {(currentTemplate?.category === 'Send Action' && currentTemplate.subCategory === 'WhatsApp') && (
                <>
                    {console.log('📱 CampaignBuilder - Passing WhatsApp template to EmailCampaignBuilder:', currentTemplate)}
                    {console.log('📱 CampaignBuilder - Template elements:', currentTemplate?.templateId?.elements)}
                    {console.log('📱 CampaignBuilder - Direct elements:', currentTemplate?.elements)}
                    <EmailCampaignBuilder
                        ref={contentRef}
                        template={currentTemplate}
                    />
                </>
            )}
        </>

    );
};

export default CampaignBuilder;