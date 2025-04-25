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

import apiCall from "../../utils/apiInterceptor";

interface Contact {
    _id: string;
    userId: string;
    visitorId: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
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
                        {contact.firstName} {contact.lastName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Visitor ID: {contact.visitorId || 'N/A'}
                    </Typography>
                </Box>
            </Box>

            {/* Card with details */}
            <Card variant="outlined" sx={{ borderRadius: 3 }}>
                <CardContent>
                    <Grid container spacing={3}>
                        {[
                            ['First Name', contact.firstName],
                            ['Last Name', contact.lastName],
                            ['Email', contact.email],
                            ['Phone', contact.phone]
                        ].map(([label, value], index) => (
                            <Grid item xs={12} sm={index < 2 ? 6 : 12} key={label}>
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
