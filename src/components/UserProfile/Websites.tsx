import React, { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Menu, MenuItem, TextField, Button, Checkbox, FormControlLabel, Typography, Box } from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { useDispatch, useSelector } from "react-redux";
import { setUser } from "../../slices/userSlice";
import apiCall from "../../utils/apiInterceptor";
import { RootState } from "../../store/store";
import Me from "../../services/authServices";

const baseURL = import.meta.env.VITE_API_URL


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
        const clientId = user?._id;
        const campaignScriptUrl = `${baseURL}/api/script?clientId=${clientId}`
        setMainScript(campaignScriptUrl)


    };

    useEffect(() => {
        if (user) {
            setWebsites(user.websites || []);
            scriptData()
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
        } catch (error) {
            console.error("Error adding website:", error);
            setNewWebsiteError("Failed to add website");
        }
    };
    ;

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
                    <Typography variant="h6" sx={{ fontWeight: "bold", marginBottom: "10px" }}>
                        Main Script
                    </Typography>
                    <Paper
                        elevation={3}
                        sx={{
                            p: 2,
                            backgroundColor: "#FFFFFF",
                            border: "1px solid #d0d7e2",
                            borderRadius: "12px",
                            position: "relative",
                        }}
                    >
                        <Box
                            sx={{
                                fontFamily: "monospace",
                                fontSize: "14px",
                                backgroundColor: "#e8eefc",
                                padding: "12px",
                                borderRadius: "6px",
                                color: "#1a237e",
                                overflowX: "auto",
                            }}
                        >
                            &lt;script src="{mainScript}"&gt;&lt;/script&gt;
                        </Box>
                        <Button
                            variant="contained"
                            size="small"
                            sx={{
                                mt: 2,
                                backgroundColor: "#0080FF",
                                color: "#fff",
                                textTransform: "none",
                                "&:hover": {
                                    backgroundColor: "#303f9f",
                                },
                            }}
                            onClick={() => {
                                navigator.clipboard
                                    .writeText(
                                        `<script src='${mainScript}'></script>        
        `
                                    )
                            }}
                        >
                            📋 Copy Script
                        </Button>
                    </Paper>
                </div>

                {/* HTML Form Tracking Script Card */}
                <div className="bg-white shadow-lg rounded-xl p-5 border border-gray-200">
                    <Typography variant="h6" sx={{ fontWeight: "bold", marginBottom: "10px" }}>
                        HTML Form Tracking Script
                    </Typography>
                    <Paper
                        elevation={3}
                        sx={{
                            p: 2,
                            backgroundColor: "#FFFFFF",
                            border: "1px solid #d0d7e2",
                            borderRadius: "12px",
                            position: "relative",
                        }}
                    >
                        <Box
                            sx={{
                                fontFamily: "monospace",
                                fontSize: "14px",
                                backgroundColor: "#e8eefc",
                                padding: "12px",
                                borderRadius: "6px",
                                color: "#1a237e",
                                overflowX: "auto",
                            }}
                        >
                            &lt;script src="https://urlptapi.technians.in/api/v2/script?clientId=htmlFormTrackingScript"&gt;&lt;/script&gt;
                        </Box>
                        <Button
                            variant="contained"
                            size="small"
                            sx={{
                                mt: 2,
                                backgroundColor: "#0080FF",
                                color: "#fff",
                                textTransform: "none",
                                "&:hover": {
                                    backgroundColor: "#303f9f",
                                },
                            }}
                            onClick={() => {
                                navigator.clipboard.writeText(
                                    '<script src="https://urlptapi.technians.in/api/v2/script?clientId=htmlFormTrackingScript"></script>'
                                );
                            }}
                        >
                            📋 Copy Script
                        </Button>
                    </Paper>
                </div>
            </div>




        </div>
    );
};

export default Websites;
