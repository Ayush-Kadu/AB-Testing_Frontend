import React, { useEffect, useState } from "react";
import {
    Box,
    Button,
    MenuItem,
    Select,
    TextField,
    Typography,
    FormControl,
    InputLabel,
    SelectChangeEvent,
    Divider,
    Grid,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Switch,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    IconButton,
    Menu,
    CircularProgress,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";

import Me from "../../services/authServices";
import apiCall from "../../utils/apiInterceptor";

type Platform = "sendGrid" | "custom";

interface CredentialForm {
    apiKey?: string;
    senderEmail?: string;
    smtpHost?: string;
    smtpPort?: string;
    smtpUser?: string;
    smtpPassword?: string;
}

interface CredentialItem {
    _id: string;
    platform: Platform;
    credentials: CredentialForm;
    userId: string;
    active: boolean;
}

const EmailPlatformSelector: React.FC = () => {
    const [platform, setPlatform] = useState<Platform>("sendGrid");
    const [credentials, setCredentials] = useState<CredentialForm>({});
    const [editingId, setEditingId] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [formOpen, setFormOpen] = useState(false);
    const [isActive, setIsActive] = useState(true);

    const [senderEmailError, setSenderEmailError] = useState(false);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [credentialList, setCredentialList] = useState<CredentialItem[]>([]);

    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [selectedId, setSelectedId] = useState<string | null>(null);

    const [testEmail, setTestEmail] = useState("");
    const [testEmailError, setTestEmailError] = useState(false);
    const [isSendingTest, setIsSendingTest] = useState(false);

    // Fetch current user
    useEffect(() => {
        async function fetchUser() {
            const user: any = await Me();
            setCurrentUser(user?.user);
        }
        fetchUser();
    }, []);

    // Fetch credentials once user is loaded
    useEffect(() => {
        if (currentUser?._id) fetchCredentials();
    }, [currentUser]);

    const fetchCredentials = async () => {
        try {
            const res = await apiCall.get(`/userProfile/email-credentials/${currentUser._id}`);
            setCredentialList(res.data || []);
        } catch (error) {
            console.error("Error fetching credentials:", error);
        }
    };

    const handleChange = (field: keyof CredentialForm, value: string) => {
        setCredentials((prev) => ({ ...prev, [field]: value }));
        if (field === "senderEmail") {
            setSenderEmailError(value.length > 0 && !validateEmail(value));
        }
    };

    const validateEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

    const handleAdd = () => {
        setPlatform("sendGrid");
        setCredentials({});
        setEditingId(null);
        setFormOpen(true);
    };

    const handleEdit = (item: CredentialItem) => {
        setPlatform(item.platform);
        setCredentials(item.credentials);
        setEditingId(item._id);
        setFormOpen(true);
    };

    const handleSave = async () => {
        if (platform === "sendGrid" && senderEmailError) {
            alert("Please fix Sender Email before saving.");
            return;
        }

        setIsSaving(true);
        try {
            const payload = { platform, credentials, active: isActive };
            if (editingId) {
                await apiCall.put(`/userProfile/email-credentials/${editingId}`, payload);
                alert("Credential updated successfully!");
            } else {
                await apiCall.post("/userProfile/email-credentials", payload);
                alert("Credential added successfully!");
            }
            setCredentials({});
            setEditingId(null);
            setFormOpen(false);
            fetchCredentials();
        } catch (error: any) {
            console.error("Error saving credentials:", error);
            alert(error.message || "Failed to save credentials.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleToggleActive = async (id: string, currentState: boolean) => {
        try {
            await apiCall.patch(`/userProfile/email-credentials/${id}`, { active: !currentState });
            fetchCredentials();
        } catch (error) {
            console.error("Error updating status:", error);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this credential?")) return;
        try {
            await apiCall.delete(`/userProfile/email-credentials/${id}`);
            alert("Credential deleted successfully!");
            fetchCredentials();
        } catch (error) {
            console.error("Error deleting credential:", error);
            alert("Failed to delete credential.");
        }
    };

    const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, id: string) => {
        setAnchorEl(event.currentTarget);
        setSelectedId(id);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
        setSelectedId(null);
    };

    const handleSendTestEmail = async () => {
        if (!validateEmail(testEmail)) {
            setTestEmailError(true);
            return;
        }
        setTestEmailError(false);
        setIsSendingTest(true);

        try {
            await apiCall.post("/userProfile/sendgrid-test-email", { to: testEmail });
            alert("Test email sent successfully!");
        } catch (error: any) {
            console.error("Error sending test email:", error);
            alert(error?.response?.data?.message || "Failed to send test email.");
        } finally {
            setIsSendingTest(false);
        }
    };

    return (
        <Box sx={{ width: "100%", p: 4 }}>
            {/* Add Button */}
            <Box display="flex" justifyContent="center" sx={{ mb: 2 }}>
                <Button
                    variant="contained"
                    color="secondary"
                    startIcon={<AddIcon />}
                    onClick={handleAdd}
                    sx={{ borderRadius: 2, textTransform: "none", px: 3, py: 1, fontWeight: 600, boxShadow: 3 }}
                >
                    New Email Credential
                </Button>
            </Box>

            {/* Test Email Section */}
            <Divider sx={{ my: 2 }} />
            <Typography variant="h6" gutterBottom>
                Send Test Email
            </Typography>
            <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} md={6}>
                    <TextField
                        label="Recipient Email"
                        fullWidth
                        value={testEmail}
                        onChange={(e) => setTestEmail(e.target.value)}
                        error={testEmailError}
                        helperText={testEmailError ? "Invalid email address" : ""}
                    />
                </Grid>
                <Grid item xs={12} md={3}>
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={handleSendTestEmail}
                        disabled={isSendingTest}
                        sx={{ minWidth: 120 }}
                    >
                        {isSendingTest ? <CircularProgress size={24} /> : "Send Test"}
                    </Button>
                </Grid>
            </Grid>

            {/* Modal for Add/Edit */}
            <Dialog open={formOpen} onClose={() => setFormOpen(false)} fullWidth maxWidth="md">
                <DialogTitle>{editingId ? "Edit Email Credential" : "Add Email Credential"}</DialogTitle>
                <DialogContent>

                    {/* User Guide */}
                    <Box sx={{ mb: 3 }}>
                        <Typography variant="subtitle1" gutterBottom>
                            User Guide:
                        </Typography>
                        {platform === "sendGrid" && (
                            <Typography variant="body2" color="textSecondary" component="div">
                                1. Log in to your SendGrid account.<br/>
                                2. Copy your API Key from the SendGrid dashboard.<br/>
                                3. Enter your verified sender email.<br/>
                                4. Activate the credential to use in email campaigns.<br/>
                            </Typography>
                        )}
                        {platform === "custom" && (
                            <Typography variant="body2" color="textSecondary" component="div">
                                1. Provide the SMTP Host and Port of your mail server.<br/>
                                2. Enter your SMTP Username and Password.<br/>
                                3. Test the credentials using the "Send Test Email" section.<br/>
                                4. Activate the credential to use in email campaigns.<br/>
                            </Typography>
                        )}
                    </Box>

                    {/* Platform Selection */}
                    <Box display="flex" alignItems="center" gap={2} sx={{ mb: 2, mt: 1 }}>
                        <FormControl sx={{ flex: 1 }}>
                            <InputLabel id="platform-label">Platform</InputLabel>
                            <Select
                                labelId="platform-label"
                                value={platform}
                                label="Platform"
                                onChange={(e: SelectChangeEvent) => setPlatform(e.target.value as Platform)}
                            >
                                <MenuItem value="sendGrid">SendGrid</MenuItem>
                                <MenuItem value="custom">Custom (SMTP)</MenuItem>
                            </Select>
                        </FormControl>

                        <Button
                            variant={isActive ? "contained" : "outlined"}
                            color={isActive ? "success" : "secondary"}
                            onClick={() => setIsActive(!isActive)}
                            sx={{ minWidth: 120 }}
                        >
                            {isActive ? "Active" : "Inactive"}
                        </Button>
                    </Box>

                    {/* Form Fields */}
                    {platform === "sendGrid" && (
                        <Grid container spacing={2}>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    label="API Key"
                                    fullWidth
                                    margin="normal"
                                    value={credentials.apiKey || ""}
                                    onChange={(e) => handleChange("apiKey", e.target.value)}
                                    helperText="Your SendGrid API key. Get it from SendGrid dashboard."
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    label="Sender Email"
                                    fullWidth
                                    margin="normal"
                                    value={credentials.senderEmail || ""}
                                    onChange={(e) => handleChange("senderEmail", e.target.value)}
                                    error={senderEmailError}
                                    helperText={senderEmailError ? "Invalid email address" : "Verified sender email in SendGrid."}
                                />
                            </Grid>
                        </Grid>
                    )}

                    {platform === "custom" && (
                        <Grid container spacing={2}>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    label="SMTP Host"
                                    fullWidth
                                    margin="normal"
                                    value={credentials.smtpHost || ""}
                                    onChange={(e) => handleChange("smtpHost", e.target.value)}
                                    helperText="SMTP server host (e.g., smtp.gmail.com)"
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    label="SMTP Port"
                                    fullWidth
                                    margin="normal"
                                    value={credentials.smtpPort || ""}
                                    onChange={(e) => handleChange("smtpPort", e.target.value)}
                                    helperText="SMTP server port (e.g., 587)"
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    label="SMTP Username"
                                    fullWidth
                                    margin="normal"
                                    value={credentials.smtpUser || ""}
                                    onChange={(e) => handleChange("smtpUser", e.target.value)}
                                    helperText="Username for your SMTP server"
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    label="SMTP Password"
                                    type="password"
                                    fullWidth
                                    margin="normal"
                                    value={credentials.smtpPassword || ""}
                                    onChange={(e) => handleChange("smtpPassword", e.target.value)}
                                    helperText="Password for your SMTP server"
                                />
                            </Grid>
                        </Grid>
                    )}

                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setFormOpen(false)}>Cancel</Button>
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={handleSave}
                        disabled={isSaving}
                    >
                        {isSaving ? "Saving..." : editingId ? "Update Credential" : "Add Credential"}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Saved Credentials Table */}
            <Divider sx={{ my: 2 }} />
            <Typography variant="h6" gutterBottom>
                Saved Email Credentials
            </Typography>
            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Platform</TableCell>
                            <TableCell>Sender Email / SMTP User</TableCell>
                            <TableCell>Active</TableCell>
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {credentialList.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                                    <Typography variant="body2" color="text.secondary">
                                        No credentials added
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            credentialList.map((item) => (
                                <TableRow key={item._id}>
                                    <TableCell>{item.platform}</TableCell>
                                    <TableCell>
                                        {item.platform === "sendGrid"
                                            ? item.credentials.senderEmail
                                            : item.credentials.smtpUser}
                                    </TableCell>
                                    <TableCell>
                                        <Switch
                                            checked={item.active}
                                            onChange={() => handleToggleActive(item._id, item.active)}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <IconButton onClick={(e) => handleMenuOpen(e, item._id)}>
                                            <MoreVertIcon />
                                        </IconButton>
                                        <Menu
                                            anchorEl={anchorEl}
                                            open={selectedId === item._id && Boolean(anchorEl)}
                                            onClose={handleMenuClose}
                                        >
                                            <MenuItem
                                                onClick={() => {
                                                    handleEdit(item);
                                                    handleMenuClose();
                                                }}
                                            >
                                                <EditIcon fontSize="small" sx={{ mr: 1 }} /> Edit
                                            </MenuItem>
                                            <MenuItem
                                                onClick={() => {
                                                    handleDelete(item._id);
                                                    handleMenuClose();
                                                }}
                                            >
                                                <DeleteIcon fontSize="small" sx={{ mr: 1, color: "red" }} /> Delete
                                            </MenuItem>
                                        </Menu>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
};

export default EmailPlatformSelector;
