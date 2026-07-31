import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { optionsData } from "../../utils/DefaultOptions";
import { CampaignAction } from "./CampaignActions";
import toast from "react-hot-toast";
import EmailAction from "./SendAction/EmailActions";
import SmsAction from "./SendAction/SmsAction";
import WhatsAppMessageGenerator from "./SendAction/WhatsAppMessageGenerators";
import { PublishCode, updateCampaign } from "./CampaignScript/Publishs";
import OnsiteActionComponents from "./OnsiteActionComponents";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { useSidebar } from "../../context/SidebarContext";
import { getTimeAfterHours } from "../../utils/helper";



type CampaignData = {
  campaign: {
    heading: any;
    popupContent: any;
    imageURL: any;
    campaignType: any;
    triggerType: any;
    campaigndesignerName: any;
    campaignAction: any;
    pageTime: any;
    scrollPercentage: any;
    region: any;
    trafficSource: any;
    buttonText: string;
    termsCondition: string;
    timerTime: string;
    hours: any;
    filters: any;
    templateName: string
  };
};

export const Campaigndesigner: React.FC = () => {
  const { toggleSidebar, toggleMobileSidebar } = useSidebar();
  const user = useSelector((state: RootState) => state.user.user);
  const [heading, setHeading] = useState<any>("");
  const [popupContent, setPopupContent] = useState<any>("");
  const [imageURL, setImageURL] = useState<any>("");
  const [campaignType, setCampaignType] = useState<any>("");
  const [triggerType, setTriggerType] = useState<any>("");
  const [campaignAction, setCampaignAction] = useState<any>("");
  const [pageTime, setPageTime] = useState<any>("");
  const [campaigndesignerName, setCampaignName] = useState<any>("");
  const [scrollPercentage, setScrollPercentage] = useState<any>("");
  const [showCloseBtn, setShowCloseBtn] = useState<boolean>(true);
  const [hours, setHours] = useState<number>(1);
  const [minutes, setMinutes] = useState<number>(0);
  const [seconds, setSeconds] = useState<number>(0);
  const [days, setDays] = useState<number>(0);
  const [timerStarted, setTimerStarted] = useState<boolean>(false);
  const [url, setUrl] = useState<any>("https://www.pexels.com/");
  const [iframeUrl, setIframeUrl] = useState<any>("https://www.pexels.com/");
  const [sendAction, setSendAction] = useState<any>("");

  const { id } = useParams<{ id: any }>();
  const [startDate, setStartDate] = useState<any>('');
  const [endDate, setEndDate] = useState<any>('');
  const [trafficSource, setTrafficSource] = useState<any>("");
  const [region, setRegion] = useState<any>('');
  const navigate = useNavigate();
  const [buttonText, setButtonText] = useState<string>('Claim Offer')
  const [termsCondition, setTermsCondition] = useState<string>('Terms and condition applied.')
  const [timerTime, setTimerTime] = useState<any>(getTimeAfterHours(1))
  const [templateName, setTemplateName] = useState('')
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null)






  const [filters, setFilters] = useState<any>([]);



  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setUrl(event.target.value);
  };

  useEffect(() => {
    if (window.innerWidth >= 991) {
      toggleSidebar();
    } else {
      toggleMobileSidebar();
    }
  }, [])


  useEffect(() => {
    if (user?.websites?.length) {

      const primaryWebsite: any = user.websites.find((site: any) => site?.isPrimary === true) || user.websites[0];

      setUrl(primaryWebsite.website);
      setIframeUrl(primaryWebsite.website);
    }
  }, [user]);



  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setIframeUrl(url);
    toast.success("Website Load Successfully");
  };

  useEffect(() => {
    if (campaignType && campaignAction) {

      const optionData = optionsData[campaignType]?.[campaignAction];
      if (optionData) {
        setHeading(optionData.heading);
        setPopupContent(optionData.popupContent);
        setImageURL(optionData.imageURL);
      }
    }
  }, [campaignType, campaignAction, optionsData]);

  useEffect(() => {
    if (id) {
      const fetchData = async () => {
        try {
          const response = await fetch(
            `https://urlpt-api.onrender.comE_BACKEND_URL}/api/v2/campaign/${id}`
          );

          if (response.ok) {
            const campaignData: CampaignData = await response.json();
            if (campaignData?.campaign?.filters?.length) {
              const filters = campaignData?.campaign?.filters || []

              setTimeout(() => {
                setFilters((prev: any) => [...prev, ...filters])
              }, 500);
            }
            setTimeout(() => {
              setHeading(campaignData.campaign.heading);
            }, 500);

            setTimeout(() => {
              setPopupContent(campaignData.campaign.popupContent);
            }, 500);
            setTimeout(() => {
              setImageURL(campaignData.campaign.imageURL);
            }, 500);
            setCampaignType(campaignData.campaign.campaignType);
            setTriggerType(campaignData.campaign.triggerType);
            setCampaignName(campaignData.campaign.campaigndesignerName);
            setCampaignAction(campaignData.campaign.campaignAction);
            setPageTime(campaignData.campaign.pageTime);
            setScrollPercentage(campaignData.campaign.scrollPercentage);
            setRegion(campaignData.campaign.region);
            setTrafficSource(campaignData.campaign.trafficSource);
            setButtonText(campaignData?.campaign.buttonText)
            setTermsCondition(campaignData.campaign.termsCondition)
            setHours(campaignData.campaign.hours)
            setTemplateName(campaignData.campaign.templateName)
          } else {
            console.error("Failed to fetch campaign data");
          }
        } catch (error) {
          console.error("Error fetching campaign data:", error);
        }
      };

      fetchData();
    }
  }, [id]);

  useEffect(() => {
    console.log('filters changes', filters)
  }, [filters])

  const handleCampaignUpdate = async () => {
    try {
      await updateCampaign(
        id,
        user,
        pageTime,
        campaignType,
        triggerType,
        campaignAction,
        campaigndesignerName,
        scrollPercentage,
        imageURL,
        heading,
        popupContent,
        days,
        hours,
        minutes,
        seconds,
        startDate,
        endDate,
        region,
        trafficSource,
        buttonText,
        termsCondition,
        timerTime,
        filters,
        templateName
      );

      toast.success("Campaign Update Successfully");
      navigate(`/campaign`);
    } catch (error) {
      console.log(error);
    }
  };

  const handleClose = () => {
    setShowCloseBtn(false);
  };


  const handlePublish = async (status: any) => {
    await PublishCode(
      user,
      pageTime,
      campaignType,
      triggerType,
      campaignAction,
      campaigndesignerName,
      scrollPercentage,
      imageURL,
      heading,
      popupContent,
      days,
      hours,
      minutes,
      seconds,
      startDate,
      endDate,
      region,
      trafficSource,
      buttonText,
      termsCondition,
      timerTime,
      filters,
      iframeUrl,
      templateName,
      status
    );
    toast.success("Campaign Save Successfully");
    navigate(`/campaign`);
  };


  return (
    <>
      <div className="w-full flex h-screen bg-white">
        <div className="w-1/2 h-full flex flex-col overflow-y-auto p-5">
          <h1 className="text-2xl mb-5">Campaign Design</h1>
          <input
            type="text"
            value={campaigndesignerName}
            onChange={(e) => setCampaignName(e.target.value)}
            placeholder="Campaign Name"
            className="w-full p-2.5 mb-5 border border-gray-300 rounded-md text-base"
          />
          <CampaignAction
            trafficSource={trafficSource}
            setTrafficSource={setTrafficSource}
            region={region}
            setRegion={setRegion}
            campaignType={campaignType}
            campaignAction={campaignAction}
            triggerType={triggerType}
            setTriggerType={setTriggerType}
            setCampaignAction={setCampaignAction}
            scrollPercentage={scrollPercentage}
            setScrollPercentage={setScrollPercentage}
            setPageTime={setPageTime}
            pageTime={pageTime}
            setCampaignType={setCampaignType}
            setShowCloseBtn={setShowCloseBtn}
            setHours={setHours}
            hours={hours}
            setMinutes={setMinutes}
            setSeconds={setSeconds}
            setDays={setDays}
            setTimerStarted={setTimerStarted}
            sendAction={sendAction}
            setSendAction={setSendAction}
            startDate={startDate}
            setStartDate={setStartDate}
            endDate={endDate}
            setEndDate={setEndDate}
            timerTime={timerTime}
            setTimerTime={setTimerTime}
            filters={filters}
            setFilters={setFilters}
            setTemplateName={setTemplateName}
            templateName={templateName}
            selectedTemplate={selectedTemplate}
            setSelectedTemplate={setSelectedTemplate}
          />
          <form className="mt-1.5" onSubmit={handleSubmit}>
            <div className="flex">
              <input
                type="text"
                value={url}
                onChange={handleInputChange}
                placeholder="Enter URL"
                className="w-full p-2.5 border border-gray-300 rounded-md text-base"
              />
              <button type="submit" className="bg-blue-600 text-white py-2.5 px-5 border-none rounded-md cursor-pointer text-base hover:bg-blue-700 ml-2.5 ">
                Load
              </button>
            </div>

            <div className="mt-3 w-full">
              <input
                type="text"
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
                placeholder="Enter heading text"
                className="w-full p-2.5 border border-gray-300 rounded-md text-base"
              />
            </div>

            <div className="mt-3 w-full">
              <textarea
                maxLength={campaignAction === "Light Box Popup" ? 80 : 200}
                value={popupContent}
                onChange={(e) => setPopupContent(e.target.value)}
                placeholder="Enter popup content"
                className="w-full p-2.5 !mb-[0px] border border-gray-300 rounded-md text-base"
              />
            </div>

            <div className="mt-3 w-full">
              <input
                type="text"
                value={imageURL}
                onChange={(e) => setImageURL(e.target.value)}
                placeholder="Enter image URL"
                className="w-full p-2.5 mb-5 border border-gray-300 rounded-md text-base"
              />
            </div>

            {campaignAction === "Light Box Popup" && (
              <>
                <div className="mt-3 w-full">
                  <input
                    type="text"
                    value={buttonText}
                    onChange={(e) => setButtonText(e.target.value)}
                    placeholder="Enter button name"
                    className="w-full p-2.5 mb-5 border border-gray-300 rounded-md text-base"
                  />
                </div>
                <div className="mt-3 w-full">
                  <input
                    type="text"
                    value={termsCondition}
                    onChange={(e) => setTermsCondition(e.target.value)}
                    placeholder="Terms and Condition"
                    className="w-full p-2.5 mb-5 border border-gray-300 rounded-md text-base"
                  />
                </div>
              </>
            )}

          </form>
        </div>

        <div className="w-1/2 h-full text-center">
          <div className="h-4/5 border-2 border-black w-full">
            <div className="h-full w-full">
              <div className="h-full w-full" style={{ backgroundRepeat: "no-repeat", backgroundSize: "100% 100%" }}>
                {campaignType !== "Send Action" && (
                  <iframe
                    src={iframeUrl}
                    height="100%"
                    width="100%"
                    title="Iframe Example"
                  ></iframe>
                )}

                {campaignType === "Send Action" &&
                  sendAction === "email" &&
                  showCloseBtn && <EmailAction />}
                {campaignType === "Send Action" &&
                  sendAction === "sms" &&
                  showCloseBtn && <SmsAction />}

                {campaignType === "Send Action" &&
                  sendAction === "whatsapp" &&
                  showCloseBtn && <WhatsAppMessageGenerator />}

                {(campaignType === "Onsite Action" || "Inline Action") && showCloseBtn && (
                  <OnsiteActionComponents
                    // sendAction={sendAction}
                    imageURL={imageURL}
                    heading={heading}
                    popupContent={popupContent}
                    handleClose={handleClose}
                    showCloseBtn={showCloseBtn}
                    campaignAction={campaignAction}
                    campaignType={campaignType}
                    days={days}
                    hours={hours}
                    minutes={minutes}
                    seconds={seconds}
                    setHours={setHours}
                    setMinutes={setMinutes}
                    setSeconds={setSeconds}
                    setDays={setDays}
                    timerStarted={timerStarted}
                    setTimerStarted={setTimerStarted}
                    templateName={templateName}
                    selectedTemplate={selectedTemplate}
                  />
                )}
              </div>
            </div>
          </div>

          {campaignType !== "Send Action" && (
            <>
              {!id ? (
                <div className="flex justify-center gap-4 mt-2.5">
                  <button
                    className="bg-indigo-600 hover:bg-indigo-700 transition duration-300 text-white py-2.5 px-5 border-none rounded-md cursor-pointer text-base hover:bg-gray-600"
                    onClick={() => handlePublish('draft')}
                  >
                    Save as Draft
                  </button>
                  <button
                    className="bg-green-600 hover:bg-green-700 text-white py-2.5 px-5 border-none rounded-md cursor-pointer text-base hover:bg-blue-700"
                    onClick={() => handlePublish('active')}
                  >
                    Save and Activate
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleCampaignUpdate}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 px-5 border-none rounded-md text-base mt-2.5"
                >
                  Update
                </button>
              )}

            </>
          )}
        </div>
      </div>
    </>
  );
};
