import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiCall from '../../utils/apiInterceptor';
import { X, Eye, MousePointer, TrendingUp, Mail, MessageSquare, Phone, CheckCircle, AlertCircle } from 'lucide-react';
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
  to?: string;
  status?: 'sent' | 'failed';
  sentAt?: string;
  message?: string;
  errorMessage?: string;
  subject?: string;
  campaignAction?: string;
  feedbackData?: any;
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
      color: 'text-green-500 dark:text-green-400',
      endpoint: 'appearances'
    },
    clicks: {
      title: 'Button Clicks',
      icon: <MousePointer className="w-5 h-5" />,
      color: 'text-blue-500 dark:text-blue-400',
      endpoint: 'clicks'
    },
    'spin-outcomes': {
      title: 'Spin Outcomes',
      icon: <MousePointer className="w-5 h-5" />,
      color: 'text-yellow-500 dark:text-yellow-400',
      endpoint: 'clicks'
    },
    closes: {
      title: 'Campaign Closes',
      icon: <X className="w-5 h-5" />,
      color: 'text-red-500 dark:text-red-400',
      endpoint: 'closes'
    },
    conversions: {
      title: 'Conversions',
      icon: <TrendingUp className="w-5 h-5" />,
      color: 'text-purple-500 dark:text-purple-400',
      endpoint: 'conversions'
    },
    'email-submissions': {
      title: 'Email Submissions',
      icon: <Mail className="w-5 h-5" />,
      color: 'text-orange-500 dark:text-orange-400',
      endpoint: 'email-submissions'
    },
    'feedback-submissions': {
      title: 'Feedback Submissions',
      icon: <MessageSquare className="w-5 h-5" />,
      color: 'text-teal-500 dark:text-teal-400',
      endpoint: 'email-submissions'
    },
    'sms-all': {
      title: 'All SMS Activities',
      icon: <MessageSquare className="w-5 h-5" />,
      color: 'text-blue-500 dark:text-blue-400',
      endpoint: 'sms-activities'
    },
    'sms-successful': {
      title: 'Successful SMS',
      icon: <CheckCircle className="w-5 h-5" />,
      color: 'text-green-500 dark:text-green-400',
      endpoint: 'sms-activities'
    },
    'sms-failed': {
      title: 'Failed SMS',
      icon: <AlertCircle className="w-5 h-5" />,
      color: 'text-red-500 dark:text-red-400',
      endpoint: 'sms-activities'
    },
    'sms-recipients': {
      title: 'SMS Recipients',
      icon: <Phone className="w-5 h-5" />,
      color: 'text-purple-500 dark:text-purple-400',
      endpoint: 'sms-activities'
    },
    'sms-analytics': {
      title: 'Conversion Analytics',
      icon: <TrendingUp className="w-5 h-5" />,
      color: 'text-orange-500 dark:text-orange-400',
      endpoint: 'sms-activities'
    },
    'email-all': {
      title: 'All Email Activities',
      icon: <Mail className="w-5 h-5" />,
      color: 'text-blue-500 dark:text-blue-400',
      endpoint: 'email-activities'
    },
    'email-successful': {
      title: 'Successful Emails',
      icon: <CheckCircle className="w-5 h-5" />,
      color: 'text-green-500 dark:text-green-400',
      endpoint: 'email-activities'
    },
    'email-failed': {
      title: 'Failed Emails',
      icon: <AlertCircle className="w-5 h-5" />,
      color: 'text-red-500 dark:text-red-400',
      endpoint: 'email-activities'
    },
    'email-recipients': {
      title: 'Email Recipients',
      icon: <Mail className="w-5 h-5" />,
      color: 'text-purple-500 dark:text-purple-400',
      endpoint: 'email-activities'
    },
    'email-analytics': {
      title: 'Email Analytics',
      icon: <TrendingUp className="w-5 h-5" />,
      color: 'text-orange-500 dark:text-orange-400',
      endpoint: 'email-activities'
    },
    'whatsapp-all': {
      title: 'All WhatsApp Activities',
      icon: <MessageSquare className="w-5 h-5" />,
      color: 'text-green-500 dark:text-green-400',
      endpoint: 'whatsapp-activities'
    },
    'whatsapp-successful': {
      title: 'Successful WhatsApp',
      icon: <CheckCircle className="w-5 h-5" />,
      color: 'text-emerald-500 dark:text-emerald-400',
      endpoint: 'whatsapp-activities'
    },
    'whatsapp-failed': {
      title: 'Failed WhatsApp',
      icon: <AlertCircle className="w-5 h-5" />,
      color: 'text-red-500 dark:text-red-400',
      endpoint: 'whatsapp-activities'
    },
    'whatsapp-recipients': {
      title: 'WhatsApp Recipients',
      icon: <Phone className="w-5 h-5" />,
      color: 'text-purple-500 dark:text-purple-400',
      endpoint: 'whatsapp-activities'
    },
    'whatsapp-analytics': {
      title: 'WhatsApp Analytics',
      icon: <TrendingUp className="w-5 h-5" />,
      color: 'text-orange-500 dark:text-orange-400',
      endpoint: 'whatsapp-activities'
    }
  };

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        let endpoint = `/campaign/${typeConfig[type as keyof typeof typeConfig].endpoint}/${id}?page=${page + 1}&limit=${rowsPerPage}`;
        
        if (type?.includes('sms-') || type?.includes('email-') || type?.includes('whatsapp-')) {
          if (type === 'sms-successful' || type === 'email-successful' || type === 'whatsapp-successful') {
            endpoint += '&status=sent';
          } else if (type === 'sms-failed' || type === 'email-failed' || type === 'whatsapp-failed') {
            endpoint += '&status=failed';
          }
        }

        const res: any = await apiCall.get(endpoint);
        const responseData = res.data || [];
        const responseTotal = res.total || 0;

        let finalData = responseData;
        if (type === 'spin-outcomes') {
          finalData = finalData.filter((a: any) => a.buttonValue && a.buttonValue.startsWith('Spin Result:'));
        } else if (type === 'clicks') {
          finalData = finalData.filter((a: any) => !(a.buttonValue && a.buttonValue.startsWith('Spin Result:')));
        } else if (type === 'feedback-submissions') {
          finalData = finalData.filter((a: any) => a.campaignAction === 'feedback_submission');
        } else if (type === 'email-submissions') {
          finalData = finalData.filter((a: any) => a.campaignAction !== 'feedback_submission');
        }
        
        setActivities(finalData);
        setTotalRecords(type === 'spin-outcomes' || type === 'clicks' ? finalData.length : responseTotal);
      } catch (error) {
        console.error('Error fetching activities:', error);
        setActivities([]);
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
    setPage(0);
  };

  // Shared theme variable override object for MUI TablePagination element
  const paginationSx = {
    color: "inherit",
    "& .MuiTablePagination-selectIcon": {
      color: "currentColor",
    },
    "& .MuiTablePagination-actions button": {
      color: "currentColor",
      "&.Mui-disabled": {
        opacity: 0.4,
      }
    }
  };

  return (
    <>
      <div className="p-6 bg-slate-50 dark:bg-slate-900 min-h-screen transition-colors duration-200">
        <div className="max-w-6xl mx-auto bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
          
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-3">
              <div className={`${typeConfig[type as keyof typeof typeConfig]?.color} p-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800`}>
                {typeConfig[type as keyof typeof typeConfig]?.icon}
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {typeConfig[type as keyof typeof typeConfig]?.title} Details
              </h1>
            </div>
            <button
              onClick={() => window.history.back()}
              className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 p-1.5 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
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
            className="border-t border-slate-100 dark:border-slate-700 text-slate-700 dark:text-slate-300"
            sx={paginationSx}
          />

          {loading ? (
            <div className="text-center py-12">
              <p className="text-sm text-slate-500 dark:text-slate-400 animate-pulse">Loading activity data...</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-700 mt-2">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700 text-left border-collapse">
                  <thead className="bg-slate-50 dark:bg-slate-900">
                    <tr>
                      <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Sr. No.</th>
                      <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Visitor id</th>
                      <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Visit id</th>
                      {type === 'conversions' && (
                        <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Product Name</th>
                      )}
                      {type === 'conversions' && (
                        <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Conversion Key</th>
                      )}
                      {type === 'conversions' && (
                        <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Conversion Value</th>
                      )}
                      {type === 'conversions' && (
                        <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Currency</th>
                      )}
                      {type === 'conversions' && (
                        <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Conversion Date</th>
                      )}
                      {(type === 'clicks' || type === 'closes' || type === 'spin-outcomes') && (
                        <th scope="col" className="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          {type === 'spin-outcomes' ? 'Spin Outcome' : 'Button Value'}
                        </th>
                      )}
                      {(type === 'email-submissions' || type === 'feedback-submissions') && (
                        <th className="px-5 py-4 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Email</th>
                      )}
                      {(type === 'email-submissions' || type === 'feedback-submissions') && (
                        <th className="px-5 py-4 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Name</th>
                      )}
                      {type === 'feedback-submissions' && (
                        <th className="px-5 py-4 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Feedback Info</th>
                      )}
                      {type?.includes('sms-') && (
                        <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Phone Number</th>
                      )}
                      {type?.includes('sms-') && (
                        <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Status</th>
                      )}
                      {type?.includes('sms-') && (
                        <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Message</th>
                      )}
                      {type?.includes('sms-') && (
                        <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Error Message</th>
                      )}
                      {(type?.includes('email-') && !type?.includes('email-submissions')) && (
                        <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Email Address</th>
                      )}
                      {(type?.includes('email-') && !type?.includes('email-submissions')) && (
                        <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Status</th>
                      )}
                      {(type?.includes('email-') && !type?.includes('email-submissions')) && (
                        <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Subject</th>
                      )}
                      {type?.includes('whatsapp-') && (
                        <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Phone Number</th>
                      )}
                      {type?.includes('whatsapp-') && (
                        <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Status</th>
                      )}
                      {type?.includes('whatsapp-') && (
                        <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Message</th>
                      )}
                      {type?.includes('whatsapp-') && (
                        <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Error Message</th>
                      )}
                      <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                        {type?.includes('sms-') || type?.includes('whatsapp-') || (type?.includes('email-') && !type?.includes('email-submissions')) ? 'Sent At' : 'Created At'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                    {Array.isArray(activities) && activities.length > 0 ? (
                      activities.map((activity, index) => (
                        <tr key={activity.id || Math.random().toString(36).substring(2, 9)} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                          <td className="px-5 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">
                            {index + 1 + page * rowsPerPage}
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400 font-mono">
                            {activity.visitorId || 'N/A'}
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400 font-mono">
                            {activity.visitId || 'N/A'}
                          </td>
                          {type === 'conversions' && (
                            <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{activity.product_name || 'N/A'}</td>
                          )}
                          {type === 'conversions' && (
                            <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{activity.conversion_key || 'N/A'}</td>
                          )}
                          {type === 'conversions' && (
                            <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400 font-semibold text-green-600 dark:text-green-400">{activity.Conversion_value || 'N/A'}</td>
                          )}
                          {type === 'conversions' && (
                            <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400 uppercase">{activity.currency || 'N/A'}</td>
                          )}
                          {type === 'conversions' && (
                            <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{activity.conversion_date || 'N/A'}</td>
                          )}
                          {(type === 'clicks' || type === 'closes' || type === 'spin-outcomes') && (
                            <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-700 dark:text-slate-300 font-medium bg-slate-50/50 dark:bg-slate-900/40 rounded px-2 py-1">
                              {type === 'spin-outcomes' && activity.buttonValue ? activity.buttonValue.replace('Spin Result: ', '') : (activity.buttonValue || 'N/A')}
                            </td>
                          )}
                          {(type === 'email-submissions' || type === 'feedback-submissions') && (
                            <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{activity.email || 'N/A'}</td>
                          )}
                          {(type === 'email-submissions' || type === 'feedback-submissions') && (
                            <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{activity.name || 'N/A'}</td>
                          )}
                          {type === 'feedback-submissions' && (
                            <td className="px-5 py-4 text-sm text-slate-500 dark:text-slate-400">
                              {activity.feedbackData ? (
                                <div className="space-y-1">
                                  {Object.entries(activity.feedbackData).map(([k, v]) => (
                                    <div key={k}><span className="font-semibold">{k}:</span> {v as string}</div>
                                  ))}
                                </div>
                              ) : 'N/A'}
                            </td>
                          )}
                          {type?.includes('sms-') && (
                            <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{activity.to || 'N/A'}</td>
                          )}
                          {type?.includes('sms-') && (
                            <td className="px-5 py-4 whitespace-nowrap text-sm">
                              <span className={`inline-flex px-2 py-0.5 text-xs font-semibold rounded-full ${activity.status === 'sent' ? 'bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-400'}`}>
                                {activity.status || 'N/A'}
                              </span>
                            </td>
                          )}
                          {type?.includes('sms-') && (
                            <td className="px-5 py-4 text-sm text-slate-500 dark:text-slate-400 max-w-xs truncate">{activity.message ? `${activity.message.substring(0, 50)}...` : 'N/A'}</td>
                          )}
                          {type?.includes('sms-') && (
                            <td className="px-5 py-4 text-sm">
                              {activity.status === 'failed' && activity.errorMessage ? (
                                <span className="text-red-600 dark:text-red-400 text-xs" title={activity.errorMessage}>
                                  {activity.errorMessage.length > 50 ? activity.errorMessage.substring(0, 50) + '...' : activity.errorMessage}
                                </span>
                              ) : (
                                <span className="text-slate-400 dark:text-slate-600">-</span>
                              )}
                            </td>
                          )}
                          {(type?.includes('email-') && !type?.includes('email-submissions')) && (
                            <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{activity.to || 'N/A'}</td>
                          )}
                          {(type?.includes('email-') && !type?.includes('email-submissions')) && (
                            <td className="px-5 py-4 whitespace-nowrap text-sm">
                              <span className={`inline-flex px-2 py-0.5 text-xs font-semibold rounded-full ${activity.status === 'sent' ? 'bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-400'}`}>
                                {activity.status || 'N/A'}
                              </span>
                            </td>
                          )}
                          {(type?.includes('email-') && !type?.includes('email-submissions')) && (
                            <td className="px-5 py-4 text-sm text-slate-500 dark:text-slate-400 max-w-xs truncate">{activity.subject ? `${activity.subject.substring(0, 50)}...` : 'N/A'}</td>
                          )}
                          {type?.includes('whatsapp-') && (
                            <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{activity.to || 'N/A'}</td>
                          )}
                          {type?.includes('whatsapp-') && (
                            <td className="px-5 py-4 whitespace-nowrap text-sm">
                              <span className={`inline-flex px-2 py-0.5 text-xs font-semibold rounded-full ${activity.status === 'sent' ? 'bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-400'}`}>
                                {activity.status || 'N/A'}
                              </span>
                            </td>
                          )}
                          {type?.includes('whatsapp-') && (
                            <td className="px-5 py-4 text-sm text-slate-500 dark:text-slate-400 max-w-xs truncate">{activity.message ? `${activity.message.substring(0, 50)}...` : 'N/A'}</td>
                          )}
                          {type?.includes('whatsapp-') && (
                            <td className="px-5 py-4 text-sm">
                              {activity.status === 'failed' && activity.errorMessage ? (
                                <span className="text-red-600 dark:text-red-400 text-xs" title={activity.errorMessage}>
                                  {activity.errorMessage.length > 50 ? activity.errorMessage.substring(0, 50) + '...' : activity.errorMessage}
                                </span>
                              ) : (
                                <span className="text-slate-400 dark:text-slate-600">-</span>
                              )}
                            </td>
                          )}
                          <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                            {
                              (type?.includes('sms-') || type?.includes('whatsapp-') || (type?.includes('email-') && !type?.includes('email-submissions'))) ? 
                                (activity.sentAt ? (
                                  <Tooltip
                                    title={format(parseISO(activity.sentAt), 'dd-MM-yyyy, hh:mm a')}
                                    arrow
                                  >
                                    <span className="cursor-help border-b border-dotted border-slate-400">
                                      {formatDistanceToNow(parseISO(activity.sentAt), { addSuffix: true })}
                                    </span>
                                  </Tooltip>
                                ) : 'N/A')
                                : (activity.createdAt ? (
                                  <Tooltip
                                    title={format(parseISO(activity.createdAt), 'dd-MM-yyyy, hh:mm a')}
                                    arrow
                                  >
                                    <span className="cursor-help border-b border-dotted border-slate-400">
                                      {formatDistanceToNow(parseISO(activity.createdAt), { addSuffix: true })}
                                    </span>
                                  </Tooltip>
                                ) : 'N/A')
                            }
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={
                            type === 'conversions' ? 7 : 
                            type === 'clicks' || type === 'closes' || type === 'spin-outcomes' ? 5 : 
                            type === 'email-submissions' ? 5 : 
                            type === 'feedback-submissions' ? 6 : 
                            type?.includes('sms-') ? 8 : 
                            type?.includes('whatsapp-') ? 7 : 
                            type?.includes('email-') && !type?.includes('email-submissions') ? 6 : 4
                          } 
                          className="px-5 py-8 text-center text-slate-500 dark:text-slate-400 font-medium"
                        >
                          No records found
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
                className="border-t border-slate-100 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                sx={paginationSx}
              />
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default CampaignActivityDetail;