import React from "react";

interface FullscreenProps {
  campaignAction: string;
  username: string;
  setUsername: (value: string) => void;
  showCloseBtn: boolean;
  imageURL: string;
  handleClose: () => void;
  heading: string;
  popupContent: string;
}

export const Fullscreen: React.FC<FullscreenProps> = ({
  campaignAction,
  username,
  setUsername,
  showCloseBtn,
  imageURL,
  handleClose,
  heading,
  popupContent,
}) => {
  return (
    <div>
      {campaignAction === "Full Screen Welcome Mat" && showCloseBtn && (
        <div
          className="Pop-box"
          style={{
            backgroundImage: `url(${imageURL})`,
            border: "1px solid gray",
            width: "43%",
            height: "42%",
            position: "absolute",
            top: "28%",
            left: "53%",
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
              marginTop: "24px",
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
              padding: "10px",
            }}
          >
            {popupContent}
          </p>
          <div>
            <h2
              style={{
                fontSize: "20px",
                margin: "3px",
              }}
            >
              Subscribe with Email
            </h2>
            <input
              style={{
                width: "82%",
                marginTop: "5px",
              }}
              type="text"
              placeholder="Enter your email here..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <button onClick={handleClose}>Subscribe</button>
          </div>
        </div>
      )}
    </div>
  );
};
