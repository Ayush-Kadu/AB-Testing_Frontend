import { useEffect, useState } from "react";
import { Button, Box } from "@mui/material";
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

interface Column {
    id: string;
    label: string;
    minWidth?: number;
    align?: "right";
}

const columns: readonly Column[] = [
    { id: "visitorId", label: "Visitor ID", minWidth: 150 },
    { id: "visitId", label: "Visit ID", minWidth: 150 },
    { id: "urlpt_ip", label: "User IP", minWidth: 150 },


    { id: "name", label: "User Name", minWidth: 150 },
    { id: "email", label: "User Email", minWidth: 150 },
    { id: "mobile", label: "User Mob.", minWidth: 150 },

    

    { id: "traffic_source", label: "Traffic Source", minWidth: 150 },
    { id: "first_traffic_source", label: "First Traffic Source", minWidth: 150 },
    { id: "organic_source", label: "Organic Source", minWidth: 150 },
    { id: "organic_source_str", label: "Organic Source Str", minWidth: 150 },
    
    { id: "utm_source", label: "UTM Source", minWidth: 150 },
    { id: "utm_medium", label: "UTM Medium", minWidth: 150 },
    { id: "utm_campaign", label: "UTM Campaign", minWidth: 150 },
    { id: "utm_content", label: "UTM Content", minWidth: 150 },
    { id: "utm_term", label: "UTM Term", minWidth: 150 },

    { id: "first_utm_source", label: "First UTM Source", minWidth: 150 },
    { id: "first_utm_medium", label: "First UTM Medium", minWidth: 150 },
    { id: "first_utm_campaign", label: "First UTM Campaign", minWidth: 150 },
    { id: "first_utm_term", label: "First UTM Term", minWidth: 150 },
    { id: "first_utm_content", label: "First UTM Content", minWidth: 150 },

    { id: "gaclientid", label: "Google Client ID", minWidth: 150 },
    { id: "fbclid", label: "Facebook Click ID", minWidth: 150 },
    { id: "msclkid", label: "Microsoft Click ID", minWidth: 150 },
    { id: "gclid", label: "Google Click ID", minWidth: 150 },
    { id: "_fbc", label: "Facebook Browser Cookie", minWidth: 150 },
    { id: "_fbp", label: "Facebook Browser Pixel", minWidth: 150 },

    { id: "urlpt_ref", label: "Referrer URL", minWidth: 200 },
    { id: "urlpt_ref_domain", label: "Referrer Domain", minWidth: 200 },
    { id: "urlpt_original_ref", label: "Original Referrer", minWidth: 200 },
    { id: "urlpt_url", label: "URL", minWidth: 200 },
    { id: "urlpt_url_base", label: "URL Base", minWidth: 200 },
    { id: "urlpt_landing_page", label: "Landing Page", minWidth: 200 },
    { id: "urlpt_landing_page_base", label: "Landing Page Base", minWidth: 200 },

    { id: "country", label: "Country", minWidth: 150 },
    { id: "state", label: "State", minWidth: 150 },
    { id: "city", label: "City", minWidth: 150 },
    { id: "utm_device", label: "Device Type", minWidth: 150 },
    { id: "utm_devicemodel", label: "Device Model", minWidth: 150 },

    { id: "user_agent", label: "User Agent", minWidth: 250 }
];


interface Visitor {
    _id: string;
    Id: string;
    userIp: string;
    originalRef: string;
    organicSource: string;
    ref: string;
    landingPage: string;
    domain: string;
    urlBase: string;
    trafficSource: string;
    firstTrafficSource: string;
    url: string;
    userAgent: string;
    deviceInfo: {
        deviceType: string;
    };
    createdAt: string;
}

const VisitorsTable = () => {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [visitorData, setVisitorData] = useState<Visitor[]>([]);
    const [loading, setLoading] = useState<boolean>(false);

    const fetchVisitors = async () => {
        setLoading(true);
        try {
            const authToken = localStorage.getItem('authToken')
            const response = await fetch("https://urlptapi.technians.in/api/v2/visitors/getvisitor", {
                method: "GET",
                headers: {
                  "Authorization": `Bearer ${authToken}`,
                  "Content-Type": "application/json"
                }
              });
            if (!response.ok) throw new Error("Failed to fetch visitor data");
            const data = await response.json();
            setVisitorData(data.users);
        } catch (error) {
            console.error("Error fetching visitors:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVisitors();
    }, []);

    return (
        <Paper sx={{ width: "100%", overflow: "hidden", padding: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
                <h2>Visitors</h2>
            </Box>
            {loading ? (
                <div style={{ display: "flex", justifyContent: "center", padding: 20 }}>
                    <CircularProgress />
                </div>
            ) : (
                <>
                    <TablePagination
                        rowsPerPageOptions={[10, 25, 50]}
                        component="div"
                        count={visitorData.length}
                        rowsPerPage={rowsPerPage}
                        page={Math.min(page, Math.ceil(visitorData.length / rowsPerPage) - 1)} // Ensure valid page number
                        onPageChange={(_, newPage) => setPage(newPage)}
                        onRowsPerPageChange={(event) => {
                            setRowsPerPage(parseInt(event.target.value, 10));
                            setPage(0); // Reset to first page when rows per page changes
                        }}
                    />
                    <TableContainer sx={{ maxHeight: 440 }}>
                        <Table stickyHeader aria-label="visitor table">
                            <TableHead>
                                <TableRow>
                                    {columns.map((column) => (
                                        <TableCell
                                            key={column.id}
                                            align={column.align}
                                            style={{ minWidth: column.minWidth, fontWeight: "bold" }}
                                        >
                                            {column.label}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {visitorData.length > 0 ? (
                                    visitorData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row) => (
                                        <TableRow hover role="checkbox" tabIndex={-1} key={row._id}>
                                            {columns.map((column) => {
                                                const value = (row as any)[column.id] ?? "-";
                                                return (
                                                    <TableCell key={column.id} align={column.align}>
                                                        {column.id === "createdAt" ? (
                                                            <Tooltip title={format(parseISO(row.createdAt), "dd-MM-yyyy, hh:mm a")} arrow>
                                                                <span>{formatDistanceToNow(parseISO(row.createdAt), { addSuffix: true })}</span>
                                                            </Tooltip>
                                                        ) : column.id === "deviceType" ? (
                                                            row.deviceInfo?.deviceType ?? "-"
                                                        ) : (
                                                            value
                                                        )}
                                                    </TableCell>
                                                );
                                            })}
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={columns.length} align="center">
                                            No data available
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>

                        </Table>
                    </TableContainer>
                    <TablePagination
                        rowsPerPageOptions={[10, 25, 50]}
                        component="div"
                        count={visitorData.length}
                        rowsPerPage={rowsPerPage}
                        page={Math.min(page, Math.ceil(visitorData.length / rowsPerPage) - 1)} // Ensure valid page number
                        onPageChange={(_, newPage) => setPage(newPage)}
                        onRowsPerPageChange={(event) => {
                            setRowsPerPage(parseInt(event.target.value, 10));
                            setPage(0); // Reset to first page when rows per page changes
                        }}
                    />
                </>
            )}
        </Paper>
    );
};

export default VisitorsTable;
