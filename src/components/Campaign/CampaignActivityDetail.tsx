import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiCall from '../../utils/apiInterceptor';
import { X, Eye, MousePointer, TrendingUp, Mail } from 'lucide-react';
import { formatDistanceToNow, parseISO, format } from 'date-fns';
import { Tooltip, TablePagination } from "@mui/material";

interface Activity {
  id: string;
  visitorId: string;
  visitId: string;
  product_name: string;
  conversion_key: string;
  Conversion_value: number;
  currency: string;
  conversion_date: string;
  createdAt: string;
  buttonValue?: string;
  email?: string;
  name?: string;
}

const CampaignActivityDetail: React.FC = () => {
  const { id, type } = useParams<{ id: string; type: string }>();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalRecords, setTotalRecords] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const navigate = useNavigate();

  const typeConfig = {
    appearances: {
      title: 'Appearances',
      icon: <Eye className="w-5 h-5" />,
      color: 'text-green-500',
      endpoint: 'appearances'
    },
    clicks: {
      title: 'Button Clicks',
      icon: <MousePointer className="w-5 h-5" />,
      color: 'text-blue-500',
      endpoint: 'clicks'
    },
    closes: {
      title: 'Campaign Closes',
      icon: <X className="w-5 h-5" />,
      color: 'text-red-500',
      endpoint: 'closes'
    },
    conversions: {
      title: 'Conversions',
      icon: <TrendingUp className="w-5 h-5" />,
      color: 'text-purple-500',
      endpoint: 'conversions'
    },
    'email-submissions': {
      title: 'Email Submissions',
      icon: <Mail className="w-5 h-5" />,
      color: 'text-orange-500',
      endpoint: 'email-submissions'
    }
  };

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const res: any = await apiCall.get(
          `/campaign/${typeConfig[type as keyof typeof typeConfig].endpoint}/${id}?page=${page + 1}&limit=${rowsPerPage}`
        );

        console.log('res: ', res);
        // Safely handle the response data
        const responseData = res.data || [];
        const responseTotal = res.total || 0;

        setActivities(responseData);
        setTotalRecords(responseTotal);
      } catch (error) {
        console.error('Error fetching activities:', error);
        setActivities([]); // Set empty array on error
        setTotalRecords(0);
      } finally {
        setLoading(false);
      }
    };

    

    if (type && typeConfig[type as keyof typeof typeConfig]) {
      fetchActivities();
    } else {
      navigate(`/campaign/${id}`);
    }
  }, [id, type, navigate, page, rowsPerPage]);

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // Reset to first page when rows per page changes
  };

  return (
    <>
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="max-w-6xl mx-auto bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-3">
              <div className={`${typeConfig[type as keyof typeof typeConfig]?.color} p-2 rounded-full`}>
                {typeConfig[type as keyof typeof typeConfig]?.icon}
              </div>
              <h1 className="text-2xl font-bold text-gray-900">
                {typeConfig[type as keyof typeof typeConfig]?.title} Details
              </h1>
            </div>
            <button
              onClick={() => window.history.back()}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <TablePagination
            rowsPerPageOptions={[10, 25, 50]}
            component="div"
            count={totalRecords}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            className="border-t border-gray-200"
          />

          {loading ? (
            <div className="text-center py-10">
              <p className="text-gray-500">Loading activity data...</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-black-500 uppercase tracking-wider">
                        Sr. No.
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-black-500 uppercase tracking-wider">
                        Visitor id
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-black-500 uppercase tracking-wider">
                        Visit id
                      </th>
                      {(type === 'conversions') && (
                        <th className="px-6 py-3 text-left text-xs font-medium text-black-500 uppercase tracking-wider">
                          Product Name
                        </th>
                      )}
                      {(type === 'conversions') && (
                        <th className="px-6 py-3 text-left text-xs font-medium text-black-500 uppercase tracking-wider">
                          Conversion Key
                        </th>
                      )}
                      {(type === 'conversions') && (
                        <th className="px-6 py-3 text-left text-xs font-medium text-black-500 uppercase tracking-wider">
                          Conversion Value
                        </th>
                      )}
                      {(type === 'conversions') && (
                        <th className="px-6 py-3 text-left text-xs font-medium text-black-500 uppercase tracking-wider">
                          Currency
                        </th>
                      )}
                      {(type === 'conversions') && (
                        <th className="px-6 py-3 text-left text-xs font-medium text-black-500 uppercase tracking-wider">
                          Conversion Date
                        </th>
                      )}
                      {(type === 'clicks' || type === 'closes') && (
                        <th className="px-6 py-3 text-left text-xs font-medium text-black-500 uppercase tracking-wider">
                          Button Value
                        </th>
                      )}
                      {(type === 'email-submissions') && (
                        <th className="px-6 py-3 text-left text-xs font-medium text-black-500 uppercase tracking-wider">
                          Email
                        </th>
                      )}
                      {(type === 'email-submissions') && (
                        <th className="px-6 py-3 text-left text-xs font-medium text-black-500 uppercase tracking-wider">
                          Name
                        </th>
                      )}
                      <th className="px-6 py-3 text-left text-xs font-medium text-black-500 uppercase tracking-wider">
                        Created At
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {Array.isArray(activities) && activities.length > 0 ? (
                      activities.map((activity, index) => (
                        <tr key={activity.id || Math.random().toString(36).substring(2, 9)}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {index + 1 + page * rowsPerPage} {/* Fixed serial number calculation */}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {activity.visitorId || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {activity.visitId || 'N/A'}
                          </td>
                          {(type === 'conversions') && (
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {activity.product_name || 'N/A'}
                            </td>
                          )}
                          {(type === 'conversions') && (
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {activity.conversion_key || 'N/A'}
                            </td>
                          )}
                          {(type === 'conversions') && (
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {activity.Conversion_value || 'N/A'}
                            </td>
                          )}
                          {(type === 'conversions') && (
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {activity.currency || 'N/A'}
                            </td>
                          )}
                          {(type === 'conversions') && (
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {activity.conversion_date || 'N/A'}
                            </td>
                          )}
                          {(type === 'clicks' || type === 'closes') && (
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {activity.buttonValue || 'N/A'}
                            </td>
                          )}
                          {(type === 'email-submissions') && (
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {activity.email || 'N/A'}
                            </td>
                          )}
                          {(type === 'email-submissions') && (
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {activity.name || 'N/A'}
                            </td>
                          )}
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {activity.createdAt ? (
                              <Tooltip
                                title={format(parseISO(activity.createdAt), 'dd-MM-yyyy, hh:mm a')}
                                arrow
                              >
                                <span>
                                  {formatDistanceToNow(parseISO(activity.createdAt), { addSuffix: true })}
                                </span>
                              </Tooltip>
                            ) : (
                              'N/A'
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={
                            type === 'conversions' ? 8 : 
                            type === 'email-submissions' ? 5 : 
                            (type === 'clicks' || type === 'closes') ? 5 : 4
                          }
                          className="px-6 py-4 text-center text-sm text-gray-500"
                        >
                          {loading ? 'Loading data...' : 'No records found'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <TablePagination
                rowsPerPageOptions={[10, 25, 50]}
                component="div"
                count={totalRecords}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                className="border-t border-gray-200"
              />
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default CampaignActivityDetail;