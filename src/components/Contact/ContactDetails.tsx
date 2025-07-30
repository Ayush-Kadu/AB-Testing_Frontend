import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Box, Paper, Typography, CircularProgress, Tabs, Tab, Table, TableHead, TableRow, TableCell, TableBody, Card, CardContent, Grid, Divider, Tooltip, Button } from "@mui/material";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import apiCall from "../../utils/apiInterceptor";
import { formatDistanceToNow, parseISO, format } from 'date-fns';
import BackButton from "../common/BackButton";

interface Contact {
    _id: string;
    userId: string;
    visitorId: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    gender: string;
    dob: string;
    gaClientId: string;
    createdAt?: string;
    updatedAt?: string;
    location?: {
        city: string;
        state: string;
        country: string;
    };
    firstVisit?: string;
    lastVisit?: string;
    lastConversion?: string;
    conversions?: Conversion[];
    userVisitors?: Visitor[];
    conversionValueTotal?: number;
}

interface Conversion {
    _id: string;
    userId: string;
    visitorId: string;
    visitId: number;
    product_name: string;
    conversion_value: number;
    currency: string;
    createdAt: string;
    updatedAt: string;
}

interface Visitor {
    _id: string;
    domain: string;
    deviceInfo: {
        screenWidth: number;
        screenHeight: number;
        deviceType: string;
        deviceModel: string;
        os: string;
        browser: string;
        language: string;
        colorDepth: number;
        pixelRatio: number;
        touchScreen: boolean;
        userAgent: string;
    };
    urlpt_ip: string;
    visitorId: string;
    visitId: number;
    gaclientid: string;
    utm_source: string | null;
    utm_medium: string | null;
    utm_campaign: string | null;
    utm_term: string | null;
    utm_content: string | null;
    first_utm_source: string | null;
    first_utm_medium: string | null;
    first_utm_campaign: string | null;
    first_utm_term: string | null;
    first_utm_content: string | null;
    fbclid: string | null;
    msclkid: string | null;
    gclid: string | null;
    urlpt_original_ref: string;
    urlpt_landing_page: string;
    urlpt_landing_page_base: string;
    urlpt_ref: string;
    urlpt_ref_domain: string;
    urlpt_url: string;
    urlpt_url_base: string;
    traffic_source: string;
    first_traffic_source: string;
    organic_source: string | null;
    organic_source_str: string | null;
    email: string | null;
    fname: string | null;
    phone: string | null;
    user_agent: string;
    utm_device: string;
    utm_devicemodel: string;
    _fbc: string | null;
    _fbp: string | null;
    firstSeen: string;
    lastSeen: string;
    sessionDuration: number;
    sessionCount: number;
    clientId: string;
    new: boolean;
    country: string;
    state: string;
    city: string;
    createdAt: string;
    updatedAt: string;
}

