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
            backgroundImage: imageURL ? `url(${imageURL})` : "none",
            backgroundColor: "#2B6CB0", // Premium slate blue fallback color
            backgroundSize: "cover",
            backgroundPosition: "center",
            width: "100%",
            height: "100%",
            position: "absolute",
            top: 0,
            left: 0,
            overflow: "auto",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            color: "white",
            padding: "2.5rem",
            boxSizing: "border-box",
            fontFamily: "'Inter', 'Poppins', sans-serif"
          }}
        >
          <button
            onClick={handleClose}
            style={{
              position: "absolute",
              top: "20px",
              right: "20px",
              cursor: "pointer",
              backgroundColor: "rgba(255, 255, 255, 0.2)",
              border: "none",
              color: "white",
              fontWeight: "bold",
              width: "36px",
              height: "36px",
              fontSize: "18px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxSizing: "border-box",
              borderRadius: "50%",
              transition: "background-color 0.2s",
            }}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.3)")}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.2)")}
          >
            ×
          </button>

          <h1
            style={{
              fontSize: "2.5rem",
              fontWeight: "800",
              lineHeight: "1.2",
              marginBottom: "1rem",
              textShadow: "0 2px 4px rgba(0,0,0,0.2)",
              maxWidth: "600px",
              textAlign: "center"
            }}
          >
            {heading}
          </h1>
          
          <p
            style={{
              fontWeight: "400",
              fontStyle: "normal",
              fontSize: "1.2rem",
              color: "rgba(255, 255, 255, 0.9)",
              marginBottom: "2rem",
              maxWidth: "500px",
              lineHeight: "1.5",
              textAlign: "center"
            }}
          >
            {popupContent}
          </p>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              width: "100%",
              maxWidth: "400px",
              gap: "1rem"
            }}
          >
            <h2
              style={{
                fontSize: "1.1rem",
                fontWeight: "600",
                color: "rgba(255, 255, 255, 0.95)",
                margin: "0"
              }}
            >
              Subscribe with Email
            </h2>
            <div style={{ display: "flex", width: "100%", gap: "8px" }}>
              <input
                style={{
                  flex: 1,
                  padding: "12px 16px",
                  borderRadius: "8px",
                  border: "1px solid rgba(255, 255, 255, 0.3)",
                  backgroundColor: "rgba(255, 255, 255, 0.95)",
                  color: "#2D3748",
                  fontSize: "1rem",
                  outline: "none",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.05)"
                }}
                type="text"
                placeholder="Enter your email here..."
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <button 
                onClick={handleClose}
                style={{
                  padding: "12px 24px",
                  borderRadius: "8px",
                  border: "none",
                  backgroundColor: "#ED8936", // Vibrant accent orange color
                  color: "white",
                  fontWeight: "700",
                  fontSize: "1.05rem",
                  cursor: "pointer",
                  boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
                  transition: "all 0.2s"
                }}
                onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#DD6B20")}
                onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#ED8936")}
              >
                Subscribe
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
