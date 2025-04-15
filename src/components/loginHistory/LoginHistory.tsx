import { useEffect, useState } from "react";
import {
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TablePagination,
    TableRow,
    TextField,
    Select,
    MenuItem,
    CircularProgress,
    Tooltip,
} from "@mui/material";
import { formatDistanceToNow, parseISO, format } from 'date-fns';
import apiCall from "../../utils/apiInterceptor";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";

interface LoginHistory {
    _id: string;
    userId: { firstName: string; lastName: string; email: string };
    authType: string | null;
    method: string;
    loginTime: string;
    ip: string;
    city?: string;
    state?: string;
    country?: string;
}

const LoginHistoryTable = () => {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [loginData, setLoginData] = useState<LoginHistory[]>([]);
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState<boolean>(false);
    // const [searchQuery, setSearchQuery] = useState({
    //     userId: "",
    //     email: "",
    //     ip: "",
    //     authType: "",
    //     method: "",
    //     location: "",
    // });

    const defaultSearchState = {
        userId: "",
        email: "",
        ip: "",
        authType: "",
        method: "",
        location: "",
    };

    const [searchQuery, setSearchQuery] = useState(defaultSearchState);
    const [tempSearch, setTempSearch] = useState(defaultSearchState);
    const user = useSelector((state: RootState) => state.user.user);
    const [role, setRole] = useState<string | null>(null);
    // const [tempSearch, setTempSearch] = useState(searchQuery);

    useEffect(() => {
        if (user?.role) setRole(user.role);
    }, [user]);


    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            setSearchQuery(tempSearch);
        }, 1000);

        return () => clearTimeout(debounceTimer);
    }, [tempSearch]);

    useEffect(() => {
        if (role) {
            fetchLoginHistory();
        }
    }, [role, page, rowsPerPage, searchQuery]);

    const fetchLoginHistory = async () => {
        setLoading(true);
        try {
            const apiEndpoint = role === "admin" ? "auth/login-history" : "auth/login-history-with-id";
            const response: any = await apiCall.get(apiEndpoint, {
                params: {
                    page: page,
                    limit: rowsPerPage,
                    userId: searchQuery.userId,
                    email: searchQuery.email,
                    ip: searchQuery.ip,
                    authType: searchQuery.authType,
                    method: searchQuery.method,
                    city: searchQuery.location
                },
            });

            setLoginData(response.data || []);
            setTotalRecords(response.total || 0);
        } catch (error) {
            console.error("Error fetching login history:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearchChange = (
        event: React.ChangeEvent<HTMLInputElement | { value: unknown }>,
        field: string
    ) => {
        const value = event.target.value as string;
        setTempSearch((prev) => ({ ...prev, [field]: value }));
    };

    return (
        <Paper sx={{ width: "100%", overflow: "hidden", padding: 2 }}>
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
                    <TableContainer sx={{ maxHeight: 440 }}>
                        <Table stickyHeader aria-label="login history table">
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: "bold" }}>Sr Num.</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>User Name</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>
                                        User Email
                                        <TextField
                                            variant="standard"
                                            placeholder="User Email"
                                            value={tempSearch.email}
                                            onChange={(e) => handleSearchChange(e, "email")}
                                            fullWidth
                                        />
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>
                                        Action
                                        <Select
                                            size="small"
                                            fullWidth
                                            value={tempSearch.authType !== undefined ? tempSearch.authType : ""}
                                            onChange={(e: any) => handleSearchChange(e, "authType")}
                                            displayEmpty
                                        >
                                            <MenuItem value="">All</MenuItem>
                                            <MenuItem value="Login">Login</MenuItem>
                                            {/* <MenuItem value="Signup">Signup</MenuItem> */}
                                            <MenuItem value="Logout">Logout</MenuItem>
                                        </Select>
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>
                                        Method
                                        <TextField
                                            variant="standard"
                                            placeholder="Method"
                                            value={tempSearch.method}
                                            onChange={(e: any) => handleSearchChange(e, "method")}
                                            fullWidth
                                        />
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>
                                        IP Address
                                        <TextField
                                            variant="standard"
                                            placeholder="IP Address"
                                            value={tempSearch.ip}
                                            onChange={(e: any) => handleSearchChange(e, "ip")}
                                            fullWidth
                                        />
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>
                                        Location
                                        <TextField
                                            variant="standard"
                                            placeholder="Location"
                                            value={tempSearch.location}
                                            onChange={(e: any) => handleSearchChange(e, "location")}
                                            fullWidth
                                        />
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Created At</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {loginData.length > 0 ? (
                                    loginData.map((row, index) => (
                                        <TableRow hover key={row._id}>
                                            <TableCell>{index + 1 + page * rowsPerPage}.</TableCell>
                                            <TableCell>{row.userId.firstName} {row.userId.lastName}</TableCell>
                                            <TableCell>{row.userId.email}</TableCell>
                                            <TableCell>{row.authType || "N/A"}</TableCell>
                                            <TableCell>{row.method || "N/A"}</TableCell>
                                            <TableCell>{row.ip}</TableCell>
                                            <TableCell>{`${row.city ?? "N/A"}, ${row.state ?? "N/A"}, ${row.country ?? "N/A"}`}</TableCell>

                                            {/* <TableCell>{formatDistanceToNow(parseISO(row.loginTime), { addSuffix: true })}</TableCell> */}
                                            <TableCell>
                                                {row.loginTime ? (
                                                    <Tooltip title={format(parseISO(row.loginTime), 'dd-MM-yyyy, hh:mm a')}>
                                                        <span>
                                                            {formatDistanceToNow(parseISO(row.loginTime), { addSuffix: true })}
                                                        </span>
                                                    </Tooltip>
                                                ) : (
                                                    'N/A'
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={7} align="center">No login history found</TableCell>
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

export default LoginHistoryTable;
