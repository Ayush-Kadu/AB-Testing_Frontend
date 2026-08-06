import { useEffect, useState } from "react";
import { Button, Box, IconButton, Menu, MenuItem, TextField, FormControl, InputLabel, Select, Grid } from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import { TableCell, Tooltip } from "@mui/material";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import CircularProgress from "@mui/material/CircularProgress";
import { formatDistanceToNow, parseISO, format } from "date-fns";
import apiCall from "../../utils/apiInterceptor";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import Me from "../../services/authServices";
import { useTheme } from "../../context/ThemeContext";
import SpinWheelPreview from "../Templates/SpinWheel";
import ScheduleCampaignModal, { utcToZonedWallTime } from "./ScheduleCampaignModal";
import type { CampaignSchedule, SchedulePayload } from "./ScheduleCampaignModal";

interface Column {
    id: "srNum" | "campaigndesignerName" | "category" | "time" | "subCategory" | "clicks" | "closeClicks" | "sentCount" | "failedCount" | "conversionCount" | "status" | "view";
    label: string;
    minWidth?: number;
    align?: "right" | "center";
}

const columns: readonly Column[] = [
    { id: "srNum", label: "Sr. No.", minWidth: 60, align: "center" },
    { id: "campaigndesignerName", label: "Campaign Name", minWidth: 120 },
    { id: "category", label: "Category", minWidth: 100 },
    { id: "subCategory", label: "Sub Category", minWidth: 100 },
    { id: "clicks", label: "Clicks", minWidth: 70 },
    { id: "closeClicks", label: "Close Clicks", minWidth: 90 },
    { id: "sentCount", label: "Sent Count", minWidth: 80 },
    { id: "failedCount", label: "Failed Count", minWidth: 80 },
    { id: "conversionCount", label: "Conversion Count", minWidth: 100 },
    { id: "status", label: "Status", minWidth: 80 },
    { id: "time", label: "Created Time", minWidth: 100, align: "right" },
    { id: "view", label: "View Campaign", minWidth: 100, align: "center" },
];

interface Campaign {
    _id: string;
    heading: string;
    campaigndesignerName: string;
    popupContent: string;
    createdAt: string;
    isActive: boolean;
    status?: string;
    schedule?: {
        status?: string;
        mode?: "exact" | "window" | null;
        timezone?: string | null;
        startAt?: string | null;
        endAt?: string | null;
        repeat?: string;
        excludeWeekends?: boolean;
        priority?: string;
    } | null;
    category: string;
    subCategory: string;
    clicks?: number;
    closeClicks?: number;
    sentCount?: number;
    failedCount?: number;
    conversionCount?: number;
}

