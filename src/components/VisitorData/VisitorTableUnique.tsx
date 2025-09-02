import { useEffect, useState } from "react";
import {
    Box,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TablePagination,
    TableRow,
    TextField,
    CircularProgress,
    Tooltip,
    Dialog, DialogTitle, DialogContent, IconButton
} from "@mui/material";
import CloseIcon from '@mui/icons-material/Close';

import { formatDistanceToNow, parseISO, format } from "date-fns";
import apiCall from "../../utils/apiInterceptor";
import { useLocation } from 'react-router-dom';
import { useTheme } from "../../context/ThemeContext";
import MonthFilter from "../common/MonthFilter";

interface Column {
    id: keyof VisitorData | "srNo";
    label: string;
    minWidth?: number;
    searchable?: boolean;
}

interface VisitorData {
    visitorId: string;
    visitId: string | number;
    urlpt_ip: string;
    //   name?: string;
    //   email?: string;
    //   mobile?: string;
    traffic_source?: string;
    first_traffic_source?: string;
    organic_source?: string;
    organic_source_str?: string;
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
    utm_content?: string;
    utm_term?: string;
    first_utm_source?: string;
    first_utm_medium?: string;
    first_utm_campaign?: string;
    first_utm_content?: string;
    first_utm_term?: string;
    gaclientid?: string | null;
    fbclid?: string | null;
    msclkid?: string | null;
    gclid?: string | null;
    _fbc?: string | null;
    _fbp?: string | null;
    urlpt_ref?: string;
    urlpt_ref_domain?: string;
    urlpt_original_ref?: string;
    urlpt_url?: string;
    urlpt_url_base?: string;
    urlpt_landing_page?: string;
    urlpt_landing_page_base?: string;
    country?: string;
    state?: string;
    city?: string;
    // utm_device?: string;
    // utm_devicemodel?: string;
    user_agent?: string;
    createdAt?: string;

    // New fields
    domain?: string;
    latitude?: string;
    longitude?: string;
    firstSeen?: string;
    lastSeen?: string;
    sessionDuration?: number;
    sessionCount?: number;
    // new?: boolean;
    clientId?: string;
    updatedAt?: string;

    // Device info grouped
    deviceInfo?: {
        screenWidth?: number;
        screenHeight?: number;
        deviceType?: string;
        deviceModel?: string;
        os?: string;
        browser?: string;
        language?: string;
        colorDepth?: number;
        pixelRatio?: number;
        touchScreen?: boolean;
        userAgent?: string;
    };
}