const ContactDetails = () => {
    const { id } = useParams<{ id: string }>();
    const [contact, setContact] = useState<Contact | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [tabIndex, setTabIndex] = useState<number>(0);
    const [showAllConversions] = useState(false);
    const [showAllVisitors] = useState(false);
    const [dashboardVisitorCount, setDashboardVisitorCount] = useState<number>(0);
    const navigate = useNavigate();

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

        const fetchDashboardData = async () => {
            try {
                const response: any = await apiCall.get('/dashboard/getvisitor');
                if (response.success) {
                    setDashboardVisitorCount(response.totalVisitors);
                }
            } catch (error) {
                console.error("Error fetching dashboard data:", error);
            }
        };

        fetchContact();
        fetchDashboardData();
    }, [id]);

    const handleAddPackage = () => {
        navigate("/add-contact");
    }

    const formatPhoneNumber = (phone: string | undefined) => {
        if (!phone) return "N/A";
        const phoneNumber = parsePhoneNumberFromString(phone, "IN");
        return phoneNumber ? phoneNumber.formatInternational() : phone;
    };
    // const getInitials = () => `${contact?.firstName?.[0] || ""}${contact?.lastName?.[0] || ""}`.toUpperCase();

    const formatName = (name: string | undefined) =>
        name?.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());

    const formatDateToIST = (dateString: any) => {
        const date = new Date(dateString);
        return date.toLocaleString('en-IN', {
            timeZone: 'Asia/Kolkata',
            hour12: true,
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: 'numeric',
            second: 'numeric',
        });
    };

    if (loading) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (!contact) {
        return (
            <Typography variant="h6" align="center" mt={4}>
                Contact not found
            </Typography>
        );
    }

    return (
        <>
            <BackButton/>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2, px: 2 }}>
                <Button
                    onClick={handleAddPackage}
                    sx={{
                        backgroundColor: "#5856d6",
                        "&:hover": { backgroundColor: "#4844b3" },
                    }}
                    variant="contained"
                    color="primary"
                >
                    Add Contact
                </Button>
            </Box>


            <Box
                sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    minHeight: "100vh",
                    backgroundColor: "#f4f7fa",
                    padding: 2,
                }}
            >
                <Paper
                    elevation={3}
                    sx={{
                        width: "100%",
                        maxWidth: 800,
                        borderRadius: 3,
                        overflow: "hidden",
                        boxShadow: 3,
                    }}
                >
                    {/* Header */}
                    <Box
                        sx={{
                            height: 100,
                            backgroundColor: "#4285F4",
                            position: "relative",
                        }}
                    >
                        <Box
                            sx={{
                                width: 120,
                                height: 120,
                                borderRadius: "50%",
                                backgroundColor: "#fff",
                                border: "4px solid #fff",
                                position: "absolute",
                                bottom: -60,
                                left: "50%",
                                transform: "translateX(-50%)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                boxShadow: 2,
                                overflow: "hidden",
                            }}
                        >
                            <img
                                src="https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/avtar.jpg"
                                alt="Contact Avatar"
                                style={{
                                    width: "100%",
                                    height: "100%",
                                    objectFit: "cover",
                                }}
                            />
                        </Box>
                    </Box>


                    {/* Content */}
                    <Box sx={{ padding: 4, paddingTop: 10, textAlign: "center" }}>
                        <Typography variant="h5" fontWeight={600}>
                            {formatName(contact.firstName)} {formatName(contact.lastName)}
                        </Typography>

                        <Typography variant="body1" sx={{ mt: 2, mb: 3 }}>
                            <Box component="span" sx={{ color: "#202124", fontWeight: 500 }}>
                                Latest location:
                            </Box>{" "}
                            <Box component="span" sx={{ color: "#5F6368" }}>
                                {contact.location?.city}, {contact.location?.state}, {contact.location?.country}
                            </Box>

                        </Typography>
                        <Typography variant="body1" sx={{ mt: 2, mb: 3 }}>
                            <Box display="flex" justifyContent="center">
                                <Box display="flex" alignItems="center" gap={4}>
                                    <Box display="flex" alignItems="center">
                                        <Box component="span" sx={{ color: "#202124", fontWeight: 500, mr: 0.5 }}>
                                            Visit:
                                        </Box>
                                        <Box component="span" sx={{ color: "#5F6368" }}>
                                            {(() => {
                                                // Use the same count as dashboard for consistency
                                                const dashboardCount = dashboardVisitorCount;
                                                
                                                console.log('🔍 Contact Details - Visit Count:', {
                                                    dashboardCount,
                                                    contactSpecificCount: contact?.userVisitors?.length || 0,
                                                    explanation: 'Using dashboard visitor count for consistency',
                                                    visitorIds: contact?.visitorId,
                                                    allVisitorDates: contact?.userVisitors?.map(v => new Date(v.createdAt).toISOString())
                                                });
                                                
                                                return dashboardCount;
                                            })()}
                                        </Box>
                                    </Box>

                                    <Box display="flex" alignItems="center">
                                        <Box component="span" sx={{ color: "#202124", fontWeight: 500, mr: 0.5 }}>
                                            Conversions:
                                        </Box>
                                        <Box component="span" sx={{ color: "#5F6368" }}>
                                            {contact?.conversions?.length}
                                        </Box>
                                    </Box>
                                    <Box display="flex" alignItems="center">
                                        <Box component="span" sx={{ color: "#202124", fontWeight: 500, mr: 0.5 }}>
                                            Conversion_value:
                                        </Box>
                                        <Box component="span" sx={{ color: "#5F6368" }}>
                                            {contact?.conversionValueTotal}
                                        </Box>
                                    </Box>
                                </Box>
                            </Box>
                        </Typography>



                        {/* Insights */}
                        <Card
                            variant="outlined"
                            sx={{
                                borderRadius: 3,
                                mb: 3,
                                boxShadow: 3,
                                backgroundColor: '#f9f9fb',
                                p: 2
                            }}
                        >
                            <CardContent>

                                <Divider sx={{ mb: 2 }} />

                                <Grid container spacing={2}>
                                    {[
                                        ['📞 Phone', formatPhoneNumber(contact.phone || 'N/A')],
                                        ['📧 Email', contact.email || 'N/A'],
                                        ['⚤ Gender', contact.gender || 'N/A'],
                                        ['📅 DOB (dd/mm/yyyy)', contact.dob || 'N/A'],
                                        ['🆔 Visitor ID', Array.isArray(contact.visitorId) ? contact.visitorId.join(', ') : contact.visitorId || "N/A"],
                                        ['🔑 GA Client ID', contact.gaClientId || 'N/A'],
                                        ['⏱️ First Visit', formatDateToIST(contact.firstVisit || 'N/A')],
                                        ['⏱️ Latest Visit', formatDateToIST(contact.lastVisit || 'N/A')],
                                        ['🔄 Latest Conversion', formatDateToIST(contact.lastConversion || 'N/A')],
                                    ].map(([label, value]) => (
                                        <Grid item xs={12} sm={6} md={4} key={label}>
                                            <Box
                                                sx={{
                                                    backgroundColor: '#fff',
                                                    borderRadius: 2,
                                                    p: 2,
                                                    boxShadow: 1,
                                                    height: '100%',
                                                }}
                                            >
                                                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                                    {label}
                                                </Typography>
                                                <Typography
                                                    variant="body1"
                                                    color="text.primary"
                                                    fontWeight={500}
                                                    sx={{
                                                        wordBreak: 'break-word',
                                                        whiteSpace: 'normal',
                                                    }}
                                                >
                                                    {value || 'N/A'}
                                                </Typography>

                                            </Box>
                                        </Grid>
                                    ))}
                                </Grid>
                            </CardContent>
                        </Card>


                        {/* Tabs */}
                        <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
                            <Tabs
                                value={tabIndex}
                                onChange={(_, newValue) => setTabIndex(newValue)}
                                sx={{ justifyContent: "flex-start" }}
                            >
                                <Tab label={`Conversions (${contact?.conversions?.length || 0})`} sx={{ fontWeight: "bold", color: "black" }} />
                                <Tab label={`Visit (${dashboardVisitorCount})`} sx={{ fontWeight: "bold", color: "black" }} />
                            </Tabs>
                        </Box>




                        {/* Tab Panels */}
                        <Box sx={{ mt: 2 }}>
                            {tabIndex === 0 && (
                                <Box>
                                    {contact.conversions && contact.conversions.length > 0 ? (
                                        <>
                                            <Table>
                                                <TableHead sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 200 }}>
                                                    <TableRow>
                                                        <TableCell>Visitor ID</TableCell>
                                                        <TableCell>Visit ID</TableCell>
                                                        <TableCell>Product Name</TableCell>
                                                        <TableCell>Conversion Value</TableCell>
                                                        <TableCell>Currency</TableCell>
                                                        <TableCell>Created At</TableCell>

                                                    </TableRow>
                                                </TableHead>
                                                <TableBody sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 200 }}>
                                                    {(showAllConversions ? contact.conversions : contact.conversions.slice(0, 5)).map((conversion) => (
                                                        <TableRow key={conversion._id}>
                                                            <TableCell>{conversion.visitorId}</TableCell>
                                                            <TableCell>{conversion.visitId}</TableCell>
                                                            <TableCell>{conversion.product_name || "N/A"}</TableCell>
                                                            <TableCell>{conversion.conversion_value || "N/A"}</TableCell>
                                                            <TableCell>
                                                                {typeof conversion.currency === 'string' && typeof conversion.conversion_value === 'number' ? (
                                                                    new Intl.NumberFormat('en-US', {
                                                                        style: 'currency',
                                                                        currency: conversion.currency,
                                                                    }).format(conversion.conversion_value)
                                                                ) : (
                                                                    'N/A'
                                                                )}
                                                            </TableCell>
                                                            <TableCell>
                                                                {conversion.createdAt ? (
                                                                    <Tooltip title={format(parseISO(conversion.createdAt), 'dd-MM-yyyy, hh:mm a')} arrow>
                                                                        <span>
                                                                            {formatDistanceToNow(parseISO(conversion.createdAt), { addSuffix: true })}
                                                                        </span>
                                                                    </Tooltip>
                                                                ) : (
                                                                    'N/A'
                                                                )}
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                            {contact.conversions.length > 3 && (
                                                <Box mt={1}>
                                                    {/* <Button onClick={() => setShowAllConversions(!showAllConversions)}>
                                                    {showAllConversions ? 'View Less' : 'View More'}
                                                </Button> */}
                                                    <Button
                                                        onClick={() => {
                                                            if (contact) {
                                                                const firstVisitorId = contact.visitorId;
                                                                navigate('/conversion', { state: { visitorId: firstVisitorId } });
                                                            }
                                                        }}
                                                    >
                                                        View More
                                                    </Button>
                                                </Box>
                                            )}
                                        </>
                                    ) : (
                                        <Typography>No conversions available.</Typography>
                                    )}
                                </Box>
                            )}


                            {tabIndex === 1 && (
                                <Box>
                                    {contact.userVisitors && contact.userVisitors.length > 0 ? (
                                        <>
                                            <Box sx={{ overflowX: 'auto' }}>
                                                <Table sx={{ minWidth: 2000 }}>
                                                    <TableHead sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 200 }}>
                                                        <TableRow>
                                                            <TableCell>Visitor ID</TableCell>
                                                            <TableCell>Visit ID</TableCell>
                                                            <TableCell>User IP</TableCell>
                                                            <TableCell>Traffic Source</TableCell>
                                                            <TableCell>First Traffic Source</TableCell>
                                                            <TableCell>Organic Source</TableCell>
                                                            <TableCell>Organic Source Str</TableCell>
                                                            <TableCell>UTM Source</TableCell>
                                                            <TableCell>UTM Medium</TableCell>
                                                            <TableCell>UTM Campaign</TableCell>
                                                            <TableCell>UTM Content</TableCell>
                                                            <TableCell>UTM Term</TableCell>
                                                            <TableCell>First UTM Source</TableCell>
                                                            <TableCell>First UTM Medium</TableCell>
                                                            <TableCell>First UTM Campaign</TableCell>
                                                            <TableCell>First UTM Term</TableCell>
                                                            <TableCell>First UTM Content</TableCell>
                                                            <TableCell>GA Client ID</TableCell>
                                                            <TableCell>FB Click ID</TableCell>
                                                            <TableCell>MS Click ID</TableCell>
                                                            <TableCell>Google Click ID</TableCell>
                                                            <TableCell>Facebook _fbc</TableCell>
                                                            <TableCell>Facebook _fbp</TableCell>
                                                            <TableCell>Referrer URL</TableCell>
                                                            <TableCell>Referrer Domain</TableCell>
                                                            <TableCell>Original Referrer</TableCell>
                                                            <TableCell>URL</TableCell>
                                                            <TableCell>URL Base</TableCell>
                                                            <TableCell>Landing Page</TableCell>
                                                            <TableCell>Landing Page Base</TableCell>
                                                            <TableCell>Country</TableCell>
                                                            <TableCell>State</TableCell>
                                                            <TableCell>City</TableCell>
                                                            <TableCell>Device Type</TableCell>
                                                            <TableCell>Device Model</TableCell>
                                                            <TableCell>User Agent</TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 200 }}>
                                                        {(showAllVisitors ? contact.userVisitors : contact.userVisitors.slice(0, 5)).map((visitor) => (
                                                            <TableRow key={visitor._id}>
                                                                <TableCell>{visitor.visitorId}</TableCell>
                                                                <TableCell>{visitor.visitId}</TableCell>
                                                                <TableCell>{visitor.urlpt_ip || "N/A"}</TableCell>
                                                                <TableCell>{visitor.traffic_source || "N/A"}</TableCell>
                                                                <TableCell>{visitor.first_traffic_source || "N/A"}</TableCell>
                                                                <TableCell>{visitor.organic_source || "N/A"}</TableCell>
                                                                <TableCell>{visitor.organic_source_str || "N/A"}</TableCell>
                                                                <TableCell>{visitor.utm_source || "N/A"}</TableCell>
                                                                <TableCell>{visitor.utm_medium || "N/A"}</TableCell>
                                                                <TableCell>{visitor.utm_campaign || "N/A"}</TableCell>
                                                                <TableCell>{visitor.utm_content || "N/A"}</TableCell>
                                                                <TableCell>{visitor.utm_term || "N/A"}</TableCell>
                                                                <TableCell>{visitor.first_utm_source || "N/A"}</TableCell>
                                                                <TableCell>{visitor.first_utm_medium || "N/A"}</TableCell>
                                                                <TableCell>{visitor.first_utm_campaign || "N/A"}</TableCell>
                                                                <TableCell>{visitor.first_utm_term || "N/A"}</TableCell>
                                                                <TableCell>{visitor.first_utm_content || "N/A"}</TableCell>
                                                                <TableCell>{visitor.gaclientid || "N/A"}</TableCell>
                                                                <TableCell>{visitor.fbclid || "N/A"}</TableCell>
                                                                <TableCell>{visitor.msclkid || "N/A"}</TableCell>
                                                                <TableCell>{visitor.gclid || "N/A"}</TableCell>
                                                                <TableCell>{visitor._fbc || "N/A"}</TableCell>
                                                                <TableCell>{visitor._fbp || "N/A"}</TableCell>
                                                                <TableCell>{visitor.urlpt_ref || "N/A"}</TableCell>
                                                                <TableCell>{visitor.urlpt_ref_domain || "N/A"}</TableCell>
                                                                <TableCell>{visitor.urlpt_original_ref || "N/A"}</TableCell>
                                                                <TableCell>{visitor.urlpt_url || "N/A"}</TableCell>
                                                                <TableCell>{visitor.urlpt_url_base || "N/A"}</TableCell>
                                                                <TableCell>{visitor.urlpt_landing_page || "N/A"}</TableCell>
                                                                <TableCell>{visitor.urlpt_landing_page_base || "N/A"}</TableCell>
                                                                <TableCell>{visitor.country || "N/A"}</TableCell>
                                                                <TableCell>{visitor.state || "N/A"}</TableCell>
                                                                <TableCell>{visitor.city || "N/A"}</TableCell>
                                                                <TableCell>{visitor.deviceInfo?.deviceType || "N/A"}</TableCell>
                                                                <TableCell>{visitor.deviceInfo?.deviceModel || "N/A"}</TableCell>
                                                                <TableCell>{visitor.deviceInfo?.userAgent || "N/A"}</TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            </Box>
                                            {contact.userVisitors.length > 3 && (
                                                <Box mt={1}>
                                                    <Button
                                                        onClick={() => {
                                                            if (contact) {
                                                                const firstVisitorId = contact.visitorId;
                                                                navigate('/visitors', { state: { visitorId: firstVisitorId } });
                                                            }
                                                        }}
                                                    >
                                                        View More
                                                    </Button>


                                                </Box>
                                            )}
                                        </>
                                    ) : (
                                        <Typography>No visitors available.</Typography>
                                    )}
                                </Box>
                            )}


                        </Box>
                    </Box>
                </Paper>
            </Box>
        </>
    );
};

export default ContactDetails;
