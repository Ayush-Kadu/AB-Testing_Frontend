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
    IconButton,
} from "@mui/material";
import { Download as DownloadIcon } from "@mui/icons-material";


import { formatDistanceToNow, parseISO, format } from 'date-fns';
import apiCall from "../../utils/apiInterceptor";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5006'

// Extend Transacton interface
declare interface Transacton {
  _id: string;
  paymentName: string;
  razorpayOrderId: string;
  invoiceNumber?: string;
  amount: number;
  email: string;
  status: string;
  createdAt?: string;
  method?: string;
}

// Add a helper to get color based on status
const getStatusColor = (status: string) => {
  if (status === 'success') return '#4caf50'; // green
  if (status === 'failed') return '#f44336'; // red
  if (status === 'created' || status === 'pending') return '#ff9800'; // yellow
  return undefined;
};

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

// Helper to get package color
const getPackageColor = (packageName: string) => {
  if (!packageName) return { text: '#666', bg: '#f5f5f5', border: '#e0e0e0' };
  
  const packageLower = packageName.toLowerCase();
  if (packageLower.includes('premium')) return { text: '#1976D2', bg: '#E3F2FD', border: '#1976D2' }; // Premium: blue text, light blue bg, blue border
  if (packageLower.includes('basic')) return { text: '#388E3C', bg: '#E8F5E9', border: '#4CAF50' }; // Basic: green
  if (packageLower.includes('gold')) return { text: '#FF9800', bg: '#FFF3E0', border: '#FF9800' }; // Gold: orange
  if (packageLower.includes('silver')) return { text: '#757575', bg: '#F5F5F5', border: '#9E9E9E' }; // Silver: grey
  if (packageLower.includes('platinum')) return { text: '#757575', bg: '#F0F0F0', border: '#E5E4E2' }; // Platinum
  if (packageLower.includes('diamond')) return { text: '#00B8D4', bg: '#E0F7FA', border: '#B9F2FF' }; // Diamond blue
  
  return { text: '#2196F3', bg: '#E3F2FD', border: '#2196F3' }; // Default blue
};

// Helper to get payment method icon
const getPaymentMethodIcon = (method: string | undefined) => {
  if (!method) return undefined;
  if (method.toLowerCase() === 'netbanking') return 'https://cdn-icons-png.flaticon.com/512/5949/5949991.png';
  if (method.toLowerCase() === 'card') return 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/989px-Mastercard-logo.svg.png';
  if (method.toLowerCase() === 'upi') return 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/UPI-Logo-vector.svg/2560px-UPI-Logo-vector.svg.png';
  return undefined;
};

const InvoiceTable = () => {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [loginData, setLoginData] = useState<Transacton[]>([]);
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState<boolean>(false);

    const defaultSearchState = {
        paymentName: "",
        status: "",
        razorpayOrderId: "",
        amount: "",
        email: "",
        createdAt: "",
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

    const handleDownloadInvoice = (transactionId: string) => {
        window.open(`${baseURL}/api/subscription/download-invoice/${transactionId}`, '_blank');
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
                                        Razorpay Order Id
                                        <TextField
                                            variant="standard"
                                            placeholder="Razorpay Order Id"
                                            value={tempSearch.razorpayOrderId}
                                            onChange={(e) => handleSearchChange(e, "razorpayOrderId")}
                                            fullWidth
                                        />
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>
                                        Invoice No.
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>
                                        Package Name
                                        <TextField
                                            variant="standard"
                                            placeholder="Package Name"
                                            value={tempSearch.paymentName}
                                            onChange={(e) => handleSearchChange(e, "paymentName")}
                                            fullWidth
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
                                        Invoice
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
                                        /> */}
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {loginData.length > 0 ? (
                                    loginData.map((row, index) => (
                                        <TableRow hover key={row._id}>
                                            <TableCell>{index + 1 + page * rowsPerPage}.</TableCell>
                                            <TableCell>
                                                <em style={{ fontStyle: 'italic', color: '#666' }}>
                                                    {row.razorpayOrderId || "N/A"}
                                                </em>
                                            </TableCell>
                                            <TableCell>
                                                <span style={{
                                                    fontFamily: 'monospace',
                                                    fontWeight: 'bold',
                                                    color: '#1695b4',
                                                    fontSize: '0.9em'
                                                }}>
                                                    {row.invoiceNumber || "N/A"}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                {(() => {
                                                    const pkg = getPackageColor(row.paymentName);
                                                    return (
                                                        <span style={{
                                                            fontWeight: 'bold',
                                                            color: pkg.text,
                                                            backgroundColor: pkg.bg,
                                                            border: `1px solid ${pkg.border}`,
                                                            padding: '4px 12px',
                                                            borderRadius: '6px',
                                                            fontSize: '0.95em',
                                                            display: 'inline-block',
                                                            minWidth: 70,
                                                            textAlign: 'center',
                                                        }}>
                                                            {row.paymentName || 'N/A'}
                                                        </span>
                                                    );
                                                })()}
                                            </TableCell>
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
                                            <TableCell>
                                                <span style={{ fontWeight: 'bold', fontSize: '1.1em' }}>
                                                    {typeof row.amount === 'number' ? formatINR(row.amount) : 'N/A'}
                                                </span>
                                            </TableCell>
                                            <TableCell>{row.email || "N/A"}</TableCell>
                                            <TableCell>
                                                <Tooltip title="Download Invoice">
                                                    <IconButton
                                                        onClick={() => handleDownloadInvoice(row._id)}
                                                        disabled={row.status !== "success"} // Only allow download for successful transactions
                                                    >
                                                        <DownloadIcon color={row.status === "success" ? "primary" : "disabled"} />
                                                    </IconButton>
                                                </Tooltip>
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
                    />
                </>
            )}
        </Paper>

    );
};

export default InvoiceTable;
