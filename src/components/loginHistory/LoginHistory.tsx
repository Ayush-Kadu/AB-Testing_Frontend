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
} from "@mui/material";
import { FaWpforms, FaGoogle, FaClock } from "react-icons/fa";
import { MdMenuBook } from "react-icons/md";

import { formatDistanceToNow, parseISO, format } from 'date-fns';
import apiCall from "../../utils/apiInterceptor";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { useTheme } from "../../context/ThemeContext";

interface LoginHistory {
    _id: string;
    userId: { firstName: string; lastName: string; email: string };
    authType: string | null;
    method: string;
    loginTime: string;
    ip: string;
    city?: string;
    state?: string;
    country?: string;
    postal?: string;
}

const LoginHistoryTable = () => {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [loginData, setLoginData] = useState<LoginHistory[]>([]);
    const [totalRecords, setTotalRecords] = useState(0);
    const [loading, setLoading] = useState<boolean>(false);
    // const [searchQuery, setSearchQuery] = useState({
    //     userId: "",
    //     email: "",
    //     ip: "",
    //     authType: "",
    //     method: "",
    //     location: "",
    // });

    const defaultSearchState = {
        userId: "",
        email: "",
        ip: "",
        authType: "",
        method: "",
        location: "",
    };
    const getMethodIcon = (method: string) => {
  const size = '30px'; // consistent size for all icons
  switch (method?.toLowerCase()) {
    case "form":
      return (
        <FaWpforms
          style={{
            marginRight: 6,
            fontSize: size,
            color: '#34A853' // Green for Form
          }}
        />
      );
    case "google":
      return (
        <FaGoogle
          style={{
            marginRight: 6,
            fontSize: size,
            color: '#4285F4' // Blue for Google
          }}
        />
      );
    case "manual":
      return (
        <MdMenuBook
          style={{
            marginRight: 6,
            fontSize: size,
            color: '#FB8C00' // Orange for Manual
          }}
        />
      );
    case "timeout":
      return (
        <FaClock
          style={{
            marginRight: 6,
            fontSize: size,
            color: '#EA4335' // Red for Timeout
          }}
        />
      );
    default:
      return null;
  }
};
    const [searchQuery, setSearchQuery] = useState(defaultSearchState);
    const [tempSearch, setTempSearch] = useState(defaultSearchState);
    const user = useSelector((state: RootState) => state.user.user);
    const [role, setRole] = useState<string | null>(null);
    // const [tempSearch, setTempSearch] = useState(searchQuery);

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
            fetchLoginHistory();
        }
    }, [role, page, rowsPerPage, searchQuery]);

    const fetchLoginHistory = async () => {
        setLoading(true);
        try {
            const apiEndpoint = role === "admin" ? "auth/login-history" : "auth/login-history-with-id";
            const response: any = await apiCall.get(apiEndpoint, {
                params: {
                    page: page,
                    limit: rowsPerPage,
                    userId: searchQuery.userId,
                    email: searchQuery.email,
                    ip: searchQuery.ip,
                    authType: searchQuery.authType,
                    method: searchQuery.method,
                    city: searchQuery.location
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

    const handleSearchChange = (
        event: React.ChangeEvent<HTMLInputElement | { value: unknown }>,
        field: string
    ) => {
        const value = event.target.value as string;
        setTempSearch((prev) => ({ ...prev, [field]: value }));
    };
    const { theme } = useTheme();

    return (
        <Paper sx={{
            width: "100%", overflow: "hidden", padding: 2,
            backgroundColor: theme === "dark" ? "#101828" : "#fff",
            color: theme === "dark" ? "#fff" : "#000",
            boxShadow: "none"
        }}>
            {loading ? (
                <div style={{ display: "flex", justifyContent: "center", padding: 20 }}>
                    <CircularProgress />
                </div>
            ) : (
                <>
                    <TablePagination
                        sx={{
                            fontWeight: "bold",
                            color: theme === "dark" ? "#fff" : "#000",
                            backgroundColor: theme === "dark" ? "#101828" : "#fff",
                        }}
                        rowsPerPageOptions={[10, 25, 50]}
                        component="div"
                        count={totalRecords}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={(_event, newPage) => setPage(newPage)}
                        onRowsPerPageChange={(e) => setRowsPerPage(parseInt(e.target.value, 10))}
                    />
                    <TableContainer sx={{ maxHeight: 440 }}>
                        <Table stickyHeader aria-label="login history table"
                            sx={{
                                '& td, & th': {
                                    color: theme === "dark" ? "#fff" : "#000",
                                    backgroundColor: theme === "dark" ? "#101828" : "#fff",
                                    borderColor: theme === "dark" ? "#333" : undefined,
                                },
                            }}
                        >
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{
                                        fontWeight: "bold",
                                        color: theme === "dark" ? "#fff" : "#000",
                                        backgroundColor: theme === "dark" ? "#101828" : "#fff",
                                    }}>Sr Num.</TableCell>
                                    <TableCell sx={{
                                        fontWeight: "bold",
                                        color: theme === "dark" ? "#fff" : "#000",
                                        backgroundColor: theme === "dark" ? "#101828" : "#fff",
                                    }}>User Name</TableCell>
                                    <TableCell sx={{
                                        fontWeight: "bold",
                                        color: theme === "dark" ? "#fff" : "#000",
                                        backgroundColor: theme === "dark" ? "#101828" : "#fff",
                                    }}>
                                        User Email
                                        <TextField
                                            variant="standard"
                                            placeholder="User Email"
                                            value={tempSearch.email}
                                            onChange={(e) => handleSearchChange(e, "email")}
                                            fullWidth

                                            InputProps={{
                                                sx: {
                                                    color: theme === "dark" ? "#fff" : "#000", // input text color
                                                    '&:before': {
                                                        borderBottomColor: theme === "dark" ? "#fff" : "#000", // underline color
                                                    },
                                                    '&:after': {
                                                        borderBottomColor: theme === "dark" ? "#fff" : "#000", // focused underline color
                                                    },
                                                },
                                            }}
                                            InputLabelProps={{
                                                sx: {
                                                    color: theme === "dark" ? "#fff" : "#000", // label color
                                                },
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{
                                        fontWeight: "bold",
                                        color: theme === "dark" ? "#fff" : "#000",
                                        backgroundColor: theme === "dark" ? "#101828" : "#fff",
                                    }}>
                                        Action
                                        <Select
                                            size="small"
                                            fullWidth
                                            value={tempSearch.authType !== undefined ? tempSearch.authType : ""}
                                            onChange={(e: any) => handleSearchChange(e, "authType")}
                                            displayEmpty
                                            MenuProps={{
                                                PaperProps: {
                                                    sx: {
                                                        backgroundColor: theme === "dark" ? "#101828" : "#fff",
                                                        color: theme === "dark" ? "#fff" : "#000",
                                                    },
                                                },
                                            }}
                                            sx={{
                                                color: theme === "dark" ? "#fff" : "#000",
                                                '& .MuiSelect-icon': {
                                                    color: theme === "dark" ? "#fff" : "#000",
                                                },
                                                backgroundColor: theme === "dark" ? "#101828" : "#fff",
                                            }}
                                        >
                                            <MenuItem
                                                value=""
                                                sx={{
                                                    color: theme === "dark" ? "#fff" : "#000",
                                                    backgroundColor: theme === "dark" ? "#101828" : "#fff",
                                                    '&.Mui-selected': {
                                                        color: theme === "dark" ? "#fff" : "#000",
                                                        backgroundColor: theme === "dark" ? "#333" : "#e0e0e0",
                                                    },
                                                    '&.Mui-selected:hover': {
                                                        color: theme === "dark" ? "#fff" : "#000",
                                                        backgroundColor: theme === "dark" ? "#222" : "#d3d3d3",
                                                    },
                                                    '&:hover': {
                                                        color: theme === "dark" ? "#fff" : "#000",
                                                        backgroundColor: theme === "dark" ? "#222" : "#f5f5f5",
                                                    },
                                                }}
                                            >
                                                All
                                            </MenuItem>
                                            <MenuItem
                                                value="Login"
                                                sx={{
                                                    color: theme === "dark" ? "#fff" : "#000",
                                                    backgroundColor: theme === "dark" ? "#101828" : "#fff",
                                                    '&.Mui-selected': {
                                                        color: theme === "dark" ? "#fff" : "#000",
                                                        backgroundColor: theme === "dark" ? "#333" : "#e0e0e0",
                                                    },
                                                    '&.Mui-selected:hover': {
                                                        color: theme === "dark" ? "#fff" : "#000",
                                                        backgroundColor: theme === "dark" ? "#222" : "#d3d3d3",
                                                    },
                                                    '&:hover': {
                                                        color: theme === "dark" ? "#fff" : "#000",
                                                        backgroundColor: theme === "dark" ? "#222" : "#f5f5f5",
                                                    },
                                                }}
                                            >
                                                Login
                                            </MenuItem>
                                            <MenuItem
                                                value="Logout"
                                                sx={{
                                                    color: theme === "dark" ? "#fff" : "#000",
                                                    backgroundColor: theme === "dark" ? "#101828" : "#fff",
                                                    '&.Mui-selected': {
                                                        color: theme === "dark" ? "#fff" : "#000",
                                                        backgroundColor: theme === "dark" ? "#333" : "#e0e0e0",
                                                    },
                                                    '&.Mui-selected:hover': {
                                                        color: theme === "dark" ? "#fff" : "#000",
                                                        backgroundColor: theme === "dark" ? "#222" : "#d3d3d3",
                                                    },
                                                    '&:hover': {
                                                        color: theme === "dark" ? "#fff" : "#000",
                                                        backgroundColor: theme === "dark" ? "#222" : "#f5f5f5",
                                                    },
                                                }}
                                            >
                                                Logout
                                            </MenuItem>
                                        </Select>
                                    </TableCell>
                                    <TableCell sx={{
                                        fontWeight: "bold",
                                        color: theme === "dark" ? "#fff" : "#000",
                                        backgroundColor: theme === "dark" ? "#101828" : "#fff",
                                    }}>
                                        Method
                                        <TextField
                                            variant="standard"
                                            placeholder="Method"
                                            value={tempSearch.method}
                                            onChange={(e: any) => handleSearchChange(e, "method")}
                                            fullWidth
                                            InputProps={{
                                                sx: {
                                                    color: theme === "dark" ? "#fff" : "#000", // input text color
                                                    '&:before': {
                                                        borderBottomColor: theme === "dark" ? "#fff" : "#000", // underline color
                                                    },
                                                    '&:after': {
                                                        borderBottomColor: theme === "dark" ? "#fff" : "#000", // focused underline color
                                                    },
                                                },
                                            }}
                                            InputLabelProps={{
                                                sx: {
                                                    color: theme === "dark" ? "#fff" : "#000", // label color
                                                },
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{
                                        fontWeight: "bold",
                                        color: theme === "dark" ? "#fff" : "#000",
                                        backgroundColor: theme === "dark" ? "#101828" : "#fff",
                                    }}>
                                        IP Address
                                        <TextField
                                            variant="standard"
                                            placeholder="IP Address"
                                            value={tempSearch.ip}
                                            onChange={(e: any) => handleSearchChange(e, "ip")}
                                            fullWidth
                                            InputProps={{
                                                sx: {
                                                    color: theme === "dark" ? "#fff" : "#000", // input text color
                                                    '&:before': {
                                                        borderBottomColor: theme === "dark" ? "#fff" : "#000", // underline color
                                                    },
                                                    '&:after': {
                                                        borderBottomColor: theme === "dark" ? "#fff" : "#000", // focused underline color
                                                    },
                                                },
                                            }}
                                            InputLabelProps={{
                                                sx: {
                                                    color: theme === "dark" ? "#fff" : "#000", // label color
                                                },
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{
                                        fontWeight: "bold",
                                        color: theme === "dark" ? "#fff" : "#000",
                                        backgroundColor: theme === "dark" ? "#101828" : "#fff",
                                    }}>
                                        Location
                                        <TextField
                                            variant="standard"
                                            placeholder="Location"
                                            value={tempSearch.location}
                                            onChange={(e: any) => handleSearchChange(e, "location")}
                                            fullWidth
                                            InputProps={{
                                                sx: {
                                                    color: theme === "dark" ? "#fff" : "#000", // input text color
                                                    '&:before': {
                                                        borderBottomColor: theme === "dark" ? "#fff" : "#000", // underline color
                                                    },
                                                    '&:after': {
                                                        borderBottomColor: theme === "dark" ? "#fff" : "#000", // focused underline color
                                                    },
                                                },
                                            }}
                                            InputLabelProps={{
                                                sx: {
                                                    color: theme === "dark" ? "#fff" : "#000", // label color
                                                },
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell sx={{
                                        fontWeight: "bold",
                                        color: theme === "dark" ? "#fff" : "#000",
                                        backgroundColor: theme === "dark" ? "#101828" : "#fff",
                                    }}>Created At</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {loginData.length > 0 ? (
                                    loginData.map((row, index) => (
                                        <TableRow hover key={row._id}>
                                            <TableCell>{index + 1 + page * rowsPerPage}.</TableCell>
                                            <TableCell>{row.userId.firstName} {row.userId.lastName}</TableCell>
                                            <TableCell>{row.userId.email}</TableCell>
                                            <TableCell>{row.authType || "N/A"}</TableCell>
                                            <TableCell
                                                sx={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    fontWeight: "bold",
                                                    lineHeight: 6,
                                                }}
                                            >
                                                {getMethodIcon(row.method)}
                                                <span>{row.method || "N/A"}</span>
                                            </TableCell>

                                            <TableCell>{row.ip}</TableCell>
                                            <TableCell>
                                                {(() => {
                                                    // Create a more meaningful location display
                                                    const city = row.city || "N/A";
                                                    const state = row.state || "N/A";
                                                    const country = row.country || "N/A";
                                                    const postal = row.postal || "N/A";

                                                    // Filter out timezone-like data (Asia/Kolkata)
                                                    const isTimezone = (str: string) => {
                                                        return str.includes('/') || str.includes('Asia/') || str.includes('UTC');
                                                    };

                                                    const cleanCity = isTimezone(city) ? "N/A" : city;
                                                    const cleanState = isTimezone(state) ? "N/A" : state;
                                                    const cleanCountry = isTimezone(country) ? "N/A" : country;
                                                    const cleanPostal = isTimezone(postal) ? "N/A" : postal;

                                                    // Create location string
                                                    const locationParts = [cleanCity, cleanState, cleanPostal, cleanCountry].filter(part => part !== "N/A");
                                                    const locationString = locationParts.length > 0 ? locationParts.join(", ") : "Location unavailable";

                                                    console.log('🔍 Login History Location Debug:', {
                                                        original: { city, state, country, postal },
                                                        cleaned: { cleanCity, cleanState, cleanCountry, cleanPostal },
                                                        final: locationString,
                                                        isTimezoneData: {
                                                            city: isTimezone(city),
                                                            state: isTimezone(state),
                                                            country: isTimezone(country),
                                                            postal: isTimezone(postal)
                                                        }
                                                    });

                                                    return locationString;
                                                })()}
                                            </TableCell>
                                            <TableCell>
                                                {row.loginTime ? (
                                                    <Tooltip title={format(parseISO(row.loginTime), 'dd-MM-yyyy, hh:mm a')} arrow>
                                                        <span>
                                                            {formatDistanceToNow(parseISO(row.loginTime), { addSuffix: true })}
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
                                        <TableCell colSpan={7} align="center">No login history found</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <TablePagination
                        sx={{
                            fontWeight: "bold",
                            color: theme === "dark" ? "#fff" : "#000",
                            backgroundColor: theme === "dark" ? "#101828" : "#fff",
                        }}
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

export default LoginHistoryTable;
