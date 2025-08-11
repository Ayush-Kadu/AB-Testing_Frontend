import React, { useState } from "react";
import {
    Button,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    SelectChangeEvent,
    Typography,
    Tooltip,
    Box,
} from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import apiCall from "../../utils/apiInterceptor";

const CookieConsentSettings = () => {
    const [consentChoice, setConsentChoice] = useState<boolean | null>(null);
    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const userdata = localStorage.getItem("user");

    const handleSave = async () => {
        setLoading(true);
        setStatusMessage(null);

        const FormData = {
            infoShown: consentChoice,   // Instead of consentChoice
            userdata
        };

        try {
            const responseData: any = await apiCall.post("/auth/cookie-consent", FormData);
            if (responseData) {
                console.log('success');
            }
            await new Promise((r) => setTimeout(r, 1000));
            setStatusMessage("Cookie info saved successfully!");

        } catch {
            setStatusMessage("Failed to save cookie info. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box
            component="section"
            className="max-w-5xl mx-auto bg-white rounded-xl shadow-xl border border-gray-200 p-12"
            sx={{ flexDirection: { xs: "column", md: "row" }, gap: 6 }}
            display="flex"
            alignItems="center"
        >
            <Box sx={{ flex: 3 }}>
                <Typography
                    variant="h5"
                    className="mb-6 font-semibold text-gray-900 flex items-center"
                    sx={{ fontWeight: 700, fontSize: { xs: 24, md: 28 }, marginBottom: '10px' }}
                >
                    Display Cookie Consent
                    <Tooltip title="Choose whether your website visitors will see a cookie consent banner.">
                        <InfoOutlinedIcon
                            fontSize="small"
                            color="primary"
                            className="ml-3 cursor-pointer"
                        />
                    </Tooltip>
                </Typography>
                <FormControl fullWidth variant="outlined">
                    <InputLabel id="cookie-consent-label" sx={{ fontSize: 16 }}>
                        Your choice
                    </InputLabel>
                    <Select
                        labelId="cookie-consent-label"
                        value={consentChoice}
                        onChange={(e) => setConsentChoice(e.target.value === "true")}
                        label="Your choice"
                        disabled={loading}
                        sx={{
                            bgcolor: "background.paper",
                            borderRadius: 2,
                            fontSize: 16,
                            "& fieldset": {
                                borderColor: "#94a3b8", // Tailwind slate-400
                            },
                            "&:hover fieldset": {
                                borderColor: "#3b82f6", // Tailwind blue-500
                            },
                            "&.Mui-focused fieldset": {
                                borderColor: "#2563eb", // Tailwind blue-600
                            },
                            "& .MuiSelect-select": {
                                paddingY: 1.5,
                            },
                        }}
                    >
                        <MenuItem value="">
                            <em>-- Please select --</em>
                        </MenuItem>
                        <MenuItem value="true">Yes, display consent</MenuItem>
                        <MenuItem value="false">No, do not display</MenuItem>
                    </Select>

                </FormControl>
            </Box>

            <Box
                sx={{
                    flex: "none",
                    ml: { xs: 0, md: 6 },
                    mt: { xs: 6, md: 0 },
                    display: "flex",
                    flexDirection: "column",   // stack vertically
                    justifyContent: "flex-start",
                    alignItems: "center",      // center horizontally
                    width: { xs: "100%", md: 140 },
                }}
            >

                <Button
                    variant="contained"
                    onClick={handleSave}
                    disabled={loading}
                    fullWidth
                    sx={{
                        height: 48,
                        fontWeight: 700,
                        fontSize: 16,
                        boxShadow:
                            "0 6px 20px rgba(37,99,235,0.5), 0 8px 8px rgba(37,99,235,0.3)",
                        background:
                            "linear-gradient(45deg, #2563eb 30%, #1e40af 90%)", // blue gradient
                        "&:hover": {
                            background:
                                "linear-gradient(45deg, #1e40af 30%, #1e3a8a 90%)", // darker blue
                            boxShadow:
                                "0 8px 24px rgba(29,78,216,0.7), 0 10px 10px rgba(29,78,216,0.4)",
                        },
                    }}
                >
                    {loading ? "Saving..." : "Save"}
                </Button>


            </Box>
            <Box>
                {statusMessage && (
                    <Typography
                        variant="body1"
                        sx={{
                            mt: 2,
                            textAlign: "center",
                            width: "100%",
                            color: statusMessage.includes("Failed") ? "error.main" : "success.main",
                            order: { xs: 2, md: 3 },
                        }}
                    >
                        {statusMessage}
                    </Typography>
                )}
            </Box>
        </Box>
    );
};

export default CookieConsentSettings;
