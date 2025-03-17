import { useEffect, useState } from "react";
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

interface Column {
    id: "srNum" | "name" | "ipAdd" | "time";
    label: string;
    minWidth?: number;
    align?: "right";
}

const columns: readonly Column[] = [
    { id: "srNum", label: "Sr. Num.", minWidth: 50 },
    { id: "name", label: "User Name", minWidth: 150 },
    { id: "ipAdd", label: "IP Address", minWidth: 150, align: "right" },
    { id: "time", label: "Time", minWidth: 100, align: "right" },
];

interface LoginHistory {
    _id: string;
    userId: {
        firstName: string;
        lastName: string;
    };
    loginTime: string;
    ip: string;
}

const LoginHistoryTable = () => {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [loginData, setLoginData] = useState<LoginHistory[]>([]);
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState<boolean>(false);

    useEffect(() => {
        fetchLoginHistory(page + 1, rowsPerPage);
    }, [page, rowsPerPage]);

    const fetchLoginHistory = async (pageNumber: number, limit: number) => {
        setLoading(true);
        try {
            const queryParams = {
                page: pageNumber,
                limit: limit
            };
            const response: any = await apiCall.get(`auth/login-history`, { params: queryParams })

            if (response.success) {
                setTimeout(() => {
                    setLoginData(response.data);
                    setTotalRecords(response.total);
                }, 1500);
            }
        } catch (error) {
            console.error("Error fetching login history:", error);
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

    return (
        <Paper sx={{ width: "100%", overflow: "hidden", padding: 2 }}>
            {loading ? (
                <div style={{ display: "flex", justifyContent: "center", padding: 20 }}>
                    <CircularProgress />
                </div>
            ) : (
                <>
                    <TableContainer sx={{ maxHeight: 440 }}>
                        <Table stickyHeader aria-label="login history table">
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
                                {loginData.map((row, index) => (
                                    <TableRow hover role="checkbox" tabIndex={-1} key={row._id}>
                                        <TableCell>{index + 1 + page * rowsPerPage}.</TableCell>
                                        <TableCell>
                                            {row.userId.firstName} {row.userId.lastName}
                                        </TableCell>
                                        <TableCell align="right">{row.ip}</TableCell>
                                        <TableCell align="right">
                                            <Tooltip title={format(parseISO(row.loginTime), "dd-MM-yyyy, hh:mm a")} arrow>
                                                <span>{formatDistanceToNow(parseISO(row.loginTime), { addSuffix: true })}</span>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <TablePagination
                        rowsPerPageOptions={[10, 25, 50]}
                        component="div"
                        count={totalRecords}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                    />
                </>
            )}
        </Paper>
    );
};

export default LoginHistoryTable;
