import React, { useState } from "react";
import LightBoxPopup from "./CampaignLayout/LightBoxPopups";
import { Fullscreen } from "./CampaignLayout/Fullscreens";
import { ContentUnlock } from "./CampaignLayout/ContentUnlock";
import { SideBar } from "./CampaignLayout/SideBars";
import { SideInBarScroll } from "./CampaignLayout/SideInBarScrolls";
import { FloatingBar } from "./CampaignLayout/FloatingBars";
import { InlineForm } from "./CampaignLayout/InlineForms";
import { CountDownTimer } from "./CampaignLayout/CountDownTimers";
import DynamicTemplateRenderer from "./DynamicTemplateRenderer";
// import DivideCircle from "./CampaignLayout/Spins";
import './OnsiteActionComponents.css';

interface OnsiteActionComponentsProps {
  imageURL: string;
  heading: string;
  popupContent: string;
  handleClose: () => void;
  showCloseBtn: boolean;
  campaignAction: string;
  campaignType: string;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  setHours: (value: number) => void;
  setMinutes: (value: number) => void;
  setSeconds: (value: number) => void;
  setDays: (value: number) => void;
  setTimerStarted: (value: boolean) => void;
  timerStarted: boolean;
  templateName: string;
  selectedTemplate?: any;
}

const OnsiteActionComponents: React.FC<OnsiteActionComponentsProps> = ({
  imageURL,
  heading,
  popupContent,
  handleClose,
  showCloseBtn,
  campaignAction,
  campaignType,
  days,
  hours,
  minutes,
  seconds,
  setHours,
  setMinutes,
  setSeconds,
  setDays,
  setTimerStarted,
  timerStarted,
  templateName,
  selectedTemplate
}) => {
  const [username, setUsername] = useState<string>("");
  return (
    <div>
      {/* Render custom templates created in TemplateBuilder */}
      {campaignType === "Onsite Action" && selectedTemplate && selectedTemplate.elements && showCloseBtn && (
        <div style={{ width: '100%', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <DynamicTemplateRenderer
            currentTemplate={selectedTemplate}
            campaignId={selectedTemplate._id}
          />
        </div>
      )}
      {/* Render built-in templates */}
      {campaignType === "Onsite Action" && campaignAction === "Light Box Popup" && templateName === "Light Box Popup" && showCloseBtn && !selectedTemplate?.elements && (
        <LightBoxPopup {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, campaignAction }} />
      )}
      {campaignType === "Onsite Action" && campaignAction === "Full Screen Welcome Mat" && templateName === 'Full Screen Welcome Mat' && showCloseBtn && !selectedTemplate?.elements && (
        <Fullscreen {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, campaignAction, username, setUsername }} />
      )}
      {campaignType === "Onsite Action" && campaignAction === "Content Unlock" && templateName === 'Content Unlock' && showCloseBtn && !selectedTemplate?.elements && (
        <ContentUnlock {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, campaignAction, username, setUsername }} />
      )}
      {campaignType === "Onsite Action" && campaignAction === "Side Bar" && templateName === 'Sidebar' && showCloseBtn && !selectedTemplate?.elements && (
        <SideBar {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, campaignAction, username, setUsername }} />
      )}
      {campaignType === "Onsite Action" && campaignAction === "Side In scroll Bar" && showCloseBtn && !selectedTemplate?.elements && (
        <SideInBarScroll {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, campaignAction, username, setUsername }} />
      )}
      {campaignType === "Onsite Action" && campaignAction === "Floating Bar" && templateName === 'floatingBar' && showCloseBtn && !selectedTemplate?.elements && (
        <FloatingBar {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, campaignAction, username, setUsername }} />
      )}
      {campaignType === "Inline Action" && campaignAction === "Inline Form" && showCloseBtn && !selectedTemplate?.elements && (
        <InlineForm {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, campaignAction, username, setUsername }} />
      )}
      {campaignType === "Onsite Action" && campaignAction === "CowntDown Timer" && templateName === 'CowntDown Timer' && showCloseBtn && !selectedTemplate?.elements && (
        <CountDownTimer {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, campaignAction, days, hours, minutes, seconds, setHours, setMinutes, setSeconds, setDays, setTimerStarted, timerStarted }} />
      )}
      {/* {campaignType === "Onsite Action" && campaignAction === "Spin and win Coupon wheel" && showCloseBtn && (
        <div className="dividecircle">
          <DivideCircle {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, campaignAction, days, hours, minutes, seconds, setHours, setMinutes, setSeconds, setDays, setTimerStarted, timerStarted }} />
        </div>
        
      )} */}
    </div>
  );
};

export default OnsiteActionComponents;