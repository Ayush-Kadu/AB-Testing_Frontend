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
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

import Me from "../../services/authServices";
import apiCall from "../../utils/apiInterceptor";

type SMSPlatform = "twilio" | "msg91" | "custom";

interface SMSCredentialForm {
  accountSID?: string;
  authToken?: string;
  senderId?: string; // optional, used for phone number
  messagingServiceSid?: string; // optional, used for messaging service
  senderType?: "messagingService" | "phoneNumber";
  apiKey?: string;
  baseUrl?: string;
  testTo?: string;
  testMessage?: string;
}

interface CredentialItem {
  _id: string;
  platform: SMSPlatform;
  credentials: SMSCredentialForm;
  userId: string;
  active: boolean;
}

const SMSPlatformSelector: React.FC = () => {
  const [platform, setPlatform] = useState<SMSPlatform>("twilio");
  const [credentials, setCredentials] = useState<SMSCredentialForm>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [credentialList, setCredentialList] = useState<CredentialItem[]>([]);

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, id: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedId(id);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedId(null);
  };

  useEffect(() => {
    async function fetchUser() {
      const user: any = await Me();
      setCurrentUser(user?.user);
    }
    fetchUser();
  }, []);

  useEffect(() => {
    if (currentUser?._id) fetchCredentials();
  }, [currentUser]);

  const fetchCredentials = async () => {
    try {
      const res = await apiCall.get(`/userProfile/sms-credentials/${currentUser._id}`);
      setCredentialList(res.data || []);
    } catch (error) {
      console.error("Error fetching SMS credentials:", error);
    }
  };

  const handleChange = (field: keyof SMSCredentialForm, value: string) => {
    setCredentials((prev) => ({ ...prev, [field]: value }));
  };

  const handleEdit = (item: CredentialItem) => {
    setPlatform(item.platform);
    setCredentials(item.credentials);
    setEditingId(item._id);
    setIsActive(item.active);
    setFormOpen(true);
  };

  const handleAdd = () => {
    setPlatform("twilio");
    setCredentials({});
    setEditingId(null);
    setIsActive(true);
    setFormOpen(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const payload = { platform, credentials, active: isActive };
      if (editingId) {
        await apiCall.put(`/userProfile/sms-credentials/${editingId}`, payload);
        alert("SMS Credential updated successfully!");
      } else {
        await apiCall.post("/userProfile/sms-credentials", payload);
        alert("SMS Credential added successfully!");
      }
      setFormOpen(false);
      setEditingId(null);
      setCredentials({});
      fetchCredentials();
    } catch (error: any) {
      console.error("Error saving SMS credentials:", error);
      alert(error.message || "Failed to save SMS credentials.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (id: string, currentState: boolean) => {
    try {
      await apiCall.patch(`/userProfile/sms-credentials/${id}`, { active: !currentState });
      fetchCredentials();
    } catch (error) {
      console.error("Error toggling active:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this SMS credential?")) return;
    try {
      await apiCall.delete(`/userProfile/sms-credentials/${id}`);
      alert("Deleted successfully!");
      fetchCredentials();
    } catch (error) {
      console.error("Error deleting SMS credential:", error);
      alert("Failed to delete SMS credential.");
    }
  };

  const handleSendTestSms = async () => {
    if (!credentials.testTo || !credentials.testMessage) {
      alert("Please enter recipient number and message.");
      return;
    }

    try {
      setIsSaving(true);
      const payload = { to: credentials.testTo, message: credentials.testMessage };
      const res = await apiCall.post("/userProfile/twilio-test-sms", payload);
      alert(res?.data?.message || "Test SMS sent successfully!");
    } catch (error: any) {
      console.error("Test SMS error:", error);
      alert(error.response?.message || error.message || "Failed to send test SMS.");
    } finally {
      setIsSaving(false);
    }
  };

  const renderUserGuide = () => {
    switch (platform) {
      case "twilio":
        return (
          <Box mb={2}>
            <Typography variant="subtitle2" gutterBottom>
              Step-by-Step Guide for Twilio:
            </Typography>
            <Typography variant="caption" display="block">
              1. Sign in to your Twilio console.
            </Typography>
            <Typography variant="caption" display="block">
              2. Copy your <b>Account SID</b> and <b>Auth Token</b>.
            </Typography>
            <Typography variant="caption" display="block">
              3. Choose <b>Sender Type</b>: Phone Number or Messaging Service SID.
            </Typography>
            <Typography variant="caption" display="block">
              4. If using Messaging Service SID, copy the SID from Twilio console.
            </Typography>
            <Typography variant="caption" display="block">
              5. For Phone Number, enter your Twilio number with country code (e.g., +911234567890).
            </Typography>
          </Box>
        );
      case "msg91":
        return (
          <Box mb={2}>
            <Typography variant="subtitle2" gutterBottom>
              Step-by-Step Guide for MSG91:
            </Typography>
            <Typography variant="caption" display="block">
              1. Log in to your MSG91 account.
            </Typography>
            <Typography variant="caption" display="block">
              2. Copy your <b>API Key</b>.
            </Typography>
            <Typography variant="caption" display="block">
              3. Enter your approved <b>Sender ID</b>.
            </Typography>
            <Typography variant="caption" display="block">
              4. Activate the credential to use it in campaigns.
            </Typography>
          </Box>
        );
      case "custom":
        return (
          <Box mb={2}>
            <Typography variant="subtitle2" gutterBottom>
              Step-by-Step Guide for Custom SMS API:
            </Typography>
            <Typography variant="caption" display="block">
              1. Provide the Base URL of your custom SMS API.
            </Typography>
            <Typography variant="caption" display="block">
              2. Enter the API Key for authentication.
            </Typography>
            <Typography variant="caption" display="block">
              3. Provide the Sender ID used in your system.
            </Typography>
            <Typography variant="caption" display="block">
              4. Test your credentials using the Test SMS section.
            </Typography>
          </Box>
        );
      default:
        return null;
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
          New SMS Credential
        </Button>
      </Box>

      {/* Test SMS Section */}
      <Divider sx={{ my: 2 }} />
      <Typography variant="subtitle1" gutterBottom>
        Test SMS
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <TextField
            label="Recipient Number"
            fullWidth
            margin="normal"
            value={credentials.testTo || ""}
            onChange={(e) => handleChange("testTo", e.target.value)}
            placeholder="+911234567890"
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            label="Test Message"
            fullWidth
            margin="normal"
            value={credentials.testMessage || ""}
            onChange={(e) => handleChange("testMessage", e.target.value)}
            placeholder="Your test message"
          />
        </Grid>
        <Grid item xs={12}>
          <Button
            variant="contained"
            color="info"
            onClick={handleSendTestSms}
            sx={{ borderRadius: 2 }}
            disabled={isSaving || !credentials.testTo || !credentials.testMessage}
          >
            Send Test SMS
          </Button>
        </Grid>
      </Grid>

      {/* Modal */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>{editingId ? "Edit SMS Credential" : "Add SMS Credential"}</DialogTitle>
        <DialogContent>
          {/* User Guide */}
          {renderUserGuide()}

          <Box display="flex" alignItems="center" gap={2} sx={{ mb: 2, mt: 1 }}>
            <FormControl sx={{ flex: 1 }}>
              <InputLabel id="platform-label">Platform</InputLabel>
              <Select
                labelId="platform-label"
                value={platform}
                label="Platform"
                onChange={(e: SelectChangeEvent) => setPlatform(e.target.value as SMSPlatform)}
              >
                <MenuItem value="twilio">Twilio</MenuItem>
                <MenuItem value="msg91">MSG91</MenuItem>
                <MenuItem value="custom">Custom (API)</MenuItem>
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

          {/* Platform Fields */}
          {platform === "twilio" && (
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Account SID"
                  fullWidth
                  margin="normal"
                  value={credentials.accountSID || ""}
                  onChange={(e) => handleChange("accountSID", e.target.value)}
                />
                <Typography variant="caption" color="textSecondary">
                  Find your Account SID in Twilio console.
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Auth Token"
                  fullWidth
                  margin="normal"
                  value={credentials.authToken || ""}
                  onChange={(e) => handleChange("authToken", e.target.value)}
                />
                <Typography variant="caption" color="textSecondary">
                  Your Auth Token is available in Twilio dashboard.
                </Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth margin="normal">
                  <InputLabel id="sender-type-label">Sender Type</InputLabel>
                  <Select
                    labelId="sender-type-label"
                    value={credentials.senderType || "phoneNumber"}
                    label="Sender Type"
                    onChange={(e) =>
                      handleChange("senderType", e.target.value as "messagingService" | "phoneNumber")
                    }
                  >
                    <MenuItem value="messagingService">Messaging Service SID</MenuItem>
                    <MenuItem value="phoneNumber">Phone Number</MenuItem>
                  </Select>
                </FormControl>
                <Typography variant="caption" color="textSecondary">
                  Choose Messaging Service SID or Phone Number as sender type.
                </Typography>
              </Grid>

              {credentials.senderType === "messagingService" ? (
                <Grid item xs={12} md={6}>
                  <TextField
                    label="Messaging Service SID"
                    fullWidth
                    margin="normal"
                    value={credentials.messagingServiceSid || ""}
                    onChange={(e) => handleChange("messagingServiceSid", e.target.value)}
                  />
                  <Typography variant="caption" color="textSecondary">
                    Enter Messaging Service SID from Twilio console.
                  </Typography>
                </Grid>
              ) : (
                <Grid item xs={12} md={6}>
                  <TextField
                    label="Phone Number (with country code)"
                    fullWidth
                    margin="normal"
                    placeholder="+911234567890"
                    value={credentials.senderId || ""}
                    onChange={(e) => handleChange("senderId", e.target.value)}
                  />
                  <Typography variant="caption" color="textSecondary">
                    Example: +911234567890
                  </Typography>
                </Grid>
              )}
            </Grid>
          )}

          {platform === "msg91" && (
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  label="API Key"
                  fullWidth
                  margin="normal"
                  value={credentials.apiKey || ""}
                  onChange={(e) => handleChange("apiKey", e.target.value)}
                />
                <Typography variant="caption" color="textSecondary">
                  Copy API Key from MSG91 dashboard.
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Sender ID"
                  fullWidth
                  margin="normal"
                  value={credentials.senderId || ""}
                  onChange={(e) => handleChange("senderId", e.target.value)}
                />
                <Typography variant="caption" color="textSecondary">
                  Enter your approved Sender ID from MSG91.
                </Typography>
              </Grid>
            </Grid>
          )}

          {platform === "custom" && (
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Base URL"
                  fullWidth
                  margin="normal"
                  value={credentials.baseUrl || ""}
                  onChange={(e) => handleChange("baseUrl", e.target.value)}
                />
                <Typography variant="caption" color="textSecondary">
                  Enter endpoint URL of your custom SMS API.
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="API Key"
                  fullWidth
                  margin="normal"
                  value={credentials.apiKey || ""}
                  onChange={(e) => handleChange("apiKey", e.target.value)}
                />
                <Typography variant="caption" color="textSecondary">
                  Enter API Key for authentication.
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Sender ID"
                  fullWidth
                  margin="normal"
                  value={credentials.senderId || ""}
                  onChange={(e) => handleChange("senderId", e.target.value)}
                />
                <Typography variant="caption" color="textSecondary">
                  Enter Sender ID used in your system.
                </Typography>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFormOpen(false)}>Cancel</Button>
          <Button variant="contained" color="primary" onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving..." : editingId ? "Update Credential" : "Add Credential"}
          </Button>
        </DialogActions>
      </Dialog>

      <Divider sx={{ my: 2 }} />

      {/* List */}
      <Typography variant="h6" gutterBottom>
        Saved SMS Credentials
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Platform</TableCell>
              <TableCell>Sender ID</TableCell>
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
                  <TableCell>{item.credentials.senderId || item.credentials.messagingServiceSid || "-"}</TableCell>
                  <TableCell>
                    <Switch checked={item.active} onChange={() => handleToggleActive(item._id, item.active)} />
                  </TableCell>
                  <TableCell>
                    <IconButton onClick={(e) => handleMenuOpen(e, item._id)}>
                      <MoreVertIcon />
                    </IconButton>
                    <Menu
                      id="action-menu"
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

export default SMSPlatformSelector;
