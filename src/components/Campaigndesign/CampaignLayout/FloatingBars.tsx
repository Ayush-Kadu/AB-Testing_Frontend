import React from "react";

interface FloatingBarProps {
  showCloseBtn: boolean;
  imageURL: string;
  campaignAction: string;
  handleClose: () => void;
  heading: string;
  username: string;
  setUsername: (value: string) => void;
  popupContent: string;
}

export const FloatingBar: React.FC<FloatingBarProps> = ({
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
      {campaignAction === "Floating Bar" && showCloseBtn && (
        <div
          className="Pop-box"
          style={{
            backgroundImage: `url(${imageURL})`,
            border: "1px solid gray",
            width: "50%",
            height: "104px",
            position: "absolute",
            top: "78%",
            overflow: "auto",
            display: "flex",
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
              marginTop: "10px",
              width: "33%",
              fontSize: "23px",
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
              paddingTop: "14px",
              paddingBottom: "15px",
              width: "28%",
            }}
          >
            {popupContent}
          </p>
          <div>
            <input
              style={{
                width: "55%",
                marginTop: "30px",
              }}
              type="text"
              placeholder="Enter your email"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <button
              style={{
                marginLeft: "10px",
              }}
              onClick={handleClose}
            >
              Subscribe
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
