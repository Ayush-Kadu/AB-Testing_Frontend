import React, { useEffect, useState } from 'react';
import { X, MousePointer, Eye, TrendingUp, Mail, MessageSquare, Phone, CheckCircle, AlertCircle } from 'lucide-react';
import { useParams } from 'react-router-dom';
import apiCall from '../../utils/apiInterceptor';
import BackButton from '../common/BackButton';
import { useNavigate } from "react-router-dom";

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
      const campaignListResponse = await apiCall.get("/campaign/get-campaign");
      const campaign = (campaignListResponse.data || []).find((c: any) => c._id === id);
      
      if (!campaign) {
        console.error('Campaign not found');
        return;
      }

      setCampaignCategory(campaign.category || "");
      setCampaignSubCategory(campaign.subCategory || "");
      setCampaignName(campaign.campaignName || campaign.name || "");

      if (campaign.category === 'Send Action') {
        if (campaign.subCategory === 'SMS') {
          await fetchSMSStats();
        } else if (campaign.subCategory === 'Email') {
          await fetchEmailStats();
        } else if (campaign.subCategory === 'WhatsApp') {
          await fetchWhatsAppStats();
        }
      } else {
        await fetchOnsiteStats(campaign);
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
      if (smsResponse.data && smsResponse.data.stats) {
        setSmsStats({
          stats: smsResponse.data.stats,
          recentActivities: smsResponse.data.recentActivities,
          twilioNumber: smsResponse.data.twilioNumber
        });
      } else {
        setSmsStats({
          stats: { totalSent: 0, successfulSent: 0, failedSent: 0, uniqueRecipients: 0, successRate: 0 },
          recentActivities: [],
          twilioNumber: '+19203755303'
        });
      }
    } catch (error) {
      console.error('Error fetching SMS stats:', error);
      setSmsStats({
        stats: { totalSent: 0, successfulSent: 0, failedSent: 0, uniqueRecipients: 0, successRate: 0 },
        recentActivities: [],
        twilioNumber: '+19203755303'
      });
    }
  };

  const fetchEmailStats = async () => {
    try {
      const emailResponse = await apiCall.get(`/campaign/email-activity-stats/${id}`);
      if (emailResponse.data && emailResponse.data.stats) {
        setEmailStats({
          stats: emailResponse.data.stats,
          recentActivities: emailResponse.data.recentActivities
        });
      } else {
        setEmailStats({
          stats: { totalSent: 0, successfulSent: 0, failedSent: 0, uniqueRecipients: 0, successRate: 0 },
          recentActivities: []
        });
      }
    } catch (error) {
      console.error('Error fetching Email stats:', error);
      setEmailStats({
        stats: { totalSent: 0, successfulSent: 0, failedSent: 0, uniqueRecipients: 0, successRate: 0 },
        recentActivities: []
      });
    }
  };

  const fetchWhatsAppStats = async () => {
    try {
      const whatsappResponse = await apiCall.get(`/campaign/whatsapp-activity-stats/${id}`);
      if (whatsappResponse.data && whatsappResponse.data.stats) {
        setWhatsappStats({
          stats: whatsappResponse.data.stats,
          recentActivities: whatsappResponse.data.recentActivities
        });
      } else {
        setWhatsappStats({
          stats: { totalSent: 0, successfulSent: 0, failedSent: 0, uniqueRecipients: 0, successRate: 0 },
          recentActivities: []
        });
      }
    } catch (error) {
      console.error('Error fetching WhatsApp stats:', error);
      setWhatsappStats({
        stats: { totalSent: 0, successfulSent: 0, failedSent: 0, uniqueRecipients: 0, successRate: 0 },
        recentActivities: []
      });
    }
  };

  const fetchOnsiteStats = async (campaign: any) => {
    try {
      const [conversionResponse, campaignResponse, emailSubmissionsResponse, closeResponse]: [any, any, any, any] = await Promise.all([
        apiCall.get(`/campaign/total/conversions/${id}`),
        apiCall.get(`/campaign/campaign-stat/${id}`),
        apiCall.get(`/campaign/total/email-submissions/${id}`),
        apiCall.get(`/campaign/closes/${id}`)
      ]);

      if (campaignResponse.success) {
        setButtonStats(campaignResponse.data);
        const conversionCount = conversionResponse?.totals?.conversions || conversionResponse?.total || 0;
        setTotalConversion(conversionCount);
        setTotalEmailSubmissions(emailSubmissionsResponse.total || 0);

        const appearances = campaignResponse.data.length > 0 ? campaignResponse.data[0].totalAppearances : 0;
        setTotalAppearances(appearances);

        const closeCount = closeResponse?.total || 0;
        const spinClicks = campaignResponse.data
          .filter((btn: ButtonStat) => btn._id && btn._id.startsWith('Spin Result:'))
          .reduce((sum: number, btn: ButtonStat) => sum + btn.clickCount, 0);

        const otherClicks = campaignResponse.data
          .filter((btn: ButtonStat) => btn._id !== '✕' && !(btn._id && btn._id.startsWith('Spin Result:')))
          .reduce((sum: number, btn: ButtonStat) => sum + btn.clickCount, 0);

        const totalInteractions = closeCount + otherClicks + spinClicks;
        const emailSubmissionsCount = emailSubmissionsResponse.total || 0;
        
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
          }
        ];

        if (campaign?.subCategory === 'Spin and win Coupon wheel') {
          dynamicData.push({
            id: 'spin-outcomes',
            title: 'Spin Outcomes',
            value: spinClicks,
            percentage: totalInteractions > 0 ? Math.round((spinClicks / totalInteractions) * 100) : 0,
            icon: <MousePointer className="w-6 h-6" />,
            color: 'bg-yellow-500',
            description: 'Users who spun the wheel and got an offer'
          });
        }

        dynamicData.push(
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
          },
          {
            id: 'feedback-submissions',
            title: 'Submit Feedback Form',
            value: emailSubmissionsCount, // Alternatively, you can use the same count or we can add a specific count later
            percentage: appearances > 0 ? Math.round((emailSubmissionsCount / appearances) * 100) : 0,
            icon: <MessageSquare className="w-6 h-6" />,
            color: 'bg-teal-500',
            description: 'Feedback submitted by users'
          }
        );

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

  const totalInteractions = campaignData.reduce((sum, item) => {
    return item.id === 'closes' || item.id === 'other-clicks' ? sum + (typeof item.value === 'number' ? item.value : 0) : sum;
  }, 0);

  const renderSMSStats = () => {
    const stats = smsStats?.stats || { totalSent: 0, successfulSent: 0, failedSent: 0, uniqueRecipients: 0, successRate: 0 };
    const activities = smsStats?.recentActivities || [];
    
    const smsInsights: CampaignInsight[] = [
      { id: 'total-sent', title: 'Total SMS Sent', value: stats.totalSent || 0, icon: <MessageSquare className="w-6 h-6" />, color: 'bg-blue-500', description: 'Total SMS messages sent' },
      { id: 'successful-sent', title: 'Successfully Sent', value: stats.successfulSent || 0, percentage: stats.totalSent > 0 ? Math.round((stats.successfulSent / stats.totalSent) * 100) : 0, icon: <CheckCircle className="w-6 h-6" />, color: 'bg-green-500', description: 'SMS messages delivered successfully' },
      { id: 'failed-sent', title: 'Failed to Send', value: stats.failedSent || 0, percentage: stats.totalSent > 0 ? Math.round((stats.failedSent / stats.totalSent) * 100) : 0, icon: <AlertCircle className="w-6 h-6" />, color: 'bg-red-500', description: 'SMS messages that failed to send' },
      { id: 'unique-recipients', title: 'Unique Recipients', value: stats.uniqueRecipients || 0, icon: <Phone className="w-6 h-6" />, color: 'bg-purple-500', description: 'Unique phone numbers reached' },
      { id: 'conversion', title: 'Conversion', value: `${Math.round(stats.successRate || 0)}%`, icon: <TrendingUp className="w-6 h-6" />, color: 'bg-orange-500', description: 'Conversion rate from successful deliveries' }
    ];

    return (
      <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {smsInsights.map((insight) => (
            <div
              key={insight.id}
              className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/60 p-6 shadow-sm hover:shadow-md transition-all cursor-pointer"
              onClick={() => {
                if (insight.id === 'total-sent') navigate(`/campaign/${id}/activity/sms-all`);
                else if (insight.id === 'successful-sent') navigate(`/campaign/${id}/activity/sms-successful`);
                else if (insight.id === 'failed-sent') navigate(`/campaign/${id}/activity/sms-failed`);
                else if (insight.id === 'unique-recipients') navigate(`/campaign/${id}/activity/sms-recipients`);
                else if (insight.id === 'conversion') navigate(`/campaign/${id}/activity/sms-analytics`);
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`${insight.color} text-white p-3 rounded-xl`}>{insight.icon}</div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-slate-900 dark:text-white">{insight.value}</div>
                  {insight.percentage && insight.id !== 'conversion' && (
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{insight.percentage}% of total</div>
                  )}
                </div>
              </div>
              <div className="mb-3">
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">{insight.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mt-0.5">{insight.description}</p>
              </div>
              {insight.percentage && insight.id !== 'conversion' && (
                <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-1.5 mt-4">
                  <div className={`h-1.5 rounded-full ${insight.color}`} style={{ width: `${insight.percentage}%` }}></div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/60 p-6 mb-8 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">SMS Activity Summary</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.totalSent?.toLocaleString() || 0}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Total SMS Sent</div>
            </div>
            <div className="text-center p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">{Math.round(stats.successRate || 0)}%</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Conversion</div>
            </div>
            <div className="text-center p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.uniqueRecipients?.toLocaleString() || 0}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Unique Recipients</div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/60 p-6 shadow-sm overflow-hidden">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Recent SMS Activities</h2>
          {activities.length > 0 ? (
            <div className="overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-700">
              <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700 text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-900">
                  <tr>
                    <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Phone Number</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Status</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Visitor ID</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Visit ID</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Sent At</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Message Preview</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Error Message</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                  {activities.map((activity: SMSActivity) => (
                    <tr key={activity._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                      <td className="px-5 py-4 text-sm font-medium text-slate-900 dark:text-white">{activity.to}</td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex px-2.5 py-0.5 text-xs font-semibold rounded-full ${activity.status === 'sent' ? 'bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-400'}`}>
                          {activity.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-500 dark:text-slate-400">{activity.visitorId || 'N/A'}</td>
                      <td className="px-5 py-4 text-sm text-slate-500 dark:text-slate-400">{activity.visitId || 'N/A'}</td>
                      <td className="px-5 py-4 text-sm text-slate-500 dark:text-slate-400">{new Date(activity.sentAt).toLocaleString()}</td>
                      <td className="px-5 py-4 text-sm text-slate-500 dark:text-slate-400 truncate max-w-xs">{activity.message.substring(0, 50)}...</td>
                      <td className="px-5 py-4 text-sm">
                        {activity.status === 'failed' && activity.errorMessage ? (
                          <span className="text-red-600 dark:text-red-400 text-xs" title={activity.errorMessage}>
                            {activity.errorMessage.length > 50 ? activity.errorMessage.substring(0, 50) + '...' : activity.errorMessage}
                          </span>
                        ) : (
                          <span className="text-slate-400 dark:text-slate-600">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center py-6 text-sm text-slate-500 dark:text-slate-400">No SMS activities found yet.</p>
          )}
        </div>
      </>
    );
  };

  const renderEmailStats = () => {
    const stats = emailStats?.stats || { totalSent: 0, successfulSent: 0, failedSent: 0, uniqueRecipients: 0, successRate: 0 };
    const activities = emailStats?.recentActivities || [];

    const emailInsights: CampaignInsight[] = [
      { id: 'total-sent', title: 'Total Emails Sent', value: stats.totalSent || 0, icon: <Mail className="w-6 h-6" />, color: 'bg-blue-500', description: 'Total email messages sent' },
      { id: 'successful-sent', title: 'Successfully Sent', value: stats.successfulSent || 0, percentage: stats.totalSent > 0 ? Math.round((stats.successfulSent / stats.totalSent) * 100) : 0, icon: <CheckCircle className="w-6 h-6" />, color: 'bg-green-500', description: 'Email messages delivered successfully' },
      { id: 'failed-sent', title: 'Failed to Send', value: stats.failedSent || 0, percentage: stats.totalSent > 0 ? Math.round((stats.failedSent / stats.totalSent) * 100) : 0, icon: <AlertCircle className="w-6 h-6" />, color: 'bg-red-500', description: 'Email messages that failed to send' },
      { id: 'unique-recipients', title: 'Unique Recipients', value: stats.uniqueRecipients || 0, icon: <Mail className="w-6 h-6" />, color: 'bg-purple-500', description: 'Unique email addresses reached' },
      { id: 'conversion', title: 'Conversion', value: `${Math.round(stats.successRate || 0)}%`, icon: <TrendingUp className="w-6 h-6" />, color: 'bg-orange-500', description: 'Conversion rate from successful deliveries' }
    ];

    return (
      <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {emailInsights.map((insight) => (
            <div
              key={insight.id}
              className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/60 p-6 shadow-sm hover:shadow-md transition-all cursor-pointer"
              onClick={() => {
                if (insight.id === 'total-sent') navigate(`/campaign/${id}/activity/email-all`);
                else if (insight.id === 'successful-sent') navigate(`/campaign/${id}/activity/email-successful`);
                else if (insight.id === 'failed-sent') navigate(`/campaign/${id}/activity/email-failed`);
                else if (insight.id === 'unique-recipients') navigate(`/campaign/${id}/activity/email-recipients`);
                else if (insight.id === 'conversion') navigate(`/campaign/${id}/activity/email-analytics`);
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`${insight.color} text-white p-3 rounded-xl`}>{insight.icon}</div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-slate-900 dark:text-white">{insight.value}</div>
                  {insight.percentage && insight.id !== 'conversion' && (
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{insight.percentage}% of total</div>
                  )}
                </div>
              </div>
              <div className="mb-3">
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">{insight.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mt-0.5">{insight.description}</p>
              </div>
              {insight.percentage && insight.id !== 'conversion' && (
                <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-1.5 mt-4">
                  <div className={`h-1.5 rounded-full ${insight.color}`} style={{ width: `${insight.percentage}%` }}></div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/60 p-6 mb-8 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Email Activity Summary</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.totalSent?.toLocaleString() || 0}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Total Emails Sent</div>
            </div>
            <div className="text-center p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">{Math.round(stats.successRate || 0)}%</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Conversion</div>
            </div>
            <div className="text-center p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.uniqueRecipients?.toLocaleString() || 0}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Unique Recipients</div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/60 p-6 shadow-sm overflow-hidden">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Recent Email Activities</h2>
          {activities.length > 0 ? (
            <div className="overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-700">
              <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700 text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-900">
                  <tr>
                    <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Email Address</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Status</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Visitor ID</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Visit ID</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Sent At</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Subject</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                  {activities.map((activity: EmailActivity) => (
                    <tr key={activity._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                      <td className="px-5 py-4 text-sm font-medium text-slate-900 dark:text-white">{activity.to}</td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex px-2.5 py-0.5 text-xs font-semibold rounded-full ${activity.status === 'sent' ? 'bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-400'}`}>
                          {activity.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-500 dark:text-slate-400">{activity.visitorId || 'N/A'}</td>
                      <td className="px-5 py-4 text-sm text-slate-500 dark:text-slate-400">{activity.visitId || 'N/A'}</td>
                      <td className="px-5 py-4 text-sm text-slate-500 dark:text-slate-400">{new Date(activity.sentAt).toLocaleString()}</td>
                      <td className="px-5 py-4 text-sm text-slate-500 dark:text-slate-400 max-w-xs truncate">{activity.subject.substring(0, 50)}...</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center py-6 text-sm text-slate-500 dark:text-slate-400">No email activities found yet.</p>
          )}
        </div>
      </>
    );
  };

  const renderWhatsAppStats = () => {
    const stats = whatsappStats?.stats || { totalSent: 0, successfulSent: 0, failedSent: 0, uniqueRecipients: 0, successRate: 0 };
    const activities = whatsappStats?.recentActivities || [];

    const whatsappInsights: CampaignInsight[] = [
      { id: 'total-sent', title: 'Total WhatsApp Sent', value: stats.totalSent || 0, icon: <MessageSquare className="w-6 h-6" />, color: 'bg-green-500', description: 'Total WhatsApp messages sent' },
      { id: 'successful-sent', title: 'Successfully Sent', value: stats.successfulSent || 0, percentage: stats.totalSent > 0 ? Math.round((stats.successfulSent / stats.totalSent) * 100) : 0, icon: <CheckCircle className="w-6 h-6" />, color: 'bg-emerald-500', description: 'WhatsApp messages delivered successfully' },
      { id: 'failed-sent', title: 'Failed to Send', value: stats.failedSent || 0, percentage: stats.totalSent > 0 ? Math.round((stats.failedSent / stats.totalSent) * 100) : 0, icon: <AlertCircle className="w-6 h-6" />, color: 'bg-red-500', description: 'WhatsApp messages that failed to send' },
      { id: 'unique-recipients', title: 'Unique Recipients', value: stats.uniqueRecipients || 0, icon: <Phone className="w-6 h-6" />, color: 'bg-purple-500', description: 'Unique phone numbers reached' },
      { id: 'conversion', title: 'Success Rate', value: `${Math.round(stats.successRate || 0)}%`, icon: <TrendingUp className="w-6 h-6" />, color: 'bg-orange-500', description: 'Delivery success rate' }
    ];

    return (
      <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {whatsappInsights.map((insight) => (
            <div
              key={insight.id}
              className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/60 p-6 shadow-sm hover:shadow-md transition-all cursor-pointer"
              onClick={() => {
                if (insight.id === 'total-sent') navigate(`/campaign/${id}/activity/whatsapp-all`);
                else if (insight.id === 'successful-sent') navigate(`/campaign/${id}/activity/whatsapp-successful`);
                else if (insight.id === 'failed-sent') navigate(`/campaign/${id}/activity/whatsapp-failed`);
                else if (insight.id === 'unique-recipients') navigate(`/campaign/${id}/activity/whatsapp-recipients`);
                else if (insight.id === 'conversion') navigate(`/campaign/${id}/activity/whatsapp-analytics`);
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`${insight.color} text-white p-3 rounded-xl`}>{insight.icon}</div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-slate-900 dark:text-white">{insight.value}</div>
                  {insight.percentage && insight.id !== 'conversion' && (
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{insight.percentage}% of total</div>
                  )}
                </div>
              </div>
              <div className="mb-3">
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">{insight.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mt-0.5">{insight.description}</p>
              </div>
              {insight.percentage && insight.id !== 'conversion' && (
                <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-1.5 mt-4">
                  <div className={`h-1.5 rounded-full ${insight.color}`} style={{ width: `${insight.percentage}%` }}></div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/60 p-6 mb-8 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">WhatsApp Activity Summary</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.totalSent?.toLocaleString() || 0}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Total WhatsApp Sent</div>
            </div>
            <div className="text-center p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{Math.round(stats.successRate || 0)}%</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Success Rate</div>
            </div>
            <div className="text-center p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.uniqueRecipients?.toLocaleString() || 0}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Unique Recipients</div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/60 p-6 shadow-sm overflow-hidden">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Recent WhatsApp Activities</h2>
          {activities.length > 0 ? (
            <div className="overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-700">
              <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700 text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-900">
                  <tr>
                    <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Phone Number</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Status</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Visitor ID</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Visit ID</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Sent At</th>
                    <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Message</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                  {activities.map((activity: any) => (
                    <tr key={activity._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                      <td className="px-5 py-4 text-sm text-slate-900 dark:text-white">{activity.to}</td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${activity.status === 'sent' ? 'bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-400'}`}>
                          {activity.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-500 dark:text-slate-400">{activity.visitorId || 'N/A'}</td>
                      <td className="px-5 py-4 text-sm text-slate-500 dark:text-slate-400">{activity.visitId || 'N/A'}</td>
                      <td className="px-5 py-4 text-sm text-slate-500 dark:text-slate-400">{new Date(activity.sentAt).toLocaleString()}</td>
                      <td className="px-5 py-4 text-sm text-slate-500 dark:text-slate-400 max-w-xs truncate">{activity.message || 'N/A'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center py-6 text-sm text-slate-500 dark:text-slate-400">No WhatsApp activities found yet.</p>
          )}
        </div>
      </>
    );
  };

  const renderOnsiteStats = () => {
    return (
      <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {campaignData.map((insight) => (
            <div
              key={insight.id}
              className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/60 p-6 shadow-sm hover:shadow-md transition-all cursor-pointer"
              onClick={() => {
                if (insight.id === 'appearances') navigate(`/campaign/${id}/activity/appearances`);
                else if (insight.id === 'other-clicks') navigate(`/campaign/${id}/activity/clicks`);
                else if (insight.id === 'closes') navigate(`/campaign/${id}/activity/closes`);
                else if (insight.id === 'convergence') navigate(`/campaign/${id}/activity/conversions`);
                else if (insight.id === 'email-submissions') navigate(`/campaign/${id}/activity/email-submissions`);
                else if (insight.id === 'feedback-submissions') navigate(`/campaign/${id}/activity/feedback-submissions`);
                else if (insight.id === 'spin-outcomes') navigate(`/campaign/${id}/activity/spin-outcomes`);
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`${insight.color} text-white p-3 rounded-xl`}>{insight.icon}</div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-slate-900 dark:text-white">{insight.value}</div>
                  {insight.percentage && insight.id !== 'appearances' && insight.id !== 'convergence' && (
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{insight.percentage}% of interactions</div>
                  )}
                </div>
              </div>
              <div className="mb-3">
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">{insight.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mt-0.5">{insight.description}</p>
              </div>
              {insight.id !== 'appearances' && insight.id !== 'convergence' && (
                <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-1.5 mt-4">
                  <div className={`h-1.5 rounded-full ${insight.color}`} style={{ width: `${insight.percentage}%` }}></div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/60 p-6 mb-8 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Campaign Summary</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{totalAppearances?.toLocaleString()}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Total Appearances</div>
            </div>
            <div className="text-center p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {totalAppearances > 0 ? ((totalInteractions / totalAppearances) * 100).toFixed(1) + '%' : '0%'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Interaction Rate</div>
            </div>
            <div className="text-center p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {totalInteractions > 0 ? ((totalConversion / totalAppearances) * 100).toFixed(1) + '%' : '0%'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Conversion Rate</div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/60 p-6 shadow-sm overflow-hidden">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Button Statistics</h2>
          <div className="overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-700">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700 text-left border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-900">
                <tr>
                  <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Button</th>
                  <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Clicks</th>
                  <th className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">Click Rate</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                {buttonStats.map((button) => (
                  <tr key={button._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                    <td className="px-5 py-4 text-sm font-medium text-slate-900 dark:text-white">{button.buttonValue}</td>
                    <td className="px-5 py-4 text-sm text-slate-500 dark:text-slate-400">{button.clickCount}</td>
                    <td className="px-5 py-4 text-sm text-slate-500 dark:text-slate-400">
                      {totalAppearances > 0 ? ((button.clickCount / totalAppearances) * 100).toFixed(1) + '%' : '0%'}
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
      <div className="p-6 bg-slate-50 dark:bg-slate-900 min-h-screen transition-colors duration-200">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-2">{campaignName}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {campaignCategory === 'Send Action' 
                ? `${campaignSubCategory} Campaign Performance Metrics`
                : 'Monitor your campaign performance and user interactions'
              }
            </p>
            {campaignCategory && campaignSubCategory && (
              <div className="mt-2.5">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-400 border border-blue-200 dark:border-blue-900/50">
                  {campaignCategory} - {campaignSubCategory}
                </span>
              </div>
            )}
            
            {campaignCategory === 'Send Action' && campaignSubCategory === 'SMS' && smsStats?.twilioNumber && (
              <div className="mt-4 p-3.5 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40 rounded-xl">
                <div className="flex items-center">
                  <Phone className="w-4 h-4 text-blue-600 dark:text-blue-400 mr-2" />
                  <span className="text-xs sm:text-sm font-semibold text-blue-900 dark:text-blue-300">Sending Number:</span>
                  <span className="text-xs sm:text-sm text-blue-600 dark:text-blue-400 ml-2 font-mono">{smsStats.twilioNumber}</span>
                </div>
              </div>
            )}
          </div>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-sm text-slate-500 dark:text-slate-400 animate-pulse">Loading campaign data...</p>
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