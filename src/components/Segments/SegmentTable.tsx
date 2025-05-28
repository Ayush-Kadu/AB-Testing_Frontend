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
    Button,
    Stack,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { format, parseISO } from "date-fns";
import { useNavigate } from "react-router-dom";
import apiCall from "../../utils/apiInterceptor";

interface FilterCondition {
    condition: string;
    field: string;
    values: string[];
    logicalOperator?: string | null;
    _id?: string;
}

interface Segment {
    _id: string;
    userId: string;
    segment: string;
    filters: FilterCondition[];
    conditions?: FilterCondition[];
    isDelete: boolean;
    createdAt: string;
    updatedAt: string;
}

const SegmentTable = () => {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [segmentData, setSegmentData] = useState<Segment[]>([]);
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState(false);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [menuRowId, setMenuRowId] = useState<string | null>(null);

    const navigate = useNavigate();

    useEffect(() => {
        fetchSegmentData();
    }, [page, rowsPerPage]);

    const fetchSegmentData = async () => {
        setLoading(true);
        try {
            const response: any = await apiCall.get("/segment/get-segments", {
                params: { page: page + 1, limit: rowsPerPage },
            });

            setSegmentData(response.data || []);
            setTotalRecords(response.pagination?.total || 0);
        } catch (error) {
            console.error("Error fetching segments:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleMenuOpen = (event: React.MouseEvent<HTMLButtonElement>, rowId: string) => {
        setAnchorEl(event.currentTarget);
        setMenuRowId(rowId);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
        setMenuRowId(null);
    };

    const handleDelete = (id: string) => {
        console.log("Delete segment with ID:", id);
        handleMenuClose();
        // Add API call here to delete the segment
    };

    const renderFilterConditions = (filters: FilterCondition[], conditions?: FilterCondition[]) => {
        const allConditions = [...(filters || []), ...(conditions || [])];
        return allConditions.map((f, idx) => (
            <div key={idx}>
                <strong>{f.condition}</strong> <em>{f.field}</em>:
                {f.values?.join(", ")} {f.logicalOperator ? `(${f.logicalOperator})` : ""}
            </div>
        ));
    };

    return (
        <Paper sx={{ width: "100%", overflow: "hidden", padding: 2 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <h2>Segments</h2>
                <Button variant="contained" color="primary" onClick={() => navigate("/create-segment")}>
                    New Segment
                </Button>
            </Stack>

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
                        onPageChange={(_e, newPage) => setPage(newPage)}
                        onRowsPerPageChange={(e) => setRowsPerPage(parseInt(e.target.value, 10))}
                    />
                    <TableContainer sx={{ maxHeight: 440 }}>
                        <Table stickyHeader>
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: "bold" }}>Sr No.</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Segment Name</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Conditions / Filters</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Created At</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {segmentData.length > 0 ? (
                                    segmentData.map((row, index) => (
                                        <TableRow key={row._id} hover>
                                            <TableCell>{index + 1 + page * rowsPerPage}</TableCell>
                                            <TableCell>{row.segment}</TableCell>
                                            <TableCell>{renderFilterConditions(row.filters, row.conditions)}</TableCell>
                                            <TableCell>
                                                {row.createdAt
                                                    ? format(parseISO(row.createdAt), "dd-MM-yyyy, hh:mm a")
                                                    : "N/A"}
                                            </TableCell>
                                            <TableCell>
                                                <IconButton onClick={(e) => handleMenuOpen(e, row._id)}>
                                                    <MoreVertIcon />
                                                </IconButton>
                                                <Menu
                                                    anchorEl={anchorEl}
                                                    open={Boolean(anchorEl) && menuRowId === row._id}
                                                    onClose={handleMenuClose}
                                                >
                                                    <MenuItem onClick={() => handleDelete(row._id)}>Delete</MenuItem>
                                                </Menu>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={5} align="center">
                                            No segments found.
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
                        onPageChange={(_e, newPage) => setPage(newPage)}
                        onRowsPerPageChange={(e) => setRowsPerPage(parseInt(e.target.value, 10))}
                    />
                </>
            )}
        </Paper>
    );
};

export default SegmentTable;
