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
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
} from "@mui/material";
import { formatDistanceToNow, parseISO, format } from 'date-fns';
import apiCall from "../../utils/apiInterceptor";

interface Conversion {
    _id: string;
    visitorId: string;
    visitId: number;
    product_name: string;
    conversion_value?: object;
    currency: number;
    createdAt?: string;
}

const ConversionTable = () => {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [data, setData] = useState<Conversion[]>([]);
    const [totalRecords, setTotalRecords] = useState(0)
    const [loading, setLoading] = useState<boolean>(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [selectedRawData, setSelectedRawData] = useState<object | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const response: any = await apiCall.get("conversion/get-all-conversion", {
                    params: {
                        page: page,
                        limit: rowsPerPage,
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

        fetchData();
    }, [page, rowsPerPage]);

    const handleOpenDialog = (data: object) => {
        setSelectedRawData(data);
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setSelectedRawData(null);
        setDialogOpen(false);
    };

    return (
        <Paper sx={{ padding: 2 }}>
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
                                    <TableCell><strong>Visitor ID</strong></TableCell>
                                    <TableCell><strong>Visit ID</strong></TableCell>
                                    <TableCell><strong>Product Name</strong></TableCell>
                                    <TableCell><strong>Conversion Value</strong></TableCell>
                                    <TableCell><strong>Currency</strong></TableCell>
                                    <TableCell><strong>Created At</strong></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {data.length > 0 ? (
                                    data.map((row, index) => (
                                        <TableRow key={row._id}>
                                            <TableCell>{index + 1 + page * rowsPerPage}.</TableCell>
                                            <TableCell>{row.visitorId}</TableCell>
                                            <TableCell>{row.visitId}</TableCell>
                                            <TableCell>{row.product_name || "N/A"}</TableCell>
                                            {/* <TableCell
                                                onClick={() => row.conversion_value && handleOpenDialog(row.conversion_value)}
                                                style={{ cursor: "pointer", color: "#000000", textDecoration: "underline" }}
                                            >
                                                {row.conversion_value ? (
                                                    <Tooltip title="Click to see the full data" arrow>
                                                        <span>
                                                            {JSON.stringify(row.conversion_value).length > 40
                                                                ? `${JSON.stringify(row.conversion_value).substring(0, 20)}...`
                                                                : JSON.stringify(row.conversion_value)}
                                                        </span>
                                                    </Tooltip>
                                                ) : (
                                                    "N/A"
                                                )}
                                            </TableCell> */}
                                            <TableCell>{"N/A"}</TableCell>
                                            <TableCell>{row.currency || "N/A"}</TableCell>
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
                                        <TableCell colSpan={4} align="center">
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
            <Dialog
                open={dialogOpen}
                onClose={handleCloseDialog}
                maxWidth="md"
                fullWidth
            >
                <DialogTitle >Conversion Value</DialogTitle>
                <DialogContent dividers>
                    <pre style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", backgroundColor: 'black', color: 'white' }}>
                        {JSON.stringify(selectedRawData, null, 2)}
                    </pre>
                </DialogContent>
                <DialogActions>
                    <Button
                        onClick={handleCloseDialog}
                        sx={{
                            backgroundColor: '#1976d2',
                            color: 'white',
                            '&:hover': {
                                backgroundColor: '#1565c0',
                            },
                        }}
                    >
                        Close
                    </Button>

                </DialogActions>
            </Dialog>
        </Paper>
    );
};

export default ConversionTable;
