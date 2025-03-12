import React, { useState } from "react";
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
  onsiteAction: string;
  selectedOption: string;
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
}

const OnsiteActionComponents: React.FC<OnsiteActionComponentsProps> = ({
  imageURL,
  heading,
  popupContent,
  handleClose,
  showCloseBtn,
  onsiteAction,
  selectedOption,
  days,
  hours,
  minutes,
  seconds,
  setHours,
  setMinutes,
  setSeconds,
  setDays,
  setTimerStarted,
  timerStarted
}) => {
  const [username, setUsername] = useState<string>("");

  return (
    <div>
      {selectedOption === "Onsite Action" && onsiteAction === "Light Box Popup" && showCloseBtn && (
        <LightBoxPopup {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, onsiteAction }} />
      )}
      {selectedOption === "Onsite Action" && onsiteAction === "Full Screen Welcome Mat" && showCloseBtn && (
        <Fullscreen {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, onsiteAction, username, setUsername }} />
      )}
      {selectedOption === "Onsite Action" && onsiteAction === "Content Unlock" && showCloseBtn && (
        <ContentUnlock {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, onsiteAction, username, setUsername }} />
      )}
      {selectedOption === "Onsite Action" && onsiteAction === "Side Bar" && showCloseBtn && (
        <SideBar {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, onsiteAction, username, setUsername }} />
      )}
      {selectedOption === "Onsite Action" && onsiteAction === "Side In scroll Bar" && showCloseBtn && (
        <SideInBarScroll {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, onsiteAction, username, setUsername }} />
      )}
      {selectedOption === "Onsite Action" && onsiteAction === "Floating Bar" && showCloseBtn && (
        <FloatingBar {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, onsiteAction, username, setUsername }} />
      )}
      {selectedOption === "Onsite Action" && onsiteAction === "Inline Form" && showCloseBtn && (
        <InlineForm {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, onsiteAction, username, setUsername }} />
      )}
      {selectedOption === "Onsite Action" && onsiteAction === "CowntDown Timer" && showCloseBtn && (
        <CountDownTimer {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, onsiteAction, days, hours, minutes, seconds, setHours, setMinutes, setSeconds, setDays, setTimerStarted, timerStarted }} />
      )}
      {/* {selectedOption === "Onsite Action" && onsiteAction === "Spin and win Coupon wheel" && showCloseBtn && (
        <div className="dividecircle">
          <DivideCircle {...{ imageURL, heading, popupContent, handleClose, showCloseBtn, onsiteAction, days, hours, minutes, seconds, setHours, setMinutes, setSeconds, setDays, setTimerStarted, timerStarted }} />
        </div>
      )} */}
    </div>
  );
};

export default OnsiteActionComponents;