const columns: readonly Column[] = [
    { id: "srNo", label: "Sr No.", minWidth: 50 },
    { id: "visitorId", label: "Visitor ID", minWidth: 150, searchable: true },
    { id: "visitId", label: "Visit ID", minWidth: 150, searchable: true },
    { id: "urlpt_ip", label: "User IP", minWidth: 150, searchable: true },
    //   { id: "name", label: "User Name", minWidth: 150, searchable: true },
    //   { id: "email", label: "User Email", minWidth: 150, searchable: true },
    //   { id: "mobile", label: "User Mob.", minWidth: 150, searchable: true },
    { id: "traffic_source", label: "Traffic Source", minWidth: 150, searchable: true },
    { id: "first_traffic_source", label: "First Traffic Source", minWidth: 150, searchable: true },
    { id: "organic_source", label: "Organic Source", minWidth: 150, searchable: true },
    { id: "organic_source_str", label: "Organic Source Str", minWidth: 150, searchable: true },
    { id: "utm_source", label: "UTM Source", minWidth: 150, searchable: true },
    { id: "utm_medium", label: "UTM Medium", minWidth: 150, searchable: true },
    { id: "utm_campaign", label: "UTM Campaign", minWidth: 150, searchable: true },
    { id: "utm_content", label: "UTM Content", minWidth: 150, searchable: true },
    { id: "utm_term", label: "UTM Term", minWidth: 150, searchable: true },
    { id: "first_utm_source", label: "First UTM Source", minWidth: 150, searchable: true },
    { id: "first_utm_medium", label: "First UTM Medium", minWidth: 150, searchable: true },
    { id: "first_utm_campaign", label: "First UTM Campaign", minWidth: 150, searchable: true },
    { id: "first_utm_term", label: "First UTM Term", minWidth: 150, searchable: true },
    { id: "first_utm_content", label: "First UTM Content", minWidth: 150, searchable: true },
    { id: "gaclientid", label: "Google Client ID", minWidth: 150, searchable: true },
    { id: "fbclid", label: "Facebook Click ID", minWidth: 150, searchable: true },
    { id: "msclkid", label: "Microsoft Click ID", minWidth: 150, searchable: true },
    { id: "gclid", label: "Google Click ID", minWidth: 150, searchable: true },
    { id: "_fbc", label: "Facebook Browser Cookie", minWidth: 150, searchable: true },
    { id: "_fbp", label: "Facebook Browser Pixel", minWidth: 150, searchable: true },
    { id: "urlpt_ref", label: "Referrer URL", minWidth: 200, searchable: true },
    { id: "urlpt_ref_domain", label: "Referrer Domain", minWidth: 200, searchable: true },
    { id: "urlpt_original_ref", label: "Original Referrer", minWidth: 200, searchable: true },
    { id: "urlpt_url", label: "URL", minWidth: 200, searchable: true },
    { id: "urlpt_url_base", label: "URL Base", minWidth: 200, searchable: true },
    { id: "urlpt_landing_page", label: "Landing Page", minWidth: 200, searchable: true },
    { id: "urlpt_landing_page_base", label: "Landing Page Base", minWidth: 200, searchable: true },
    { id: "country", label: "Country", minWidth: 150, searchable: true },
    { id: "state", label: "State", minWidth: 150, searchable: true },
    { id: "city", label: "City", minWidth: 150, searchable: true },
    // { id: "utm_device", label: "Device Type", minWidth: 150, searchable: true },
    // { id: "utm_devicemodel", label: "Device Model", minWidth: 150, searchable: true },
    { id: "user_agent", label: "User Agent", minWidth: 250, searchable: true },

    // New fields
    { id: "domain", label: "Domain", minWidth: 150, searchable: true },
    { id: "latitude", label: "Latitude", minWidth: 150, searchable: false },
    { id: "longitude", label: "Longitude", minWidth: 150, searchable: false },
    { id: "sessionCount", label: "Session Count", minWidth: 150, searchable: false },
    { id: "sessionDuration", label: "Session Duration", minWidth: 150, searchable: false },
    { id: "firstSeen", label: "First Seen", minWidth: 180, searchable: false },
    { id: "lastSeen", label: "Last Seen", minWidth: 180, searchable: false },
    // { id: "new", label: "New Visitor", minWidth: 100 },
    { id: "deviceInfo", label: "Device Info", minWidth: 300 },
    { id: "createdAt", label: "Created At", minWidth: 180 },
    { id: "updatedAt", label: "Updated At", minWidth: 180 }
];


