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
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Tooltip
} from "@mui/material";


import { formatDistanceToNow, parseISO, format } from 'date-fns';
import apiCall from "../../utils/apiInterceptor";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { useTheme } from "../../context/ThemeContext";

// Extend Transacton interface
declare interface Transacton {
    _id: string;
    paymentName: string;
    razorpayOrderId: string;
    amount: number;
    email: string;
    status: string;
    contact?: number;
    createdAt?: string;
    raw_data?: object;
    method?: string;
}

// Update getStatusColor to return background color
const getStatusBgColor = (status: string) => {
    if (status === 'success') return '#4caf50'; // green
    if (status === 'failed') return '#f44336'; // red
    if (status === 'created' || status === 'pending') return '#ff9800'; // yellow
    return '#e0e0e0'; // default grey
};
const getStatusTextColor = (status: string) => {
    if (status === 'created' || status === 'pending') return '#333';
    return '#fff';
};

// Add a formatter for INR currency
const formatINR = (amount: number) => {
    if (typeof amount !== 'number') return 'N/A';
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(amount);
};

// Helper to get payment method icon
const getPaymentMethodIcon = (method: string | undefined) => {
    if (!method) return undefined;
    if (method.toLowerCase() === 'netbanking') return 'https://cdn-icons-png.flaticon.com/512/5949/5949991.png';
    if (method.toLowerCase() === 'card') return 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/989px-Mastercard-logo.svg.png';
    if (method.toLowerCase() === 'upi') return 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/UPI-Logo-vector.svg/2560px-UPI-Logo-vector.svg.png';
    return undefined;
};

