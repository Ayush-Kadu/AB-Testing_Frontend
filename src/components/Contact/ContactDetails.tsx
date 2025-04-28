import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
    Paper,
    Card,
    CardContent,
    Grid,
    Typography,
    Avatar,
    Box,
    CircularProgress
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import apiCall from "../../utils/apiInterceptor";

interface Contact {
    _id: string;
    userId: string;
    visitorId: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    gaClientId: string;
    createdAt?: string;
    updatedAt?: string;
}

const ContactDetails = () => {
    const { id } = useParams<{ id: string }>();
    const [contact, setContact] = useState<Contact | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        const fetchContact = async () => {
            try {
                const response: any = await apiCall.get(`conversion/contact/${id}`);
                setContact(response.data);
            } catch (error) {
                console.error("Error fetching contact details:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchContact();
    }, [id]);

    const formatPhoneNumber = (phone: string | undefined) => {
        if (!phone) return 'N/A';
        const phoneNumber = parsePhoneNumberFromString(phone, 'IN');
        return phoneNumber ? phoneNumber.formatInternational() : phone;
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', padding: 4 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (!contact) {
        return <Typography variant="h6">Contact not found</Typography>;
    }

    return (
        <Paper
            elevation={3}
            sx={{
                padding: 4,
                maxWidth: 720,
                margin: '40px auto',
                borderRadius: 4,
                backgroundColor: '#f9fafb'
            }}
        >
            {/* Header */}
            <Box display="flex" alignItems="center" gap={2} mb={4}>
                <Avatar sx={{ bgcolor: '#1976d2', width: 56, height: 56 }}>
                    <PersonIcon fontSize="large" />
                </Avatar>
                <Box>
                    <Typography variant="h5" fontWeight={600}>
                        {contact?.firstName?.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase())} {contact?.lastName?.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase())}
                    </Typography>
                </Box>
            </Box>

            {/* Card with details */}
            <Card variant="outlined" sx={{ borderRadius: 3 }}>
                <CardContent>
                    <Grid container spacing={3}>
                        {[
                            ['First Name', contact?.firstName?.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase())],
                            ['Last Name', contact?.lastName?.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase())],
                            ['Email', contact.email],
                            ['Phone', formatPhoneNumber(contact.phone)],
                            ['Visitor ID', contact.visitorId],
                            ['Ga Client ID', contact.gaClientId]
                        ].map(([label, value]) => (
                            <Grid item xs={12} sm={6} key={label}>
                                <Typography variant="subtitle2" color="text.primary" gutterBottom>
                                    {label}
                                </Typography>
                                <Typography variant="body1" color="text.secondary">
                                    {value || 'N/A'}
                                </Typography>
                            </Grid>
                        ))}
                    </Grid>
                </CardContent>
            </Card>
        </Paper>
    );
};

export default ContactDetails;
