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

const CampaignBuilder: React.FC = () => {
    const { id } = useParams();
    const navigate = useNavigate()
    const [currentTemplate, setCurrentTemplate] = useState<any>({})
    const contentRef: any = useRef({});
    const [status, setStatus] = useState<any>('published')

    const fetchCampaign = async (campaignId: string) => {
        try {
            if (!campaignId) {
                alert('Please provide a template id')
                return
            }
            let campaign: any = await apiCall.get('/campaign/get-campaign/' + campaignId)
            if (campaign.success) {
                campaign = campaign?.data
                setStatus(campaign?.status)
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

    const handleSubmit = async () => {
        if (!status) {
            toast.warn('Please select the status.')
            return
        }
        if (contentRef.current && contentRef.current.getData) {
            console.log('contentRef.current: ', contentRef.current.getData());
            const data = contentRef.current.getData();
            const payload: any = {
                popUpContent: data?.popUpContent,
                status: status,
                hasContent: true,
                content: data?.content,
                styles: data?.styles,
                imageUrl: data?.imageUrl
            }

            if(data?.elements?.length){
                payload['elements'] = data.elements
            }

            if (data?.productUrl) {
                payload['productUrl'] = data?.productUrl
            }
            if (data?.teaserText) {
                payload['teaserText'] = data?.teaserText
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
                    {`${currentTemplate.category}/${currentTemplate.subCategory}`}
                </span>

                <div className="flex items-center gap-2">
                    <select
                        value={status || ''}
                        className="px-3 py-1.5 text-sm bg-white border border-gray-300 rounded"
                        onChange={(e) => setStatus(e.target.value)}
                    >
                        <option value="published">Publish</option>
                        <option value="draft">Draft</option>
                    </select>
                    <button
                        className="px-4 py-1.5 text-sm bg-orange-500 text-white rounded"
                        onClick={handleSubmit}
                    >
                        Submit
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
                </div>
            )}

            {(currentTemplate?.category === 'Send Action' && currentTemplate.subCategory === 'Email') && (
                <EmailCampaignBuilder template={currentTemplate} />
            )}
            {(currentTemplate?.category === 'Send Action' && currentTemplate.subCategory === 'SMS') && (
                <EmailCampaignBuilder
                    ref={contentRef}
                    template={currentTemplate}
                />
            )}
        </>

    );
};

export default CampaignBuilder;