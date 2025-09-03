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
    Button,
    Tooltip,
    Box,
    Menu,
    MenuItem,
    IconButton,
} from "@mui/material";
import { formatDistanceToNow, parseISO, format } from 'date-fns';
import apiCall from "../../utils/apiInterceptor";
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { useNavigate } from "react-router-dom";
import { MoreVert, ArrowUpward, ArrowDownward } from "@mui/icons-material";
import toast from "react-hot-toast";


interface VisitorInfo {
    city: string;
    state: string;
    country: string;
}

interface Contact {
    _id: string;
    userId: string;
    visitorId: string;
    creation_source: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    city?: string;
    state?: string;
    country?: string;
    visitorInfo?: VisitorInfo;
    createdAt?: string;
    updatedAt?: string;
}


const ContactTable = () => {
    const navigate = useNavigate();
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [data, setData] = useState<Contact[]>([]);
    const [totalRecords, setTotalRecords] = useState(0)
    const [loading, setLoading] = useState<boolean>(false);
    const [anchorEl, setAnchorEl] = useState<{ [key: string]: HTMLElement | null }>({});
    
    // Sorting state
    const [sortField, setSortField] = useState<string>('createdAt');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

    const fetchData = async () => {
        setLoading(true);
        try {
            const response: any = await apiCall.get("conversion/get-all-contact", {
                params: {
                    page: page,
                    limit: rowsPerPage,
                },
            });
            const fetchedData = response.data || [];
            setData(fetchedData);
            setTotalRecords(response.total || 0);
        } catch (error) {
            console.error("Failed to fetch data:", error);
        } finally {
            setLoading(false);
        }
    };

    // Sorting function
    const handleSort = (field: string) => {
        if (sortField === field) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortDirection('asc');
        }
        // Reset to first page when sorting changes
        setPage(0);
    };

    // Sort data based on current sort field and direction
    const getSortedData = () => {
        if (!data.length) return [];
        
        return [...data].sort((a, b) => {
            let aValue: any = a[sortField as keyof Contact];
            let bValue: any = b[sortField as keyof Contact];
            
            // Handle date sorting
            if (sortField === 'createdAt') {
                aValue = aValue ? new Date(aValue).getTime() : 0;
                bValue = bValue ? new Date(bValue).getTime() : 0;
            }
            
            // Handle string sorting
            if (typeof aValue === 'string') {
                aValue = aValue.toLowerCase();
                bValue = bValue.toLowerCase();
            }
            
            // Handle null/undefined values
            if (!aValue && !bValue) return 0;
            if (!aValue) return 1;
            if (!bValue) return -1;
            
            if (sortDirection === 'asc') {
                return aValue > bValue ? 1 : -1;
            } else {
                return aValue < bValue ? 1 : -1;
            }
        });
    };

    useEffect(() => {
        fetchData();
    }, [page, rowsPerPage]);


    const handleMenuOpen = (event: React.MouseEvent<HTMLButtonElement>, id: string) => {
        setAnchorEl((prev) => ({ ...prev, [id]: event.currentTarget }));
    };

    const handleMenuClose = (id: string) => {
        setAnchorEl((prev) => ({ ...prev, [id]: null }));
    };

    const handleAddPackage = () => {
        navigate("/add-contact");
    };

    const handleEdit = (id: string) => {
        navigate(`/add-contact?id=${id}`);
        handleMenuClose(id);
    };

    const handleDelete = async (id: string) => {
        try {
            const isConfirmed = window.confirm("Are you sure you want to delete this contact?");
            if (isConfirmed) {
                const response: any = await apiCall.delete(`/conversion/contact/${id}`);
                if (response.success) {
                    toast.success("Contact Deleted successfully.");
                    fetchData();
                }
            }
            handleMenuClose(id);
        } catch (error) {
            console.error("Error deleting contact:", error);
            toast.error("Failed to delete contact.");
        }
    };

    return (
        <Paper sx={{ padding: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
                <h2>Contacts</h2>
                <Button
                    onClick={handleAddPackage}
                    sx={{
                        backgroundColor: "#5856d6",
                        "&:hover": { backgroundColor: "#4844b3" },
                    }}
                    variant="contained"
                    color="primary"
                >
                    Add Contact
                </Button>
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
                                    <TableCell><strong>Firstname</strong></TableCell>
                                    <TableCell><strong>Lastname</strong></TableCell>
                                    <TableCell><strong>Email</strong></TableCell>
                                    <TableCell><strong>Phone</strong></TableCell>
                                    <TableCell><strong>Visitor ID</strong></TableCell>
                                    <TableCell><strong>Creation Source</strong></TableCell>
                                    <TableCell><strong>City</strong></TableCell>
                                    <TableCell><strong>State</strong></TableCell>
                                    <TableCell><strong>Country</strong></TableCell>
                                    <TableCell 
                                        sx={{ 
                                            cursor: 'pointer',
                                            userSelect: 'none',
                                            '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
                                            transition: 'all 0.2s ease',
                                            borderBottom: sortField === 'createdAt' ? '2px solid #1976d2' : '1px solid rgba(224, 224, 224, 1)'
                                        }}
                                        onClick={() => handleSort('createdAt')}
                                    >
                                        <Tooltip title={`Click to sort by creation date (currently ${sortDirection === 'asc' ? 'ascending' : 'descending'})`} arrow>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <strong>Created</strong>
                                                {sortField === 'createdAt' && (
                                                    sortDirection === 'asc' ? 
                                                        <ArrowUpward fontSize="small" color="primary" /> : 
                                                        <ArrowDownward fontSize="small" color="primary" />
                                                )}
                                            </Box>
                                        </Tooltip>
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Actions</TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody >
                                {getSortedData().length > 0 ? (
                                    getSortedData().map((row, index) => {
                                        const phoneNumberRaw = row.phone || '';
                                        const phoneNumber = parsePhoneNumberFromString(phoneNumberRaw, 'IN');

                                        return (
                                            <TableRow key={row._id} hover>
                                                <TableCell>
                                                    {index + 1 + page * rowsPerPage}.
                                                </TableCell>
                                                <TableCell onClick={() => navigate(`/contact/${row._id}`)} sx={{ cursor: 'pointer' }}>
                                                    {row.firstName || "N/A"}
                                                </TableCell>
                                                <TableCell onClick={() => navigate(`/contact/${row._id}`)} sx={{ cursor: 'pointer' }}>
                                                    {row.lastName || "N/A"}
                                                </TableCell>
                                                <TableCell onClick={() => navigate(`/contact/${row._id}`)} sx={{ cursor: 'pointer' }}>
                                                    {row.email || "N/A"}
                                                </TableCell>
                                                <TableCell onClick={() => navigate(`/contact/${row._id}`)} sx={{ cursor: 'pointer', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 200 }}>
                                                    {phoneNumber ? phoneNumber.formatInternational() : phoneNumberRaw || "N/A"}
                                                </TableCell>
                                                <TableCell onClick={() => navigate(`/contact/${row._id}`)} sx={{ cursor: 'pointer' }}>
                                                    {Array.isArray(row.visitorId) ? row.visitorId.join(', ') : row.visitorId || "N/A"}
                                                </TableCell>
                                                <TableCell onClick={() => navigate(`/contact/${row._id}`)} sx={{ cursor: 'pointer' }}>
                                                    {row.creation_source || "N/A"}
                                                </TableCell>
                                                <TableCell onClick={() => navigate(`/contact/${row._id}`)} sx={{ cursor: 'pointer' }}>
                                                    {row.city || row.visitorInfo?.city || "N/A"}
                                                </TableCell>
                                                <TableCell onClick={() => navigate(`/contact/${row._id}`)} sx={{ cursor: 'pointer' }}>
                                                    {row.state || row.visitorInfo?.state || "N/A"}
                                                </TableCell>
                                                <TableCell onClick={() => navigate(`/contact/${row._id}`)} sx={{ cursor: 'pointer' }}>
                                                    {row.country || row.visitorInfo?.country || "N/A"}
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
                                                <TableCell>
                                                    <IconButton
                                                        onClick={(event) => {
                                                            event.stopPropagation();
                                                            handleMenuOpen(event, row._id);
                                                        }}
                                                    >
                                                        <MoreVert />
                                                    </IconButton>
                                                    <Menu
                                                        anchorEl={anchorEl[row._id]}
                                                        open={Boolean(anchorEl[row._id])}
                                                        onClose={() => handleMenuClose(row._id)}
                                                    >
                                                        <MenuItem onClick={() => handleEdit(row._id)}>Edit</MenuItem>
                                                        <MenuItem onClick={() => handleDelete(row._id)}>Delete</MenuItem>
                                                    </Menu>
                                                </TableCell>
                                            </TableRow>

                                        );
                                    })
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={12} align="center">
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

export default ContactTable;
