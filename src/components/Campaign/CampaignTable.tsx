import { useEffect, useState } from "react";
import { Button, Box } from "@mui/material";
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

interface Column {
    id: "srNum" | "client" | "heading" | "time" | "popupContent";
    label: string;
    minWidth?: number;
    align?: "right";
}

const columns: readonly Column[] = [
    { id: "client", label: "User Name", minWidth: 150 },
    { id: "heading", label: "Heading", minWidth: 200 },
    { id: "popupContent", label: "Popup Content", minWidth: 200 },
    { id: "time", label: "Time", minWidth: 100, align: "right" },
];

interface Campaign {
    _id: string;
    clientId: string;
    heading: string;
    imageURL: string;
    popupContent: string;
    selectedOption: string;
    triggerType: string;
    onsiteAction: string;
    pageTime: string;
    createdAt: string;
    updatedAt: string;
    client: {
        firstName: string;
        lastName: string;
    };
}

const CampaignTable = () => {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [campaignData, setCampaignData] = useState<Campaign[]>([]);
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState<boolean>(false);
    const navigate = useNavigate()

    useEffect(() => {
        fetchCampaignData(page + 1, rowsPerPage);
    }, [page, rowsPerPage]);

    const fetchCampaignData = async (pageNumber: number, limit: number) => {
        setLoading(true);
        try {
            const queryParams = {
                page: pageNumber,
                limit: limit
            };
            const response: any = await apiCall.get(`campaign/get-campaign-admin`, { params: queryParams });

            if (response.success) {
                setTimeout(() => {
                    setCampaignData(response.data);
                    setTotalRecords(response.totalCampaigns);
                }, 1500);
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

    const handleCrateCampaign = ()=>{
        navigate('/campaign-design')
    }

    return (
        <Paper sx={{ width: "100%", overflow: "hidden", padding: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
                <h2>Campaigns</h2>
                <Button 
                    onClick={handleCrateCampaign}
                    sx={{
                        backgroundColor: "#5856d6",
                        "&:hover": { backgroundColor: "#4844b3" } // Slightly darker on hover
                    }}
                    variant="contained" color="primary">
                    Create Campaign
                </Button>
            </Box>
            {loading ? (
                <div style={{ display: "flex", justifyContent: "center", padding: 20 }}>
                    <CircularProgress />
                </div>
            ) : (
                <>
                    <TableContainer sx={{ maxHeight: 440 }}>
                        <Table stickyHeader aria-label="campaign table">
                            <TableHead>
                                <TableRow>
                                    {columns.map((column) => (
                                        <TableCell
                                            key={column.id}
                                            align={column.align}
                                            style={{ minWidth: column.minWidth, fontWeight: "bold" }}
                                        >
                                            {column.label}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {campaignData.map((row) => (
                                    <TableRow hover role="checkbox" tabIndex={-1} key={row._id}>
                                        <TableCell>
                                            {row.client?.firstName} {row.client?.lastName}
                                        </TableCell>
                                        <TableCell>{row.heading}</TableCell>
                                        <TableCell>{row.popupContent}</TableCell>
                                        <TableCell align="right">
                                            <Tooltip title={format(parseISO(row.createdAt), "dd-MM-yyyy, hh:mm a")} arrow>
                                                <span>{formatDistanceToNow(parseISO(row.createdAt), { addSuffix: true })}</span>
                                            </Tooltip>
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
    );
};

export default CampaignTable;
