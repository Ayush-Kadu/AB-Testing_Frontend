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
    IconButton,
    Menu,
    Tooltip
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { formatDistanceToNow, parseISO, format } from 'date-fns';
import apiCall from "../../utils/apiInterceptor";

interface User {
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
    const [userData, setuserData] = useState<User[]>([]);
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState<boolean>(false);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [selectedUser, setSelectedUser] = useState<any>(null);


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

    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            setSearchQuery(tempSearch);
        }, 1000);

        return () => clearTimeout(debounceTimer);
    }, [tempSearch]);

    useEffect(() => {
        fetchUser();
    }, [page, rowsPerPage, searchQuery]);

    const fetchUser = async () => {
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

            setuserData(response.data || []);
            setTotalRecords(response.total || 0);
        } catch (error) {
            console.error("Error fetching user data:", error);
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


    const handleMenuOpen = (event: React.MouseEvent<HTMLButtonElement>, user: any) => {
        setAnchorEl(event.currentTarget);
        setSelectedUser(user);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
        setSelectedUser(null);
    };

    const handleToggleActive = async () => {
        if (!selectedUser) return;
        try {
            await apiCall.post(`/auth/active-user`, {
                _id: selectedUser._id,
                isDeleted: !selectedUser.isDeleted
            });
            fetchUser();
        } catch (error) {
            console.error("Error toggling active status:", error);
        }
        handleMenuClose();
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
                        <Table stickyHeader aria-label="user table">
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
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {userData.length > 0 ? (
                                    userData.map((row, index) => (
                                        <TableRow hover key={row._id}>
                                            <TableCell>{index + 1 + page * rowsPerPage}.</TableCell>
                                            <TableCell>{row.firstName} {row.lastName}</TableCell>
                                            <TableCell>{row.email || "N/A"}</TableCell>
                                            <TableCell>{row.role || "N/A"}</TableCell>
                                            <TableCell>
                                                <span
                                                    style={{
                                                        backgroundColor: row.isDeleted ? "#f8d7da" : "#d4edda",
                                                        color: row.isDeleted ? "#721c24" : "#155724",
                                                        padding: "4px 10px",
                                                        borderRadius: "15px",
                                                        fontWeight: "bold",
                                                        fontSize: "0.8rem",
                                                        display: "inline-block",
                                                        minWidth: "70px",
                                                        textAlign: "center",
                                                    }}
                                                >
                                                    {row.isDeleted ? "Inactive" : "Active"}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                {row.createdAt ? (
                                                    <Tooltip title={format(parseISO(row.createdAt), 'dd-MM-yyyy, hh:mm a')} arrow>
                                                        <span>
                                                            {formatDistanceToNow(parseISO(row.createdAt), { addSuffix: true })}
                                                        </span>
                                                    </Tooltip>
                                                ) : (
                                                    'N/A'
                                                )}
                                            </TableCell>
                                            <TableCell align="right">
                                                <IconButton onClick={(event) => handleMenuOpen(event, row)}>
                                                    <MoreVertIcon />
                                                </IconButton>
                                                <Menu
                                                    anchorEl={anchorEl}
                                                    open={Boolean(anchorEl) && selectedUser?._id === row._id}
                                                    onClose={handleMenuClose}
                                                >
                                                    <MenuItem onClick={handleToggleActive}>
                                                        {row.isDeleted ? "Active" : "Inactive"}
                                                    </MenuItem>
                                                </Menu>
                                            </TableCell>
                                        </TableRow>
                                    ))

                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={7} align="center">No user found</TableCell>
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
