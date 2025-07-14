import React, { useEffect, useState } from 'react';
import { X, MousePointer, Eye, TrendingUp } from 'lucide-react'; // Added TrendingUp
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
  value: number | string; // Modified to allow string for percentage
  percentage?: number;
  icon: React.ReactNode;
  color: string;
  description: string;
}

const CampaignInsights: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [buttonStats, setButtonStats] = useState<ButtonStat[]>([]);
  const [totalAppearances, setTotalAppearances] = useState(0);
  const [campaignData, setCampaignData] = useState<any[]>([]);
  const [campaignName, setCampaignName] = useState<any>('');
  const [totalConversion, setTotalConversion] = useState(0);
  const [campaignSubCategory, setCampaignSubCategory] = useState<string>("");

  const fetchCampaign = async () => {
    try {
      // Make all API calls in parallel
      const [conversionResponse, campaignResponse, campaignListResponse]: [any, any, any] = await Promise.all([
        apiCall.get(`/campaign/total/conversions/${id}`),
        apiCall.get(`/campaign/campaign-stat/${id}`),
        apiCall.get("/campaign/get-campaign")
      ]);

      if (campaignResponse.success) {
        setButtonStats(campaignResponse.data);
        setTotalConversion(conversionResponse.totals.conversions);

        // Calculate total appearances (should be the same for all buttons)
        const appearances = campaignResponse.data.length > 0 ? campaignResponse.data[0].totalAppearances : 0;
        const name = campaignResponse.data.length > 0 ? campaignResponse.data[0].campaignName : '';
        setTotalAppearances(appearances);
        setCampaignName(name);

        // Find the campaign in the list and set subCategory
        const campaign = (campaignListResponse.data || []).find((c: any) => c._id === id);
        setCampaignSubCategory(campaign?.subCategory || "");

        // Calculate total closes (✕ button)
        const closeStat = campaignResponse.data.find((btn: ButtonStat) => btn._id === '✕');
        const closeCount = closeStat ? closeStat.clickCount : 0;

        // Calculate other button clicks
        const otherClicks = campaignResponse.data
          .filter((btn: ButtonStat) => btn._id !== '✕')
          .reduce((sum: number, btn: ButtonStat) => sum + btn.clickCount, 0);

        // Calculate total interactions
        const totalInteractions = closeCount + otherClicks;
        console.log('totalInteractions: ', totalInteractions);

        // Calculate conversion rate using the conversionResponse we got first
        // const conversionRate = totalInteractions > 0
        //   ? ((conversionResponse.totals.conversions / appearances) * 100).toFixed(1)
        //   : '0.0';

        // Generate dynamic campaign data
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
            title: 'Campaign Closes',
            value: closeCount,
            percentage: totalInteractions > 0 ? Math.round((closeCount / totalInteractions) * 100) : 0,
            icon: <X className="w-6 h-6" />,
            color: 'bg-red-500',
            description: 'Users who closed the campaign'
          },
          {
            id: 'convergence',
            title: 'Total Conversions',
            value: `${conversionResponse.totals.conversions}`, // Display as percentage string
            icon: <TrendingUp className="w-6 h-6" />,
            color: 'bg-purple-500',
            description: 'Total conversions of users'
          }
        ];

        setCampaignData(dynamicData);
      }
    } catch (error) {
      console.error('Error fetching campaign data:', error);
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

  return (
    <>
      <BackButton />
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{campaignName}</h1>
            <p className="text-gray-600">Monitor your campaign performance and user interactions</p>
          </div>

          {campaignData.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-6 mb-8">
                {campaignData.map((insight) => (
                  <div
                    key={insight.id}
                    className={'bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer'}
                    onClick={() => {
                      // Only make clickable if not the "convergence" card
                      // if (insight.id !== 'convergence') {
                      if (insight.id === 'appearances') {
                        navigate(`/campaign/${id}/activity/appearances`);
                      } else if (insight.id === 'other-clicks') {
                        navigate(`/campaign/${id}/activity/clicks`);
                      } else if (insight.id === 'closes') {
                        navigate(`/campaign/${id}/activity/closes`);
                      } else if (insight.id === 'convergence') {
                        navigate(`/campaign/${id}/activity/conversions`);
                      }
                      // }
                    }}
                  >
                    {/* Rest of the card content remains the same */}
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

              {/* Tracking Parameters */}
              <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                <h2 className="text-xl font-bold text-gray-900 mb-4 text-center">Tracking Parameters</h2>
                <div className="text-sm bg-gray-50 p-4 rounded-lg shadow-sm border text-center">
                  {(() => {
                    const trackingParamsMap: Record<string, string[]> = {
                      Email: ["Emails Sent", "Delivery Rate", "Open Rate", "Click Rate", "Reply Rate", "Bounce Rate"],
                      SMS: ["SMS Sent", "Delivery Rate", "Click Rate", "Reply Rate"],
                      "Light Box Popup": ["Total Appearances", "Button Clicks", "Campaign Closes", "Conversion Rate", "Engagement Time", "Scroll Depth"],
                      "Full Screen Welcome Mat": ["Total Appearances", "Button Clicks", "Campaign Closes", "Conversion Rate", "Engagement Time", "Scroll Depth"],
                      "Content Unlock": ["Total Appearances", "Button Clicks", "Campaign Closes", "Conversion Rate", "Engagement Time", "Scroll Depth"],
                      "Side Bar": ["Total Appearances", "Button Clicks", "Campaign Closes", "Conversion Rate", "Engagement Time", "Scroll Depth"],
                      "Side In scroll Bar": ["Total Appearances", "Button Clicks", "Campaign Closes", "Conversion Rate", "Engagement Time", "Scroll Depth"],
                      "Floating Bar": ["Total Appearances", "Button Clicks", "Campaign Closes", "Conversion Rate", "Engagement Time", "Scroll Depth"],
                      "Inline Form": ["Total Appearances", "Button Clicks", "Campaign Closes", "Conversion Rate", "Engagement Time", "Scroll Depth"],
                      "CowntDown Timer": ["Total Appearances", "Button Clicks", "Campaign Closes", "Conversion Rate", "Engagement Time", "Scroll Depth"],
                    };
                    const params = trackingParamsMap[campaignSubCategory] || ["Total Appearances", "Button Clicks", "Campaign Closes", "Conversion Rate"];
                    return (
                      <div className="flex flex-wrap gap-2 justify-center">
                        {params.map((param) => (
                          <span key={param}><CheckCircleIcon className="text-green-600 mr-1" fontSize="small" />{param}</span>
                        ))}
                      </div>
                    );
                  })()}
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
          ) : (
            <div className="text-center py-10">
              <p className="text-gray-500">Loading campaign data...</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default CampaignInsights;