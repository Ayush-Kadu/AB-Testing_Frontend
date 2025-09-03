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
    Tooltip,
    TablePagination,
    Button,
    TextField,
    Box
} from "@mui/material";
import { ArrowUpward, ArrowDownward } from "@mui/icons-material";
import { formatDistanceToNow, parseISO, format } from 'date-fns';
import apiCall from "../../utils/apiInterceptor";
import { useLocation, useNavigate } from 'react-router-dom';

interface Conversion {
    _id: string;
    visitorId: string;
    visitId: number;
    product_name: string;
    conversion_value?: number;
    currency: number;
    conversion_key: string;
    conversion_date: string;
    level: string;
    createdAt?: string;
}

const ConversionTable = () => {
    const navigate = useNavigate();
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [data, setData] = useState<Conversion[]>([]);
    const [totalRecords, setTotalRecords] = useState(0)
    const [loading, setLoading] = useState<boolean>(false);
    const [filters, setFilters] = useState({ visitorId: "", visitId: "", product_name: "" });
    const [debouncedFilters, setDebouncedFilters] = useState(filters);
    const location = useLocation();
    const prefilterVisitorId = location.state?.visitorId || '';
    const [searchVisitorId] = useState(prefilterVisitorId);
    
    // Sorting state
    const [sortField, setSortField] = useState<string>('createdAt');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedFilters(filters);
        }, 1000);

        return () => {
            clearTimeout(handler);
        };
    }, [filters]);


    const fetchData = async (updatedFilters = filters) => {
        setLoading(true);
        try {
            const response: any = await apiCall.get("conversion/get-all-conversion", {
                params: {
                    page,
                    limit: rowsPerPage,
                    ...updatedFilters,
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
            let aValue: any = a[sortField as keyof Conversion];
            let bValue: any = b[sortField as keyof Conversion];
            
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
        if (searchVisitorId) {
            const updatedFilters = {
                visitorId: searchVisitorId,
                visitId: "",
                product_name: "",
            };
            setPage(0);
            setFilters(updatedFilters);
            fetchData(updatedFilters);
        }
    }, [searchVisitorId]);

    useEffect(() => {
        if (!searchVisitorId) {
            fetchData(debouncedFilters);
        }
    }, [page, rowsPerPage, debouncedFilters]);


    const handleFilterChange = (field: keyof typeof filters, value: string) => {
        setPage(0);
        setFilters(prev => ({ ...prev, [field]: value }));
    };

    const handleAddPackage = () => {
        navigate("/add-conversion");
    };


    return (
        <Paper sx={{ padding: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
                <h2></h2>
                <Button
                    onClick={handleAddPackage}
                    sx={{
                        backgroundColor: "#5856d6",
                        "&:hover": { backgroundColor: "#4844b3" },
                    }}
                    variant="contained"
                    color="primary"
                >
                    Add Conversion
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
                                    <TableCell><strong>Visitor ID</strong>
                                        <TextField
                                            variant="standard"
                                            placeholder="Visitor ID"
                                            value={filters.visitorId}
                                            onChange={(e) => handleFilterChange("visitorId", e.target.value)}
                                            fullWidth
                                        />
                                    </TableCell>
                                    <TableCell><strong>Visit ID</strong>
                                        <TextField
                                            variant="standard"
                                            placeholder="Visit ID"
                                            value={filters.visitId}
                                            onChange={(e) => handleFilterChange("visitId", e.target.value)}
                                            fullWidth
                                        />
                                    </TableCell>
                                    <TableCell><strong>Product Name</strong>
                                        <TextField
                                            variant="standard"
                                            placeholder="Product Name"
                                            value={filters.product_name}
                                            onChange={(e) => handleFilterChange("product_name", e.target.value)}
                                            fullWidth
                                        />
                                    </TableCell>
                                    <TableCell><strong>Conversion Key</strong></TableCell>
                                    <TableCell><strong>Conversion Value</strong></TableCell>
                                    <TableCell><strong>Currency</strong></TableCell>
                                    <TableCell><strong>Conversion Date</strong></TableCell>
                                    <TableCell><strong>Label</strong></TableCell>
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
                                                <strong>Created At</strong>
                                                {sortField === 'createdAt' && (
                                                    sortDirection === 'asc' ? 
                                                        <ArrowUpward fontSize="small" color="primary" /> : 
                                                        <ArrowDownward fontSize="small" color="primary" />
                                                )}
                                            </Box>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {getSortedData().length > 0 ? (
                                    getSortedData().map((row, index) => (
                                        <TableRow key={row._id}>
                                            <TableCell>{index + 1 + page * rowsPerPage}.</TableCell>
                                            <TableCell>{row.visitorId || "N/A"}</TableCell>
                                            <TableCell>{row.visitId || "N/A"}</TableCell>
                                            <TableCell>{row.product_name || "N/A"}</TableCell>
                                            <TableCell>{row.conversion_key || "N/A"}</TableCell>
                                            <TableCell>{row.conversion_value || "N/A"}</TableCell>
                                            <TableCell>
                                                {typeof row.currency === 'string' && typeof row.conversion_value === 'number' ? (
                                                    new Intl.NumberFormat('en-US', {
                                                        style: 'currency',
                                                        currency: row.currency,
                                                    }).format(row.conversion_value)
                                                ) : (
                                                    'N/A'
                                                )}
                                            </TableCell>
                                            <TableCell>{row.conversion_date || "N/A"}</TableCell>
                                            <TableCell>{row.level || "N/A"}</TableCell>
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
                                        <TableCell colSpan={11} align="center">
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

export default ConversionTable;
