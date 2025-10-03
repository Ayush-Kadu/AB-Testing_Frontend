import React, { useEffect, useState, useRef } from 'react';
import apiCall from '../../utils/apiInterceptor';
import { useNavigate, useParams } from 'react-router-dom';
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
import BackButton from '../common/BackButton';

const CampaignBuilder: React.FC = () => {
    const { id } = useParams();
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
                    {/* Dynamic template renderer for templates created through template manager */}
                    {currentTemplate?.templateId && !['offer', 'sidebar_offer', 'welcome_screen_mat', 'content_unlock', 'floating_bar', 'countdown_timer', 'black_friday', 'new_products', 'left_sidebar_offer', 'black_friday_bottom_bar'].includes(currentTemplate?.templateId?.slug) && (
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