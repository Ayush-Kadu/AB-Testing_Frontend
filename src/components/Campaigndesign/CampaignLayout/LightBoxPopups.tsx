import React from "react";

interface LightBoxPopupProps {
  showCloseBtn: boolean;
  imageURL: string;
  handleClose: () => void;
  heading: string;
  popupContent: string;
  campaignAction: string;
}

const LightBoxPopup: React.FC<LightBoxPopupProps> = ({
  showCloseBtn,
  imageURL,
  handleClose,
  heading,
  popupContent,
  campaignAction,
}) => {
  return (
    <div>
      {campaignAction === "Light Box Popup" && showCloseBtn && (
        <div
          className="Pop-box"
          style={{
            backgroundImage: `url(${imageURL})`,
            margin: "auto",
            border: "1px solid gray",
            textAlign: "center",
            padding: "20px",
            position: "absolute",
            left: "65%",
            transform: "translate(5%, 88%)",
            width: "300px",
            height: "200px",
            overflow: "auto",
            top: "10%",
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

          <h1>{heading}</h1>

          <p
            style={{
              fontWeight: "500", // Fixed typo: "fontweight" → "fontWeight"
              fontStyle: "normal",
              fontSize: "20px",
              color: "white",
            }}
          >
            {popupContent}
          </p>
        </div>
      )}
    </div>
  );
};

export default LightBoxPopup;
