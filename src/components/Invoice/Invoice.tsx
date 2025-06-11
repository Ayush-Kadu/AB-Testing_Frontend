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

const baseURL = import.meta.env.VITE_API_URL

interface Transacton {
    _id: string;
    paymentName: string;
    razorpayOrderId: string;
    amount: number;
    email: string;
    status: string;
    createdAt?: string;
}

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

    const handleDownloadInvoice = async (transactionId: string) => {
        console.log('transactionId: ', transactionId);
        const link = document.createElement("a");
        link.href = `${baseURL}/api/subscription/download-invoice/${transactionId}`;
        link.setAttribute("download", `invoice-${transactionId}.pdf`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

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
                                            <MenuItem value="Failed">Failed</MenuItem>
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
                                            <TableCell>{row.razorpayOrderId || "N/A"}</TableCell>
                                            <TableCell>{row.paymentName || "N/A"}</TableCell>
                                            <TableCell>{row.status || "N/A"}</TableCell>
                                            <TableCell>{row.amount || "N/A"}</TableCell>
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
