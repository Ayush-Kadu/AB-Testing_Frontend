import React, { useEffect, useState } from "react";
import LightBoxPopup from "./CampaignLayout/LightBoxPopups";
import { Fullscreen } from "./CampaignLayout/Fullscreens";
import { ContentUnlock } from "./CampaignLayout/ContentUnlock";
import { SideBar } from "./CampaignLayout/SideBars";
import { SideInBarScroll } from "./CampaignLayout/SideInBarScrolls";
import { FloatingBar } from "./CampaignLayout/FloatingBars";
import { InlineForm } from "./CampaignLayout/InlineForms";
import { CountDownTimer } from "./CampaignLayout/CountDownTimers";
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
  templateName: string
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
  templateName
}) => {
  const [username, setUsername] = useState<string>("");
  return (
    <div>
      {campaignType === "Onsite Action" && campaignAction === "Light Box Popup" && templateName === "Light Box Popup" && showCloseBtn && (
        <LightBoxPopup {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, campaignAction }} />
      )}
      {campaignType === "Onsite Action" && campaignAction === "Full Screen Welcome Mat" && templateName === 'Full Screen Welcome Mat' && showCloseBtn && (
        <Fullscreen {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, campaignAction, username, setUsername }} />
      )}
      {campaignType === "Onsite Action" && campaignAction === "Content Unlock" && templateName === 'Content Unlock' && showCloseBtn && (
        <ContentUnlock {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, campaignAction, username, setUsername }} />
      )}
      {campaignType === "Onsite Action" && campaignAction === "Side Bar" && templateName === 'Sidebar' && showCloseBtn && (
        <SideBar {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, campaignAction, username, setUsername }} />
      )}
      {campaignType === "Onsite Action" && campaignAction === "Side In scroll Bar" && showCloseBtn && (
        <SideInBarScroll {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, campaignAction, username, setUsername }} />
      )}
      {campaignType === "Onsite Action" && campaignAction === "Floating Bar" && templateName === 'floatingBar' && showCloseBtn && (
        <FloatingBar {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, campaignAction, username, setUsername }} />
      )}
      {campaignType === "Inline Action" && campaignAction === "Inline Form" && showCloseBtn && (
        <InlineForm {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, campaignAction, username, setUsername }} />
      )}
      {campaignType === "Onsite Action" && campaignAction === "CowntDown Timer" && templateName === 'CowntDown Timer' && showCloseBtn && (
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