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
    Tooltip
} from "@mui/material";
import { formatDistanceToNow, parseISO, format } from "date-fns";
import apiCall from "../../utils/apiInterceptor";
import { useLocation } from 'react-router-dom';
import { ToastContainer } from "react-toastify";
import { toast } from "react-toastify";

interface Column {
    id: keyof VisitorData | "srNo";
    label: string;
    minWidth?: number;
    searchable?: boolean;
}

interface VisitorData {
    visitorId: string;
    visitId: string;
    urlpt_ip: string;
    name: string;
    email: string;
    mobile: string;
    traffic_source: string;
    first_traffic_source: string;
    organic_source: string;
    organic_source_str: string;
    utm_source: string;
    utm_medium: string;
    utm_campaign: string;
    utm_content: string;
    utm_term: string;
    first_utm_source: string;
    first_utm_medium: string;
    first_utm_campaign: string;
    first_utm_content: string;
    first_utm_term: string;
    gaclientid?: string;
    fbclid?: string;
    msclkid?: string;
    gclid?: string;
    _fbc?: string;
    _fbp?: string;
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
    utm_device?: string;
    utm_devicemodel?: string;
    user_agent?: string;
    createdAt?: string;
}

const columns: readonly Column[] = [
    { id: "srNo", label: "Sr No.", minWidth: 50 },
    { id: "visitorId", label: "Visitor ID", minWidth: 150, searchable: true },
    { id: "visitId", label: "Visit ID", minWidth: 150, searchable: true },
    { id: "urlpt_ip", label: "User IP", minWidth: 150, searchable: true },
    // { id: "name", label: "User Name", minWidth: 150, searchable: true },
    // { id: "email", label: "User Email", minWidth: 150, searchable: true },
    // { id: "mobile", label: "User Mob.", minWidth: 150, searchable: true },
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
    { id: "utm_device", label: "Device Type", minWidth: 150, searchable: true },
    { id: "utm_devicemodel", label: "Device Model", minWidth: 150, searchable: true },
    { id: "user_agent", label: "User Agent", minWidth: 250, searchable: true }
];

const VisitorsTable = () => {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [visitorData, setVisitorData] = useState<VisitorData[]>([]);
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState(false);
    const location = useLocation();
    const prefilterVisitorId = location.state?.visitorId || '';
    const [searchVisitorId] = useState(prefilterVisitorId);

    const searchableFields = columns.filter(c => c.searchable).map(c => c.id as keyof VisitorData);

    const defaultSearchState = searchableFields.reduce((acc, field) => {
        acc[field] = "";
        return acc;
    }, {} as Record<string, string>);

    const [searchQuery, setSearchQuery] = useState(defaultSearchState);
    const [tempSearch, setTempSearch] = useState(defaultSearchState);

    // useEffect(() => {
    //     const debounceTimer = setTimeout(() => {
    //         setSearchQuery(tempSearch);
    //     }, 800);
    //     return () => clearTimeout(debounceTimer);
    // }, [tempSearch]);

    useEffect(() => {
        if (searchVisitorId && tempSearch.visitorId !== searchVisitorId) {
            setTempSearch(prev => ({ ...prev, visitorId: searchVisitorId }));
            setSearchQuery(prev => ({ ...prev, visitorId: searchVisitorId }));

        }
        setSearchQuery(tempSearch)
    }, [searchVisitorId, tempSearch]);



    useEffect(() => {
        fetchVisitorData();
    }, [page, rowsPerPage, searchQuery]);

    const fetchVisitorLimit = async () => {
        try {
            const response: any = await apiCall.get("visitors/get-visitor-limit");
            if (response.success == false) {
                toast.error(response.message);
            } else {
                toast.success(response.message);
            }
        } catch (error) {
            console.error("Error fetching visitor limit:", error);
        }
    };

    useEffect(() => {
        fetchVisitorLimit();
    }, []);

    const fetchVisitorData = async () => {
        setLoading(true);
        try {
            const response: any = await apiCall.get("v2/visitors/getvisitor", {
                params: {
                    page,
                    limit: rowsPerPage,
                    ...searchQuery
                }
            });
            setVisitorData(response.data || []);
            setTotalRecords(response.total || 0);
        } catch (error) {
            console.error("Error fetching visitor data:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>, field: string) => {
        const value = event.target.value;
        setTempSearch(prev => ({ ...prev, [field]: value }));
        setPage(0);
    };

    return (
        <>
            <ToastContainer />
            <Paper sx={{ width: "100%", overflow: "hidden", padding: 2 }}>
                {loading ? (
                    <Box sx={{ display: "flex", justifyContent: "center", padding: 4 }}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <>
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
                        />
                        <TableContainer sx={{ maxHeight: 600 }}>
                            <Table stickyHeader>
                                <TableHead>
                                    <TableRow>
                                        {columns.map((column) => (
                                            <TableCell key={column.id} sx={{ fontWeight: "bold", minWidth: column.minWidth }}>
                                                {column.label}
                                                {column.searchable && (
                                                    <TextField
                                                        variant="standard"
                                                        placeholder={`${column.label}`}
                                                        value={tempSearch[column.id] || ""}
                                                        onChange={(e: any) => handleSearchChange(e, column.id)}
                                                        fullWidth
                                                    />
                                                )}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {visitorData.length > 0 ? (
                                        visitorData.map((row, index) => (
                                            <TableRow hover key={index}>
                                                {columns.map((column) => {
                                                    if (column.id === "srNo") {
                                                        return (
                                                            <TableCell key={column.id}>
                                                                {index + 1 + page * rowsPerPage}.
                                                            </TableCell>
                                                        );
                                                    } else if (column.id === "createdAt") {
                                                        return (
                                                            <TableCell key={column.id}>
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
                                                            <TableCell key={column.id}>
                                                                {row[column.id as keyof VisitorData] || "N/A"}
                                                            </TableCell>
                                                        );
                                                    }
                                                })}
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={columns.length} align="center">
                                                No visitor data found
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
                        />
                    </>
                )}
            </Paper>
        </>
    );
};

export default VisitorsTable;
