import React from "react";

interface ContentUnlockProps {
  showCloseBtn: boolean;
  imageURL: string;
  campaignAction: string;
  handleClose: () => void;
  heading: string;
  username: string;
  setUsername: (value: string) => void;
  popupContent: string;
}

export const ContentUnlock: React.FC<ContentUnlockProps> = ({
  showCloseBtn,
  imageURL,
  campaignAction,
  handleClose,
  heading,
  username,
  setUsername,
  popupContent,
}) => {
  return (
    <div>
      {campaignAction === "Content Unlock" && showCloseBtn && (
        <div
          className="Pop-box"
          style={{
            backgroundImage: `url(${imageURL})`,
            border: "1px solid gray",
            width: "40%",
            height: "39%",
            position: "absolute",
            top: "25%",
            left: "55%",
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
              paddingTop: "4px",
              paddingBottom: "15px",
            }}
          >
            {popupContent}
          </p>
          <div>
            <input
              style={{
                width: "82%",
                marginBottom: "4px",
              }}
              type="text"
              placeholder="Enter your name here..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <input
              style={{
                width: "82%",
                marginBottom: "4px",
              }}
              type="text"
              placeholder="Enter your email here..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <button
              style={{
                marginTop: "10px",
              }}
              onClick={handleClose}
            >
              Unlock Exclusive Content
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
