import React from "react";

interface SideBarProps {
  showCloseBtn: boolean;
  imageURL: string;
  campaignAction: string;
  handleClose: () => void;
  heading: string;
  username: string;
  setUsername: (value: string) => void;
  popupContent: string;
}

export const SideBar: React.FC<SideBarProps> = ({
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
      {campaignAction === "Side Bar" && showCloseBtn && (
        <div
          className="Pop-box"
          style={{
            backgroundImage: `url(${imageURL})`,
            margin: "auto",
            border: "1px solid gray",
            textAlign: "center",
            padding: "15px",
            position: "absolute",
            top: "30%",
            right: "0%",
            width: "24%",
            height: "48%",
            overflow: "auto",
            backgroundColor: "rgb(255, 255, 255)",
            zIndex: 1000,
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
              padding: "2px",
              boxSizing: "border-box",
              borderRadius: "50%",
            }}
          >
            X
          </button>

          <h1 style={{ marginTop: "2px" }}>{heading}</h1>
          <p>{popupContent}</p>

          <div>
            <input
              style={{
                width: "82%",
                marginBottom: "4px",
                marginTop: "16px",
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
              type="email"
              placeholder="Enter your email here..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <button
              style={{ marginTop: "10px" }}
              onClick={handleClose}
            >
              Subscribe
            </button>

            <p style={{ marginTop: "10px", fontSize: "13px" }}>
              We do not sell or share your information with anyone.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