const CampaignTimerPreview = ({ element }: { element: any }) => {
    let initialSeconds = 0;

    let timeStr = typeof element === 'string' ? element : null;
    if (!timeStr && typeof element?.content === 'string') {
        timeStr = element.content;
    }

    if (timeStr && timeStr.includes(':')) {
        const parts = timeStr.split(':').map(Number);
        if (parts.length === 3) {
            initialSeconds = parts[0] * 3600 + parts[1] * 60 + parts[2];
        } else if (parts.length === 2) {
            initialSeconds = parts[0] * 60 + parts[1];
        }
    } else {
        const days = Number(element?.days) || 0;
        const hours = Number(element?.hours) || 0;
        const minutes = Number(element?.minutes) || 0;
        const seconds = Number(element?.seconds) || 0;

        initialSeconds = days * 24 * 3600 + hours * 3600 + minutes * 60 + seconds;

        if (initialSeconds === 0 && element?.duration) {
            initialSeconds = Number(element.duration);
        }
        if (initialSeconds === 0 && element?.style?.duration) {
            initialSeconds = Number(element.style.duration);
        }
    }

    // Default fallback to 5 minutes if nothing could be parsed and no values set
    if (
        initialSeconds === 0 &&
        element?.duration === undefined &&
        element?.style?.duration === undefined
    ) {
        initialSeconds = 0;
    }

    const style = element?.style || {};
    const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

    useEffect(() => {
        setSecondsLeft(initialSeconds);
    }, [initialSeconds]);

    useEffect(() => {
        if (initialSeconds <= 0) return;

        const interval = setInterval(() => {
            setSecondsLeft((s) => {
                if (s <= 1) {
                    clearInterval(interval);
                    return 0;
                }
                return s - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [initialSeconds]);

    const d = Math.floor(secondsLeft / (24 * 3600));
    const h = Math.floor((secondsLeft % (24 * 3600)) / 3600);
    const m = Math.floor((secondsLeft % 3600) / 60);
    const s = secondsLeft % 60;

    return (
        <div
            style={{
                ...style,
                display: "flex",
                gap: "4px",
                justifyContent: "center",
                alignItems: "center",
                marginBottom: style.marginBottom || "12px",
                width: "100%",
            }}
        >
            <div
                style={{
                    background: style.backgroundColor || "#fff",
                    color: style.color || "#222",
                    borderRadius: "4px",
                    padding: "4px 6px",
                    minWidth: "32px",
                    textAlign: "center",
                    fontWeight: "bold",
                    fontSize: "12px",
                    border: style.border || "1px solid rgba(0,0,0,0.1)",
                }}
            >
                {d}
                <div style={{ fontSize: "8px", fontWeight: "normal" }}>DD</div>
            </div>
            <div
                style={{
                    background: style.backgroundColor || "#fff",
                    color: style.color || "#222",
                    borderRadius: "4px",
                    padding: "4px 6px",
                    minWidth: "32px",
                    textAlign: "center",
                    fontWeight: "bold",
                    fontSize: "12px",
                    border: style.border || "1px solid rgba(0,0,0,0.1)",
                }}
            >
                {h.toString().padStart(2, "0")}
                <div style={{ fontSize: "8px", fontWeight: "normal" }}>HH</div>
            </div>
            <div
                style={{
                    background: style.backgroundColor || "#fff",
                    color: style.color || "#222",
                    borderRadius: "4px",
                    padding: "4px 6px",
                    minWidth: "32px",
                    textAlign: "center",
                    fontWeight: "bold",
                    fontSize: "12px",
                    border: style.border || "1px solid rgba(0,0,0,0.1)",
                }}
            >
                {m.toString().padStart(2, "0")}
                <div style={{ fontSize: "8px", fontWeight: "normal" }}>MM</div>
            </div>
            <div
                style={{
                    background: style.backgroundColor || "#fff",
                    color: style.color || "#222",
                    borderRadius: "4px",
                    padding: "4px 6px",
                    minWidth: "32px",
                    textAlign: "center",
                    fontWeight: "bold",
                    fontSize: "12px",
                    border: style.border || "1px solid rgba(0,0,0,0.1)",
                }}
            >
                {s.toString().padStart(2, "0")}
                <div style={{ fontSize: "8px", fontWeight: "normal" }}>SS</div>
            </div>
        </div>
    );
};

const CampaignTable = () => {

    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [campaignData, setCampaignData] = useState<Campaign[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const navigate = useNavigate();
    const [anchorEl, setAnchorEl] = useState<{ [key: string]: null | HTMLElement }>({});
    // Schedule Campaign modal — frontend only for now (see ScheduleCampaignModal.tsx
    // header comment for the backend/enforcement work still to be done).
    const [scheduleCampaign, setScheduleCampaign] = useState<any>(null);
    const [campaignLimit, setCampaignLimit] = useState<number>(0);
    const [subscriptionStartDate, setSubscriptionStartDate] = useState<string>("");
    const [totalCampaignRecords, setTotalCampaignRecords] = useState<number>(0);
    const [userRole, setUserRole] = useState<string>("");

    // Filter states
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [categoryFilter, setCategoryFilter] = useState<string>("all");
    const [filteredData, setFilteredData] = useState<Campaign[]>([]);

    // Preview modal states
    const [previewModalOpen, setPreviewModalOpen] = useState<boolean>(false);
    const [selectedCampaign, setSelectedCampaign] = useState<any>(null);
    const [previewLoading, setPreviewLoading] = useState<boolean>(false);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const user: any = await Me();
                let NoOfCompaign = user?.user?.subscription?.packageDetails?.noOfCampaign;
                let startDate = user?.user?.subscription?.createdAt;
                setUserRole(user?.user?.role);

                if (!NoOfCompaign) {
                    const response: any = await apiCall.get("/pricing/get-packages");
                    const freePackage = response?.monthly?.find((pkg: any) => pkg.isDefault === true);
                    if (freePackage) {
                        NoOfCompaign = freePackage.noOfCampaign;
                        startDate = freePackage.createdAt;
                    }
                }

                setCampaignLimit(NoOfCompaign);
                setSubscriptionStartDate(startDate);
            } catch (error) {
                console.error("Error fetching user info or free package:", error);
            }
        };

        fetchUser();
    }, []);

    useEffect(() => {
        if (subscriptionStartDate) {
            fetchCampaignData(page + 1, rowsPerPage);
        }
    }, [subscriptionStartDate, page, rowsPerPage]);

    // Handle escape key to close modal
    useEffect(() => {
        const handleEscapeKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && previewModalOpen) {
                handleClosePreview();
            }
        };

        if (previewModalOpen) {
            document.addEventListener('keydown', handleEscapeKey);
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener('keydown', handleEscapeKey);
            document.body.style.overflow = 'unset';
        };
    }, [previewModalOpen]);

    // Auto-refresh click counts every 30 seconds
    useEffect(() => {
        if (campaignData.length > 0) {
            const interval = setInterval(() => {
                refreshClickCounts();
            }, 30000); // 30 seconds

            return () => clearInterval(interval);
        }
    }, [campaignData.length]);

    // Auto-refresh Active/Inactive status every 15 seconds, but only while
    // something is actually pending — no point polling for accounts with
    // nothing scheduled.
    const hasInFlightSchedule = campaignData.some((c) =>
        ["scheduled", "publishing"].includes(c.schedule?.status || "")
    );
    useEffect(() => {
        if (hasInFlightSchedule) {
            const interval = setInterval(() => {
                refreshScheduleStatuses();
            }, 15000); // 15 seconds

            return () => clearInterval(interval);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [hasInFlightSchedule, page, rowsPerPage]);

    // Filter data whenever campaignData or filters change
    useEffect(() => {
        let filtered = campaignData;

        // Search filter
        if (searchTerm) {
            filtered = filtered.filter(campaign =>
                campaign.campaigndesignerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                campaign.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                campaign.subCategory.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Status filter
        if (statusFilter !== "all") {
            const isActive = statusFilter === "active";
            filtered = filtered.filter(campaign => campaign.isActive === isActive);
        }

        // Category filter
        if (categoryFilter !== "all") {
            filtered = filtered.filter(campaign => campaign.subCategory === categoryFilter);
        }

        setFilteredData(filtered);
    }, [campaignData, searchTerm, statusFilter, categoryFilter]);

    const fetchCampaignData = async (pageNumber: number, limit: number) => {
        setLoading(true);
        try {
            const response: any = await apiCall.get("campaign/get-campaign", {
                params: { page: pageNumber, limit: limit, subscriptionStartDate: subscriptionStartDate }
            });
            if (response.success) {
                // Fetch click counts and Send Action stats for each campaign
                const campaignsWithStats = await Promise.all(
                    response.data.map(async (campaign: any) => {
                        let campaignData = {
                            ...campaign,
                            clicks: 0,
                            closeClicks: 0,
                            sentCount: 0,
                            failedCount: 0,
                            conversionCount: 0
                        };

                        try {
                            // Fetch click counts for all campaigns
                            const clickResponse: any = await apiCall.get(`/campaign/campaign-stat/${campaign._id}`);
                            if (clickResponse.success && clickResponse.data.length > 0) {
                                // Total clicks excluding the close button (✕)
                                const totalClicks = clickResponse.data
                                    .filter((btn: any) => btn._id !== '✕')
                                    .reduce((sum: number, btn: any) => sum + btn.clickCount, 0);

                                // Close button clicks only
                                const closeClicks = clickResponse.data
                                    .filter((btn: any) => btn._id === '✕')
                                    .reduce((sum: number, btn: any) => sum + btn.clickCount, 0);

                                campaignData = {
                                    ...campaignData,
                                    clicks: totalClicks,
                                    closeClicks: closeClicks,
                                };
                            }

                            // Fetch Send Action stats for SMS/Email/WhatsApp campaigns
                            if (campaign.category === 'Send Action') {
                                try {
                                    if (campaign.subCategory === 'SMS') {
                                        const smsResponse: any = await apiCall.get(`/campaign/sms-activity-stats/${campaign._id}`);
                                        if (smsResponse.data && smsResponse.data.stats) {
                                            campaignData = {
                                                ...campaignData,
                                                sentCount: smsResponse.data.stats.successfulSent || 0,
                                                failedCount: smsResponse.data.stats.failedSent || 0,
                                                conversionCount: Math.round(smsResponse.data.stats.successRate || 0)
                                            };
                                        }
                                    } else if (campaign.subCategory === 'Email') {
                                        const emailResponse: any = await apiCall.get(`/campaign/email-activity-stats/${campaign._id}`);
                                        if (emailResponse.data && emailResponse.data.stats) {
                                            campaignData = {
                                                ...campaignData,
                                                sentCount: emailResponse.data.stats.successfulSent || 0,
                                                failedCount: emailResponse.data.stats.failedSent || 0,
                                                conversionCount: Math.round(emailResponse.data.stats.successRate || 0)
                                            };
                                        }
                                    } else if (campaign.subCategory === 'WhatsApp') {
                                        const whatsappResponse: any = await apiCall.get(`/campaign/whatsapp-activity-stats/${campaign._id}`);
                                        if (whatsappResponse.data && whatsappResponse.data.stats) {
                                            campaignData = {
                                                ...campaignData,
                                                sentCount: whatsappResponse.data.stats.successfulSent || 0,
                                                failedCount: whatsappResponse.data.stats.failedSent || 0,
                                                conversionCount: Math.round(whatsappResponse.data.stats.successRate || 0)
                                            };
                                        }
                                    }
                                } catch (sendActionError) {
                                    console.error(`Error fetching Send Action stats for campaign ${campaign._id}:`, sendActionError);
                                }
                            } else if (campaign.category === 'Onsite Action') {
                                // Fetch conversion count for Onsite Action campaigns
                                try {
                                    console.log(`🔍 [Initial Fetch] Fetching conversion stats for Onsite Action campaign: ${campaign._id}`);
                                    const conversionResponse: any = await apiCall.get(`/campaign/total/conversions/${campaign._id}`);
                                    console.log(`🔍 [Initial Fetch] Conversion response for campaign ${campaign._id}:`, conversionResponse);

                                    if (conversionResponse.success && conversionResponse.totals) {
                                        campaignData = {
                                            ...campaignData,
                                            sentCount: 0, // Not applicable for onsite campaigns
                                            failedCount: 0, // Not applicable for onsite campaigns
                                            conversionCount: conversionResponse.totals.conversions || 0
                                        };
                                        console.log(`✅ [Initial Fetch] Set conversion count for Onsite Action campaign ${campaign._id}:`, conversionResponse.totals.conversions);
                                    } else {
                                        console.log(`⚠️ [Initial Fetch] No conversion data found for Onsite Action campaign ${campaign._id}:`, conversionResponse);
                                    }
                                } catch (onsiteActionError) {
                                    console.error(`❌ [Initial Fetch] Error fetching Onsite Action conversion stats for campaign ${campaign._id}:`, onsiteActionError);
                                }
                            }
                        } catch (error) {
                            console.error(`Error fetching stats for campaign ${campaign._id}:`, error);
                        }

                        return campaignData;
                    })
                );

                console.log(campaignsWithStats)
                setCampaignData(campaignsWithStats);
                setTotalCampaignRecords(response.campaignSinceSubscription);
            }
        } catch (error) {
            console.error("Error fetching campaign data:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleChangePage = (_event: unknown, newPage: number) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleCreateCampaign = () => {
        if (userRole === "user" && totalCampaignRecords === campaignLimit) {
            toast.error(`Campaign limit reached. Maximum allowed: ${campaignLimit}`);
            return;
        }
        navigate("/campaign-details");
    };


    const handleMenuOpen = (event: React.MouseEvent<HTMLButtonElement>, id: string) => {
        setAnchorEl({ ...anchorEl, [id]: event.currentTarget });
    };

    const handleMenuClose = (id: string) => {
        setAnchorEl({ ...anchorEl, [id]: null });
    };

    const handleEdit = (campaign: any) => {
        // Send Action campaigns (SMS, Email, WhatsApp) go to triggers/second page directly
        // Other campaigns (PopUp, etc.) go to the popup builder page
        if (campaign?.category === 'Send Action') {
            navigate(`/campaign/triggers/${campaign._id}`);
        } else {
            navigate(`/campaign/${campaign._id}/builder`);
        }
    };

    const handleScheduleClick = (campaign: any) => {
        setScheduleCampaign(campaign);
        handleMenuClose(campaign._id);
    };

    // A campaign that's ever been scheduled has schedule.mode set (it only
    // defaults to null before the first schedule is created). Reopening the
    // modal for one of these should show what's actually saved, not blank
    // defaults — this converts the backend's UTC startAt/endAt + timezone
    // back into the wall-clock fields the form edits.
    const buildInitialScheduleFromCampaign = (campaign: any): Partial<CampaignSchedule> | undefined => {
        const schedule = campaign?.schedule;
        if (!schedule?.mode) return undefined;

        const timeZone = schedule.timezone || "UTC";
        const start = utcToZonedWallTime(new Date(schedule.startAt), timeZone);
        const hasEnd = schedule.mode === "window" && schedule.endAt;
        const end = hasEnd ? utcToZonedWallTime(new Date(schedule.endAt), timeZone) : null;

        return {
            timeZone,
            startDate: start.date,
            startTime: start.time,
            endDateMode: hasEnd ? "custom" : "never",
            endDate: end?.date ?? null,
            endTime: end?.time ?? null,
            repeat: (schedule.repeat as CampaignSchedule["repeat"]) || "none",
            excludeWeekends: Boolean(schedule.excludeWeekends),
            priority: (schedule.priority as CampaignSchedule["priority"]) || "medium",
        };
    };

    // Maps the modal's CampaignSchedule shape onto the request body
    // campaignSchedule.service.js#buildScheduleFromInput actually expects —
    // field names diverge on purpose (timeZone -> timezone, excludeWeekends
    // -> excludeweekends, endDateMode "never"/"custom" -> mode "exact"/"window").
    const buildScheduleRequestBody = (schedule: SchedulePayload) => ({
        mode: schedule.endDateMode === "custom" ? "window" : "exact",
        timezone: schedule.timeZone,
        startDate: schedule.startDate,
        startTime: schedule.startTime,
        endDate: schedule.endDate,
        endTime: schedule.endTime,
        repeat: schedule.repeat,
        excludeweekends: schedule.excludeWeekends,
        priority: schedule.priority,
        notifyBeforeStart: schedule.notifyBeforeStart,
    });

    const handleScheduleSubmit = async (schedule: SchedulePayload) => {
        if (!scheduleCampaign?._id) return;
        const body = buildScheduleRequestBody(schedule);
        // A fresh POST is rejected (409) once a campaign has ever been
        // scheduled before — published/failed/cancelled/completed included,
        // not just "currently scheduled" — so PUT is the right call any
        // time schedule.mode is already set. POST is only for a campaign
        // that's never had a schedule at all.
        const alreadyScheduled = Boolean(scheduleCampaign?.schedule?.mode);
        try {
            const res: any = alreadyScheduled
                ? await apiCall.put(`v2/campaign-schedule/${scheduleCampaign._id}`, body)
                : await apiCall.post(`v2/campaign-schedule/${scheduleCampaign._id}`, body);
            if (res.success) {
                toast.success(res.message || `Campaign "${scheduleCampaign?.campaigndesignerName || 'campaign'}" scheduled.`);
                setScheduleCampaign(null);
                await fetchCampaignData(page + 1, rowsPerPage);
            } else {
                toast.error(res.message || "Failed to schedule campaign.");
            }
        } catch (error: any) {
            toast.error(error?.response?.data?.message || "Failed to schedule campaign.");
        }
    };

    const handleStatus = async (campaign: any) => {
        try {
            const res: any = await apiCall.put('v2/campaign/update-status/' + campaign._id, { status: !campaign.isActive })
            if (res.success) {
                toast.success(res.message)
                setTimeout(async () => {
                    await fetchCampaignData(page + 1, rowsPerPage);
                }, 1500);
            }
        } catch (error) {
            console.log('error: ', error);

        } finally {
            handleMenuClose(campaign._id)
        }

    }

    const handleViewCampaign = async (campaign: any) => {
        setPreviewLoading(true);
        setPreviewModalOpen(true);

        try {
            // Fetch complete campaign details including template information
            const response: any = await apiCall.get(`/campaign/get-campaign/${campaign._id}`);
            let campaignData = response.success ? response.data : campaign;

            // Fetch dynamic click data for the campaign
            try {
                const clickResponse: any = await apiCall.get(`/campaign/campaign-stat/${campaign._id}`);
                if (clickResponse.success && clickResponse.data.length > 0) {
                    // Calculate total clicks excluding the close button (✕)
                    const totalClicks = clickResponse.data
                        .filter((btn: any) => btn._id !== '✕')
                        .reduce((sum: number, btn: any) => sum + btn.clickCount, 0);

                    campaignData = {
                        ...campaignData,
                        clicks: totalClicks
                    };
                }
            } catch (clickError) {
                console.error(`Error fetching clicks for campaign ${campaign._id}:`, clickError);
                // Keep the original clicks data if fetch fails
                campaignData = {
                    ...campaignData,
                    clicks: campaignData.clicks || 0
                };
            }

            // console.log('Campaign data received:', campaignData);
            // console.log('Campaign elements:', campaignData.elements);
            // console.log('Template elements:', campaignData.templateId?.elements);
            setSelectedCampaign(campaignData);
        } catch (error) {
            console.error('Error fetching campaign details:', error);
            setSelectedCampaign(campaign);
        } finally {
            setPreviewLoading(false);
        }
    };

    const handleClosePreview = () => {
        setPreviewModalOpen(false);
        setSelectedCampaign(null);
    };

    const handleModalBackdropClick = (event: React.MouseEvent) => {
        if (event.target === event.currentTarget) {
            handleClosePreview();
        }
    };

    const handleResetFilters = () => {
        setSearchTerm("");
        setStatusFilter("all");
        setCategoryFilter("all");
    };

    const refreshClickCounts = async () => {
        try {
            const updatedCampaigns = await Promise.all(
                campaignData.map(async (campaign: any) => {
                    let campaignData = {
                        ...campaign,
                        clicks: 0,
                        closeClicks: 0,
                        sentCount: 0,
                        failedCount: 0,
                        conversionCount: 0
                    };

                    try {
                        // Fetch click counts for all campaigns
                        const clickResponse: any = await apiCall.get(`/campaign/campaign-stat/${campaign._id}`);
                        if (clickResponse.success && clickResponse.data.length > 0) {
                            // Calculate total clicks excluding the close button (✕)
                            const totalClicks = clickResponse.data
                                .filter((btn: any) => btn._id !== '✕')
                                .reduce((sum: number, btn: any) => sum + btn.clickCount, 0);

                            // Calculate close clicks (only the ✕ button)
                            const closeClicks = clickResponse.data
                                .filter((btn: any) => btn._id === '✕')
                                .reduce((sum: number, btn: any) => sum + btn.clickCount, 0);

                            campaignData = {
                                ...campaignData,
                                clicks: totalClicks,
                                closeClicks: closeClicks
                            };
                        }

                        // Fetch Send Action stats for SMS/Email/WhatsApp campaigns
                        if (campaign.category === 'Send Action') {
                            try {
                                if (campaign.subCategory === 'SMS') {
                                    const smsResponse: any = await apiCall.get(`/campaign/sms-activity-stats/${campaign._id}`);
                                    if (smsResponse.data && smsResponse.data.stats) {
                                        campaignData = {
                                            ...campaignData,
                                            sentCount: smsResponse.data.stats.successfulSent || 0,
                                            failedCount: smsResponse.data.stats.failedSent || 0,
                                            conversionCount: Math.round(smsResponse.data.stats.successRate || 0)
                                        };
                                    }
                                } else if (campaign.subCategory === 'Email') {
                                    const emailResponse: any = await apiCall.get(`/campaign/email-activity-stats/${campaign._id}`);
                                    if (emailResponse.data && emailResponse.data.stats) {
                                        campaignData = {
                                            ...campaignData,
                                            sentCount: emailResponse.data.stats.successfulSent || 0,
                                            failedCount: emailResponse.data.stats.failedSent || 0,
                                            conversionCount: Math.round(emailResponse.data.stats.successRate || 0)
                                        };
                                    }
                                } else if (campaign.subCategory === 'WhatsApp') {
                                    const whatsappResponse: any = await apiCall.get(`/campaign/whatsapp-activity-stats/${campaign._id}`);
                                    if (whatsappResponse.data && whatsappResponse.data.stats) {
                                        campaignData = {
                                            ...campaignData,
                                            sentCount: whatsappResponse.data.stats.successfulSent || 0,
                                            failedCount: whatsappResponse.data.stats.failedSent || 0,
                                            conversionCount: Math.round(whatsappResponse.data.stats.successRate || 0)
                                        };
                                    }
                                }
                            } catch (sendActionError) {
                                console.error(`Error fetching Send Action stats for campaign ${campaign._id}:`, sendActionError);
                            }
                        } else if (campaign.category === 'Onsite Action') {
                            // Fetch conversion count for Onsite Action campaigns
                            try {
                                console.log(`🔍 [Refresh] Fetching conversion stats for Onsite Action campaign: ${campaign._id}`);
                                const conversionResponse: any = await apiCall.get(`/campaign/total/conversions/${campaign._id}`);
                                console.log(`🔍 [Refresh] Conversion response for campaign ${campaign._id}:`, conversionResponse);

                                if (conversionResponse.success && conversionResponse.totals) {
                                    campaignData = {
                                        ...campaignData,
                                        sentCount: 0, // Not applicable for onsite campaigns
                                        failedCount: 0, // Not applicable for onsite campaigns
                                        conversionCount: conversionResponse.totals.conversions || 0
                                    };
                                    console.log(`✅ [Refresh] Set conversion count for Onsite Action campaign ${campaign._id}:`, conversionResponse.totals.conversions);
                                } else {
                                    console.log(`⚠️ [Refresh] No conversion data found for Onsite Action campaign ${campaign._id}:`, conversionResponse);
                                }
                            } catch (onsiteActionError) {
                                console.error(`❌ [Refresh] Error fetching Onsite Action conversion stats for campaign ${campaign._id}:`, onsiteActionError);
                            }
                        }
                    } catch (error) {
                        console.error(`Error fetching stats for campaign ${campaign._id}:`, error);
                    }

                    return campaignData;
                })
            );
            setCampaignData(updatedCampaigns);
            //  toast.success('Click counts refreshed successfully!');
        } catch (error) {
            console.error("Error refreshing click counts:", error);
            toast.error('Failed to refresh click counts');
        }
    };

    // Silent background refresh for the Active/Inactive badge. The scheduler
    // (campaignScheduler.js) flips isActive/status in the background — a
    // page left open has no other way to learn a scheduled campaign went
    // live, since fetchCampaignData only runs on mount/page-change/actions.
    // Deliberately lighter than fetchCampaignData: no setLoading (no
    // spinner flicker) and no per-campaign stat calls, just the fields the
    // badge actually needs.
    const refreshScheduleStatuses = async () => {
        try {
            const response: any = await apiCall.get("campaign/get-campaign", {
                params: { page: page + 1, limit: rowsPerPage, subscriptionStartDate: subscriptionStartDate }
            });
            if (response.success) {
                const byId = new Map(response.data.map((c: any) => [c._id, c]));
                setCampaignData((prev) =>
                    prev.map((c) => {
                        const fresh: any = byId.get(c._id);
                        if (!fresh) return c;
                        return { ...c, isActive: fresh.isActive, status: fresh.status, schedule: fresh.schedule };
                    })
                );
            }
        } catch (error) {
            console.error("Error refreshing schedule statuses:", error);
        }
    };

    // Get unique categories for filter dropdown
    const uniqueCategories = Array.from(new Set(campaignData.map(campaign => campaign.subCategory)));

    const { theme } = useTheme();

    const getThemeStyles = (theme: string) => ({
        bg: theme === "dark" ? "#101828" : "#fff",
        color: theme === "dark" ? "#fff" : "#000",
        border: theme === "dark" ? "#fff" : "#000",
        inputBorder: theme === "dark" ? "#fff" : "#000",
        tableBorder: theme === "dark" ? "#333" : undefined,
        hoverBg: theme === "dark" ? "#222" : "#f5f5f5",
    });
    const themeStyles = getThemeStyles(theme);


    // Campaign Preview Modal Component
    const CampaignPreviewModal = () => {
        const [previewView, setPreviewView] = useState<'main' | 'teaser'>('main');

        if (!selectedCampaign) return null;

        const renderTeaserPreview = (isMobile: boolean) => {
            const mainColor = selectedCampaign?.styles?.templateContainer?.background || selectedCampaign?.templateId?.mainColor || selectedCampaign?.templateId?.backgroundColor || '#6B21A8';
            let teaserText = selectedCampaign?.teaserText || selectedCampaign?.templateId?.teaserText || 'Show Offer';
            if (teaserText === 'Still Interested?' || teaserText === 'Still Interested') teaserText = 'Show Offer';
            const subCat = (selectedCampaign?.subCategory || selectedCampaign?.templateId?.subCategory || '').toLowerCase();
            const name = (selectedCampaign?.name || selectedCampaign?.templateId?.name || '').toLowerCase();
            if ((subCat.includes('black friday') || name.includes('black friday')) && !selectedCampaign?.teaserText) {
                teaserText = 'Black Friday Deal';
            }
            return (
                <div className="absolute z-10 flex items-center shadow-lg transition-all duration-300 font-sans select-none"
                    style={{
                        background: mainColor, color: '#FFFFFF', borderRadius: '0.5rem',
                        padding: isMobile ? '4px 10px' : '6px 16px',
                        bottom: isMobile ? '12px' : '16px',
                        left: isMobile ? '12px' : '16px',
                        fontSize: isMobile ? '10px' : '14px',
                        fontWeight: '600',
                        boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                        border: '1px solid rgba(255,255,255,0.15)',
                        gap: isMobile ? '6px' : '10px',
                    }}>
                    <span style={{ color: '#FFFFFF', whiteSpace: 'nowrap' }}>{teaserText}</span>
                    <span style={{ width: '1px', height: isMobile ? '10px' : '14px', backgroundColor: 'rgba(255,255,255,0.3)' }} />
                    <span style={{ fontWeight: 'bold', fontSize: isMobile ? '10px' : '14px', color: 'rgba(255,255,255,0.8)', cursor: 'pointer', paddingRight: isMobile ? '2px' : '4px' }}>×</span>
                </div>
            );
        };

        const subCategory = selectedCampaign.subCategory || selectedCampaign.templateId?.subCategory || '';
        const defaultPosition = subCategory === 'Side Bar' ? 'left' : subCategory === 'Floating Bar' ? 'top' : 'center';
        const floatPosition = selectedCampaign.styles?.templateContainer?.floatPosition || selectedCampaign.floatPosition || selectedCampaign.templateId?.floatPosition || defaultPosition;
        const isOnsiteAction = selectedCampaign.category === 'Onsite Action';

        const getPreviewPositionStyle = (subCat: string, posStr: string): React.CSSProperties => {
            const pos = (posStr || 'bottom-right').toLowerCase().trim();
            const canvasBorderRadius = selectedCampaign?.styles?.templateContainer?.borderRadius || selectedCampaign?.templateId?.canvasBorderRadius || '8px';

            if (subCat === 'Full Screen Welcome Mat') {
                return {
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: 0,
                    bottom: 0,
                    width: '100%',
                    height: '100%',
                    animation: 'preview-zoom-in-fullscreen 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards'
                };
            }

            if (pos === 'left' || pos === 'right') {
                // Sidebar layout archetype
                switch (pos) {
                    case 'left':
                        return {
                            position: 'absolute',
                            left: 0,
                            top: 0,
                            bottom: 0,
                            width: '260px',
                            height: '100%',
                            borderRadius: 0,
                            animation: 'preview-slide-in-left 0.5s ease-out forwards'
                        };
                    case 'right':
                        return {
                            position: 'absolute',
                            right: 0,
                            top: 0,
                            bottom: 0,
                            width: '260px',
                            height: '100%',
                            borderRadius: 0,
                            animation: 'preview-slide-in-right 0.5s ease-out forwards'
                        };
                }
            }

            if (pos === 'top' || pos === 'bottom') {
                // Floating bar layout archetype
                if (pos === 'top') {
                    return {
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        top: 0,
                        width: '100%',
                        animation: 'preview-slide-down-floating 0.5s ease-out forwards'
                    };
                } else {
                    return {
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        bottom: 0,
                        width: '100%',
                        animation: 'preview-slide-up-floating 0.5s ease-out forwards'
                    };
                }
            }

            // Corners and center (Popup archetype)
            const baseStyle: React.CSSProperties = {
                position: 'absolute',
                width: '280px',
                maxHeight: 'calc(100% - 40px)',
                borderRadius: canvasBorderRadius,
                boxShadow: '0 10px 25px -5px rgba(0,0,0,0.15)',
            };

            switch (pos) {
                case 'left':
                    return {
                        ...baseStyle,
                        left: '0px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        animation: 'preview-slide-in-left 0.5s ease-out forwards'
                    };
                case 'right':
                    return {
                        ...baseStyle,
                        right: '0px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        animation: 'preview-slide-in-right 0.5s ease-out forwards'
                    };
                case 'top':
                    return {
                        ...baseStyle,
                        top: '0px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        animation: 'preview-slide-down-floating 0.5s ease-out forwards'
                    };
                case 'bottom':
                    return {
                        ...baseStyle,
                        bottom: '0px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        animation: 'preview-slide-up-floating 0.5s ease-out forwards'
                    };
                case 'top-left':
                    return { ...baseStyle, top: '0px', left: '0px', transform: 'none', animation: 'preview-slide-in-left 0.5s ease-out forwards' };
                case 'bottom-left':
                    return { ...baseStyle, bottom: '0px', left: '0px', transform: 'none', animation: 'preview-slide-in-left 0.5s ease-out forwards' };
                case 'top-right':
                    return { ...baseStyle, top: '0px', right: '0px', transform: 'none', animation: 'preview-slide-in-right 0.5s ease-out forwards' };
                case 'bottom-right':
                    return { ...baseStyle, bottom: '0px', right: '0px', transform: 'none', animation: 'preview-slide-in-right 0.5s ease-out forwards' };
                case 'center':
                default:
                    return {
                        ...baseStyle,
                        left: '50%',
                        top: '50%',
                        transform: 'translate(-50%, -50%)',
                        animation: 'preview-zoom-in-centered 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards'
                    };
            }
        };

        const getMobilePreviewStyle = (subCat: string, posStr: string): React.CSSProperties => {
            const pos = (posStr || 'bottom-right').toLowerCase().trim();
            const canvasBorderRadius = selectedCampaign?.styles?.templateContainer?.borderRadius || selectedCampaign?.templateId?.canvasBorderRadius || '12px';

            if (subCat === 'Full Screen Welcome Mat') {
                return {
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: 0,
                    bottom: 0,
                    width: '100%',
                    height: '100%',
                    animation: 'preview-zoom-in-fullscreen 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards'
                };
            }

            if (pos === 'left' || pos === 'right') {
                // Sidebar layout archetype on mobile -> bottom sheet
                return {
                    position: 'absolute',
                    left: '12px',
                    right: '12px',
                    bottom: '12px',
                    width: 'calc(100% - 24px)',
                    maxHeight: '80%',
                    borderRadius: '12px',
                    animation: 'preview-slide-up-floating 0.5s ease-out forwards'
                };
            }

            if (pos === 'top' || pos === 'bottom') {
                // Floating bar layout archetype on mobile
                if (pos === 'top') {
                    return {
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        top: 0,
                        width: '100%',
                        animation: 'preview-slide-down-floating 0.5s ease-out forwards'
                    };
                } else {
                    return {
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        bottom: 0,
                        width: '100%',
                        animation: 'preview-slide-up-floating 0.5s ease-out forwards'
                    };
                }
            }

            // Popup archetype on mobile
            const baseStyle: React.CSSProperties = {
                position: 'absolute',
                width: '240px',
                maxHeight: '80%',
                borderRadius: canvasBorderRadius,
                boxShadow: '0 4px 15px rgba(0,0,0,0.15)',
            };

            switch (pos) {
                case 'top-left':
                    return { ...baseStyle, top: '12px', left: '12px', transform: 'none', animation: 'preview-slide-in-left 0.5s ease-out forwards' };
                case 'bottom-left':
                    return { ...baseStyle, bottom: '12px', left: '12px', transform: 'none', animation: 'preview-slide-in-left 0.5s ease-out forwards' };
                case 'top-right':
                    return { ...baseStyle, top: '12px', right: '12px', transform: 'none', animation: 'preview-slide-in-right 0.5s ease-out forwards' };
                case 'bottom-right':
                    return { ...baseStyle, bottom: '12px', right: '12px', transform: 'none', animation: 'preview-slide-in-right 0.5s ease-out forwards' };
                case 'top':
                    return {
                        ...baseStyle,
                        top: '12px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        animation: 'preview-slide-down-floating 0.5s ease-out forwards'
                    };
                case 'bottom':
                    return {
                        ...baseStyle,
                        bottom: '12px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        animation: 'preview-slide-up-floating 0.5s ease-out forwards'
                    };
                case 'left':
                    return {
                        ...baseStyle,
                        left: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        animation: 'preview-slide-in-left 0.5s ease-out forwards'
                    };
                case 'right':
                    return {
                        ...baseStyle,
                        right: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        animation: 'preview-slide-in-right 0.5s ease-out forwards'
                    };
                case 'center':
                default:
                    return {
                        ...baseStyle,
                        left: '50%',
                        top: '50%',
                        transform: 'translate(-50%, -50%)',
                        animation: 'preview-zoom-in-centered 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards'
                    };
            }
        };

        const renderWithMockup = (innerContent: React.ReactNode, mainColor: string) => {
            const pos = (floatPosition || '').toLowerCase().trim();
            const isFloatingBar = pos === 'top' || pos === 'bottom';
            const isSideBar = pos === 'left' || pos === 'right';
            if (isOnsiteAction) {
                return (
                    <div className="bg-white rounded-lg border-2 border-dashed border-gray-300 p-6 max-w-4xl mx-auto">
                        <div className="text-center mb-6">
                            <h5 className="text-lg font-semibold text-gray-800 font-sans">Campaign Preview</h5>
                            <p className="text-sm text-gray-500 font-sans">Visual representation of your campaign</p>

                            {selectedCampaign?.showTeaser !== false && selectedCampaign?.templateId?.showTeaser !== false && (
                                <div className="flex justify-center mt-4 border border-gray-200 rounded-lg p-1 w-fit mx-auto bg-gray-50">
                                    <button
                                        className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${previewView === 'main' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}
                                        onClick={() => setPreviewView('main')}
                                    >
                                        Main Page
                                    </button>
                                    <button
                                        className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${previewView === 'teaser' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}
                                        onClick={() => setPreviewView('teaser')}
                                    >
                                        Teaser
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col lg:flex-row gap-6 justify-center items-center lg:items-stretch">
                            {/* Desktop View */}
                            <div className="flex-1 w-full flex flex-col items-center bg-gray-50 p-4 border rounded-lg">
                                <span className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wider font-sans">Desktop View</span>
                                <div
                                    className="relative rounded-lg border overflow-hidden bg-gray-100 shadow-inner w-full"
                                    style={{
                                        height: '350px',
                                        backgroundImage: `url('https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/wireframe_new.png')`,
                                        backgroundRepeat: 'no-repeat',
                                        backgroundSize: 'cover',
                                        backgroundPosition: 'center',
                                        position: 'relative'
                                    }}
                                >
                                    {previewView === 'teaser' ? renderTeaserPreview(false) : (
                                        <div
                                            className={
                                                isFloatingBar
                                                    ? "p-3 flex flex-row justify-center items-center gap-4 overflow-hidden shadow-lg"
                                                    : isSideBar
                                                        ? "p-6 flex flex-col justify-start items-stretch shadow-lg border border-black/10 overflow-y-auto"
                                                        : "p-4 flex flex-col shadow-lg border border-black/10 overflow-y-auto w-[280px] max-h-[85%]"
                                            }
                                            style={{
                                                background: mainColor,
                                                boxSizing: 'border-box',
                                                ...getPreviewPositionStyle(subCategory, floatPosition)
                                            }}
                                        >
                                            {innerContent}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Mobile View */}
                            <div className="w-[240px] flex flex-col items-center bg-gray-50 p-4 border rounded-lg">
                                <span className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wider font-sans">Mobile View</span>
                                <div
                                    className="relative border-[8px] border-gray-800 rounded-[28px] bg-white shadow-md overflow-hidden"
                                    style={{
                                        width: '180px',
                                        height: '320px',
                                    }}
                                >
                                    {/* Camera notch */}
                                    <div className="absolute top-0 left-1/2 transform -translate-x-1/2 h-2.5 w-16 bg-gray-800 rounded-b-md z-20"></div>

                                    {/* Screen */}
                                    <div
                                        className="w-full h-full relative bg-gray-100 overflow-hidden"
                                        style={{
                                            backgroundImage: `url('https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/wireframe_new.png')`,
                                            backgroundRepeat: 'no-repeat',
                                            backgroundSize: 'cover',
                                            backgroundPosition: 'center',
                                        }}
                                    >
                                        {/* Scale wrapper: scaled to fit the 164px screen (180px - 16px borders) */}
                                        <div
                                            style={{
                                                width: '300px',
                                                height: '550px',
                                                transform: 'scale(0.5466)',
                                                transformOrigin: 'top left',
                                                position: 'absolute',
                                                top: 0,
                                                left: 0,
                                            }}
                                        >
                                            {previewView === 'teaser' ? renderTeaserPreview(true) : (
                                                <div
                                                    className={
                                                        isFloatingBar
                                                            ? "p-2 flex flex-col justify-center items-center gap-3 overflow-hidden shadow"
                                                            : "p-3 flex flex-col shadow border border-black/5 overflow-y-auto"
                                                    }
                                                    style={{
                                                        background: mainColor,
                                                        boxSizing: 'border-box',
                                                        ...getMobilePreviewStyle(subCategory, floatPosition)
                                                    }}
                                                >
                                                    {innerContent}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            } else {
                return (
                    <div className="bg-white rounded-lg border-2 border-dashed border-gray-300 p-6 max-w-md mx-auto">
                        <div className="text-center mb-4">
                            <h5 className="text-lg font-semibold text-gray-800 font-sans">Campaign Preview</h5>
                            <p className="text-sm text-gray-500 font-sans">Visual representation of your campaign</p>
                        </div>
                        <div
                            className="p-6 rounded-lg flex flex-col"
                            style={{ background: mainColor }}
                        >
                            {innerContent}
                        </div>
                    </div>
                );
            }
        };

        // Function to render template elements as a visual preview
        const renderTemplateVisualPreview = (elements: any[]) => {
            console.log('renderTemplateVisualPreview called with elements:', elements);

            if (!elements || elements.length === 0) {
                console.log('No elements provided to renderTemplateVisualPreview');
                return (
                    <div className="bg-white rounded-lg border-2 border-dashed border-gray-300 p-6 max-w-md mx-auto">
                        <div className="text-center">
                            <div className="text-gray-500 text-sm">No template elements found</div>
                        </div>
                    </div>
                );
            }

            // Get the main color from template metadata or first element, with fallback
            const mainColor = selectedCampaign?.styles?.templateContainer?.background || selectedCampaign?.templateId?.backgroundColor || selectedCampaign?.templateId?.mainColor || elements[0]?.style?.backgroundColor || '#dc2626';

            return renderWithMockup(
                <>
                    {elements.map((element: any, index: number) => {
                        console.log('Rendering element:', element);
                        const style = element.style || {};
                        const content = element.content || element.placeholder || element.text || '';

                        // Render each element cleanly without a structural wrapper changing its layout placement
                        return (
                            <span key={index} className="w-full block urlpt-animate-entrance" style={{ animationDelay: `${(index * 0.08) + 0.15}s` }}>
                                {element.type === 'heading' && (
                                    <h3
                                        className="text-lg font-bold"
                                        style={{
                                            color: style.color || '#ffffff',
                                            textAlign: style.textAlign || 'center',
                                            fontSize: style.fontSize || '1.5rem',
                                            fontWeight: style.fontWeight || 'bold',
                                            marginBottom: style.marginBottom || '16px'
                                        }}
                                    >
                                        {content}
                                    </h3>
                                )}
                                {element.type === 'subheading' && (
                                    <h4
                                        className="text-md font-medium"
                                        style={{
                                            color: style.color || '#374151',
                                            textAlign: style.textAlign || 'center',
                                            fontSize: style.fontSize || '1rem',
                                            fontWeight: style.fontWeight || 'normal',
                                            marginBottom: style.marginBottom || '16px'
                                        }}
                                    >
                                        {content}
                                    </h4>
                                )}
                                {element.type === 'text' && (
                                    <p
                                        className="text-sm"
                                        style={{
                                            color: style.color || '#6b7280',
                                            textAlign: style.textAlign || 'center',
                                            fontSize: style.fontSize || '0.875rem',
                                            fontWeight: style.fontWeight || 'normal',
                                            marginBottom: style.marginBottom || '16px'
                                        }}
                                    >
                                        {content}
                                    </p>
                                )}
                                {element.type === 'spinwheel' && (
                                    <div className="flex flex-col items-center justify-center my-4">
                                        <SpinWheelPreview options={Array.isArray(element.options) ? element.options : undefined} />
                                    </div>
                                )}
                                {element.type === 'timer' && (
                                    <CampaignTimerPreview element={element} />
                                )}
                                {element.type === 'button' && (
                                    <button
                                        className="px-4 py-2 rounded font-medium text-sm w-full"
                                        style={{
                                            backgroundColor: style.backgroundColor || '#FACC15',
                                            color: style.color || '#4C1D95',
                                            border: style.border || 'none',
                                            borderRadius: style.borderRadius || '25px',
                                            fontSize: style.fontSize || '16px',
                                            fontWeight: style.fontWeight || '600',
                                            padding: style.padding || '12px 24px',
                                            cursor: 'pointer',
                                            marginBottom: style.marginBottom || '16px'
                                        }}
                                    >
                                        {content || 'Button'}
                                    </button>
                                )}
                                {element.type === 'link' && (
                                    <a
                                        href="#"
                                        className="text-sm block text-center"
                                        style={{
                                            color: style.color || '#ffffff',
                                            textAlign: style.textAlign || 'center',
                                            fontSize: style.fontSize || '14px',
                                            textDecoration: style.textDecoration || 'underline',
                                            cursor: 'pointer',
                                            marginBottom: style.marginBottom || '16px'
                                        }}
                                    >
                                        {content || 'Link'}
                                    </a>
                                )}
                                {element.type === 'image' && (
                                    <div className="text-center" style={{ marginBottom: style.marginBottom || '16px' }}>
                                        {element.src ? (
                                            <img
                                                src={element.src}
                                                alt={element.alt || 'Campaign Image'}
                                                style={{
                                                    width: style.width || '100%',
                                                    height: style.height || 'auto',
                                                    borderRadius: style.borderRadius || '8px',
                                                    margin: style.margin || '0'
                                                }}
                                            />
                                        ) : (
                                            <div
                                                className="bg-gray-200 rounded border-2 border-dashed border-gray-400 flex items-center justify-center"
                                                style={{
                                                    width: style.width || '200px',
                                                    height: style.height || '150px',
                                                    margin: '0 auto'
                                                }}
                                            >
                                                <span className="text-gray-500 text-sm">
                                                    {content || 'Image Placeholder'}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {element.type === 'radio' && (
                                    <div
                                        className="flex items-center mb-2"
                                        style={{
                                            padding: style.margin || '8px 0',
                                            color: style.color || '#ffffff'
                                        }}
                                    >
                                        <input
                                            type="radio"
                                            name="options"
                                            className="mr-2"
                                            style={{ cursor: 'pointer' }}
                                        />
                                        <label style={{ cursor: 'pointer', fontSize: style.fontSize || '1rem' }}>
                                            {content}
                                        </label>
                                    </div>
                                )}
                                {element.type === 'checkbox' && (
                                    <div
                                        className="flex items-center mb-2"
                                        style={{
                                            padding: style.margin || '8px 0',
                                            color: style.color || '#ffffff'
                                        }}
                                    >
                                        <input
                                            type="checkbox"
                                            className="mr-2"
                                            style={{ cursor: 'pointer' }}
                                        />
                                        <label style={{ cursor: 'pointer', fontSize: style.fontSize || '1rem' }}>
                                            {content}
                                        </label>
                                    </div>
                                )}
                                {element.type === 'divider' && (
                                    <div
                                        style={{
                                            height: style.height || '2px',
                                            backgroundColor: style.backgroundColor || '#ffffff',
                                            margin: style.margin || '16px 0',
                                            width: style.width || '100%'
                                        }}
                                    />
                                )}
                                {element.type === 'video' && (
                                    <div className="text-center" style={{ marginBottom: style.marginBottom || '16px' }}>
                                        {element.src ? (
                                            <video
                                                width={style.width || '100%'}
                                                height={style.height || 'auto'}
                                                style={{
                                                    margin: style.margin || '16px 0',
                                                    borderRadius: style.borderRadius || '8px',
                                                    width: style.width || '100%',
                                                    height: style.height || 'auto'
                                                }}
                                                controls
                                            >
                                                <source src={element.src} />
                                                Your browser does not support the video tag.
                                            </video>
                                        ) : (
                                            <div
                                                className="bg-gray-300 rounded flex items-center justify-center"
                                                style={{
                                                    width: style.width || '100%',
                                                    height: style.height || '200px',
                                                    margin: style.margin || '16px 0',
                                                    borderRadius: style.borderRadius || '8px'
                                                }}
                                            >
                                                <span className="text-gray-600">Video Placeholder</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {element.type === 'input' && (
                                    <div className="mb-4">
                                        <input
                                            type="text"
                                            placeholder={element.placeholder || element.content || 'Input'}
                                            className="w-full rounded-lg border border-white/40 bg-white/10 p-3 text-white placeholder:text-white/70"
                                            style={{
                                                backgroundColor: style.backgroundColor || 'rgba(255,255,255,0.12)',
                                                color: style.color || '#ffffff',
                                                fontSize: style.fontSize || '1rem',
                                                fontFamily: style.fontFamily || 'Arial, sans-serif',
                                                borderRadius: style.borderRadius || '16px',
                                                border: style.border || '1px solid rgba(255,255,255,0.35)'
                                            }}
                                        />
                                    </div>
                                )}
                                {element.type === 'textarea' && (
                                    <div className="mb-4">
                                        <textarea
                                            placeholder={element.placeholder || element.content || 'Enter text'}
                                            className="w-full rounded-lg border border-white/40 bg-white/10 p-3 text-white placeholder:text-white/70"
                                            style={{
                                                backgroundColor: style.backgroundColor || 'rgba(255,255,255,0.12)',
                                                color: style.color || '#ffffff',
                                                fontSize: style.fontSize || '1rem',
                                                fontFamily: style.fontFamily || 'Arial, sans-serif',
                                                borderRadius: style.borderRadius || '16px',
                                                border: style.border || '1px solid rgba(255,255,255,0.35)',
                                                minHeight: style.minHeight || '120px'
                                            }}
                                        />
                                    </div>
                                )}
                                {element.type === 'price' && (
                                    <div className="mb-4 text-left">
                                        <label className="block text-sm mb-2" style={{ color: style.labelColor || '#ffffff' }}>
                                            {element.placeholder || 'Price'}
                                        </label>
                                        <input
                                            type="text"
                                            defaultValue={element.content ?? element.placeholder ?? '0'}
                                            className="w-full rounded-lg bg-white/10 p-3 text-white placeholder:text-white/70"
                                            style={{ border: style.border || '1px solid rgba(255,255,255,0.35)' }}
                                        />
                                    </div>
                                )}
                                {element.type === 'discount' && (
                                    <div className="mb-4 text-left">
                                        <label className="block text-sm mb-2" style={{ color: style.labelColor || '#ffffff' }}>
                                            {element.placeholder || 'Discount'}
                                        </label>
                                        <input
                                            type="text"
                                            defaultValue={element.content ?? element.placeholder ?? '0'}
                                            className="w-full rounded-lg bg-white/10 p-3 text-white placeholder:text-white/70"
                                            style={{ border: style.border || '1px solid rgba(255,255,255,0.35)' }}
                                        />
                                    </div>
                                )}
                                {element.type === 'gst' && (
                                    <div className="mb-4 text-left">
                                        <label className="block text-sm mb-2" style={{ color: style.labelColor || '#ffffff' }}>
                                            {element.placeholder || 'GST'}
                                        </label>
                                        <input
                                            type="text"
                                            defaultValue={element.content ?? element.placeholder ?? '0'}
                                            className="w-full rounded-lg bg-white/10 p-3 text-white placeholder:text-white/70"
                                            style={{ border: style.border || '1px solid rgba(255,255,255,0.35)' }}
                                        />
                                    </div>
                                )}
                                {element.type === 'productUrl' && (
                                    <div className="mb-4 text-left">
                                        <label className="block text-sm mb-2" style={{ color: style.labelColor || '#ffffff' }}>
                                            {element.placeholder || 'Product URL'}
                                        </label>
                                        <a
                                            href={element.content || '#'}
                                            className="text-sm underline"
                                            style={{ color: style.color || '#ffffff' }}
                                        >
                                            {element.content || element.placeholder || 'Link'}
                                        </a>
                                    </div>
                                )}
                                {element.type === 'social' && (
                                    <div className="flex flex-wrap gap-2 items-center mb-4">
                                        <span className="text-sm font-semibold" style={{ color: style.color || '#ffffff' }}>
                                            {element.label || element.platform || 'Social'}
                                        </span>
                                        <span className="inline-flex px-3 py-1 rounded-full bg-white/10 text-white" style={{ border: style.border || '1px solid rgba(255,255,255,0.35)' }}>
                                            {element.platform || 'social'}
                                        </span>
                                    </div>
                                )}
                                {element.type === 'feedback' && (
                                    <div className="p-3 border border-gray-300 rounded mb-3">
                                        <h4 className="font-semibold mb-3" style={{ color: style.color || '#ffffff' }}>
                                            Feedback Form
                                        </h4>
                                        <div className="space-y-2">
                                            {Array.isArray(element.elements) ? element.elements.map((item: any, idx: number) => (
                                                <div key={idx}>
                                                    {item.type === 'input' && (
                                                        <input
                                                            type="text"
                                                            placeholder={item.placeholder || 'Input'}
                                                            className="w-full p-2 rounded border border-gray-300 text-gray-800 text-sm"
                                                        />
                                                    )}
                                                    {item.type === 'textarea' && (
                                                        <textarea
                                                            placeholder={item.placeholder || 'Textarea'}
                                                            className="w-full p-2 rounded border border-gray-300 text-gray-800 text-sm"
                                                            rows={2}
                                                        />
                                                    )}
                                                    {item.type === 'button' && (
                                                        <button
                                                            className="w-full p-2 rounded bg-yellow-400 text-purple-900 font-semibold text-sm"
                                                        >
                                                            {item.content || 'Submit'}
                                                        </button>
                                                    )}
                                                </div>
                                            )) : (
                                                <div className="text-gray-600 text-sm">Feedback form element</div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </span>
                        );
                    })}
                </>,
                mainColor
            );
        };

        // Function to render content and styles as visual preview
        const renderContentVisualPreview = (content: any, styles: any, mainColor: string) => {
            console.log('renderContentVisualPreview called with:', { content, styles, mainColor });

            if (!content || Object.keys(content).length === 0) {
                console.log('No content provided to renderContentVisualPreview');
                return (
                    <div className="bg-white rounded-lg border-2 border-dashed border-gray-300 p-6 max-w-md mx-auto">
                        <div className="text-center">
                            <div className="text-gray-500 text-sm">No content found</div>
                        </div>
                    </div>
                );
            }

            return renderWithMockup(
                <div className="space-y-4">
                    {Object.keys(content).map((key: string, index: number) => {
                        const elementContent = content[key];
                        const elementStyles = styles[key] || {};

                        if (!elementContent) return null;

                        return (
                            <div key={index} className="p-3 rounded">
                                {key === 'heading' && (
                                    <h3
                                        className="text-lg font-bold mb-2"
                                        style={{
                                            color: elementStyles.color || '#ffffff',
                                            textAlign: elementStyles.textAlign || 'center',
                                            fontSize: elementStyles.fontSize || '1.5rem',
                                            fontWeight: elementStyles.fontWeight || 'bold',
                                            marginBottom: elementStyles.marginBottom || '16px'
                                        }}
                                    >
                                        {elementContent}
                                    </h3>
                                )}
                                {key === 'subheading' && (
                                    <h4
                                        className="text-md font-medium mb-2"
                                        style={{
                                            color: elementStyles.color || '#ffffff',
                                            textAlign: elementStyles.textAlign || 'center',
                                            fontSize: elementStyles.fontSize || '1rem',
                                            fontWeight: elementStyles.fontWeight || 'normal',
                                            marginBottom: elementStyles.marginBottom || '16px'
                                        }}
                                    >
                                        {elementContent}
                                    </h4>
                                )}
                                {key === 'paintHeading' && (
                                    <h2
                                        className="text-xl font-bold mb-2"
                                        style={{
                                            color: elementStyles.color || '#ffffff',
                                            textAlign: elementStyles.textAlign || 'center',
                                            fontSize: elementStyles.fontSize || '1.25rem',
                                            fontWeight: elementStyles.fontWeight || 'bold',
                                            marginBottom: elementStyles.marginBottom || '16px'
                                        }}
                                    >
                                        {elementContent}
                                    </h2>
                                )}
                                {key === 'buttonText' && (
                                    <button
                                        className="px-4 py-2 rounded font-medium text-sm w-full"
                                        style={{
                                            backgroundColor: elementStyles.backgroundColor || '#FACC15',
                                            color: elementStyles.color || '#4C1D95',
                                            border: elementStyles.border || 'none',
                                            borderRadius: elementStyles.borderRadius || '25px',
                                            fontSize: elementStyles.fontSize || '16px',
                                            fontWeight: elementStyles.fontWeight || '600',
                                            padding: elementStyles.padding || '12px 24px',
                                            cursor: 'pointer',
                                            marginBottom: elementStyles.marginBottom || '16px'
                                        }}
                                    >
                                        {elementContent}
                                    </button>
                                )}
                                {key === 'secondaryButtonText' && (
                                    <button
                                        className="px-4 py-2 rounded font-medium text-sm w-full"
                                        style={{
                                            backgroundColor: elementStyles.backgroundColor || '#ffffff',
                                            color: elementStyles.color || '#000000',
                                            border: elementStyles.border || '1px solid #ffffff',
                                            borderRadius: elementStyles.borderRadius || '25px',
                                            fontSize: elementStyles.fontSize || '14px',
                                            fontWeight: elementStyles.fontWeight || '500',
                                            padding: elementStyles.padding || '10px 20px',
                                            cursor: 'pointer',
                                            marginBottom: elementStyles.marginBottom || '16px'
                                        }}
                                    >
                                        {elementContent}
                                    </button>
                                )}
                                {key === 'text' && (
                                    <p
                                        className="text-sm mb-2"
                                        style={{
                                            color: elementStyles.color || '#ffffff',
                                            textAlign: elementStyles.textAlign || 'center',
                                            fontSize: elementStyles.fontSize || '0.875rem',
                                            fontWeight: elementStyles.fontWeight || 'normal',
                                            marginBottom: elementStyles.marginBottom || '16px'
                                        }}
                                    >
                                        {elementContent}
                                    </p>
                                )}
                                {key === 'image' && (
                                    <div className="text-center">
                                        {elementContent ? (
                                            <img
                                                src={elementContent}
                                                alt="Campaign Image"
                                                style={{
                                                    width: elementStyles.width || '100%',
                                                    height: elementStyles.height || 'auto',
                                                    borderRadius: elementStyles.borderRadius || '8px',
                                                    margin: elementStyles.margin || '16px 0',
                                                    maxWidth: '100%',
                                                    objectFit: 'cover'
                                                }}
                                            />
                                        ) : (
                                            <div
                                                className="bg-gray-200 rounded border-2 border-dashed border-gray-400 flex items-center justify-center"
                                                style={{
                                                    width: elementStyles.width || '200px',
                                                    height: elementStyles.height || '150px',
                                                    margin: '0 auto'
                                                }}
                                            >
                                                <span className="text-gray-500 text-sm">Image Placeholder</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {key === 'linkText' && (
                                    <a
                                        href="#"
                                        className="text-sm block text-center"
                                        style={{
                                            color: elementStyles.color || '#ffffff',
                                            textAlign: elementStyles.textAlign || 'center',
                                            fontSize: elementStyles.fontSize || '14px',
                                            textDecoration: elementStyles.textDecoration || 'underline',
                                            cursor: 'pointer',
                                            marginBottom: elementStyles.marginBottom || '16px'
                                        }}
                                    >
                                        {elementContent}
                                    </a>
                                )}
                                {key === 'productUrl' && (
                                    <a
                                        href={elementContent}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-sm block"
                                        style={{
                                            color: elementStyles.color || '#2563EB',
                                            textAlign: elementStyles.textAlign || 'center',
                                            fontSize: elementStyles.fontSize || '14px',
                                            textDecoration: elementStyles.textDecoration || 'underline',
                                            cursor: 'pointer',
                                            marginBottom: elementStyles.marginBottom || '16px'
                                        }}
                                    >
                                        {elementContent}
                                    </a>
                                )}
                                {key === 'price' && (
                                    <div className="mb-4 text-left">
                                        <label className="block text-sm mb-2" style={{ color: elementStyles.labelColor || '#ffffff' }}>
                                            Price
                                        </label>
                                        <input
                                            type="text"
                                            defaultValue={elementContent}
                                            className="w-full rounded-lg bg-white/10 p-3 text-white placeholder:text-white/70"
                                            style={{ border: elementStyles.border || '1px solid rgba(255,255,255,0.35)' }}
                                        />
                                    </div>
                                )}
                                {key === 'discount' && (
                                    <div className="mb-4 text-left">
                                        <label className="block text-sm mb-2" style={{ color: elementStyles.labelColor || '#ffffff' }}>
                                            Discount
                                        </label>
                                        <input
                                            type="text"
                                            defaultValue={elementContent}
                                            className="w-full rounded-lg bg-white/10 p-3 text-white placeholder:text-white/70"
                                            style={{ border: elementStyles.border || '1px solid rgba(255,255,255,0.35)' }}
                                        />
                                    </div>
                                )}
                                {key === 'gst' && (
                                    <div className="mb-4 text-left">
                                        <label className="block text-sm mb-2" style={{ color: elementStyles.labelColor || '#ffffff' }}>
                                            GST
                                        </label>
                                        <input
                                            type="text"
                                            defaultValue={elementContent}
                                            className="w-full rounded-lg bg-white/10 p-3 text-white placeholder:text-white/70"
                                            style={{ border: elementStyles.border || '1px solid rgba(255,255,255,0.35)' }}
                                        />
                                    </div>
                                )}
                                {key === 'social' && (
                                    <div
                                        className="inline-flex items-center gap-2 mb-2"
                                        style={{
                                            color: elementStyles.color || '#ffffff',
                                            backgroundColor: elementStyles.backgroundColor || 'rgba(255,255,255,0.12)',
                                            padding: elementStyles.padding || '0.75rem',
                                            borderRadius: elementStyles.borderRadius || '9999px',
                                            border: elementStyles.border || '1px solid rgba(255,255,255,0.35)',
                                            fontSize: elementStyles.fontSize || '1rem',
                                            marginBottom: elementStyles.marginBottom || '16px',
                                            display: elementStyles.display || 'inline-flex',
                                            alignItems: elementStyles.alignItems || 'center'
                                        }}
                                    >
                                        {elementContent}
                                    </div>
                                )}
                                {key === 'spinwheel' && (
                                    <div className="flex flex-col items-center justify-center my-6">
                                        <SpinWheelPreview options={Array.isArray(elementContent) ? elementContent : undefined} />
                                    </div>
                                )}
                                {key === 'timer' && (
                                    <div className="my-4">
                                        <CampaignTimerPreview element={{ content: elementContent, style: elementStyles }} />
                                    </div>
                                )}
                                {key === 'segments' && Array.isArray(elementContent) && elementContent.length > 0 && (
                                    <div className="flex flex-col items-center justify-center my-6">
                                        <SpinWheelPreview options={elementContent.map((segment: any) => segment.text || segment)} />
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>,
                mainColor
            );
        };

        const renderTemplatePreview = () => {
            const previewBackground = selectedCampaign?.templateId?.backgroundColor || selectedCampaign?.templateId?.mainColor || '#ffffff';
            return (

                <div className="bg-white rounded-lg shadow-lg"> {/* Removed overflow-hidden */}
                    <div className="p-6" style={{ backgroundColor: previewBackground }}>
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">
                                Campaign Preview
                            </h3>
                            <button
                                onClick={handleClosePreview}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="space-y-6">

                            {/* Campaign Details Section */}
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h4 className="font-semibold text-gray-900 mb-3">Campaign Details</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="font-medium text-gray-700">Campaign Name:</span>
                                        <div className="text-gray-900 mt-1">{selectedCampaign.campaigndesignerName || selectedCampaign.campaignName}</div>
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-700">Status:</span>
                                        <div className="mt-1">
                                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${selectedCampaign.isActive
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-red-100 text-red-800'
                                                }`}>
                                                {selectedCampaign.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </div>
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-700">Category:</span>
                                        <div className="text-gray-900 mt-1">{selectedCampaign.category}</div>
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-700">Sub Category:</span>
                                        <div className="text-gray-900 mt-1">{selectedCampaign.subCategory}</div>
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-700">Clicks:</span>
                                        <div className="mt-1">
                                            <span className={`font-medium ${selectedCampaign.clicks > 0 ? 'text-green-600' : 'text-gray-500'}`}>
                                                {selectedCampaign.clicks || 0}
                                            </span>
                                        </div>
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-700">Created:</span>
                                        <div className="text-gray-900 mt-1">
                                            {format(parseISO(selectedCampaign.createdAt), "MMM dd, yyyy 'at' hh:mm a")}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Template Information Section */}
                            {selectedCampaign.templateId && (
                                <div className="bg-blue-50 rounded-lg p-4">
                                    <h4 className="font-semibold text-gray-900 mb-3">Template Information</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <span className="font-medium text-gray-700">Template Name:</span>
                                            <div className="text-gray-900 mt-1">{selectedCampaign.templateId.templateName || 'N/A'}</div>
                                        </div>
                                        <div>
                                            <span className="font-medium text-gray-700">Template Slug:</span>
                                            <div className="text-gray-900 mt-1">{selectedCampaign.templateId.slug || 'N/A'}</div>
                                        </div>
                                        <div>
                                            <span className="font-medium text-gray-700">Template Status:</span>
                                            <div className="mt-1">
                                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${selectedCampaign.templateId.status === 'published'
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-yellow-100 text-yellow-800'
                                                    }`}>
                                                    {selectedCampaign.templateId.status || 'N/A'}
                                                </span>
                                            </div>
                                        </div>
                                        <div>
                                            <span className="font-medium text-gray-700">Template Category:</span>
                                            <div className="text-gray-900 mt-1">{selectedCampaign.templateId.category || 'N/A'}</div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Campaign Content Section */}
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h4 className="font-semibold text-gray-900 mb-3">Campaign Content</h4>
                                <div className="space-y-6">
                                    {/* Visual Preview - Single Section */}
                                    {(() => {
                                        console.log('Rendering preview for campaign:', selectedCampaign);
                                        console.log('Campaign elements:', selectedCampaign.elements);
                                        console.log('Template elements:', selectedCampaign.templateId?.elements);
                                        console.log('Campaign content:', selectedCampaign.content);
                                        console.log('Campaign styles:', selectedCampaign.styles);
                                        console.log('Popup content:', selectedCampaign.popupContent);

                                        // Check for campaign elements first (template builder campaigns with actual campaign elements)
                                        if (selectedCampaign.elements && selectedCampaign.elements.length > 0) {
                                            console.log('Rendering template visual preview with campaign elements');
                                            return (
                                                <div>
                                                    <h5 className="text-sm font-medium text-gray-700 mb-3">Visual Preview</h5>
                                                    {renderTemplateVisualPreview(selectedCampaign.elements)}
                                                </div>
                                            );
                                        }

                                        // Check for content and styles (dynamic template campaigns) - PRIORITY OVER TEMPLATE ELEMENTS
                                        if (selectedCampaign.content && selectedCampaign.styles && Object.keys(selectedCampaign.content).length > 0) {
                                            console.log('Rendering content visual preview');
                                            return (
                                                <div>
                                                    <h5 className="text-sm font-medium text-gray-700 mb-3">Visual Preview</h5>
                                                    {renderContentVisualPreview(
                                                        selectedCampaign.content,
                                                        selectedCampaign.styles,
                                                        selectedCampaign.styles?.templateContainer?.background || selectedCampaign.templateId?.backgroundColor || selectedCampaign.templateId?.mainColor || '#6B21A8'
                                                    )}
                                                </div>
                                            );
                                        }

                                        // Check for template elements (template builder campaigns with template elements) - FALLBACK
                                        if (selectedCampaign.templateId && selectedCampaign.templateId.elements && selectedCampaign.templateId.elements.length > 0) {
                                            console.log('Rendering template visual preview with template elements (fallback)');
                                            return (
                                                <div>
                                                    <h5 className="text-sm font-medium text-gray-700 mb-3">Visual Preview</h5>
                                                    {renderTemplateVisualPreview(selectedCampaign.templateId.elements)}
                                                </div>
                                            );
                                        }

                                        // Check for popupContent (HTML campaigns - regular templates)
                                        if (selectedCampaign.popupContent) {
                                            console.log('Rendering popup content preview');
                                            return (
                                                <div>
                                                    <h5 className="text-sm font-medium text-gray-700 mb-3">Visual Preview</h5>
                                                    <div className="bg-white rounded-lg border-2 border-dashed border-gray-300 p-6 max-w-md mx-auto">
                                                        <div className="text-center mb-4">
                                                            <h5 className="text-lg font-semibold text-gray-800">Campaign Preview</h5>
                                                            <p className="text-sm text-gray-500">Visual representation of your campaign</p>
                                                        </div>
                                                        <div
                                                            className="rounded-lg overflow-hidden"
                                                            style={{
                                                                backgroundColor: '#dc2626', // Default red background
                                                                minHeight: '300px',
                                                                position: 'relative'
                                                            }}
                                                        >
                                                            <div
                                                                className="p-6"
                                                                dangerouslySetInnerHTML={{
                                                                    __html: selectedCampaign.popupContent
                                                                }}
                                                                style={{
                                                                    color: '#ffffff',
                                                                    fontFamily: 'Arial, sans-serif',
                                                                    fontSize: '14px',
                                                                    lineHeight: '1.5'
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        }

                                        console.log('No preview content found');
                                        return (
                                            <div>
                                                <h5 className="text-sm font-medium text-gray-700 mb-3">Visual Preview</h5>
                                                <div className="bg-white rounded-lg border-2 border-dashed border-gray-300 p-6 max-w-md mx-auto">
                                                    <div className="text-center">
                                                        <div className="text-gray-500 text-sm">No visual preview available</div>
                                                        <div className="text-gray-400 text-xs mt-1">This campaign may not have visual content configured</div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })()}

                                    {/* Raw Content */}
                                    <div className="bg-white rounded-lg p-4 border">
                                        {selectedCampaign.popupContent ? (
                                            <div
                                                className="prose prose-sm max-w-none"
                                                dangerouslySetInnerHTML={{
                                                    __html: selectedCampaign.popupContent
                                                }}
                                            />
                                        ) : selectedCampaign.content && selectedCampaign.styles ? (
                                            <div className="space-y-4">
                                                <div className="text-sm text-gray-600 mb-3 font-medium">Campaign Content & Styles:</div>
                                                <div className="bg-gray-100 rounded-lg p-4 max-h-96 overflow-y-auto">
                                                    <div className="mb-4">
                                                        <h6 className="font-medium text-gray-700 mb-2">Content:</h6>
                                                        <pre className="text-xs text-gray-800 bg-white p-3 rounded border overflow-x-auto">
                                                            {JSON.stringify(selectedCampaign.content, null, 2)}
                                                        </pre>
                                                    </div>
                                                    <div>
                                                        <h6 className="font-medium text-gray-700 mb-2">Styles:</h6>
                                                        <pre className="text-xs text-gray-800 bg-white p-3 rounded border overflow-x-auto">
                                                            {JSON.stringify(selectedCampaign.styles, null, 2)}
                                                        </pre>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : selectedCampaign.elements ? (
                                            <div className="space-y-4">
                                                <div className="text-sm text-gray-600 mb-3 font-medium">Template Elements:</div>
                                                <div className="bg-gray-100 rounded-lg p-4 max-h-96 overflow-y-auto">
                                                    {selectedCampaign.elements.map((element: any, index: number) => (
                                                        <div key={index} className="mb-4 p-3 bg-white rounded border">
                                                            <div className="font-medium text-gray-700 mb-2 text-sm">
                                                                {element.type} {index + 1}
                                                            </div>
                                                            <div className="text-gray-900 text-sm">
                                                                {element.content || element.placeholder || 'No content'}
                                                            </div>
                                                            {element.style && (
                                                                <div className="mt-2 text-xs text-gray-500">
                                                                    <strong>Style:</strong> {JSON.stringify(element.style)}
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ) : selectedCampaign.templateId && selectedCampaign.templateId.elements ? (
                                            <div className="space-y-4">
                                                <div className="text-sm text-gray-600 mb-3 font-medium">Template Elements:</div>
                                                <div className="bg-gray-100 rounded-lg p-4 max-h-96 overflow-y-auto">
                                                    {selectedCampaign.templateId.elements.map((element: any, index: number) => (
                                                        <div key={index} className="mb-4 p-3 bg-white rounded border">
                                                            <div className="font-medium text-gray-700 mb-2 text-sm">
                                                                {element.type} {index + 1}
                                                            </div>
                                                            <div className="text-gray-900 text-sm">
                                                                {element.content || element.placeholder || 'No content'}
                                                            </div>
                                                            {element.style && (
                                                                <div className="mt-2 text-xs text-gray-500">
                                                                    <strong>Style:</strong> {JSON.stringify(element.style)}
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="text-gray-500 text-center py-8">
                                                <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                </svg>
                                                <div className="text-sm">No content available for preview</div>
                                                <div className="text-xs text-gray-400 mt-1">This campaign may not have been configured yet</div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Campaign Configuration Section */}
                            {(selectedCampaign.triggerType || selectedCampaign.pageTime || selectedCampaign.scrollPercentage) && (
                                <div className="bg-green-50 rounded-lg p-4">
                                    <h4 className="font-semibold text-gray-900 mb-3">Campaign Configuration</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                        {selectedCampaign.triggerType && (
                                            <div>
                                                <span className="font-medium text-gray-700">Trigger Type:</span>
                                                <div className="text-gray-900 mt-1">{selectedCampaign.triggerType}</div>
                                            </div>
                                        )}
                                        {selectedCampaign.pageTime && (
                                            <div>
                                                <span className="font-medium text-gray-700">Page Time:</span>
                                                <div className="text-gray-900 mt-1">{selectedCampaign.pageTime}</div>
                                            </div>
                                        )}
                                        {selectedCampaign.scrollPercentage && (
                                            <div>
                                                <span className="font-medium text-gray-700">Scroll Percentage:</span>
                                                <div className="text-gray-900 mt-1">{selectedCampaign.scrollPercentage}</div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                        </div>
                    </div>
                </div>

            );

        };

        return (
            <div
                className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4"
                style={{ zIndex: 100000, position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh" }}
                onClick={handleModalBackdropClick}
            >
                <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                    {previewLoading ? (
                        <div className="flex items-center justify-center h-64">
                            <CircularProgress />
                        </div>
                    ) : (
                        renderTemplatePreview()
                    )}
                </div>
            </div>
        );
    };

    return (
        <>
            <ToastContainer position="top-right" autoClose={3000} />
            {previewModalOpen && <CampaignPreviewModal />}
            <ScheduleCampaignModal
                isOpen={Boolean(scheduleCampaign)}
                campaignName={scheduleCampaign?.campaigndesignerName}
                initialSchedule={buildInitialScheduleFromCampaign(scheduleCampaign)}
                isEdit={Boolean(scheduleCampaign?.schedule?.mode)}
                onClose={() => setScheduleCampaign(null)}
                onSchedule={handleScheduleSubmit}
            />

            <Paper sx={{
                width: "100%",
                overflow: "hidden",
                padding: 2,
                backgroundColor: themeStyles.bg,
                color: themeStyles.color,
                boxShadow: "none"
            }}>
                <Box sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 2,
                    backgroundColor: themeStyles.bg,
                    color: themeStyles.color,
                }}>
                    <h2>Campaigns</h2>
                    <Box sx={{
                        display: "flex",
                        gap: 2,
                        backgroundColor: themeStyles.bg,
                        color: themeStyles.color,
                    }}>
                        <Button
                            onClick={refreshClickCounts}
                            variant="outlined"
                            sx={{
                                borderColor: '#10b981',
                                color: '#10b981',
                                '&:hover': {
                                    borderColor: '#059669',
                                    backgroundColor: '#f0fdf4'
                                }
                            }}
                        >
                            Refresh Stats
                        </Button>
                        <Button
                            onClick={handleCreateCampaign}
                            sx={{ backgroundColor: "#5856d6", "&:hover": { backgroundColor: "#4844b3" } }}
                            variant="contained"
                        >
                            Create Campaign
                        </Button>
                    </Box>
                </Box>

                {/* Filters Section */}
                <Box sx={{
                    mb: 3,
                    backgroundColor: themeStyles.bg,
                    color: themeStyles.color,
                }}>
                    <Grid container spacing={2} alignItems="center" sx={{
                        backgroundColor: themeStyles.bg,
                        color: themeStyles.color,
                    }}>
                        <Grid item xs={12} sm={6} md={3} sx={{
                            backgroundColor: themeStyles.bg,
                            color: themeStyles.color,
                        }}>
                            <TextField
                                fullWidth
                                label="Search Campaigns"
                                variant="outlined"
                                size="small"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search by name, category..."
                                InputProps={{
                                    sx: {
                                        color: themeStyles.color,
                                        backgroundColor: themeStyles.bg,
                                        '& fieldset': {
                                            borderColor: themeStyles.inputBorder,
                                        },
                                    },
                                }}
                                InputLabelProps={{
                                    sx: {
                                        color: themeStyles.color,
                                        backgroundColor: themeStyles.bg,
                                    },
                                }}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={2} sx={{
                            backgroundColor: themeStyles.bg,
                            color: themeStyles.color,
                        }}>
                            <FormControl fullWidth size="small">
                                <InputLabel sx={{
                                    color: themeStyles.color,
                                    backgroundColor: themeStyles.bg,
                                }}>Status</InputLabel>
                                <Select
                                    value={statusFilter}
                                    label="Status"
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    sx={{
                                        color: themeStyles.color,
                                        backgroundColor: themeStyles.bg,
                                        '& .MuiSelect-icon': {
                                            color: themeStyles.color,
                                        },
                                        '& .MuiOutlinedInput-notchedOutline': {
                                            borderColor: themeStyles.inputBorder,
                                        },
                                    }}
                                    MenuProps={{
                                        PaperProps: {
                                            sx: {
                                                backgroundColor: themeStyles.bg,
                                                color: themeStyles.color,
                                            },
                                        },
                                    }}
                                >
                                    <MenuItem value="all" sx={{
                                        color: themeStyles.color,
                                        backgroundColor: themeStyles.bg,
                                        '&.Mui-selected': {
                                            color: themeStyles.color,
                                            backgroundColor: theme === "dark" ? "#333" : "#e0e0e0",
                                        },
                                        '&.Mui-selected:hover': {
                                            color: themeStyles.color,
                                            backgroundColor: theme === "dark" ? "#222" : "#d3d3d3",
                                        },
                                        '&:hover': {
                                            color: themeStyles.color,
                                            backgroundColor: themeStyles.hoverBg,
                                        },
                                    }}>All Status</MenuItem>
                                    <MenuItem value="active" sx={{
                                        color: themeStyles.color,
                                        backgroundColor: themeStyles.bg,
                                    }}>Active</MenuItem>
                                    <MenuItem value="inactive" sx={{
                                        color: themeStyles.color,
                                        backgroundColor: themeStyles.bg,
                                    }}>Inactive</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>

                        <Grid item xs={12} sm={6} md={3} sx={{
                            backgroundColor: themeStyles.bg,
                            color: themeStyles.color,
                        }}>
                            <FormControl fullWidth size="small">
                                <InputLabel sx={{
                                    color: themeStyles.color,
                                    backgroundColor: themeStyles.bg,
                                }}>Category</InputLabel>
                                <Select
                                    value={categoryFilter}
                                    label="Category"
                                    onChange={(e) => setCategoryFilter(e.target.value)}
                                    sx={{
                                        color: themeStyles.color,
                                        backgroundColor: themeStyles.bg,
                                        '& .MuiSelect-icon': {
                                            color: themeStyles.color,
                                        },
                                        '& .MuiOutlinedInput-notchedOutline': {
                                            borderColor: themeStyles.inputBorder,
                                        },
                                    }}
                                    MenuProps={{
                                        PaperProps: {
                                            sx: {
                                                backgroundColor: themeStyles.bg,
                                                color: themeStyles.color,
                                            },
                                        },
                                    }}
                                >
                                    <MenuItem value="all" sx={{
                                        color: themeStyles.color,
                                        backgroundColor: themeStyles.bg,
                                    }}>All Categories</MenuItem>
                                    {uniqueCategories.map((category) => (
                                        <MenuItem key={category} value={category} sx={{
                                            color: themeStyles.color,
                                            backgroundColor: themeStyles.bg,
                                        }}>
                                            {category}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>

                        <Grid item xs={12} sm={6} md={2} sx={{
                            backgroundColor: themeStyles.bg,
                            color: themeStyles.color,
                        }}>
                            <Button
                                onClick={handleResetFilters}
                                variant="outlined"
                                size="small"
                                sx={{
                                    color: themeStyles.color,
                                    backgroundColor: theme === "dark" ? "#333" : "#fff",
                                    borderColor: themeStyles.inputBorder,
                                    '&:hover': {
                                        backgroundColor: themeStyles.hoverBg,
                                        color: themeStyles.color,
                                    },
                                }}
                            >
                                Reset Filters
                            </Button>
                        </Grid>
                    </Grid>

                </Box>

                {loading ? (
                    <Box sx={{
                        display: "flex", justifyContent: "center", padding: 2, backgroundColor: theme === "dark" ? "#101828" : "#fff",
                        color: theme === "dark" ? "#fff" : "#000",
                    }}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <>
                        <TablePagination
                            rowsPerPageOptions={[10, 25, 50]}
                            component="div"
                            count={filteredData.length}
                            rowsPerPage={rowsPerPage}
                            page={page}
                            onPageChange={handleChangePage}
                            onRowsPerPageChange={handleChangeRowsPerPage}

                            sx={{
                                color: themeStyles.color,
                                backgroundColor: themeStyles.bg,
                                '& .MuiTablePagination-toolbar': {
                                    color: themeStyles.color,
                                    backgroundColor: themeStyles.bg,
                                },
                                '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                                    color: themeStyles.color,
                                },
                                '& .MuiSelect-icon': {
                                    color: themeStyles.color,
                                },
                                '& .MuiTablePagination-actions svg': {
                                    color: themeStyles.color,
                                },
                            }}
                        />
                        <TableContainer sx={{
                            maxHeight: 440,
                            backgroundColor: themeStyles.bg,
                            color: themeStyles.color,
                            //we are giving 0px but not removing because if in main padding is present then it will take that if we give 0px then it will override that and give 0px so it is best option to give 0px instead of removing it.
                            padding: '0px 0', // Add vertical padding
                        }}>
                            <Table stickyHeader
                                aria-label="campaign table"
                                sx={{
                                    '& td, & th': {
                                        color: themeStyles.color,
                                        backgroundColor: themeStyles.bg,
                                        borderColor: themeStyles.border,
                                        padding: '8px 12px', // Reduced padding
                                        fontSize: '0.875rem', // Slightly smaller font
                                    },
                                    '& th': {
                                        padding: '10px 12px', // Slightly more padding for headers
                                        fontWeight: 'bold',
                                    },
                                }}>
                                <TableHead>
                                    <TableRow>
                                        {columns.map((column) => (
                                            <TableCell key={column.id} align={column.align} style={{ minWidth: column.minWidth, fontWeight: "bold" }}>
                                                {column.label}
                                            </TableCell>
                                        ))}
                                        <TableCell>Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {filteredData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row: any) => (
                                        <TableRow
                                            hover
                                            role="checkbox"
                                            tabIndex={-1}
                                            key={row._id}
                                            onClick={(e: any) => {
                                                if (!e.target.closest('.action-cell, .MuiMenu-root')) {
                                                    navigate(`/campaign/stat/${row._id}`);
                                                }
                                            }}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <TableCell align="center">
                                                {page * rowsPerPage + filteredData.indexOf(row) + 1}
                                            </TableCell>
                                            <TableCell>{row.campaigndesignerName}</TableCell>
                                            <TableCell><span className="font-bold">{row.category}</span></TableCell>
                                            <TableCell><span className="font-bold">{row.subCategory}</span></TableCell>
                                            <TableCell>
                                                <span className={`font-medium ${row.clicks > 0 ? 'text-green-600' : 'text-gray-500'
                                                    }`}>
                                                    {row.clicks || 0}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className={`font-medium ${row.closeClicks > 0 ? 'text-red-600' : 'text-gray-500'
                                                    }`}>
                                                    {row.closeClicks || 0}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className={`font-medium ${row.sentCount > 0 ? 'text-blue-600' : 'text-gray-500'
                                                    }`}>
                                                    {row.sentCount || 0}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className={`font-medium ${row.failedCount > 0 ? 'text-red-600' : 'text-gray-500'
                                                    }`}>
                                                    {row.failedCount || 0}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className={`font-medium ${row.conversionCount > 0 ? 'text-purple-600' : 'text-gray-500'
                                                    }`}>
                                                    {row.conversionCount || 0}
                                                    {row.category === 'Send Action' ? '%' : ''}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${row.isActive
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-red-100 text-red-800'
                                                    }`}>

                                                    {row.status === 'draft' || !row.status ? 'Draft' : row.isActive ? 'Active' : 'Inactive'}

                                                </span>
                                            </TableCell>
                                            <TableCell align="right">
                                                <Tooltip title={format(parseISO(row.createdAt), "dd-MM-yyyy, hh:mm a")} arrow>
                                                    <span>{formatDistanceToNow(parseISO(row.createdAt), { addSuffix: true })}</span>
                                                </Tooltip>
                                            </TableCell>
                                            <TableCell align="center">
                                                <Button
                                                    variant="outlined"
                                                    size="small"
                                                    onClick={(event) => {
                                                        event.stopPropagation();
                                                        handleViewCampaign(row);
                                                    }}
                                                    sx={{
                                                        color: themeStyles.color,
                                                        backgroundColor: theme === "dark" ? "#333" : "#fff",
                                                        borderColor: themeStyles.border,
                                                        '&:hover': {
                                                            backgroundColor: themeStyles.hoverBg,
                                                            color: themeStyles.color,
                                                        },
                                                    }}
                                                >
                                                    View
                                                </Button>
                                            </TableCell>
                                            <TableCell className="action-cell">
                                                <IconButton onClick={(event) => {
                                                    event.stopPropagation();
                                                    handleMenuOpen(event, row._id);
                                                }} sx={{
                                                    color: themeStyles.color,
                                                    backgroundColor: themeStyles.bg,
                                                    '&:hover': {
                                                        backgroundColor: themeStyles.hoverBg,
                                                    },
                                                }}>
                                                    <MoreVertIcon />
                                                </IconButton>
                                                <Menu
                                                    anchorEl={anchorEl[row._id]}
                                                    open={Boolean(anchorEl[row._id])}
                                                    onClose={() => handleMenuClose(row._id)}
                                                    MenuListProps={{
                                                        sx: {
                                                            backgroundColor: themeStyles.bg,
                                                            color: themeStyles.color,
                                                        },
                                                    }}
                                                    PaperProps={{
                                                        sx: {
                                                            backgroundColor: themeStyles.bg,
                                                            color: themeStyles.color,
                                                        },
                                                    }}
                                                >
                                                    <MenuItem onClick={() => handleEdit(row)} sx={{
                                                        color: themeStyles.color,
                                                        backgroundColor: themeStyles.bg,
                                                        '&:hover': {
                                                            backgroundColor: themeStyles.hoverBg,
                                                            color: themeStyles.color,
                                                        },
                                                    }}>Edit</MenuItem>
                                                    <MenuItem onClick={() => handleStatus(row)} sx={{
                                                        color: themeStyles.color,
                                                        backgroundColor: themeStyles.bg,
                                                        '&:hover': {
                                                            backgroundColor: themeStyles.hoverBg,
                                                            color: themeStyles.color,
                                                        },
                                                    }}>
                                                        {row?.isActive ? "Deactivate" : "Activate"}
                                                    </MenuItem>
                                                    <MenuItem onClick={() => handleScheduleClick(row)} sx={{
                                                        color: themeStyles.color,
                                                        backgroundColor: themeStyles.bg,
                                                        '&:hover': {
                                                            backgroundColor: themeStyles.hoverBg,
                                                            color: themeStyles.color,
                                                        },
                                                    }}>
                                                        {row?.schedule?.mode ? "Edit Schedule" : "Schedule"}
                                                    </MenuItem>
                                                </Menu>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                        <TablePagination
                            rowsPerPageOptions={[10, 25, 50]}
                            component="div"
                            count={filteredData.length}
                            rowsPerPage={rowsPerPage}
                            page={page}
                            onPageChange={handleChangePage}
                            onRowsPerPageChange={handleChangeRowsPerPage}

                            sx={{
                                color: themeStyles.color,
                                backgroundColor: themeStyles.bg,
                                '& .MuiTablePagination-toolbar': {
                                    color: themeStyles.color,
                                    backgroundColor: themeStyles.bg,
                                },
                                '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                                    color: themeStyles.color,
                                },
                                '& .MuiSelect-icon': {
                                    color: themeStyles.color,
                                },
                                '& .MuiTablePagination-actions svg': {
                                    color: themeStyles.color,
                                },
                            }}
                        />
                    </>
                )}
            </Paper>

        </>

    );
};

export default CampaignTable;
