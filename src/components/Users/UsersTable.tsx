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
} from "@mui/material";
import { formatDistanceToNow, parseISO } from "date-fns";
import apiCall from "../../utils/apiInterceptor";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";

interface Transacton {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    createdAt?: string;
    isDeleted: boolean;
}

const UserTable = () => {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [loginData, setLoginData] = useState<Transacton[]>([]);
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState<boolean>(false);
    console.log("loginData", loginData);


    const defaultSearchState = {
        firstName: "",
        lastName: "",
        email: "",
        role: "",
        createdAt: "",
        isDeleted: "",
    };

    const [searchQuery, setSearchQuery] = useState(defaultSearchState);
    const [tempSearch, setTempSearch] = useState(defaultSearchState);
    const user = useSelector((state: RootState) => state.user.user);
    const [role, setRole] = useState<string | null>(null);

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
            frtchTransaction();
        }
    }, [role, page, rowsPerPage, searchQuery]);

    const frtchTransaction = async () => {
        setLoading(true);
        try {
            const response: any = await apiCall.get("auth/get-all-users", {
                params: {
                    page: page,
                    limit: rowsPerPage,
                    firstName: searchQuery.firstName,
                    email: searchQuery.email,
                    role: searchQuery.role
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
                                    <TableCell sx={{ fontWeight: "bold" }}>
                                        Name
                                        <TextField
                                            variant="standard"
                                            placeholder="Name"
                                            value={tempSearch.firstName}
                                            onChange={(e) => handleSearchChange(e, "firstName")}
                                            fullWidth
                                        />
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>
                                        Email
                                        <TextField
                                            variant="standard"
                                            placeholder="Email"
                                            value={tempSearch.email}
                                            onChange={(e: any) => handleSearchChange(e, "email")}
                                            fullWidth
                                        />
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>
                                        Type
                                        {/* <TextField
                                            variant="standard"
                                            placeholder="Type"
                                            value={tempSearch.role}
                                            onChange={(e: any) => handleSearchChange(e, "ro;e")}
                                            fullWidth
                                        /> */}
                                        <Select
                                            size="small"
                                            fullWidth
                                            value={tempSearch.role !== undefined ? tempSearch.role : ""}
                                            onChange={(e: any) => handleSearchChange(e, "role")}
                                            displayEmpty
                                        >
                                            <MenuItem value="">All</MenuItem>
                                            <MenuItem value="admin">Admin</MenuItem>
                                            <MenuItem value="user">User</MenuItem>
                                        </Select>
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>
                                        Status
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>
                                        Created At
                                        {/* <TextField
                                            variant="standard"
                                            placeholder="Created At"
                                            value={tempSearch.createdAt}
                                            onChange={(e: any) => handleSearchChange(e, "createdAt")}
                                            fullWidth
                                        /> */}
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {loginData.length > 0 ? (
                                    loginData.map((row, index) => (
                                        <TableRow hover key={row._id}>
                                            <TableCell>{index + 1 + page * rowsPerPage}.</TableCell>
                                            <TableCell>{row.firstName} {row.lastName}</TableCell>
                                            <TableCell>{row.email || "N/A"}</TableCell>
                                            <TableCell>{row.role || "N/A"}</TableCell>
                                            <TableCell>{row.isDeleted == false ? 'Active' : 'Inactive'}</TableCell>
                                            <TableCell>
                                                {row.createdAt
                                                    ? formatDistanceToNow(parseISO(row.createdAt || "N/A"), { addSuffix: true })
                                                    : 'N/A'}
                                            </TableCell>
                                        </TableRow>
                                    ))

                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={7} align="center">No transaction found</TableCell>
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

export default UserTable;
