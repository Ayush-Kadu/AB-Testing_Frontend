import React, { useState, useEffect } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    Menu,
    MenuItem,
    TextField,
    Button,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { useDispatch, useSelector } from "react-redux";
import { setUser } from "../../slices/userSlice";
import apiCall from "../../utils/apiInterceptor";
import { RootState } from "../../store/store";
import Me from "../../services/authServices";
import { toast } from "react-toastify";

const Websites = () => {
    const user = useSelector((state: RootState) => state.user.user);
    console.log('user: ', user);
    const dispatch = useDispatch();
    const [websites, setWebsites] = useState(user?.websites || []);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [selectedWebsite, setSelectedWebsite] = useState<any>(null);
    const [newWebsite, setNewWebsite] = useState("");

    // Fetch updated user data
    const fetchUserData = async () => {
        try {
            const response: any = await apiCall.get(`/auth/websites`);
            setWebsites(response.websites);
            if (response?.success) {
                const updatedUser: any = await Me();
                if (updatedUser?.user) {
                    dispatch(setUser(updatedUser?.user));
                }
            }
        } catch (error) {
            console.error("Error fetching websites:", error);
        }
    };

    useEffect(() => {
        if (user) {
            setWebsites(user.websites || []);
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

    // Delete Website Function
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
        if (!newWebsite) return;
        try {
            await apiCall.post(`/auth/add/websites`, { website: newWebsite });
            fetchUserData();
            setNewWebsite("");
        } catch (error: any) {
            toast.warning(error?.response?.data?.message || "Something went wrong.")
        }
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

            <div style={{ marginTop: "20px", display: "flex", gap: "10px" }}>
                <TextField
                    label="Add Website"
                    variant="outlined"
                    value={newWebsite}
                    onChange={(e) => setNewWebsite(e.target.value)}
                    fullWidth
                />
                <Button variant="contained" color="primary" onClick={handleAddWebsite}>
                    Submit
                </Button>
            </div>
        </div>
    );
};

export default Websites;
