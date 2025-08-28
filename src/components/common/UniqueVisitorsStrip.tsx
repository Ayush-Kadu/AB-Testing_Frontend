import React, { useState, useEffect } from 'react';
import apiCall from '../../utils/apiInterceptor';
import { FaUserClock, FaUserFriends } from "react-icons/fa";

interface DailyVisitor {
  uniqueVisitorCount: number;
}

interface MonthlyVisitor {
  uniqueVisitorCount: number;
  dateRange: string;
  startDate: string;
  endDate: string;
}

interface UniqueVisitorsData {
  daily: DailyVisitor | null;
  monthly: MonthlyVisitor;
}

interface ApiResponse {
  success: boolean;
  data: UniqueVisitorsData;
}

const UniqueVisitorsStrip: React.FC = () => {
  const [visitorData, setVisitorData] = useState<UniqueVisitorsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUniqueVisitors = async () => {
      try {
        setLoading(true);
        const response = await apiCall.get('/dashboard/unique-visitors-since-signup') as ApiResponse;

        if (response.success) {
          setVisitorData(response.data);
        } else {
          setError('Failed to fetch visitor data');
        }
      } catch (err) {
        console.error('Error fetching unique visitors:', err);
        setError('Failed to load visitor data');
      } finally {
        setLoading(false);
      }
    };

    fetchUniqueVisitors();
  }, []);

  if (loading) {
    return (
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white">
        <div className="animate-pulse">
          <div className="h-4 bg-white bg-opacity-20 rounded w-3/4 mb-2"></div>
          <div className="h-6 bg-white bg-opacity-20 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gradient-to-r from-red-500 to-pink-600 rounded-lg p-6 text-white">
        <div className="flex items-center">
          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (!visitorData) return null;

  const dailyCount = visitorData.daily?.uniqueVisitorCount || 0;
  const monthlyCount = visitorData.monthly?.uniqueVisitorCount || 0;

  return (
    <div className="flex flex-col md:flex-row gap-6 w-full">
      {/* DAU */}
      <div className="flex flex-1 items-center justify-between rounded-lg p-4 text-white bg-gradient-to-r from-green-500 to-teal-600 shadow-md">
        <div className="flex items-center gap-4">
          <FaUserClock size={32} />
          <div>
            <p className="text-lg text-green-100">Daily Active Users</p>
            <p className="text-xs text-green-200">Today</p>
          </div>
        </div>
        <span className="text-4xl md:text-6xl font-extrabold">{dailyCount}</span>
      </div>

      {/* MAU */}
      <div className="flex flex-1 items-center justify-between rounded-lg p-4 text-white bg-gradient-to-r from-purple-500 to-pink-600 shadow-md">
        <div className="flex items-center gap-4">
          <FaUserFriends size={32} />
          <div>
            <p className="text-lg text-purple-100">Monthly Active Users</p>
            <p className="text-xs text-purple-200">{visitorData?.monthly?.dateRange}</p>
          </div>
        </div>
        <span className="text-4xl md:text-6xl font-extrabold">{monthlyCount}</span>
      </div>
    </div>
  );
};

export default UniqueVisitorsStrip;