const VisitorsTable = () => {
    const location = useLocation();
    const prefilterVisitorId = location.state?.visitorId || '';

    const searchableFields = columns.filter(c => c.searchable).map(c => c.id as keyof VisitorData);

    const defaultSearchState = searchableFields.reduce((acc, field) => {
        acc[field] = field === "visitorId" ? prefilterVisitorId : "";
        return acc;
    }, {} as Record<string, string>);

    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [visitorData, setVisitorData] = useState<VisitorData[]>([]);
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState(false);
    const [tempSearch, setTempSearch] = useState(defaultSearchState);
    const [searchQuery, setSearchQuery] = useState(defaultSearchState);
    const [selectedMonth, setSelectedMonth] = useState<number | null>(new Date().getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState<number | null>(new Date().getFullYear());
    const [multiMonthVisitors, setMultiMonthVisitors] = useState<Set<string>>(new Set());

    const [openModal, setOpenModal] = useState(false);
    const [selectedVisitorData, setSelectedVisitorData] = useState<VisitorData[]>([]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setSearchQuery(tempSearch);
        }, 1000);
        return () => clearTimeout(timer);
    }, [tempSearch]);

    const [fullVisitorMap, setFullVisitorMap] = useState<Map<string, VisitorData[]>>(new Map());

    useEffect(() => {
        fetchVisitorData();
    }, [searchQuery, page, rowsPerPage, selectedMonth, selectedYear]);

    // Function to check if a visitor has visited across multiple months
    const checkMultiMonthVisitors = async () => {
        try {
            // Fetch all visitor data without month/year filter to check for multi-month visitors
            const allVisitorsResponse = await apiCall.get("v2/visitors/getvisitor", {
                params: {
                    page: 0,
                    limit: 10000, // Large limit to get comprehensive data
                    ...searchQuery
                }
            });

            const allVisitors = allVisitorsResponse.data || [];
            
            // Group visitors by visitorId and check their visit months
            const visitorMonthMap = new Map<string, Set<string>>();
            
            allVisitors.forEach((visitor: VisitorData) => {
                if (visitor.createdAt) {
                    const visitDate = new Date(visitor.createdAt);
                    const monthYear = `${visitDate.getFullYear()}-${visitDate.getMonth() + 1}`;
                    
                    if (!visitorMonthMap.has(visitor.visitorId)) {
                        visitorMonthMap.set(visitor.visitorId, new Set());
                    }
                    visitorMonthMap.get(visitor.visitorId)!.add(monthYear);
                }
            });

            // Find visitors who visited in multiple months
            const multiMonthVisitorIds = new Set<string>();
            visitorMonthMap.forEach((months, visitorId) => {
                if (months.size > 1) {
                    multiMonthVisitorIds.add(visitorId);
                }
            });

            setMultiMonthVisitors(multiMonthVisitorIds);
        } catch (error) {
            console.error("Error checking multi-month visitors:", error);
        }
    };

    useEffect(() => {
        checkMultiMonthVisitors();
    }, [searchQuery]); // Re-check when search query changes

    const fetchVisitorData = async () => {
        setLoading(true);
        try {
            // Step 1: Fetch full data only to get total unique visitor count
            const params: any = {
                page: 0,
                limit: 100000,  // large number to get all visits (may not be efficient for very big data)
                ...searchQuery
            };

            // Only add month and year to params if they are not null
            if (selectedMonth !== null && selectedYear !== null) {
                params.month = selectedMonth;
                params.year = selectedYear;
            }

            const fullResponse = await apiCall.get("v2/visitors/getvisitor", {
                params
            });
            const fullData = fullResponse.data || [];

            // Group by visitorId to get unique visitors count
            const visitorIds = new Set(fullData.map((item: { visitorId: any; }) => item.visitorId));
            const totalUniqueVisitors = visitorIds.size;

            setTotalRecords(totalUniqueVisitors);

            // Step 2: Fetch current page of unique visitors (simulate pagination by unique visitors)
            // For that, you have to slice unique visitorIds manually and get their first visit or so.

            const groupedVisitorMap = new Map<string, VisitorData[]>();
            for (const item of fullData) {
                if (!groupedVisitorMap.has(item.visitorId)) {
                    groupedVisitorMap.set(item.visitorId, []);
                }
                groupedVisitorMap.get(item.visitorId)!.push(item);
            }
            const uniqueVisitors = Array.from(groupedVisitorMap.values()).map(group => group[0]);

            // paginate uniqueVisitors manually:
            const paginatedVisitors = uniqueVisitors.slice(page * rowsPerPage, (page + 1) * rowsPerPage);

            setVisitorData(paginatedVisitors);
            setFullVisitorMap(groupedVisitorMap);

        } catch (error) {
            console.error("Error fetching visitor data:", error);
        } finally {
            setLoading(false);
        }
    };
    function formatISTDate(dateString: string): string {
        if (!dateString) return "N/A";
        const options: Intl.DateTimeFormatOptions = {
            timeZone: 'Asia/Kolkata',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
        };
        return new Date(dateString).toLocaleString('en-IN', options);
    }

    function formatDuration(seconds: number): string {
        if (!seconds || seconds < 0) return "N/A";

        const days = Math.floor(seconds / (3600 * 24));
        const hours = Math.floor((seconds % (3600 * 24)) / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;

        const parts = [];
        if (days) parts.push(`${days}d`);
        if (hours) parts.push(`${hours}h`);
        if (minutes) parts.push(`${minutes}m`);
        if (secs || parts.length === 0) parts.push(`${secs}s`);

        return parts.join(" ");
    }

    const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>, field: string) => {
        const value = event.target.value;
        setTempSearch(prev => ({ ...prev, [field]: value }));
        setPage(0);
    };
    const { theme } = useTheme();

    const handleMonthChange = (month: number | null, year: number | null) => {
        setSelectedMonth(month);
        setSelectedYear(year);
        setPage(0);
    };

    return (
        <>
            <div className="mb-4">
                <MonthFilter 
                    onMonthChange={handleMonthChange}
                    className="flex-1"
                />
                
                {/* Legend for multi-month visitors */}
                {multiMonthVisitors.size > 0 && (
                    <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg">
                        <div className="flex items-center gap-2 text-sm">
                            <span
                                style={{
                                    backgroundColor: theme === "dark" ? '#22c55e' : '#16a34a',
                                    color: 'white',
                                    padding: '2px 6px',
                                    borderRadius: '4px',
                                    fontSize: '10px',
                                    fontWeight: 'bold'
                                }}
                                                         >
                                 Recurring
                             </span>
                                                         <span className="text-gray-700 dark:text-gray-300">
                                 Visitors who have visited across multiple months are highlighted with a green background and "Recurring" badge
                             </span>
                        </div>
                    </div>
                )}
            </div>
            <Paper sx={{
                width: "100%", overflow: "hidden", padding: 2,
                backgroundColor: theme === "dark" ? "#101828" : "#fff",
                color: theme === "dark" ? "#fff" : "#000",
                boxShadow: "none"
            }}>
                {loading ? (
                    <Box sx={{ display: "flex", justifyContent: "center", padding: 4 }}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <>
                        <TablePagination
                            sx={{
                                fontWeight: "bold",
                                color: theme === "dark" ? "#fff" : "#000",
                                backgroundColor: theme === "dark" ? "#101828" : "#fff",
                            }}
                            rowsPerPageOptions={[10, 25, 50]}
                            component="div"
                            count={totalRecords}
                            rowsPerPage={rowsPerPage}
                            page={page}
                            onPageChange={(_event, newPage) => setPage(newPage)}
                            onRowsPerPageChange={(e) => {
                                setRowsPerPage(parseInt(e.target.value, 10));
                                setPage(0);
                            }}
                        />
                        <TableContainer sx={{ maxHeight: 600 }}>
                            <Table stickyHeader sx={{
                                '& td, & th': {
                                    color: theme === "dark" ? "#fff" : "#000",
                                    backgroundColor: theme === "dark" ? "#101828" : "#fff",
                                    borderColor: theme === "dark" ? "#333" : undefined,
                                },
                            }}>
                                <TableHead>
                                    <TableRow>
                                        {columns.map((column) => (
                                            <TableCell key={column.id} sx={{
                                                fontWeight: "bold",
                                                color: theme === "dark" ? "#fff" : "#000",
                                                backgroundColor: theme === "dark" ? "#101828" : "#fff",
                                                minWidth: column.minWidth
                                            }}>
                                                {column.label}
                                                {column.searchable && (
                                                    <TextField
                                                        variant="standard"
                                                        placeholder={column.label}
                                                        value={tempSearch[column.id] || ""}
                                                        onChange={(e: any) => handleSearchChange(e, column.id)}
                                                        fullWidth
                                                        InputProps={{
                                                            sx: {
                                                                color: theme === "dark" ? "#fff" : "#000", // input text color
                                                                '&:before': {
                                                                    borderBottomColor: theme === "dark" ? "#fff" : "#000", // underline color
                                                                },
                                                                '&:after': {
                                                                    borderBottomColor: theme === "dark" ? "#fff" : "#000", // focused underline color
                                                                },
                                                            },
                                                        }}
                                                        InputLabelProps={{
                                                            sx: {
                                                                color: theme === "dark" ? "#fff" : "#000", // label color
                                                            },
                                                        }}
                                                    />
                                                )}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {visitorData.length > 0 ? (
                                        visitorData.map((row, index) => {
                                            const isMultiMonthVisitor = multiMonthVisitors.has(row.visitorId);
                                            
                                            return (
                                                <TableRow 
                                                    hover 
                                                    key={index} 
                                                    onClick={() => {
                                                        const visitorId = row.visitorId;
                                                        const fullData = fullVisitorMap.get(visitorId) || [];
                                                        setSelectedVisitorData(fullData);
                                                        setOpenModal(true);
                                                    }} 
                                                    style={{ cursor: "pointer" }}
                                                    sx={{
                                                        backgroundColor: isMultiMonthVisitor 
                                                            ? theme === "dark" 
                                                                ? 'rgba(34, 197, 94, 0.1)' // Green tint for dark theme
                                                                : 'rgba(34, 197, 94, 0.05)' // Light green tint for light theme
                                                            : 'transparent',
                                                        '&:hover': {
                                                            backgroundColor: isMultiMonthVisitor 
                                                                ? theme === "dark" 
                                                                    ? 'rgba(34, 197, 94, 0.15)' // Slightly darker green on hover
                                                                    : 'rgba(34, 197, 94, 0.1)' // Slightly darker green on hover
                                                                : undefined
                                                        }
                                                    }}
                                                >

                                                {columns.map((column) => {
                                                    if (column.id === "srNo") {
                                                        return (
                                                            <TableCell key={column.id} sx={{
                                                                fontWeight: "bold",
                                                                color: theme === "dark" ? "#fff" : "#000",
                                                                backgroundColor: theme === "dark" ? "#101828" : "#fff",
                                                                minWidth: column.minWidth
                                                            }}>
                                                                {index + 1 + page * rowsPerPage}.
                                                            </TableCell>
                                                        );
                                                    } else if (column.id === "createdAt") {
                                                        return (
                                                            <TableCell key={column.id} sx={{
                                                                fontWeight: "bold",
                                                                color: theme === "dark" ? "#fff" : "#000",
                                                                backgroundColor: theme === "dark" ? "#101828" : "#fff",
                                                                minWidth: column.minWidth
                                                            }}>
                                                                {row.createdAt ? (
                                                                    <Tooltip title={format(parseISO(row.createdAt), 'dd-MM-yyyy, hh:mm a')} arrow>
                                                                        <span>
                                                                            {formatDistanceToNow(parseISO(row.createdAt), { addSuffix: true })}
                                                                        </span>
                                                                    </Tooltip>
                                                                ) : "N/A"}
                                                            </TableCell>
                                                        );
                                                    } else {
                                                        return (
                                                            <TableCell key={column.id} sx={{
                                                                color: theme === "dark" ? "#fff" : "#000",
                                                                backgroundColor: theme === "dark" ? "#101828" : "#fff",
                                                                minWidth: column.minWidth
                                                            }}>
                                                                <>
                                                                    {column.id === "visitorId" ? (
                                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                                            <span>{String(row[column.id as keyof VisitorData] || "N/A")}</span>
                                                                            {isMultiMonthVisitor && (
                                                                                <span
                                                                                    style={{
                                                                                        backgroundColor: theme === "dark" ? '#22c55e' : '#16a34a',
                                                                                        color: 'white',
                                                                                        padding: '2px 6px',
                                                                                        borderRadius: '4px',
                                                                                        fontSize: '10px',
                                                                                        fontWeight: 'bold',
                                                                                        display: 'inline-block'
                                                                                    }}
                                                                                    title="This visitor has visited across multiple months"
                                                                                >
                                                                                    Recurring
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                    ) : (
                                                                        column.id === "deviceInfo"
                                                                            ? row.deviceInfo
                                                                                ? `${row.deviceInfo.deviceType || "N/A"}, ${row.deviceInfo.os || "N/A"}, ${row.deviceInfo.browser || "N/A"} (${row.deviceInfo.screenWidth || "?"}x${row.deviceInfo.screenHeight || "?"})`
                                                                                : "N/A"
                                                                            : ["createdAt", "updatedAt", "firstSeen", "lastSeen"].includes(column.id)
                                                                                ? formatISTDate(row[column.id as keyof VisitorData] as string)
                                                                                : column.id === "sessionDuration"
                                                                                    ? formatDuration(row?.sessionDuration as number)
                                                                                    : row[column.id as keyof VisitorData] || "N/A"
                                                                    )}
                                                                </>
                                                            </TableCell>
                                                        );
                                                    }
                                                })}
                                            </TableRow>
                                        );
                                    })
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={columns.length} align="center" sx={{
                                                fontWeight: "bold",
                                                color: theme === "dark" ? "#fff" : "#000",
                                                backgroundColor: theme === "dark" ? "#101828" : "#fff",
                                            }}>
                                                {selectedMonth && selectedYear 
                                                    ? `No visitor data found for ${new Date(selectedYear, selectedMonth - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`
                                                    : 'No visitor data found'
                                                }
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                        <TablePagination
                            rowsPerPageOptions={[10, 25, 50]}
                            component="div"
                            count={totalRecords}
                            rowsPerPage={rowsPerPage}
                            page={page}
                            onPageChange={(_event, newPage) => setPage(newPage)}
                            onRowsPerPageChange={(e) => {
                                setRowsPerPage(parseInt(e.target.value, 10));
                                setPage(0);
                            }}
                            sx={{
                                fontWeight: "bold",
                                color: theme === "dark" ? "#fff" : "#000",
                                backgroundColor: theme === "dark" ? "#101828" : "#fff",
                            }}
                        />
                    </>
                )}
            </Paper>

            <Dialog
                open={openModal}
                onClose={() => setOpenModal(false)}
                fullWidth
                maxWidth="xl"
                sx={{
                    zIndex: 100000,
                    '& .MuiDialog-paper': {
                        backgroundColor: theme === "dark" ? "#101828" : "#fff",
                        color: theme === "dark" ? "#fff" : "#000"
                    }
                }}
            ><DialogTitle
                sx={{
                    backgroundColor: theme === "dark" ? "#1A1A1A" : "#f5f5f5",
                    color: theme === "dark" ? "#fff" : "#000",
                    fontWeight: "bold",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingRight: 2
                }}
            >
                    All Visits for Visitor ID: {selectedVisitorData[0]?.visitorId}
                    <IconButton
                        onClick={() => setOpenModal(false)}
                        sx={{
                            color: theme === "dark" ? "#fff" : "#000"
                        }}
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>


                <DialogContent
                    sx={{
                        backgroundColor: theme === "dark" ? "#101828" : "#fff",
                        color: theme === "dark" ? "#fff" : "#000",
                    }}
                >
                    <Table size="small" sx={{
                        '& td, & th': {
                            borderColor: theme === "dark" ? "#333" : "#ddd",
                            color: theme === "dark" ? "#fff" : "#000",
                            backgroundColor: theme === "dark" ? "#101828" : "#fff"
                        }
                    }}>
                        <TableHead>
                            <TableRow>
                                {columns.map(col => (
                                    <TableCell key={col.id} sx={{ fontWeight: "bold" }}>
                                        {col.label}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {selectedVisitorData.map((visit, idx) => (
                                <TableRow key={idx}>
                                    {columns.map(col => (
                                        <TableCell key={col.id}>
                                            {col.id === "srNo"
                                                ? idx + 1
                                                : <>
                                                    {
                                                        col.id === "deviceInfo"
                                                            ? visit.deviceInfo
                                                                ? `${visit.deviceInfo.deviceType || "N/A"}, ${visit.deviceInfo.os || "N/A"}, ${visit.deviceInfo.browser || "N/A"} (${visit.deviceInfo.screenWidth || "?"}x${visit.deviceInfo.screenHeight || "?"})`
                                                                : "N/A"
                                                            : ["createdAt", "updatedAt", "firstSeen", "lastSeen"].includes(col.id)
                                                                ? formatISTDate(visit[col.id as keyof VisitorData] as string)
                                                                : col.id === "sessionDuration"
                                                                    ? formatDuration(visit?.sessionDuration as number)
                                                                    : visit[col.id as keyof VisitorData] || "N/A"
                                                    }
                                                </>
                                            }
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default VisitorsTable;
