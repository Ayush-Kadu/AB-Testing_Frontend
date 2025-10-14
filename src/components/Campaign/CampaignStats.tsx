import React, { useEffect, useState } from 'react';
import { X, MousePointer, Eye, TrendingUp, Mail, MessageSquare, Phone, CheckCircle, AlertCircle } from 'lucide-react';
import { useParams } from 'react-router-dom';
import apiCall from '../../utils/apiInterceptor';
import BackButton from '../common/BackButton';
import { useNavigate } from "react-router-dom";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

interface ButtonStat {
  _id: string;
  clickCount: number;
  totalAppearances: number;
  buttonValue: string;
}

interface CampaignInsight {
  id: string;
  title: string;
  value: number | string;
  percentage?: number;
  icon: React.ReactNode;
  color: string;
  description: string;
}

interface SMSActivity {
  _id: string;
  to: string;
  status: 'sent' | 'failed';
  sentAt: string;
  message: string;
  visitorId?: string;
  visitId?: string;
  errorMessage?: string;
}

interface EmailActivity {
  _id: string;
  to: string;
  status: 'sent' | 'failed';
  sentAt: string;
  subject: string;
  visitorId?: string;
  visitId?: string;
}

const CampaignInsights: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [buttonStats, setButtonStats] = useState<ButtonStat[]>([]);
  const [totalAppearances, setTotalAppearances] = useState(0);
  const [campaignData, setCampaignData] = useState<any[]>([]);
  const [campaignName, setCampaignName] = useState<any>('');
  const [totalConversion, setTotalConversion] = useState(0);
  const [totalEmailSubmissions, setTotalEmailSubmissions] = useState(0);
  const [campaignSubCategory, setCampaignSubCategory] = useState<string>("");
  const [campaignCategory, setCampaignCategory] = useState<string>("");
  const [smsStats, setSmsStats] = useState<any>(null);
  const [emailStats, setEmailStats] = useState<any>(null);
  const [whatsappStats, setWhatsappStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchCampaign = async () => {
    try {
      setLoading(true);
      
      // First get campaign details to determine type
      const campaignListResponse = await apiCall.get("/campaign/get-campaign");
      const campaign = (campaignListResponse.data || []).find((c: any) => c._id === id);
      
      if (!campaign) {
        console.error('Campaign not found');
        return;
      }

      setCampaignCategory(campaign.category || "");
      setCampaignSubCategory(campaign.subCategory || "");
      setCampaignName(campaign.campaignName || campaign.name || "");

      console.log('🔍 Campaign Type:', {
        category: campaign.category,
        subCategory: campaign.subCategory,
        name: campaign.campaignName || campaign.name
      });

      // For Send Action campaigns, fetch SMS/Email/WhatsApp activity stats
      if (campaign.category === 'Send Action') {
        if (campaign.subCategory === 'SMS') {
          await fetchSMSStats();
        } else if (campaign.subCategory === 'Email') {
          await fetchEmailStats();
        } else if (campaign.subCategory === 'WhatsApp') {
          await fetchWhatsAppStats();
        }
      } else {
        // For Onsite Action campaigns, fetch traditional stats
        await fetchOnsiteStats();
      }
    } catch (error) {
      console.error('Error fetching campaign data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSMSStats = async () => {
    try {
      const smsResponse = await apiCall.get(`/campaign/sms-activity-stats/${id}`);
      console.log('📱 Raw SMS Response:', smsResponse);
      console.log('📱 SMS Response Data:', smsResponse.data);
      console.log('📱 Value of smsResponse.data.success:', smsResponse.data.success);
      console.log('📱 Type of smsResponse.data.success:', typeof smsResponse.data.success);
      console.log('📱 Full response structure:', JSON.stringify(smsResponse.data, null, 2));
      console.log('📱 Checking success property:', {
        hasData: !!smsResponse.data,
        successValue: smsResponse.data?.success,
        successType: typeof smsResponse.data?.success
      });
      
      // Check if the response has the expected structure
      console.log('📱 Condition check:', {
        hasData: !!smsResponse.data,
        hasStats: !!smsResponse.data?.stats,
        statsValue: smsResponse.data?.stats,
        conditionResult: !!(smsResponse.data && smsResponse.data.stats)
      });
      
      if (smsResponse.data && smsResponse.data.stats) {
        // The data is already extracted by apiCall
        setSmsStats({
          stats: smsResponse.data.stats,
          recentActivities: smsResponse.data.recentActivities,
          twilioNumber: smsResponse.data.twilioNumber
        });
        console.log('📱 SMS Stats Set:', {
          stats: smsResponse.data.stats,
          recentActivities: smsResponse.data.recentActivities
        });
        console.log('📱 SMS Stats Structure:', {
          hasStats: !!smsResponse.data.stats,
          statsKeys: smsResponse.data.stats ? Object.keys(smsResponse.data.stats) : [],
          totalSent: smsResponse.data.stats?.totalSent,
          successfulSent: smsResponse.data.stats?.successfulSent
        });
      } else {
        console.log('❌ SMS Response not successful or missing data:', smsResponse.data);
        // Set fallback data even if response is not successful
        setSmsStats({
          stats: {
            totalSent: 0,
            successfulSent: 0,
            failedSent: 0,
            uniqueRecipients: 0,
            successRate: 0
          },
          recentActivities: [],
          twilioNumber: '+19203755303'
        });
      }
    } catch (error) {
      console.error('Error fetching SMS stats:', error);
      // Set fallback data on error
      setSmsStats({
        stats: {
          totalSent: 0,
          successfulSent: 0,
          failedSent: 0,
          uniqueRecipients: 0,
          successRate: 0
        },
        recentActivities: [],
        twilioNumber: '+19203755303'
      });
    }
  };

  const fetchEmailStats = async () => {
    try {
      const emailResponse = await apiCall.get(`/campaign/email-activity-stats/${id}`);
      console.log('📧 Raw Email Response:', emailResponse);
      console.log('📧 Email Response Data:', emailResponse.data);
      console.log('📧 Value of emailResponse.data.success:', emailResponse.data.success);
      console.log('📧 Type of emailResponse.data.success:', typeof emailResponse.data.success);
      console.log('📧 Full email response structure:', JSON.stringify(emailResponse.data, null, 2));
      console.log('📧 Checking success property:', {
        hasData: !!emailResponse.data,
        successValue: emailResponse.data?.success,
        successType: typeof emailResponse.data?.success
      });
      
      // Check if the response has the expected structure
      console.log('📧 Condition check:', {
        hasData: !!emailResponse.data,
        hasStats: !!emailResponse.data?.stats,
        statsValue: emailResponse.data?.stats,
        conditionResult: !!(emailResponse.data && emailResponse.data.stats)
      });
      
      if (emailResponse.data && emailResponse.data.stats) {
        // The data is already extracted by apiCall
        setEmailStats({
          stats: emailResponse.data.stats,
          recentActivities: emailResponse.data.recentActivities
        });
        console.log('📧 Email Stats Set:', {
          stats: emailResponse.data.stats,
          recentActivities: emailResponse.data.recentActivities
        });
      } else {
        console.log('❌ Email Response not successful or missing data:', emailResponse.data);
        // Set fallback data even if response is not successful
        setEmailStats({
          stats: {
            totalSent: 0,
            successfulSent: 0,
            failedSent: 0,
            uniqueRecipients: 0,
            successRate: 0
          },
          recentActivities: []
        });
      }
    } catch (error) {
      console.error('Error fetching Email stats:', error);
      // Set fallback data on error
      setEmailStats({
        stats: {
          totalSent: 0,
          successfulSent: 0,
          failedSent: 0,
          uniqueRecipients: 0,
          successRate: 0
        },
        recentActivities: []
      });
    }
  };

  const fetchWhatsAppStats = async () => {
    try {
      const whatsappResponse = await apiCall.get(`/campaign/whatsapp-activity-stats/${id}`);
      console.log('📱 Raw WhatsApp Response:', whatsappResponse);
      console.log('📱 WhatsApp Response Data:', whatsappResponse.data);
      
      if (whatsappResponse.data && whatsappResponse.data.stats) {
        setWhatsappStats({
          stats: whatsappResponse.data.stats,
          recentActivities: whatsappResponse.data.recentActivities
        });
        console.log('📱 WhatsApp Stats Set:', {
          stats: whatsappResponse.data.stats,
          recentActivities: whatsappResponse.data.recentActivities
        });
      } else {
        console.log('❌ WhatsApp Response not successful or missing data:', whatsappResponse.data);
        setWhatsappStats({
          stats: {
            totalSent: 0,
            successfulSent: 0,
            failedSent: 0,
            uniqueRecipients: 0,
            successRate: 0
          },
          recentActivities: []
        });
      }
    } catch (error) {
      console.error('Error fetching WhatsApp stats:', error);
      // Set fallback data on error
      setWhatsappStats({
        stats: {
          totalSent: 0,
          successfulSent: 0,
          failedSent: 0,
          uniqueRecipients: 0,
          successRate: 0
        },
        recentActivities: []
      });
    }
  };

  const fetchOnsiteStats = async () => {
    try {
      // Make all API calls in parallel for Onsite Action campaigns
      const [conversionResponse, campaignResponse, emailSubmissionsResponse, closeResponse]: [any, any, any, any] = await Promise.all([
        apiCall.get(`/campaign/total/conversions/${id}`),
        apiCall.get(`/campaign/campaign-stat/${id}`),
        apiCall.get(`/campaign/total/email-submissions/${id}`),
        apiCall.get(`/campaign/closes/${id}`)
      ]);

      if (campaignResponse.success) {
        setButtonStats(campaignResponse.data);
        
        // Debug logging to understand the data
        console.log('🔍 Campaign Response Data:', campaignResponse.data);
        console.log('🔍 Close Response:', closeResponse);
        
        // Safe access to conversion data with fallback
        const conversionCount = conversionResponse?.totals?.conversions || conversionResponse?.total || 0;
        setTotalConversion(conversionCount);
        
        console.log('📧 Email Submissions Response:', emailSubmissionsResponse);
        console.log('📧 Email Submissions total value:', emailSubmissionsResponse.total);
        setTotalEmailSubmissions(emailSubmissionsResponse.total || 0);
        console.log('📧 Setting totalEmailSubmissions to:', emailSubmissionsResponse.total || 0);

        // Calculate total appearances (should be the same for all buttons)
        const appearances = campaignResponse.data.length > 0 ? campaignResponse.data[0].totalAppearances : 0;
        setTotalAppearances(appearances);

        // Get close count from separate API call
        const closeCount = closeResponse?.total || 0;
        console.log('🔍 Close Count from separate API:', closeCount);

        // Calculate other button clicks (excluding close button ✕ from campaign-stat endpoint)
        const otherClicks = campaignResponse.data
          .filter((btn: ButtonStat) => btn._id !== '✕')
          .reduce((sum: number, btn: ButtonStat) => sum + btn.clickCount, 0);
        console.log('🔍 Other Clicks calculation:', otherClicks);
        console.log('🔍 Individual button data:', campaignResponse.data.map((btn: ButtonStat) => ({ buttonValue: btn.buttonValue, clickCount: btn.clickCount })));

        // Calculate total interactions
        const totalInteractions = closeCount + otherClicks;
        console.log('totalInteractions: ', totalInteractions);

        const emailSubmissionsCount = emailSubmissionsResponse.total || 0;
        console.log('📧 Using emailSubmissionsCount directly:', emailSubmissionsCount);
        
        // Generate dynamic campaign data for Onsite Action
        const dynamicData: CampaignInsight[] = [
          {
            id: 'appearances',
            title: 'Total Appearances',
            value: appearances,
            percentage: 100,
            icon: <Eye className="w-6 h-6" />,
            color: 'bg-green-500',
            description: 'Times campaign was shown to users'
          },
          {
            id: 'other-clicks',
            title: 'Button Clicks',
            value: otherClicks,
            percentage: totalInteractions > 0 ? Math.round((otherClicks / totalInteractions) * 100) : 0,
            icon: <MousePointer className="w-6 h-6" />,
            color: 'bg-blue-500',
            description: 'Users who clicked action buttons'
          },
          {
            id: 'closes',
            title: 'Close Clicks',
            value: closeCount,
            percentage: totalInteractions > 0 ? Math.round((closeCount / totalInteractions) * 100) : 0,
            icon: <X className="w-6 h-6" />,
            color: 'bg-red-500',
            description: 'Users who clicked X to close the campaign'
          },
          {
            id: 'convergence',
            title: 'Total Conversions',
            value: conversionCount,
            icon: <TrendingUp className="w-6 h-6" />,
            color: 'bg-purple-500',
            description: 'Total conversions of users'
          },
          {
            id: 'email-submissions',
            title: 'Email Submissions',
            value: emailSubmissionsCount,
            percentage: appearances > 0 ? Math.round((emailSubmissionsCount / appearances) * 100) : 0,
            icon: <Mail className="w-6 h-6" />,
            color: 'bg-orange-500',
            description: 'Emails collected from campaigns'
          }
        ];

        setCampaignData(dynamicData);
      }
    } catch (error) {
      console.error('Error fetching onsite stats:', error);
    }
  };

  useEffect(() => {
    if (id) {
      fetchCampaign();
    }
  }, [id]);

  useEffect(() => {
    console.log('📧 totalEmailSubmissions state changed to:', totalEmailSubmissions);
  }, [totalEmailSubmissions]);

  useEffect(() => {
    console.log('📱 smsStats state changed:', smsStats);
  }, [smsStats]);

  const totalInteractions = campaignData.reduce((sum, item) => {
    return item.id === 'closes' || item.id === 'other-clicks' ? sum + (typeof item.value === 'number' ? item.value : 0) : sum;
  }, 0);

  // Render SMS Stats for Send Action SMS campaigns
  const renderSMSStats = () => {
    console.log('📱 renderSMSStats called, smsStats:', smsStats);
    
    // Use fallback data if no stats are available
    const stats = smsStats?.stats || {
      totalSent: 0,
      successfulSent: 0,
      failedSent: 0,
      uniqueRecipients: 0,
      successRate: 0
    };
    const activities = smsStats?.recentActivities || [];
    
    console.log('📱 Stats being used:', stats);
    console.log('📱 Activities being used:', activities);

    const smsInsights: CampaignInsight[] = [
      {
        id: 'total-sent',
        title: 'Total SMS Sent',
        value: stats.totalSent || 0,
        icon: <MessageSquare className="w-6 h-6" />,
        color: 'bg-blue-500',
        description: 'Total SMS messages sent'
      },
      {
        id: 'successful-sent',
        title: 'Successfully Sent',
        value: stats.successfulSent || 0,
        percentage: stats.totalSent > 0 ? Math.round((stats.successfulSent / stats.totalSent) * 100) : 0,
        icon: <CheckCircle className="w-6 h-6" />,
        color: 'bg-green-500',
        description: 'SMS messages delivered successfully'
      },
      {
        id: 'failed-sent',
        title: 'Failed to Send',
        value: stats.failedSent || 0,
        percentage: stats.totalSent > 0 ? Math.round((stats.failedSent / stats.totalSent) * 100) : 0,
        icon: <AlertCircle className="w-6 h-6" />,
        color: 'bg-red-500',
        description: 'SMS messages that failed to send'
      },
      {
        id: 'unique-recipients',
        title: 'Unique Recipients',
        value: stats.uniqueRecipients || 0,
        icon: <Phone className="w-6 h-6" />,
        color: 'bg-purple-500',
        description: 'Unique phone numbers reached'
      },
      {
        id: 'conversion',
        title: 'Conversion',
        value: `${Math.round(stats.successRate || 0)}%`,
        icon: <TrendingUp className="w-6 h-6" />,
        color: 'bg-orange-500',
        description: 'Conversion rate from successful deliveries'
      }
    ];

    return (
      <>
        <div className="grid grid-cols-2 gap-6 mb-8">
          {smsInsights.map((insight) => (
            <div
              key={insight.id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => {
                if (insight.id === 'total-sent') {
                  navigate(`/campaign/${id}/activity/sms-all`);
                } else if (insight.id === 'successful-sent') {
                  navigate(`/campaign/${id}/activity/sms-successful`);
                } else if (insight.id === 'failed-sent') {
                  navigate(`/campaign/${id}/activity/sms-failed`);
                } else if (insight.id === 'unique-recipients') {
                  navigate(`/campaign/${id}/activity/sms-recipients`);
                } else if (insight.id === 'conversion') {
                  navigate(`/campaign/${id}/activity/sms-analytics`);
                }
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`${insight.color} text-white p-3 rounded-lg`}>
                  {insight.icon}
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-gray-900">
                    {insight.value}
                  </div>
                  {insight.percentage && insight.id !== 'conversion' && (
                    <div className="text-sm text-gray-500">
                      {insight.percentage}% of total
                    </div>
                  )}
                </div>
              </div>

              <div className="mb-3">
                <h3 className="text-lg font-semibold text-gray-800">{insight.title}</h3>
                <p className="text-sm text-gray-600">{insight.description}</p>
              </div>

              {insight.percentage && insight.id !== 'conversion' && (
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${insight.color}`}
                    style={{ width: `${insight.percentage}%` }}
                  ></div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* SMS Activity Summary */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">SMS Activity Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{stats.totalSent?.toLocaleString() || 0}</div>
              <div className="text-sm text-gray-600">Total SMS Sent</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {Math.round(stats.successRate || 0)}%
              </div>
              <div className="text-sm text-gray-600">Conversion</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {stats.uniqueRecipients?.toLocaleString() || 0}
              </div>
              <div className="text-sm text-gray-600">Unique Recipients</div>
            </div>
          </div>
        </div>

                          {/* Recent SMS Activities */}
         {activities.length > 0 ? (
           <div className="bg-white rounded-lg shadow-md p-6">
             <h2 className="text-xl font-bold text-gray-900 mb-4">Recent SMS Activities</h2>
             <div className="overflow-x-auto">
               <table className="min-w-full divide-y divide-gray-200">
                 <thead className="bg-gray-50">
                   <tr>
                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone Number</th>
                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Visitor ID</th>
                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Visit ID</th>
                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sent At</th>
                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Message Preview</th>
                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Error Message</th>
                   </tr>
                 </thead>
                 <tbody className="bg-white divide-y divide-gray-200">
                   {activities.map((activity: SMSActivity) => (
                     <tr key={activity._id}>
                                               <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {activity.to}
                        </td>
                       <td className="px-6 py-4 whitespace-nowrap">
                         <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                           activity.status === 'sent' 
                             ? 'bg-green-100 text-green-800' 
                             : 'bg-red-100 text-red-800'
                         }`}>
                           {activity.status}
                         </span>
                       </td>
                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                         {activity.visitorId || 'N/A'}
                       </td>
                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                         {activity.visitId || 'N/A'}
                       </td>
                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                         {new Date(activity.sentAt).toLocaleString()}
                       </td>
                       <td className="px-6 py-4 text-sm text-gray-500">
                         {activity.message.substring(0, 50)}...
                       </td>
                       <td className="px-6 py-4 text-sm text-gray-500">
                         {activity.status === 'failed' && activity.errorMessage ? (
                           <span className="text-red-600" title={activity.errorMessage}>
                             {activity.errorMessage.length > 50 
                               ? activity.errorMessage.substring(0, 50) + '...' 
                               : activity.errorMessage}
                           </span>
                         ) : (
                           <span className="text-gray-400">-</span>
                         )}
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
           </div>
         ) : (
           <div className="bg-white rounded-lg shadow-md p-6">
             <h2 className="text-xl font-bold text-gray-900 mb-4">Recent SMS Activities</h2>
             <div className="text-center py-8">
               <p className="text-gray-500">No SMS activities found yet.</p>
             </div>
           </div>
         )}
      </>
    );
  };

  // Render Email Stats for Send Action Email campaigns
  const renderEmailStats = () => {
    // Use fallback data if no stats are available
    const stats = emailStats?.stats || {
      totalSent: 0,
      successfulSent: 0,
      failedSent: 0,
      uniqueRecipients: 0,
      successRate: 0
    };
    const activities = emailStats?.recentActivities || [];

    const emailInsights: CampaignInsight[] = [
      {
        id: 'total-sent',
        title: 'Total Emails Sent',
        value: stats.totalSent || 0,
        icon: <Mail className="w-6 h-6" />,
        color: 'bg-blue-500',
        description: 'Total email messages sent'
      },
      {
        id: 'successful-sent',
        title: 'Successfully Sent',
        value: stats.successfulSent || 0,
        percentage: stats.totalSent > 0 ? Math.round((stats.successfulSent / stats.totalSent) * 100) : 0,
        icon: <CheckCircle className="w-6 h-6" />,
        color: 'bg-green-500',
        description: 'Email messages delivered successfully'
      },
      {
        id: 'failed-sent',
        title: 'Failed to Send',
        value: stats.failedSent || 0,
        percentage: stats.totalSent > 0 ? Math.round((stats.failedSent / stats.totalSent) * 100) : 0,
        icon: <AlertCircle className="w-6 h-6" />,
        color: 'bg-red-500',
        description: 'Email messages that failed to send'
      },
      {
        id: 'unique-recipients',
        title: 'Unique Recipients',
        value: stats.uniqueRecipients || 0,
        icon: <Mail className="w-6 h-6" />,
        color: 'bg-purple-500',
        description: 'Unique email addresses reached'
      },
      {
        id: 'conversion',
        title: 'Conversion',
        value: `${Math.round(stats.successRate || 0)}%`,
        icon: <TrendingUp className="w-6 h-6" />,
        color: 'bg-orange-500',
        description: 'Conversion rate from successful deliveries'
      }
    ];

    return (
      <>
        <div className="grid grid-cols-2 gap-6 mb-8">
          {emailInsights.map((insight) => (
            <div
              key={insight.id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => {
                if (insight.id === 'total-sent') {
                  navigate(`/campaign/${id}/activity/email-all`);
                } else if (insight.id === 'successful-sent') {
                  navigate(`/campaign/${id}/activity/email-successful`);
                } else if (insight.id === 'failed-sent') {
                  navigate(`/campaign/${id}/activity/email-failed`);
                } else if (insight.id === 'unique-recipients') {
                  navigate(`/campaign/${id}/activity/email-recipients`);
                } else if (insight.id === 'conversion') {
                  navigate(`/campaign/${id}/activity/email-analytics`);
                }
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`${insight.color} text-white p-3 rounded-lg`}>
                  {insight.icon}
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-gray-900">
                    {insight.value}
                  </div>
                  {insight.percentage && insight.id !== 'conversion' && (
                    <div className="text-sm text-gray-500">
                      {insight.percentage}% of total
                    </div>
                  )}
                </div>
              </div>

              <div className="mb-3">
                <h3 className="text-lg font-semibold text-gray-800">{insight.title}</h3>
                <p className="text-sm text-gray-600">{insight.description}</p>
              </div>

              {insight.percentage && insight.id !== 'conversion' && (
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${insight.color}`}
                    style={{ width: `${insight.percentage}%` }}
                  ></div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Email Activity Summary */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Email Activity Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{stats.totalSent?.toLocaleString() || 0}</div>
              <div className="text-sm text-gray-600">Total Emails Sent</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {Math.round(stats.successRate || 0)}%
              </div>
              <div className="text-sm text-gray-600">Conversion</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {stats.uniqueRecipients?.toLocaleString() || 0}
              </div>
              <div className="text-sm text-gray-600">Unique Recipients</div>
            </div>
          </div>
        </div>

                          {/* Recent Email Activities */}
         {activities.length > 0 ? (
           <div className="bg-white rounded-lg shadow-md p-6">
             <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Email Activities</h2>
             <div className="overflow-x-auto">
               <table className="min-w-full divide-y divide-gray-200">
                                   <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email Address</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Visitor ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Visit ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sent At</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                    </tr>
                  </thead>
                 <tbody className="bg-white divide-y divide-gray-200">
                   {activities.map((activity: EmailActivity) => (
                     <tr key={activity._id}>
                       <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                         {activity.to}
                       </td>
                                               <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            activity.status === 'sent' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {activity.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {activity.visitorId || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {activity.visitId || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(activity.sentAt).toLocaleString()}
                        </td>
                       <td className="px-6 py-4 text-sm text-gray-500">
                         {activity.subject.substring(0, 50)}...
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
           </div>
         ) : (
           <div className="bg-white rounded-lg shadow-md p-6">
             <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Email Activities</h2>
             <div className="text-center py-8">
               <p className="text-gray-500">No email activities found yet.</p>
             </div>
           </div>
         )}
      </>
    );
  };

  // Render WhatsApp Stats for Send Action WhatsApp campaigns
  const renderWhatsAppStats = () => {
    // Use fallback data if no stats are available
    const stats = whatsappStats?.stats || {
      totalSent: 0,
      successfulSent: 0,
      failedSent: 0,
      uniqueRecipients: 0,
      successRate: 0
    };
    const activities = whatsappStats?.recentActivities || [];

    const whatsappInsights: CampaignInsight[] = [
      {
        id: 'total-sent',
        title: 'Total WhatsApp Sent',
        value: stats.totalSent || 0,
        icon: <MessageSquare className="w-6 h-6" />,
        color: 'bg-green-500',
        description: 'Total WhatsApp messages sent'
      },
      {
        id: 'successful-sent',
        title: 'Successfully Sent',
        value: stats.successfulSent || 0,
        percentage: stats.totalSent > 0 ? Math.round((stats.successfulSent / stats.totalSent) * 100) : 0,
        icon: <CheckCircle className="w-6 h-6" />,
        color: 'bg-emerald-500',
        description: 'WhatsApp messages delivered successfully'
      },
      {
        id: 'failed-sent',
        title: 'Failed to Send',
        value: stats.failedSent || 0,
        percentage: stats.totalSent > 0 ? Math.round((stats.failedSent / stats.totalSent) * 100) : 0,
        icon: <AlertCircle className="w-6 h-6" />,
        color: 'bg-red-500',
        description: 'WhatsApp messages that failed to send'
      },
      {
        id: 'unique-recipients',
        title: 'Unique Recipients',
        value: stats.uniqueRecipients || 0,
        icon: <Phone className="w-6 h-6" />,
        color: 'bg-purple-500',
        description: 'Unique phone numbers reached'
      },
      {
        id: 'conversion',
        title: 'Success Rate',
        value: `${Math.round(stats.successRate || 0)}%`,
        icon: <TrendingUp className="w-6 h-6" />,
        color: 'bg-orange-500',
        description: 'Delivery success rate'
      }
    ];

    return (
      <>
        <div className="grid grid-cols-2 gap-6 mb-8">
          {whatsappInsights.map((insight) => (
            <div
              key={insight.id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => {
                if (insight.id === 'total-sent') {
                  navigate(`/campaign/${id}/activity/whatsapp-all`);
                } else if (insight.id === 'successful-sent') {
                  navigate(`/campaign/${id}/activity/whatsapp-successful`);
                } else if (insight.id === 'failed-sent') {
                  navigate(`/campaign/${id}/activity/whatsapp-failed`);
                } else if (insight.id === 'unique-recipients') {
                  navigate(`/campaign/${id}/activity/whatsapp-recipients`);
                } else if (insight.id === 'conversion') {
                  navigate(`/campaign/${id}/activity/whatsapp-analytics`);
                }
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`${insight.color} text-white p-3 rounded-lg`}>
                  {insight.icon}
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-gray-900">
                    {insight.value}
                  </div>
                  {insight.percentage && insight.id !== 'conversion' && (
                    <div className="text-sm text-gray-500">
                      {insight.percentage}% of total
                    </div>
                  )}
                </div>
              </div>

              <div className="mb-3">
                <h3 className="text-lg font-semibold text-gray-800">{insight.title}</h3>
                <p className="text-sm text-gray-600">{insight.description}</p>
              </div>

              {insight.percentage && insight.id !== 'conversion' && (
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${insight.color}`}
                    style={{ width: `${insight.percentage}%` }}
                  ></div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* WhatsApp Activity Summary */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">WhatsApp Activity Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{stats.totalSent?.toLocaleString() || 0}</div>
              <div className="text-sm text-gray-600">Total WhatsApp Sent</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-emerald-600">
                {Math.round(stats.successRate || 0)}%
              </div>
              <div className="text-sm text-gray-600">Success Rate</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {stats.uniqueRecipients?.toLocaleString() || 0}
              </div>
              <div className="text-sm text-gray-600">Unique Recipients</div>
            </div>
          </div>
        </div>

        {/* Recent WhatsApp Activities */}
        {activities.length > 0 ? (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Recent WhatsApp Activities</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone Number</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Visitor ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Visit ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sent At</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Message</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {activities.map((activity: any) => (
                    <tr key={activity._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {activity.to}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          activity.status === 'sent' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {activity.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {activity.visitorId || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {activity.visitId || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(activity.sentAt).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                        {activity.message || 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Recent WhatsApp Activities</h2>
            <div className="text-center py-8">
              <p className="text-gray-500">No WhatsApp activities found yet.</p>
             </div>
           </div>
         )}
      </>
    );
  };

  // Render Onsite Action Stats (original functionality)
  const renderOnsiteStats = () => {
    return (
      <>
        <div className="grid grid-cols-2 gap-6 mb-8">
          {campaignData.map((insight) => (
            <div
              key={insight.id}
              className={'bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer'}
              onClick={() => {
                if (insight.id === 'appearances') {
                  navigate(`/campaign/${id}/activity/appearances`);
                } else if (insight.id === 'other-clicks') {
                  navigate(`/campaign/${id}/activity/clicks`);
                } else if (insight.id === 'closes') {
                  navigate(`/campaign/${id}/activity/closes`);
                } else if (insight.id === 'convergence') {
                  navigate(`/campaign/${id}/activity/conversions`);
                } else if (insight.id === 'email-submissions') {
                  navigate(`/campaign/${id}/activity/email-submissions`);
                }
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`${insight.color} text-white p-3 rounded-lg`}>
                  {insight.icon}
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-gray-900">
                    {insight.value}
                  </div>
                  {insight.percentage && insight.id !== 'appearances' && insight.id !== 'convergence' && (
                    <div className="text-sm text-gray-500">
                      {insight.percentage}% of interactions
                    </div>
                  )}
                </div>
              </div>

              <div className="mb-3">
                <h3 className="text-lg font-semibold text-gray-800">{insight.title}</h3>
                <p className="text-sm text-gray-600">{insight.description}</p>
              </div>

              {insight.id !== 'appearances' && insight.id !== 'convergence' && (
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${insight.color}`}
                    style={{ width: `${insight.percentage}%` }}
                  ></div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Campaign Summary */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Campaign Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{totalAppearances?.toLocaleString()}</div>
              <div className="text-sm text-gray-600">Total Appearances</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {totalAppearances > 0
                  ? ((totalInteractions / totalAppearances) * 100).toFixed(1) + '%'
                  : '0%'}
              </div>
              <div className="text-sm text-gray-600">Interaction Rate</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {totalInteractions > 0
                  ? ((totalConversion / totalAppearances) * 100).toFixed(1) + '%'
                  : '0%'}
              </div>
              <div className="text-sm text-gray-600">Conversion Rate</div>
            </div>
          </div>
        </div>

        {/* Button Statistics */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Button Statistics</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Button</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Clicks</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Click Rate</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {buttonStats.map((button) => (
                  <tr key={button._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {button.buttonValue}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {button.clickCount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {totalAppearances > 0
                        ? ((button.clickCount / totalAppearances) * 100).toFixed(1) + '%'
                        : '0%'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </>
    );
  };

  return (
    <>
      <BackButton />
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{campaignName}</h1>
            <p className="text-gray-600">
              {campaignCategory === 'Send Action' 
                ? `${campaignSubCategory} Campaign Performance Metrics`
                : 'Monitor your campaign performance and user interactions'
              }
            </p>
            {campaignCategory && campaignSubCategory && (
              <div className="mt-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {campaignCategory} - {campaignSubCategory}
                </span>
              </div>
            )}
            {/* Twilio Number Display for SMS Campaigns */}
            {campaignCategory === 'Send Action' && campaignSubCategory === 'SMS' && smsStats?.twilioNumber && (
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center">
                  <Phone className="w-5 h-5 text-blue-600 mr-2" />
                  <span className="text-sm font-medium text-blue-800">Sending Number:</span>
                  <span className="text-sm text-blue-600 ml-2 font-mono">{smsStats.twilioNumber}</span>
                </div>
              </div>
            )}
          </div>

          {loading ? (
            <div className="text-center py-10">
              <p className="text-gray-500">Loading campaign data...</p>
            </div>
          ) : (
            <>
              {campaignCategory === 'Send Action' && campaignSubCategory === 'SMS' && renderSMSStats()}
              {campaignCategory === 'Send Action' && campaignSubCategory === 'Email' && renderEmailStats()}
              {campaignCategory === 'Send Action' && campaignSubCategory === 'WhatsApp' && renderWhatsAppStats()}
              {campaignCategory !== 'Send Action' && renderOnsiteStats()}
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default CampaignInsights;