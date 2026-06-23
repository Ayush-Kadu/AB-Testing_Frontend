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
// 1. Import your custom theme context hook
import { useTheme } from "../../context/ThemeContext";

interface Conversion {
    _id: string;
    visitorId: string;
    visitId: number;
    product_name: string;
    conversion_value?: number;
    currency: string; // Changed type to string to properly match formatting requirements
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
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState<boolean>(false);
    const [filters, setFilters] = useState({ visitorId: "", visitId: "", product_name: "" });
    const [debouncedFilters, setDebouncedFilters] = useState(filters);
    const location = useLocation();
    const prefilterVisitorId = location.state?.visitorId || '';
    const [searchVisitorId] = useState(prefilterVisitorId);
    
    // Sorting state
    const [sortField, setSortField] = useState<string>('createdAt');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

    // 2. Consume Theme Hook and establish theme styles mapping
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
        setPage(0);
    };

    // Sort data based on current sort field and direction
    const getSortedData = () => {
        if (!data.length) return [];
        
        return [...data].sort((a, b) => {
            let aValue: any = a[sortField as keyof Conversion];
            let bValue: any = b[sortField as keyof Conversion];
            
            if (sortField === 'createdAt') {
                aValue = aValue ? new Date(aValue).getTime() : 0;
                bValue = bValue ? new Date(bValue).getTime() : 0;
            }
            
            if (typeof aValue === 'string') {
                aValue = aValue.toLowerCase();
                bValue = bValue.toLowerCase();
            }
            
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
        // 3. Apply custom layout properties to the layout wrapper tree components
        <Paper 
            sx={{ 
                width: "100%",
                overflow: "hidden",
                padding: 2,
                backgroundColor: themeStyles.bg,
                color: themeStyles.color,
                boxShadow: "none",
            }}
        >
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
                <h2 style={{ color: themeStyles.color }}>Conversions</h2>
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
                    <TableContainer
                        sx={{
                            maxHeight: 440,
                            backgroundColor: themeStyles.bg,
                            color: themeStyles.color,
                        }}
                    >
                        <Table
                            stickyHeader
                            aria-label="conversions table"
                            sx={{
                                '& td, & th': {
                                    color: themeStyles.color,
                                    backgroundColor: themeStyles.bg,
                                    borderColor: themeStyles.border,
                                },
                            }}
                        >
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: "bold" }}>Sr Num.</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>
                                        Visitor ID
                                        <TextField
                                            variant="standard"
                                            placeholder="Visitor ID"
                                            value={filters.visitorId}
                                            onChange={(e) => handleFilterChange("visitorId", e.target.value)}
                                            fullWidth
                                            InputProps={{
                                                sx: {
                                                    color: themeStyles.color,
                                                    backgroundColor: themeStyles.bg,
                                                    '&:before': { borderBottomColor: themeStyles.inputBorder },
                                                    '&:hover:not(.Mui-disabled):before': { borderBottomColor: themeStyles.inputBorder },
                                                    '&:after': { borderBottomColor: themeStyles.inputBorder },
                                                },
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>
                                        Visit ID
                                        <TextField
                                            variant="standard"
                                            placeholder="Visit ID"
                                            value={filters.visitId}
                                            onChange={(e) => handleFilterChange("visitId", e.target.value)}
                                            fullWidth
                                            InputProps={{
                                                sx: {
                                                    color: themeStyles.color,
                                                    backgroundColor: themeStyles.bg,
                                                    '&:before': { borderBottomColor: themeStyles.inputBorder },
                                                    '&:hover:not(.Mui-disabled):before': { borderBottomColor: themeStyles.inputBorder },
                                                    '&:after': { borderBottomColor: themeStyles.inputBorder },
                                                },
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>
                                        Product Name
                                        <TextField
                                            variant="standard"
                                            placeholder="Product Name"
                                            value={filters.product_name}
                                            onChange={(e) => handleFilterChange("product_name", e.target.value)}
                                            fullWidth
                                            InputProps={{
                                                sx: {
                                                    color: themeStyles.color,
                                                    backgroundColor: themeStyles.bg,
                                                    '&:before': { borderBottomColor: themeStyles.inputBorder },
                                                    '&:hover:not(.Mui-disabled):before': { borderBottomColor: themeStyles.inputBorder },
                                                    '&:after': { borderBottomColor: themeStyles.inputBorder },
                                                },
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Conversion Key</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Conversion Value</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Currency Layout</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Conversion Date</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Label</TableCell>
                                    <TableCell 
                                        sx={{ 
                                            cursor: 'pointer',
                                            userSelect: 'none',
                                            '&:hover': { backgroundColor: themeStyles.hoverBg },
                                            transition: 'all 0.2s ease',
                                            fontWeight: "bold",
                                            borderBottom: sortField === 'createdAt' ? '2px solid #1976d2' : '1px solid rgba(224, 224, 224, 1)'
                                        }}
                                        onClick={() => handleSort('createdAt')}
                                    >
                                        <Tooltip title={`Click to sort by creation date (currently ${sortDirection === 'asc' ? 'ascending' : 'descending'})`} arrow>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                Created At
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
                                        <TableRow key={row._id} hover>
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
                                        <TableCell colSpan={10} align="center">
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
        </Paper>
    );
};

export default ConversionTable;