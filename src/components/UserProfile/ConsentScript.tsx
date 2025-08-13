import React, { useEffect, useState } from "react";
import { Box, Typography, ToggleButton, ToggleButtonGroup, CircularProgress } from "@mui/material";
import { setUser } from "../../slices/userSlice";
import { useDispatch, useSelector } from "react-redux";

import apiCall from "../../utils/apiInterceptor";
import Me from "../../services/authServices";
import { RootState } from "../../store/store";

const CookieConsentSettings = () => {

    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch();
    const userDatas = useSelector((state: RootState) => state.user.user);
    const [consentChoice, setConsentChoice] = useState(userDatas?.showCookiePopup);

    useEffect(() => {
        setConsentChoice(userDatas?.showCookiePopup);
    }, [userDatas, consentChoice])


    const handleSave = async (newChoice: boolean) => {
        setLoading(true);
        setStatusMessage(null);

        const FormData = {
            infoShown: newChoice,
            id: userDatas?._id,
        };

        try {
            const responseData = await apiCall.post("/auth/cookie-consent", FormData);
            if (responseData) {
                const user: any = await Me();
                if (user?.user) {
                    dispatch(setUser(user?.user))
                } console.log("successfully applied consent.");
            }
            await new Promise((r) => setTimeout(r, 1000));
            setStatusMessage("Cookie info saved successfully!");
        } catch {
            setStatusMessage("Failed to save cookie info. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleToggle = (_event: any, newValue: string | null) => {
        if (newValue !== null) {
            setConsentChoice(newValue === "true");
            handleSave(newValue === "true");
        }
    };

    return (
        <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
            <Typography>
                Do you want to show alerts for cookies data collection on your website?
            </Typography>

            <ToggleButtonGroup
                value={consentChoice == true ? "true" : "false"}
                exclusive
                onChange={handleToggle}
                size="small"
                color="primary"
                disabled={loading}
            >
                <ToggleButton value="true">Yes</ToggleButton>
                <ToggleButton value="false">No</ToggleButton>
            </ToggleButtonGroup>

            {loading && <CircularProgress size={20} />}

            {statusMessage && (
                <Typography
                    variant="body2"
                    sx={{ ml: 2, color: statusMessage.includes("Failed") ? "error.main" : "success.main" }}
                >
                    {statusMessage}
                </Typography>
            )}
        </Box>
    );
};

export default CookieConsentSettings;
