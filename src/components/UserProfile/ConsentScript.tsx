import React, { useEffect, useState } from "react";
import { Box, Typography, ToggleButton, ToggleButtonGroup, CircularProgress, TextField, Button } from "@mui/material";
import { setUser } from "../../slices/userSlice";
import { useDispatch, useSelector } from "react-redux";

import apiCall from "../../utils/apiInterceptor";
import Me from "../../services/authServices";
import { RootState } from "../../store/store";

const CookieConsentSettings = () => {
    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [consentContent, setConsentContent] = useState<string>("");
    const dispatch = useDispatch();
    const userDatas = useSelector((state: RootState) => state.user.user);
    const [consentChoice, setConsentChoice] = useState(userDatas?.showCookiePopup);

    useEffect(() => {
        setConsentChoice(userDatas?.showCookiePopup);
        setConsentContent(userDatas?.cookieContent || "");
    }, [userDatas]);

    const handleSave = async (newChoice: boolean, content?: string) => {
        setLoading(true);
        setStatusMessage(null);

        const FormData = {
            infoShown: newChoice,
            cookieContent: content || "",
            id: userDatas?._id,
        };

        try {
            const responseData = await apiCall.post("/auth/cookie-consent", FormData);
            if (responseData) {
                const user: any = await Me();
                if (user?.user) {
                    dispatch(setUser(user.user));
                }
                console.log("successfully applied consent.");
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
            const choice = newValue === "true";
            setConsentChoice(choice);

            // Only save immediately if user selects "No"
            if (!choice) handleSave(false);
        }
    };

    const handleContentSave = () => {
        handleSave(true, consentContent);
    };

    return (
        <Box display="flex" flexDirection="column" gap={2}>
            <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
                <Typography>
                    Do you want to show alerts for cookies data collection on your website?
                </Typography>

                <ToggleButtonGroup
                    value={consentChoice ? "true" : "false"}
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

            {/* Show input field only if Yes is selected */}
            {consentChoice && (
                <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
                    <TextField
                        label="Cookie Consent Content"
                        value={consentContent}
                        onChange={(e) => setConsentContent(e.target.value)}
                        fullWidth
                        size="small"
                    />
                    <Button variant="contained" onClick={handleContentSave} disabled={loading || !consentContent}>
                        Save Content
                    </Button>
                </Box>
            )}
        </Box>
    );
};

export default CookieConsentSettings;
