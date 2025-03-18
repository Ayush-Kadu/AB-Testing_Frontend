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
    createdAt: string;
    updatedAt: string;
}

const PackagesTable = () => {
    const navigate = useNavigate()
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
            if (response.data) {
                setPricingData(response.data);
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
            if(response.success){
                console.log('response.success: ', response.success);
                toast.success('Package Deleted successfully.')

            }

            await fetchPricingPlans(page, rowsPerPage)
        }

        handleMenuClose(id);
        } catch (error) {
            console.log('error: ', error);
            
        }
    };


    const handleAddPackage = ()=>{
        navigate('/add-package')
    }

    return (
        <>
            <Toaster
                position="top-right"
                reverseOrder={false}
            />
            <Paper sx={{ width: "100%", overflow: "hidden", padding: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
                <h2>Campaigns</h2>
                <Button 
                    onClick={handleAddPackage}
                    sx={{
                        backgroundColor: "#5856d6",
                        "&:hover": { backgroundColor: "#4844b3" } // Slightly darker on hover
                    }}
                    variant="contained" color="primary">
                    Add Package
                </Button>
            </Box>
                {loading ? (
                    <div style={{ display: "flex", justifyContent: "center", padding: 20 }}>
                        <CircularProgress />
                    </div>
                ) : (
                    <>

                        <TableContainer sx={{ maxHeight: 440 }}>
                            <Table stickyHeader aria-label="pricing table">
                                <TableHead>
                                    <TableRow>
                                        <TableCell>#</TableCell>
                                        <TableCell>Name</TableCell>
                                        <TableCell>Price</TableCell>
                                        <TableCell>Billing Cycle</TableCell>
                                        <TableCell>User Limit</TableCell>
                                        <TableCell>Category</TableCell>
                                        <TableCell>Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {pricingData.map((row, index) => (

                                        <TableRow hover role="checkbox" tabIndex={-1} key={row._id}>
                                            <TableCell>{index + 1 + page * rowsPerPage}.</TableCell>
                                            <TableCell>{row.name}</TableCell>
                                            <TableCell>₹ {row.price.toFixed(2)}</TableCell>
                                            <TableCell>{row.billingCycle}</TableCell>
                                            <TableCell>{row.noOfVisitors}</TableCell>
                                            <TableCell>{row.category}</TableCell>
                                            <TableCell>
                                                <IconButton onClick={(event) => handleMenuOpen(event, row._id)}>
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
                        />
                    </>
                )}
            </Paper>
        </>
    );
};

export default PackagesTable;
