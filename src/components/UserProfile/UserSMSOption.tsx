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
  accountSID?: string; // for Twilio
  authToken?: string; // for Twilio
  senderId?: string; // for MSG91 or custom
  apiKey?: string; // for MSG91 or custom
  baseUrl?: string; // for custom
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
      const payload = {
        platform,
        credentials,
        active: isActive,
      };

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

  return (
    <Box sx={{ width: "100%", p: 4 }}>
      {/* Add Button */}
      <Box display="flex" justifyContent="flex-end" sx={{ mb: 2 }}>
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

      {/* Modal */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>{editingId ? "Edit SMS Credential" : "Add SMS Credential"}</DialogTitle>
        <DialogContent>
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

          {/* Platform Specific Fields */}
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
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Auth Token"
                  fullWidth
                  margin="normal"
                  value={credentials.authToken || ""}
                  onChange={(e) => handleChange("authToken", e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Sender ID"
                  fullWidth
                  margin="normal"
                  value={credentials.senderId || ""}
                  onChange={(e) => handleChange("senderId", e.target.value)}
                />
              </Grid>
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
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Sender ID"
                  fullWidth
                  margin="normal"
                  value={credentials.senderId || ""}
                  onChange={(e) => handleChange("senderId", e.target.value)}
                />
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
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="API Key"
                  fullWidth
                  margin="normal"
                  value={credentials.apiKey || ""}
                  onChange={(e) => handleChange("apiKey", e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Sender ID"
                  fullWidth
                  margin="normal"
                  value={credentials.senderId || ""}
                  onChange={(e) => handleChange("senderId", e.target.value)}
                />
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
            {credentialList.map((item) => (
              <TableRow key={item._id}>
                <TableCell>{item.platform}</TableCell>
                <TableCell>{item.credentials.senderId || "-"}</TableCell>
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
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default SMSPlatformSelector;
