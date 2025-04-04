import React, { useEffect } from "react";
import "./CampaignLayoutStyle/CountDownTimer.css";

interface CountDownTimerProps {
  imageURL: string;
  campaignAction: string;
  handleClose: () => void;
  heading: string;
  popupContent: string;
  showCloseBtn: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  setDays: (value: number) => void;
  setHours: (value: number) => void;
  setMinutes: (value: number) => void;
  setSeconds: (value: number) => void;
  setTimerStarted: (value: boolean) => void;
  timerStarted: boolean;
}

export const CountDownTimer: React.FC<CountDownTimerProps> = ({
  imageURL,
  campaignAction,
  handleClose,
  heading,
  popupContent,
  showCloseBtn,
  days,
  hours,
  minutes,
  seconds,
  setDays,
  setHours,
  setMinutes,
  setSeconds,
  setTimerStarted,
  timerStarted,
}) => {
  useEffect(() => {
    let intervalId: any;
    if (timerStarted) {
      intervalId = setInterval(() => {
        const totalSeconds = days * 86400 + hours * 3600 + minutes * 60 + seconds;

        if (totalSeconds > 0) {
          const remainingSeconds = totalSeconds - 1;
          setDays(Math.floor(remainingSeconds / 86400));
          // setHours(Math.floor((remainingSeconds % 86400) / 3600));
          setMinutes(Math.floor((remainingSeconds % 3600) / 60));
          setSeconds(remainingSeconds % 60);
        } else {
          clearInterval(intervalId);
          setTimerStarted(false);
        }
      }, 1000);
    }

    return () => clearInterval(intervalId);
  }, [days, hours, minutes, seconds, timerStarted, setDays, setHours, setMinutes, setSeconds, setTimerStarted]);

  return (
    <div>
      {campaignAction === "CountDown Timer" && showCloseBtn && (
        <div
          className="Pop-box"
          style={{
            left: "60%",
            backgroundImage: `url(${imageURL})`,
            border: "1px solid gray",
            width: "30%",
            height: "42%",
            position: "absolute",
            top: "32%",
            overflow: "auto",
          }}
        >
          <button
            onClick={handleClose}
            style={{
              position: "absolute",
              top: "5px",
              right: "5px",
              cursor: "pointer",
              backgroundColor: "#e1d3d3",
              border: "none",
              color: "black",
              fontWeight: "bold",
              width: "20px",
              height: "20px",
              padding: "2px 2px",
              boxSizing: "border-box",
              borderRadius: "50%",
            }}
          >
            X
          </button>

          <h1
            style={{
              marginTop: "20px",
              marginBottom: "12px",
            }}
          >
            {heading}
          </h1>
          <p
            style={{
              fontWeight: "500",
              fontStyle: "normal",
              fontSize: "20px",
              color: "white",
              paddingBottom: "12px",
            }}
          >
            {popupContent}
          </p>
          <div>
            {days === 0 && hours === 0 && minutes === 0 && seconds === 0 ? (
              <h1>Busted!</h1>
            ) : (
              <div className="time-box-wrapper">
                <div className="single-box">
                  <h1>{days}</h1>
                  <p>Days</p>
                </div>

                <div className="single-box">
                  <h1>{hours}</h1>
                  <p>Hours</p>
                </div>

                <div className="single-box">
                  <h1>{minutes}</h1>
                  <p>Minutes</p>
                </div>

                <div className="single-box">
                  <h1>{seconds}</h1>
                  <p>Seconds</p>
                </div>
              </div>
            )}
          </div>
          <div>
            <button
              style={{
                marginTop: "10px",
              }}
              onClick={handleClose}
            >
              ENJOY MY 40% OFF
            </button>
            <p
              style={{
                marginTop: "10px",
                marginBottom: "6px",
                fontSize: "15px",
                textDecoration: "underline",
              }}
            >
              I DON'T WANT 40% OFF.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
