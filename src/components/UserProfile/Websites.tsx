import React, { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Menu, MenuItem, TextField, Button, Checkbox, FormControlLabel, Typography, Box, Divider } from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { useDispatch, useSelector } from "react-redux";
import { setUser } from "../../slices/userSlice";
import apiCall from "../../utils/apiInterceptor";
import { RootState } from "../../store/store";
import Me from "../../services/authServices";
import { Switch } from "@mui/material";
import { Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";


const baseURL = 'https://urlptapi.technians.in'


const Websites = () => {
    const user = useSelector((state: RootState) => state.user.user);
    const dispatch = useDispatch();
    const [websites, setWebsites] = useState(user?.websites || []);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [selectedWebsite, setSelectedWebsite] = useState<any>(null);
    const [newWebsite, setNewWebsite] = useState("");
    const [isPrimary, setIsPrimary] = useState(false);
    const [isActive, setIsActive] = useState(false);
    const [newWebsiteError, setNewWebsiteError] = useState("");
    const [mainScript, setMainScript] = useState('')
    const [copySuccess, setCopySuccess] = useState(false);
    const [formCopySuccess, setFormCopySuccess] = useState(false);


    const fetchUserData = async () => {
        try {
            const updatedUser: any = await Me();
            if (updatedUser?.user) {
                dispatch(setUser(updatedUser?.user));
            }
        } catch (error) {
            console.error("Error fetching websites:", error);
        }
    };


    const scriptData = async () => {
        const formTrackingScriptUrl = `${baseURL}/api/v2/script?clientId=htmlFormTrackingScript`
        setMainScript(formTrackingScriptUrl)
    };

    // State for push notification toggle per website
    interface PushSettings {
        enabled: boolean;
        message: string;
    }

    const [askPush, setAskPush] = useState<Record<string, PushSettings>>({});

    useEffect(() => {
        if (user) {
            setWebsites(user.websites || []);

            // Initialize push toggle state from user data
            const initialPush: Record<string, PushSettings> = {};
            user.websites?.forEach((w: any) => {
                initialPush[w._id] = {
                    enabled: w.pushEnabled || false,
                    message: w.pushMessage || "Subscribe for latest updates"
                };
            });

            setAskPush(initialPush);
            scriptData();
        }
    }, [user]);

    const handleMenuOpen = (event: React.MouseEvent<HTMLButtonElement>, website: any) => {
        setAnchorEl(event.currentTarget);
        setSelectedWebsite(website);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
        setSelectedWebsite(null);
    };

    const handleMakePrimary = async () => {
        if (!selectedWebsite) return;
        try {
            await apiCall.put(`/auth/websites/primary`, { websiteId: selectedWebsite._id });
            fetchUserData();
        } catch (error) {
            console.error("Error making primary:", error);
        }
        handleMenuClose();
    };

    const handleToggleActive = async () => {
        if (!selectedWebsite) return;
        try {
            await apiCall.put(`/auth/websites/deactivate`, { websiteID: selectedWebsite._id });
            fetchUserData();
        } catch (error) {
            console.error("Error toggling active status:", error);
        }
        handleMenuClose();
    };

    const handleDeleteWebsite = async () => {
        if (!selectedWebsite) return;
        try {
            await apiCall.delete(`/auth/websites/delete`, { data: { websiteID: selectedWebsite._id } });
            fetchUserData();
        } catch (error) {
            console.error("Error deleting website:", error);
        }
        handleMenuClose();
    };

    const handleAddWebsite = async () => {
        if (!newWebsite.trim()) {
            setNewWebsiteError("Website URL is required");
            return;
        }

        try {
            await apiCall.post(`/auth/add/websites`, {
                website: newWebsite.trim(),
                isPrimary,
                isActive
            });
            fetchUserData();
            setNewWebsite("");
            setIsPrimary(false);
            setIsActive(false);
            setNewWebsiteError("");
        } catch (error: any) {
            console.error("Error adding website:", error);
            setNewWebsiteError(error?.response?.data?.message || "Failed to add website");
        }
    };

    // Save push notification choice to backend
    const [consentModalOpen, setConsentModalOpen] = useState(false);
    const [consentMessage, setConsentMessage] = useState("");
    const [currentWebsiteId, setCurrentWebsiteId] = useState<string | null>(null);


    // Initialize push state for all websites
    useEffect(() => {
        if (user?.websites) {
            const initialPush: Record<string, PushSettings> = Object.fromEntries(
                user.websites.map(website => [
                    website._id,
                    {
                        enabled: website.pushEnabled || false,
                        message: website.pushMessage || "Subscribe for latest updates"
                    }
                ])
            );
            setAskPush(initialPush);
        }
    }, [user]);


    // Save consent message for current website
    const handleSaveConsent = async () => {
        if (!currentWebsiteId) return;

        try {
            await apiCall.put(`/auth/websites/push`, {
                websiteId: currentWebsiteId,
                pushEnabled: true,
                message: consentMessage
            });

            setAskPush(prev => ({
                ...prev,
                [currentWebsiteId]: {
                    ...prev[currentWebsiteId],
                    message: consentMessage,
                    enabled: true
                }
            }));
        } catch (error) {
            console.error(error);
        }

        setConsentModalOpen(false);
        setCurrentWebsiteId(null);
    };

    return (
        <div>
            <TableContainer component={Paper}>
                <Table sx={{ minWidth: 650 }} aria-label="websites table">
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ fontWeight: "bold", fontSize: "16px", backgroundColor: "#f0f0f0" }}>
                                Website
                            </TableCell>
                            <TableCell align="right" sx={{ fontWeight: "bold", fontSize: "16px", backgroundColor: "#f0f0f0" }}>
                                Primary
                            </TableCell>
                            <TableCell align="right" sx={{ fontWeight: "bold", fontSize: "16px", backgroundColor: "#f0f0f0" }}>
                                Active
                            </TableCell>
                            <TableCell align="right" sx={{ fontWeight: "bold", fontSize: "16px", backgroundColor: "#f0f0f0" }}>
                                Push Notifications
                            </TableCell>
                            <TableCell align="right" sx={{ fontWeight: "bold", fontSize: "16px", backgroundColor: "#f0f0f0" }}>
                                Actions
                            </TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {websites.map((row: any) => (
                            <TableRow key={row._id}>
                                <TableCell component="th" scope="row">{row.website}</TableCell>
                                <TableCell align="right">{row.isPrimary ? "Yes" : "No"}</TableCell>
                                <TableCell align="right">{row.isActive ? "Yes" : "No"}</TableCell>
                                <TableCell align="right">
                                    {row.isActive && (
                                        <Switch
                                            checked={askPush[row._id]?.enabled || false}
                                            onChange={async (e) => {
                                                const newValue = e.target.checked;

                                                // Update local state immediately
                                                setAskPush(prev => ({
                                                    ...prev,
                                                    [row._id]: {
                                                        ...prev[row._id],
                                                        enabled: newValue,
                                                    }
                                                }));

                                                if (newValue) {
                                                    // If turned ON → open consent modal
                                                    setCurrentWebsiteId(row._id);
                                                    setConsentMessage(askPush[row._id]?.message || "Subscribe for latest updates");
                                                    setConsentModalOpen(true);
                                                } else {
                                                    // If turned OFF → disable immediately
                                                    try {
                                                        await apiCall.put(`/auth/websites/push`, {
                                                            websiteId: row._id,
                                                            pushEnabled: false,
                                                        });

                                                        // Optionally clear message
                                                        setAskPush(prev => ({
                                                            ...prev,
                                                            [row._id]: {
                                                                ...prev[row._id],
                                                                enabled: false,
                                                                message: "",
                                                            }
                                                        }));
                                                    } catch (error) {
                                                        console.error("Failed to disable push notification:", error);
                                                    }
                                                }
                                            }}
                                            color="primary"
                                            inputProps={{ 'aria-label': 'Push Notification Toggle' }}
                                        />
                                    )}
                                </TableCell>


                                <Dialog open={consentModalOpen} onClose={() => setConsentModalOpen(false)}>
                                    <DialogTitle>Visitor Push Consent</DialogTitle>
                                    <DialogContent>
                                        <TextField
                                            fullWidth
                                            label="Message to show your visitors"
                                            value={consentMessage}
                                            onChange={(e) => setConsentMessage(e.target.value)}
                                            helperText="This message will be shown to visitors to ask them for push notifications"
                                            margin="normal"
                                        />
                                    </DialogContent>

                                    <DialogActions>
                                        <Button onClick={() => setConsentModalOpen(false)}>Cancel</Button>
                                        <Button variant="contained" onClick={handleSaveConsent}>Save</Button>
                                    </DialogActions>
                                </Dialog>


                                <TableCell align="right">
                                    <IconButton onClick={(event) => handleMenuOpen(event, row)}>
                                        <MoreVertIcon />
                                    </IconButton>
                                    <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
                                        {!selectedWebsite?.isPrimary && (
                                            <MenuItem onClick={handleMakePrimary}>Make Primary</MenuItem>
                                        )}
                                        <MenuItem onClick={handleToggleActive}>
                                            {selectedWebsite?.isActive ? "Deactivate" : "Activate"}
                                        </MenuItem>
                                        <MenuItem onClick={handleDeleteWebsite} style={{ color: "red" }}>
                                            Delete
                                        </MenuItem>
                                    </Menu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <div style={{ marginTop: "20px", display: "flex", flexDirection: "column", gap: "10px", maxWidth: "700px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "30px" }}>
                    <TextField
                        label="Add Website"
                        variant="outlined"
                        value={newWebsite}
                        onChange={(e) => {
                            setNewWebsite(e.target.value);
                            if (newWebsiteError) setNewWebsiteError("");
                        }}
                        error={!!newWebsiteError}
                        helperText={newWebsiteError}
                        fullWidth
                    />
                    <FormControlLabel
                        control={<Checkbox checked={isPrimary} onChange={(e) => setIsPrimary(e.target.checked)} />}
                        label="Make Primary"
                    />
                    <FormControlLabel
                        control={<Checkbox checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />}
                        label="Active"
                    />


                    <Button variant="contained" color="primary" onClick={handleAddWebsite}>
                        Submit
                    </Button>
                </div>
            </div>

            {/* Script Snippet Display with Copy Button */}
            <div className="mt-[30px]">
                <Typography variant="h5" sx={{ fontWeight: "bold", marginBottom: "20px" }}>
                    Scripts
                </Typography>

                {/* Main Script Card */}
                <div className="bg-white shadow-lg rounded-xl p-5 mb-6 border border-gray-200">
                    {/* Header with icon */}
                    <Box display="flex" alignItems="center" mb={2}>
                        <Typography variant="h6" fontWeight="bold" color="#000000">
                            Main Script
                        </Typography>
                    </Box>

                    <Typography
                        sx={{
                            fontSize: "14px",
                            color: "#374151",
                            lineHeight: 1.5,
                            mb: 3,
                            fontStyle: "italic"
                        }}
                    >
                        Copy this script for full functionality including campaigns, popups, and form tracking.
                    </Typography>

                    {/* Description box */}
                    <Paper
                        elevation={2}
                        sx={{
                            p: 3,
                            backgroundColor: "#f5faff",
                            border: "1px solid #d0e3ff",
                            borderRadius: "16px",
                        }}
                    >
                        <Typography
                            sx={{
                                fontSize: "15px",
                                color: "#1a237e",
                                lineHeight: 1.6,
                                mb: 2,
                            }}
                        >
                            &lt;script src="https://urlptapi.technians.in/api/script?clientId={user?._id}"&gt;&lt;/script&gt;
                        </Typography>

                        <Divider sx={{ mb: 2 }} />

                        <Button
                            variant="contained"
                            size="medium"
                            sx={{
                                backgroundColor: "#1976d2",
                                color: "#fff",
                                textTransform: "none",
                                px: 3,
                                "&:hover": {
                                    backgroundColor: "#115293",
                                },
                            }}
                            onClick={async () => {
                                try {
                                    const scriptText = `<script src="https://urlptapi.technians.in/api/script?clientId=${user?._id}"></script>`;
                                    await navigator.clipboard.writeText(scriptText);
                                    setCopySuccess(true);
                                    setTimeout(() => setCopySuccess(false), 2000);
                                } catch (error) {
                                    console.error('Failed to copy script:', error);
                                }
                            }}
                        >
                            {copySuccess ? '✅ Copied!' : '📋 Copy Main Script'}
                        </Button>
                    </Paper>
                </div>

                {/* Form Tracking Script Card */}
                <div className="bg-white shadow-lg rounded-xl p-5 mb-6 border border-gray-200">
                    {/* Header with icon */}
                    <Box display="flex" alignItems="center" mb={2}>
                        <Typography variant="h6" fontWeight="bold" color="#000000">
                            Form Tracking Script
                        </Typography>
                    </Box>

                    <Typography
                        sx={{
                            fontSize: "14px",
                            color: "#374151",
                            lineHeight: 1.5,
                            mb: 3,
                            fontStyle: "italic"
                        }}
                    >
                        Copy this script for simple form tracking only. Add ?userId=YOUR_USER_ID to your website URL.
                    </Typography>

                    {/* Description box */}
                    <Paper
                        elevation={2}
                        sx={{
                            p: 3,
                            backgroundColor: "#f5faff",
                            border: "1px solid #d0e3ff",
                            borderRadius: "16px",
                        }}
                    >
                        <Typography
                            sx={{
                                fontSize: "15px",
                                color: "#1a237e",
                                lineHeight: 1.6,
                                mb: 2,
                            }}
                        >
                            &lt;script src="https://urlptapi.technians.in/api/v2/script?clientId=htmlFormTrackingScript"&gt;&lt;/script&gt;
                        </Typography>

                        <Divider sx={{ mb: 2 }} />

                        <Button
                            variant="contained"
                            size="medium"
                            sx={{
                                backgroundColor: "#1976d2",
                                color: "#fff",
                                textTransform: "none",
                                px: 3,
                                "&:hover": {
                                    backgroundColor: "#115293",
                                },
                            }}
                            onClick={async () => {
                                try {
                                    const scriptText = `<script src="https://urlptapi.technians.in/api/v2/script?clientId=htmlFormTrackingScript"></script>`;
                                    await navigator.clipboard.writeText(scriptText);
                                    setFormCopySuccess(true);
                                    setTimeout(() => setFormCopySuccess(false), 2000);
                                } catch (error) {
                                    console.error('Failed to copy form tracking script:', error);
                                }
                            }}
                        >
                            {formCopySuccess ? '✅ Copied!' : '📋 Copy Form Script'}
                        </Button>
                    </Paper>
                </div>



                <div className="bg-white shadow-lg rounded-xl p-5 mb-6 border border-gray-200">
                    {/* Header with icon */}
                    <Box display="flex" alignItems="center" mb={2}>
                        {/* <InfoOutlinedIcon sx={{ color: "#1976d2", mr: 1 }} /> */}
                        <Typography variant="h6" fontWeight="bold" color="#000000">
                            Integrations
                        </Typography>
                    </Box>

                    {/* Description box */}
                    <Paper
                        elevation={2}
                        sx={{
                            p: 3,
                            backgroundColor: "#f5faff",
                            border: "1px solid #d0e3ff",
                            borderRadius: "16px",
                        }}
                    >
                        <Typography
                            sx={{
                                fontSize: "15px",
                                color: "#1a237e",
                                lineHeight: 1.6,
                                mb: 2,
                            }}
                        >
                            Learn how to track form submissions and button clicks on your website. This guide shows you how to connect with tools like analytics and marketing platforms using simple scripts and integrations to help you better understand your users and improve your site’s performance.
                        </Typography>

                        <Divider sx={{ mb: 2 }} />

                        <Button
                            variant="contained"
                            size="medium"
                            sx={{
                                backgroundColor: "#1976d2",
                                color: "#fff",
                                textTransform: "none",
                                px: 3,
                                "&:hover": {
                                    backgroundColor: "#115293",
                                },
                            }}
                            onClick={() => {
                                window.open("https://urlpt.technians.com/docs/", "_blank");
                            }}
                        >
                            🔗 Click here to learn more
                        </Button>
                    </Paper>
                </div>
            </div>
        </div>
    );
};

export default Websites;
