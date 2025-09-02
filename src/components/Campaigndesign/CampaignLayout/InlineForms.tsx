import React from "react";

interface InlineFormProps {
  showCloseBtn: boolean;
  imageURL: string;
  campaignAction: string;
  handleClose: () => void;
  heading: string;
  username: string;
  setUsername: (value: string) => void;
  popupContent: string;
}

export const InlineForm: React.FC<InlineFormProps> = ({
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
      {campaignAction === "Inline Form" && showCloseBtn && (
        <div
          className="Pop-box"
          style={{
            backgroundImage: `url(${imageURL})`,
            border: "1px solid gray",
            width: "50%",
            height: "22%",
            position: "absolute",
            top: "259px",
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

          <div style={{ marginTop: "18px" }}>
            <h1>{heading}</h1>
            <p
              style={{
                fontWeight: "500",
                fontStyle: "normal",
                fontSize: "18px",
                color: "white",
              }}
            >
              {popupContent}
            </p>
          </div>

          <div>
            <input
              style={{
                width: "82%",
                marginBottom: "4px",
                marginTop: "10px",
                height: "32px",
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
                height: "32px",
              }}
              type="text"
              placeholder="Enter your email here..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <button
              style={{
                height: "32px",
                width: "82%",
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
