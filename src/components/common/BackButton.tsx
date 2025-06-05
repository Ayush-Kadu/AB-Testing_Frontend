import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

const BackButton: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const pathname = location.pathname;

  if (pathname === "/" || pathname === "/dashboard") return null;

  return (
    <Button
      variant="text"
      startIcon={<ArrowBackIcon />}
      onClick={() => navigate(-1)}
      sx={{
        backgroundColor: "transparent",paddingLeft: "20px",paddingTop: "10px",
        color: "#767676",
        textTransform: "none",
        fontWeight: 500,
        fontSize: "1rem",
        boxShadow: "none",
        "&:hover": {
          backgroundColor: "rgba(255, 255, 255, 0.1)",
          boxShadow: "none",
        },
      }}
    >
      Back
    </Button>
  );
};

export default BackButton;
