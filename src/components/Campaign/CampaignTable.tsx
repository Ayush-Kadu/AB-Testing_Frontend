import { useEffect, useState } from "react";
import { Button, Box, IconButton, Menu, MenuItem } from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import { TableCell, Tooltip } from "@mui/material";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import CircularProgress from "@mui/material/CircularProgress";
import { formatDistanceToNow, parseISO, format } from "date-fns";
import apiCall from "../../utils/apiInterceptor";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import Me from "../../services/authServices";

interface Column {
    id: "srNum" | "campaigndesignerName" | "category" | "time" | "subCategory" | "clicks";
    label: string;
    minWidth?: number;
    align?: "right";
}

const columns: readonly Column[] = [
    { id: "campaigndesignerName", label: "Campaign Name", minWidth: 150 },
    { id: "category", label: "Category", minWidth: 200 },
    { id: "subCategory", label: "Sub Category", minWidth: 200 },
    { id: "clicks", label: "Clicks" },
    { id: "time", label: "Time", minWidth: 100, align: "right" },
];

interface Campaign {
    _id: string;
    heading: string;
    campaigndesignerName: string;
    popupContent: string;
    createdAt: string;
    isActive: boolean
}

const CampaignTable = () => {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [campaignData, setCampaignData] = useState<Campaign[]>([]);
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState<boolean>(false);
    const navigate = useNavigate();
    const [anchorEl, setAnchorEl] = useState<{ [key: string]: null | HTMLElement }>({});
    const [campaignLimit, setCampaignLimit] = useState<number>(0);
    const [subscriptionStartDate, setSubscriptionStartDate] = useState<string>("");
    const [totalCampaignRecords, setTotalCampaignRecords] = useState<number>(0);
    const [userRole, setUserRole] = useState<string>("");


    useEffect(() => {
        const fetchUser = async () => {
            try {
                const user: any = await Me();
                let NoOfCompaign = user?.user?.subscription?.packageDetails?.noOfCampaign;
                let startDate = user?.user?.subscription?.createdAt;
                setUserRole(user?.user?.role);

                if (!NoOfCompaign) {
                    const response: any = await apiCall.get("/pricing/get-packages");
                    const freePackage = response?.monthly?.find((pkg: any) => pkg.isDefault === true);
                    if (freePackage) {
                        NoOfCompaign = freePackage.noOfCampaign;
                        startDate = freePackage.createdAt;
                    }
                }

                setCampaignLimit(NoOfCompaign);
                setSubscriptionStartDate(startDate);
            } catch (error) {
                console.error("Error fetching user info or free package:", error);
            }
        };

        fetchUser();
    }, []);


    useEffect(() => {
        if (subscriptionStartDate) {
            fetchCampaignData(page + 1, rowsPerPage);
        }
    }, [subscriptionStartDate, page, rowsPerPage]);


    const fetchCampaignData = async (pageNumber: number, limit: number) => {
        setLoading(true);
        try {
            const response: any = await apiCall.get("campaign/get-campaign", {
                params: { page: pageNumber, limit: limit, subscriptionStartDate: subscriptionStartDate }
            });

            if (response.success) {
                setCampaignData(response.data);
                setTotalRecords(response.totalCampaigns);
                setTotalCampaignRecords(response.campaignSinceSubscription);
            }
        } catch (error) {
            console.error("Error fetching campaign data:", error);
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

    const handleCreateCampaign = () => {
        if (userRole === "user" && totalCampaignRecords === campaignLimit) {
            toast.error(`Campaign limit reached. Maximum allowed: ${campaignLimit}`);
            return;
        }
        navigate("/campaign-details");
    };


    const handleMenuOpen = (event: React.MouseEvent<HTMLButtonElement>, id: string) => {
        setAnchorEl({ ...anchorEl, [id]: event.currentTarget });
    };

    const handleMenuClose = (id: string) => {
        setAnchorEl({ ...anchorEl, [id]: null });
    };

    const handleEdit = (id: string) => {
        navigate(`/campaign-details/${id}`);
    };

    const handleStatus = async (campaign: any) => {
        console.log("weqwe");

        try {
            const res: any = await apiCall.put('v2/campaign/update-status/' + campaign._id, { status: !campaign.isActive })
            if (res.success) {
                toast.success(res.message)
                setTimeout(async () => {
                    await fetchCampaignData(page + 1, rowsPerPage);
                }, 1500);
            }
        } catch (error) {
            console.log('error: ', error);

        } finally {
            handleMenuClose(campaign._id)
        }

    }

    return (
        <>
            <ToastContainer position="top-right" autoClose={3000} />
            <Paper sx={{ width: "100%", overflow: "hidden", padding: 2 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
                    <h2>Campaigns</h2>
                    <Button
                        onClick={handleCreateCampaign}
                        sx={{ backgroundColor: "#5856d6", "&:hover": { backgroundColor: "#4844b3" } }}
                        variant="contained"
                    >
                        Create Campaign
                    </Button>
                </Box>
                {loading ? (
                    <Box sx={{ display: "flex", justifyContent: "center", padding: 2 }}>
                        <CircularProgress />
                    </Box>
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
                        />
                        <TableContainer sx={{ maxHeight: 440 }}>
                            <Table stickyHeader aria-label="campaign table">
                                <TableHead>
                                    <TableRow>
                                        {columns.map((column) => (
                                            <TableCell key={column.id} align={column.align} style={{ minWidth: column.minWidth, fontWeight: "bold" }}>
                                                {column.label}
                                            </TableCell>
                                        ))}
                                        <TableCell>Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {campaignData.map((row: any) => (
                                        <TableRow
                                            hover
                                            role="checkbox"
                                            tabIndex={-1}
                                            key={row._id}
                                            onClick={(e: any) => {
                                                // Don't navigate if clicking on the action button or menu
                                                if (!e.target.closest('.action-cell, .MuiMenu-root')) {
                                                    // window.location.href = `/campaign/stat/${row._id}`;
                                                    // or use your router:
                                                    navigate(`/campaign/stat/${row._id}`);
                                                }
                                            }}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <TableCell>{row.campaigndesignerName}</TableCell>
                                            <TableCell>{row.category}</TableCell>
                                            <TableCell>{row.subCategory}</TableCell>
                                            <TableCell>{row?.clicks ? row.clicks : 0}</TableCell>
                                            <TableCell align="right">
                                                <Tooltip title={format(parseISO(row.createdAt), "dd-MM-yyyy, hh:mm a")} arrow>
                                                    <span>{formatDistanceToNow(parseISO(row.createdAt), { addSuffix: true })}</span>
                                                </Tooltip>
                                            </TableCell>
                                            <TableCell className="action-cell">
                                                <IconButton onClick={(event) => {
                                                    event.stopPropagation();
                                                    handleMenuOpen(event, row._id);
                                                }}>
                                                    <MoreVertIcon />
                                                </IconButton>
                                                <Menu
                                                    anchorEl={anchorEl[row._id]}
                                                    open={Boolean(anchorEl[row._id])}
                                                    onClose={() => handleMenuClose(row._id)}
                                                >
                                                    <MenuItem onClick={() => handleEdit(row._id)}>Edit</MenuItem>
                                                    <MenuItem onClick={() => handleStatus(row)}>
                                                        {row?.isActive ? "Deactivate" : "Activate"}
                                                    </MenuItem>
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

export default CampaignTable;