const TransactionTable = () => {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [loginData, setLoginData] = useState<Transacton[]>([]);
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState<boolean>(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [selectedRawData, setSelectedRawData] = useState<object | null>(null);

    const defaultSearchState = {
        paymentName: "",
        status: "",
        razorpayOrderId: "",
        amount: "",
        email: "",
        contact: "",
        createdAt: "",
        raw_data: ""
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
            const response: any = await apiCall.get("payment/transactions", {
                params: {
                    page: page,
                    limit: rowsPerPage,
                    paymentName: searchQuery.paymentName,
                    status: searchQuery.status,
                    razorpayOrderId: searchQuery.razorpayOrderId,
                    amount: searchQuery.amount,
                    email: searchQuery.email,
                    contact: searchQuery.contact,
                    createdAt: searchQuery.createdAt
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

    const handleOpenDialog = (data: object) => {
        setSelectedRawData(data);
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setSelectedRawData(null);
        setDialogOpen(false);
    };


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

    return (
        <Paper sx={{
            width: "100%",
            overflow: "hidden",
            padding: 2,
            backgroundColor: themeStyles.bg,
            color: themeStyles.color,
            boxShadow: "none",
        }}>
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
                    }}>
                        <Table stickyHeader aria-label="login history table" sx={{
                            '& td, & th': {
                                color: themeStyles.color,
                                backgroundColor: themeStyles.bg,
                                borderColor: themeStyles.border,
                            },
                        }}>
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: "bold" }}>Sr Num.</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>
                                        Razorpay Order Id
                                        <TextField
                                            variant="standard"
                                            placeholder="Razorpay Order Id"
                                            value={tempSearch.razorpayOrderId}
                                            onChange={(e) => handleSearchChange(e, "razorpayOrderId")}
                                            fullWidth
                                            InputProps={{
                                                sx: {
                                                    color: themeStyles.color,
                                                    backgroundColor: themeStyles.bg,
                                                    '&:before': {
                                                        borderBottomColor: themeStyles.inputBorder,
                                                    },
                                                    '&:hover:not(.Mui-disabled):before': {
                                                        borderBottomColor: themeStyles.inputBorder,
                                                    },
                                                    '&:after': {
                                                        borderBottomColor: themeStyles.inputBorder,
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
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>
                                        Package Name
                                        <TextField
                                            variant="standard"
                                            placeholder="Package Name"
                                            value={tempSearch.paymentName}
                                            onChange={(e) => handleSearchChange(e, "paymentName")}
                                            fullWidth
                                            InputProps={{
                                                sx: {
                                                    color: themeStyles.color,
                                                    backgroundColor: themeStyles.bg,
                                                    '&:before': {
                                                        borderBottomColor: themeStyles.inputBorder,
                                                    },
                                                    '&:hover:not(.Mui-disabled):before': {
                                                        borderBottomColor: themeStyles.inputBorder,
                                                    },
                                                    '&:after': {
                                                        borderBottomColor: themeStyles.inputBorder,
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
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>
                                        Status
                                        <Select
                                            size="small"
                                            fullWidth
                                            value={tempSearch.status !== undefined ? tempSearch.status : ""}
                                            onChange={(e: any) => handleSearchChange(e, "status")}
                                            displayEmpty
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
                                            <MenuItem value="">All</MenuItem>
                                            <MenuItem value="created">Created</MenuItem>
                                            <MenuItem value="failed">Failed</MenuItem>
                                            <MenuItem value="success">Success</MenuItem>
                                        </Select>

                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>
                                        Amount
                                        <TextField
                                            variant="standard"
                                            placeholder="Amount"
                                            value={tempSearch.amount}
                                            onChange={(e: any) => handleSearchChange(e, "amount")}
                                            fullWidth
                                            InputProps={{
                                                sx: {
                                                    color: themeStyles.color,
                                                    backgroundColor: themeStyles.bg,
                                                    '&:before': {
                                                        borderBottomColor: themeStyles.inputBorder,
                                                    },
                                                    '&:hover:not(.Mui-disabled):before': {
                                                        borderBottomColor: themeStyles.inputBorder,
                                                    },
                                                    '&:after': {
                                                        borderBottomColor: themeStyles.inputBorder,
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
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>
                                        Email
                                        <TextField
                                            variant="standard"
                                            placeholder="Email"
                                            value={tempSearch.email}
                                            onChange={(e: any) => handleSearchChange(e, "email")}
                                            fullWidth
                                            InputProps={{
                                                sx: {
                                                    color: themeStyles.color,
                                                    backgroundColor: themeStyles.bg,
                                                    '&:before': {
                                                        borderBottomColor: themeStyles.inputBorder,
                                                    },
                                                    '&:hover:not(.Mui-disabled):before': {
                                                        borderBottomColor: themeStyles.inputBorder,
                                                    },
                                                    '&:after': {
                                                        borderBottomColor: themeStyles.inputBorder,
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
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>
                                        Phone
                                        <TextField
                                            variant="standard"
                                            placeholder="Phone"
                                            value={tempSearch.contact}
                                            onChange={(e: any) => handleSearchChange(e, "contact")}
                                            fullWidth
                                            InputProps={{
                                                sx: {
                                                    color: themeStyles.color,
                                                    backgroundColor: themeStyles.bg,
                                                    '&:before': {
                                                        borderBottomColor: themeStyles.inputBorder,
                                                    },
                                                    '&:hover:not(.Mui-disabled):before': {
                                                        borderBottomColor: themeStyles.inputBorder,
                                                    },
                                                    '&:after': {
                                                        borderBottomColor: themeStyles.inputBorder,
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
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>
                                        Raw Data
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Payment Method</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Billed State</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>
                                        Created At
                                        {/* <TextField
                                            variant="standard"
                                            placeholder="Created At"
                                            value={tempSearch.createdAt}
                                            onChange={(e: any) => handleSearchChange(e, "createdAt")}
                                            fullWidth
                                            InputProps={{
                                                sx: {
                                                    color: themeStyles.color,
                                                    backgroundColor: themeStyles.bg,
                                                    '&:before': {
                                                        borderBottomColor: themeStyles.inputBorder,
                                                    },
                                                    '&:hover:not(.Mui-disabled):before': {
                                                        borderBottomColor: themeStyles.inputBorder,
                                                    },
                                                    '&:after': {
                                                        borderBottomColor: themeStyles.inputBorder,
                                                    },
                                                },
                                            }}
                                            InputLabelProps={{
                                                sx: {
                                                    color: themeStyles.color,
                                                    backgroundColor: themeStyles.bg,
                                                },
                                            }}
                                        /> */}
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {loginData.length > 0 ? (
                                    loginData.map((row, index) => (
                                        <TableRow hover key={row._id}>
                                            <TableCell>{index + 1 + page * rowsPerPage}.</TableCell>
                                            <TableCell>{row.razorpayOrderId || "N/A"}</TableCell>
                                            <TableCell>{row.paymentName || "N/A"}</TableCell>
                                            <TableCell>
                                                <span style={{
                                                    background: getStatusBgColor(row.status),
                                                    color: getStatusTextColor(row.status),
                                                    borderRadius: 8,
                                                    padding: '4px 12px',
                                                    fontWeight: 600,
                                                    display: 'inline-block',
                                                    minWidth: 70,
                                                    textAlign: 'center'
                                                }}>{row.status || "N/A"}</span>
                                            </TableCell>
                                            <TableCell>{typeof row.amount === 'number' ? formatINR(row.amount) : 'N/A'}</TableCell>
                                            <TableCell>{row.email || "N/A"}</TableCell>
                                            <TableCell>{row.contact || "N/A"}</TableCell>
                                            <TableCell
                                                onClick={() => row.raw_data && handleOpenDialog(row.raw_data)}
                                                style={{ cursor: "pointer", ...themeStyles, textDecoration: "underline" }}
                                            >
                                                {row.raw_data ? (
                                                    <Tooltip title="Click to see the full data" arrow>
                                                        <span>
                                                            {JSON.stringify(row.raw_data).length > 40
                                                                ? `${JSON.stringify(row.raw_data).substring(0, 20)}...`
                                                                : JSON.stringify(row.raw_data)}
                                                        </span>
                                                    </Tooltip>
                                                ) : (
                                                    "N/A"
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {(() => {
                                                    const iconUrl = getPaymentMethodIcon(row.method);
                                                    if (typeof iconUrl === 'string') {
                                                        return <img src={iconUrl as string} alt={typeof row.method === 'string' ? row.method : 'method'} style={{ width: 24, height: 24, verticalAlign: 'middle', marginRight: 8 }} />;
                                                    }
                                                    return null;
                                                })()}
                                                {row.method || 'N/A'}
                                            </TableCell>
                                            <TableCell>{(row as any).customer_state || "N/A"}</TableCell>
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

            <Dialog
                open={dialogOpen}
                onClose={handleCloseDialog}
                maxWidth="md"
                fullWidth
                sx={{ zIndex: 100000 }}
            >
                <DialogTitle >Raw Data</DialogTitle>
                <DialogContent dividers>
                    <pre style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", backgroundColor: 'black', color: 'white' }}>
                        {JSON.stringify(selectedRawData, null, 2)}
                    </pre>
                </DialogContent>
                <DialogActions>
                    <Button
                        onClick={handleCloseDialog}
                        sx={{
                            backgroundColor: '#1976d2',
                            color: 'white',
                            '&:hover': {
                                backgroundColor: '#1565c0',
                            },
                        }}
                    >
                        Close
                    </Button>

                </DialogActions>
            </Dialog>

        </Paper>

    );
};

export default TransactionTable;
