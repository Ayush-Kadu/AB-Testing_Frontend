import React, { useEffect, useState } from "react";
import { Box, Typography, ToggleButton, ToggleButtonGroup, CircularProgress, TextField, Button } from "@mui/material";
import { setUser } from "../../slices/userSlice";
import { useDispatch, useSelector } from "react-redux";

import apiCall from "../../utils/apiInterceptor";
import Me from "../../services/authServices";
import { RootState } from "../../store/store";
// 1. Import your custom theme hook
import { useTheme } from "../../context/ThemeContext";

const CookieConsentSettings = () => {
    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [consentContent, setConsentContent] = useState<string>("");
    const dispatch = useDispatch();
    const userDatas = useSelector((state: RootState) => state.user.user);
    const [consentChoice, setConsentChoice] = useState(userDatas?.showCookiePopup);

    // 2. Consume Theme Hook and map design configurations
    const { theme } = useTheme();

    const themeStyles = {
        color: theme === "dark" ? "#fff" : "#000",
        bg: theme === "dark" ? "#111c44" : "#fff",
        inputBorder: theme === "dark" ? "#4f90d1" : "#d1d5db",
        toggleText: theme === "dark" ? "#cbd5e1" : "#4b5563",
        toggleSelectedBg: theme === "dark" ? "#1976d2" : "rgba(88, 86, 214, 0.15)",
    };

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
        <Box display="flex" flexDirection="column" gap={2} sx={{ color: themeStyles.color }}>
            <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
                {/* Fixed explicitly configured dynamic text element color */}
                <Typography sx={{ color: themeStyles.color }}>
                    Do you want to show alerts for cookies data collection on your website?
                </Typography>

                <ToggleButtonGroup
                    value={consentChoice ? "true" : "false"}
                    exclusive
                    onChange={handleToggle}
                    size="small"
                    color="primary"
                    disabled={loading}
                    sx={{
                        backgroundColor: theme === 'dark' ? '#101828' : '#fff',
                        borderRadius: '8px',
                        border: `1px solid ${themeStyles.inputBorder}`,
                        '& .MuiToggleButtonGroup-grouped': {
                            border: 0,
                            '&.Mui-disabled': {
                                border: 0,
                            },
                        },
                    }}
                >
                    <ToggleButton 
                        value="true"
                        sx={{
                            color: themeStyles.toggleText,
                            px: 3,
                            fontWeight: 500,
                            '&.Mui-selected': {
                                color: '#fff',
                                backgroundColor: themeStyles.toggleSelectedBg,
                                '&:hover': {
                                    backgroundColor: themeStyles.toggleSelectedBg,
                                }
                            }
                        }}
                    >
                        Yes
                    </ToggleButton>
                    <ToggleButton 
                        value="false"
                        sx={{
                            color: themeStyles.toggleText,
                            px: 3,
                            fontWeight: 500,
                            '&.Mui-selected': {
                                color: '#fff',
                                backgroundColor: themeStyles.toggleSelectedBg,
                                '&:hover': {
                                    backgroundColor: themeStyles.toggleSelectedBg,
                                }
                            }
                        }}
                    >
                        No
                    </ToggleButton>
                </ToggleButtonGroup>

                {loading && <CircularProgress size={20} />}

                {statusMessage && (
                    <Typography
                        variant="body2"
                        sx={{ 
                            ml: 2, 
                            color: statusMessage.includes("Failed") ? "error.main" : "success.main",
                            fontWeight: 600
                        }}
                    >
                        {statusMessage}
                    </Typography>
                )}
            </Box>

            {/* Content Input fields segment context */}
            {consentChoice && (
                <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
                    <TextField
                        label="Cookie Consent Content"
                        value={consentContent}
                        onChange={(e) => setConsentContent(e.target.value)}
                        fullWidth
                        size="small"
                        InputLabelProps={{
                            sx: {
                                color: theme === 'dark' ? '#a3b1cc' : 'rgba(0, 0, 0, 0.6)',
                                '&.Mui-focused': {
                                    color: '#1976d2',
                                }
                            }
                        }}
                        InputProps={{
                            sx: {
                                color: themeStyles.color,
                                backgroundColor: themeStyles.bg,
                                '& .MuiOutlinedInput-notchedOutline': {
                                    borderColor: themeStyles.inputBorder,
                                },
                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                    borderColor: theme === 'dark' ? '#4b5563' : '#9ca3af',
                                },
                                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                    borderColor: '#1976d2',
                                },
                            },
                        }}
                    />
                    <Button 
                        variant="contained" 
                        onClick={handleContentSave} 
                        disabled={loading || !consentContent}
                        sx={{
                            backgroundColor: "#1976d2",
                            px: 3,
                            fontWeight: 600,
                            textTransform: 'none',
                            "&:hover": { backgroundColor: "#1976d2" },
                            "&.Mui-disabled": {
                                backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.12)',
                                color: theme === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.26)'
                            }
                        }}
                    >
                        Save Content
                    </Button>
                </Box>
            )}
        </Box>
    );
};

export default CookieConsentSettings;