import { useEffect, useState } from "react";
import {
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    CircularProgress,
    TablePagination,
    Tooltip,
    Box,
} from "@mui/material";
import { formatDistanceToNow, parseISO, format } from 'date-fns';
import apiCall from "../../utils/apiInterceptor";
import { useNavigate } from "react-router-dom";

interface VisitorInfo {
    city: string;
    state: string;
    country: string;
}

interface UserProfile {
    _id: string;
    userId: string;
    visitorId: string;
    visitorInfo: VisitorInfo;
    createdAt?: string;
    updatedAt?: string;
}


const UserProfileTable = () => {
    const navigate = useNavigate();
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [data, setData] = useState<UserProfile[]>([]);
    const [totalRecords, setTotalRecords] = useState(0)
    const [loading, setLoading] = useState<boolean>(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const response: any = await apiCall.get("userProfile/getAllUserProfile", {
                params: {
                    page: page,
                    limit: rowsPerPage,
                },
            });
            setData(response.data || []);
            setTotalRecords(response.total || 0);
        } catch (error) {
            console.error("Failed to fetch data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [page, rowsPerPage]);


    return (
        <Paper sx={{ padding: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
                <h2>User Profile</h2>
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
                        count={totalRecords}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={(_event, newPage) => setPage(newPage)}
                        onRowsPerPageChange={(e) => setRowsPerPage(parseInt(e.target.value, 10))}
                    />
                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell><strong>Sr Num.</strong></TableCell>
                                    <TableCell><strong>Visitor ID</strong></TableCell>
                                    <TableCell><strong>City</strong></TableCell>
                                    <TableCell><strong>State</strong></TableCell>
                                    <TableCell><strong>Country</strong></TableCell>
                                    <TableCell><strong>Created</strong></TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {data.length > 0 ? (
                                    data.map((row, index) => {

                                        return (
                                            <TableRow key={row._id} hover>
                                                <TableCell>
                                                    {index + 1 + page * rowsPerPage}.
                                                </TableCell>
                                                <TableCell onClick={() => navigate(`/u-profile/${row._id}`)} sx={{ cursor: 'pointer' }}>
                                                    {row.visitorId || "N/A"}
                                                </TableCell>
                                                <TableCell onClick={() => navigate(`/u-profile/${row._id}`)} sx={{ cursor: 'pointer' }}>
                                                    {row.visitorInfo?.city || "N/A"}
                                                </TableCell>
                                                <TableCell onClick={() => navigate(`/u-profile/${row._id}`)} sx={{ cursor: 'pointer' }}>
                                                    {row.visitorInfo?.state || "N/A"}
                                                </TableCell>
                                                <TableCell onClick={() => navigate(`/u-profile/${row._id}`)} sx={{ cursor: 'pointer' }}>
                                                    {row.visitorInfo?.country || "N/A"}
                                                </TableCell>
                                                <TableCell>
                                                    {row.createdAt ? (
                                                        <Tooltip title={format(parseISO(row.createdAt), 'dd-MM-yyyy, hh:mm a')} arrow>
                                                            <span>{formatDistanceToNow(parseISO(row.createdAt), { addSuffix: true })}</span>
                                                        </Tooltip>
                                                    ) : (
                                                        'N/A'
                                                    )}
                                                </TableCell>
                                            </TableRow>

                                        );
                                    })
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={8} align="center">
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
                        count={totalRecords}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={(_event, newPage) => setPage(newPage)}
                        onRowsPerPageChange={(e) => setRowsPerPage(parseInt(e.target.value, 10))}
                    />
                </>
            )}
        </Paper>
    );
};

export default UserProfileTable;
