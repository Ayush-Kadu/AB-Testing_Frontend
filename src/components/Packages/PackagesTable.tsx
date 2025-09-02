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
    CircularProgress,
    IconButton,
    Menu,
    MenuItem,
    Box,
    Button
} from "@mui/material";
import { MoreVert } from "@mui/icons-material";
import apiCall from "../../utils/apiInterceptor";
import toast, { Toaster } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";

interface PricingPlan {
    _id: string;
    name: string;
    price: number;
    billingCycle: string;
    noOfVisitors: number;
    noOfCampaign: number;
    category: string;
    features: string[];
    isPopular: boolean;
    isDefault: boolean;
    createdAt: string;
    updatedAt: string;
}

const PackagesTable = () => {
    const navigate = useNavigate();
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [pricingData, setPricingData] = useState<PricingPlan[]>([]);
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState<boolean>(false);
    const [anchorEl, setAnchorEl] = useState<{ [key: string]: HTMLElement | null }>({});

    useEffect(() => {
        fetchPricingPlans(page + 1, rowsPerPage);
    }, [page, rowsPerPage]);

    const fetchPricingPlans = async (pageNumber: number, limit: number) => {
        setLoading(true);
        try {
            const response: any = await apiCall.get(`pricing/get-packages`, { params: { page: pageNumber, limit } });
            if (response) {
                setPricingData(response?.monthly);
                setTotalRecords(response.total);
            }
        } catch (error) {
            console.error("Error fetching pricing plans:", error);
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

    const handleMenuOpen = (event: React.MouseEvent<HTMLButtonElement>, id: string) => {
        setAnchorEl((prev) => ({ ...prev, [id]: event.currentTarget }));
    };

    const handleMenuClose = (id: string) => {
        setAnchorEl((prev) => ({ ...prev, [id]: null }));
    };

    const handleEdit = (id: string) => {
        navigate(`/add-package?id=${id}`);
        handleMenuClose(id);
    };

    const handleDelete = async (id: string) => {
        try {
            const isConfirmed = window.confirm("Are you sure you want to delete this package?");
            if (isConfirmed) {
                const response: any = await apiCall.delete(`pricing/delete-package/${id}`);
                if (response.success) {
                    toast.success("Package Deleted successfully.");
                }
                await fetchPricingPlans(page, rowsPerPage);
            }
            handleMenuClose(id);
        } catch (error) {
            console.error("Error deleting package:", error);
            toast.error("Failed to delete package.");
        }
    };

    const handleMakeDefault = async (id: string) => {
        try {
            const response: any = await apiCall.post(`pricing/package/primary/${id}`);
            if (response.success) {
                toast.success("Package set as default successfully.");
                await fetchPricingPlans(page, rowsPerPage);
            } else {
                toast.error("Failed to set package as default.");
            }
        } catch (error) {
            console.error("Error setting package as default:", error);
            toast.error("Error setting default package.");
        }
        handleMenuClose(id);
    };

    const handleAddPackage = () => {
        navigate("/add-package");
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
        <>
            <Toaster position="top-right" reverseOrder={false} />
            <Paper sx={{
                width: "100%",
                overflow: "hidden",
                padding: 2,
                backgroundColor: themeStyles.bg,
                color: themeStyles.color,
                boxShadow: "none",
            }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
                    <h2>Campaigns</h2>
                    <Button
                        onClick={handleAddPackage}
                        sx={{
                            backgroundColor: "#5856d6",
                            "&:hover": { backgroundColor: "#4844b3" },
                        }}
                        variant="contained"
                        color="primary"
                    >
                        Add Package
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
                            onPageChange={handleChangePage}
                            onRowsPerPageChange={handleChangeRowsPerPage}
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
                            }} />
                        <TableContainer sx={{
                            maxHeight: 440,
                            backgroundColor: themeStyles.bg,
                            color: themeStyles.color,
                        }}>
                            <Table stickyHeader aria-label="pricing table" sx={{
                                '& td, & th': {
                                    color: themeStyles.color,
                                    backgroundColor: themeStyles.bg,
                                    borderColor: themeStyles.border,
                                },
                            }}>
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ fontWeight: "bold" }}>Sr Num.</TableCell>
                                        <TableCell sx={{ fontWeight: "bold" }}>Name</TableCell>
                                        <TableCell sx={{ fontWeight: "bold" }}>Price</TableCell>
                                        <TableCell sx={{ fontWeight: "bold" }}>Billing Cycle</TableCell>
                                        <TableCell sx={{ fontWeight: "bold" }}>User Limit</TableCell>
                                        <TableCell sx={{ fontWeight: "bold" }}>Category</TableCell>
                                        <TableCell sx={{ fontWeight: "bold" }}>Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {pricingData.map((row, index) => (

                                        <TableRow
                                            hover
                                            role="checkbox"
                                            tabIndex={-1}
                                            key={row._id}
                                            sx={{
                                                backgroundColor: row.isDefault ? "#f0f8ff" : "inherit",
                                                "&:hover": {
                                                    backgroundColor: row.isDefault ? "#e0efff" : "#f5f5f5",
                                                },
                                            }}
                                        >
                                            <TableCell>{index + 1 + page * rowsPerPage}.</TableCell>
                                            <TableCell>{row.name}</TableCell>
                                            <TableCell>$ {row.price.toFixed(2)}</TableCell>
                                            <TableCell>{row.billingCycle}</TableCell>
                                            <TableCell>{row.noOfVisitors}</TableCell>
                                            <TableCell>{Array.isArray(row.category) ? row.category.join(", ") : row.category}</TableCell>
                                            <TableCell>
                                                <IconButton onClick={(event) => handleMenuOpen(event, row._id)} sx={{ color: themeStyles.color }}>
                                                    <MoreVert />
                                                </IconButton>
                                                <Menu
                                                    anchorEl={anchorEl[row._id]}
                                                    open={Boolean(anchorEl[row._id])}
                                                    onClose={() => handleMenuClose(row._id)}
                                                    sx={{
                                                        "& .MuiPaper-root": {
                                                            backgroundColor: themeStyles.bg,
                                                            color: themeStyles.color,
                                                            border: `1px solid ${themeStyles.border}`,
                                                        },
                                                    }}
                                                >
                                                    {!row.isDefault && (
                                                        <MenuItem onClick={() => handleMakeDefault(row._id)}>
                                                            Make Default
                                                        </MenuItem>
                                                    )}
                                                    <MenuItem onClick={() => handleEdit(row._id)}>Edit</MenuItem>
                                                    <MenuItem onClick={() => handleDelete(row._id)}>Delete</MenuItem>
                                                </Menu>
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
                            }} />
                    </>
                )}
            </Paper>
        </>
    );
};

export default PackagesTable;
