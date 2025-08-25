import React, { useState, useEffect } from 'react';
import apiCall from '../../utils/apiInterceptor';

interface UniqueVisitorsData {
  uniqueVisitorCount: number;
  dateRange: string;
  startDate: string;
  endDate: string;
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

  if (!visitorData) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white shadow-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <div className="mr-4">
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-1">
              You got <span className="text-2xl font-bold">{visitorData.uniqueVisitorCount}</span> unique visitors
            </h3>
            <p className="text-blue-100 text-sm">
              From {visitorData.dateRange}
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold">{visitorData.uniqueVisitorCount}</div>
          <div className="text-blue-100 text-xs">Unique Visitors</div>
        </div>
      </div>
    </div>
  );
};

export default UniqueVisitorsStrip;
