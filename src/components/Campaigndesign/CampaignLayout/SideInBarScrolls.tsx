import React from "react";

interface SideInBarScrollProps {
  showCloseBtn: boolean;
  imageURL: string;
  campaignAction: string;
  handleClose: () => void;
  heading: string;
  username: string;
  setUsername: (value: string) => void;
  popupContent: string;
}

export const SideInBarScroll: React.FC<SideInBarScrollProps> = ({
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
      {campaignAction === "Side In scroll Bar" && showCloseBtn && (
        <div
          className="Pop-box"
          style={{
            left: "68%",
            backgroundImage: `url(${imageURL})`,
            border: "1px solid gray",
            width: "30%",
            height: "43%",
            position: "absolute",
            top: "49%",
            overflow: "auto",
          }}
        >
          <button
            onClick={handleClose}
            style={{
              position: "absolute",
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

          <h1 style={{ marginTop: "20px" }}>{heading}</h1>

          <p
            style={{
              fontWeight: "500",
              fontStyle: "normal",
              fontSize: "20px",
              color: "white",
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
              type="email"
              placeholder="Enter your email address here..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <button
              style={{
                marginTop: "7px",
                display: "inline-flex",
                alignItems: "center",
              }}
              onClick={handleClose}
            >
              <img
                alt="Download Icon"
                src="/download2.png"
                width="20"
                height="20"
              />
              <p style={{ marginTop: "2px", marginLeft: "5px" }}>
                Download our ebook
              </p>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
