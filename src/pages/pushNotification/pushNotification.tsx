import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import PushNotificationForm from '../../components/UserProfile/PushNotificationTesting';
import Me from '../../services/authServices';

interface Website {
  _id: string;
  website: string;
  isPrimary: boolean;
  isActive: boolean;
  pushEnabled: boolean;
  pushMessage?: string;
}

const PushNotification: React.FC = () => {
  const user = useSelector((state: RootState) => state.user.user);
  const [websites, setWebsites] = useState<Website[]>(user?.websites || []);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const updatedUser: any = await Me();
        if (updatedUser?.user?.websites) {
          setWebsites(updatedUser.user.websites);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    // If user data is not available or websites are missing, fetch it
    if (!user?.websites || user.websites.length === 0) {
      fetchUserData();
    } else {
      setWebsites(user.websites);
    }
  }, [user]);

  return (
    <div className="min-h-screen bg-gray-50">
      {websites && websites.length > 0 ? (
        <PushNotificationForm websites={websites} />
      ) : (
        <div className="flex items-center justify-center min-h-screen">
          <p className="text-gray-600">Loading websites...</p>
        </div>
      )}
    </div>
  );
};

export default PushNotification;

