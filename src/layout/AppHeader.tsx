import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../store/store";

import { useSidebar } from "../context/SidebarContext";
import { ThemeToggleButton } from "../components/common/ThemeToggleButton";
import UserDropdown from "../components/header/UserDropdown";
import { ScriptActions } from "../components/common/CopyScript";
import apiCall from "../utils/apiInterceptor";


const AppHeader: React.FC = () => {
  const user = useSelector((state: RootState) => state.user.user);
  const [isApplicationMenuOpen, setApplicationMenuOpen] = useState(false);

  const [visitorData, setVisitorData] = useState<{
    daily: { uniqueVisitorCount: number; dateRange: string } | null;
    monthly: { uniqueVisitorCount: number; dateRange: string; startDate: string; endDate: string };
  } | null>(null);

  const { isMobileOpen, toggleSidebar, toggleMobileSidebar } = useSidebar();

  const fetchUniqueVisitors = async () => {
    try {
      const response: any = await apiCall.get('/dashboard/unique-visitors-since-signup');
      if (response.success) {
        setVisitorData(response.data);
      }
    } catch (err) {
      console.error('Error fetching unique visitors:', err);
    }
  };

  useEffect(() => {
    fetchUniqueVisitors();
  }, [])

  const handleToggle = () => {
    if (window.innerWidth >= 991) {
      toggleSidebar();
    } else {
      toggleMobileSidebar();
    }
  };

  const toggleApplicationMenu = () => {
    setApplicationMenuOpen(!isApplicationMenuOpen);
  };

  // Function to clear cookies from user's active website
  const handleDeleteCookies = () => {
    const website = user?.websites || [];
    const primaryWebsite = website.filter((el: any) => el.isPrimary);

    if (primaryWebsite?.length) {
      const websiteData = primaryWebsite[0] as any;

      if (!websiteData.isActive) {
        alert('❌ Please activate your primary website to delete cookies.\n\nYour primary website is currently inactive. Please activate it in your account settings first.');
        return;
      }

      const userWebsite = websiteData.website;
      const separator = userWebsite.includes('?') ? '&' : '?';
      const deleteUrl = `${userWebsite}${separator}delete_cookies=true`;
      const newWindow = window.open(deleteUrl, '_blank');

      if (newWindow) {
        alert(`✅ Cookie deletion initiated!\n\nYour website (${userWebsite}) has been opened in a new tab.\n\nA confirmation dialog will automatically appear asking if you want to delete all cookies.\n\nClick "OK" to proceed with deletion or "Cancel" to abort.\n\nThe page will automatically refresh after the process completes.`);
      } else {
        alert(`❌ Popup blocked!\n\nPlease allow popups for this site and try again.\n\nOr manually visit: ${deleteUrl}`);
      }
    } else {
      alert('❌ No primary website found!\n\nPlease set a primary website in your account settings first.');
    }
  };

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <header className="sticky top-0 w-full bg-white border-b border-gray-200 z-99999 dark:border-gray-800 dark:bg-gray-900">
      {/* Container row setup: Changed flex-col to lg:flex-row and enforced items-center for a crisp single line look */}
      <div className="flex flex-col w-full grow lg:flex-row lg:items-center lg:justify-between lg:px-6">

        {/* Left Side: Sidebar Hamburger and Mobile Dropdown Action Trigger */}
        <div className="flex items-center justify-between w-full p-3 border-b border-gray-200 dark:border-gray-800 lg:w-auto lg:border-b-0 lg:px-0 lg:py-4">
          <button
            onClick={toggleApplicationMenu}
            className="flex items-center justify-center w-10 h-10 text-gray-700 rounded-lg hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 lg:hidden"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path fillRule="evenodd" clipRule="evenodd" d="M5.99902 10.4951C6.82745 10.4951 7.49902 11.1667 7.49902 11.9951V12.0051C7.49902 12.8335 6.82745 13.5051 5.99902 13.5051C5.1706 13.5051 4.49902 12.8335 4.49902 12.0051V11.9951C4.49902 11.1667 5.1706 10.4951 5.99902 10.4951ZM17.999 10.4951C18.8275 10.4951 19.499 11.1667 19.499 11.9951V12.0051C19.499 12.8335 18.8275 13.5051 17.999 13.5051C17.1706 13.5051 16.499 12.8335 16.499 12.0051V11.9951C16.499 11.1667 17.1706 10.4951 17.999 10.4951ZM13.499 11.9951C13.499 11.1667 12.8275 10.4951 11.999 10.4951C11.1706 10.4951 10.499 11.1667 10.499 11.9951V12.0051C10.499 12.8335 11.1706 13.5051 11.999 13.5051C12.8275 13.5051 13.499 12.8335 13.499 12.0051V11.9951Z" fill="currentColor" />
            </svg>
          </button>
          {/* right side  humbager and mobile dropdown trigger container */}
          <button
            className="flex items-center justify-center w-10 h-10 text-gray-500 rounded-lg border border-gray-200 dark:border-gray-800 dark:text-gray-400 lg:hidden"
            onClick={toggleMobileSidebar}
            aria-label="Toggle Sidebar"
          >
            {isMobileOpen ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M6.21967 7.28131C5.92678 6.98841 5.92678 6.51354 6.21967 6.22065C6.51256 5.92775 6.98744 5.92775 7.28033 6.22065L11.999 10.9393L16.7176 6.22078C17.0105 5.92789 17.4854 5.92788 17.7782 6.22078C18.0711 6.51367 18.0711 6.98855 17.7782 7.28144L13.0597 12L17.7782 16.7186C18.0711 17.0115 18.0711 17.4863 17.7782 17.7792C17.4854 18.0721 17.0105 18.0721 16.7176 17.7792L11.999 13.0607L7.28033 17.7794C6.98744 18.0722 6.51256 18.0722 6.21967 17.7794C5.92678 17.4865 5.92678 17.0116 6.21967 16.7187L10.9384 12L6.21967 7.28131Z"
                  fill="currentColor"
                />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path
                  d="M3 5H17M3 10H13M3 15H17"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </button>
        </div>

        {/* Right Side Control Toolbar Action Grid Container */}
        <div
          className={`${isApplicationMenuOpen ? "flex" : "hidden"} flex-col items-center gap-4 px-5 py-4 lg:flex lg:flex-row lg:grow lg:justify-end lg:px-0 lg:py-0 shadow-md lg:shadow-none bg-white dark:bg-gray-900 lg:bg-transparent`}
        >
          {/* Main Action Flex Container — changed to ensure proper flex-row styling */}
          <div className="flex flex-row items-center justify-end gap-3 w-full lg:w-auto">

            {/* Action Badges Block */}
            <div className="flex items-center gap-2">
              {/* DAU Badge */}
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-bold cursor-pointer relative group">
                {visitorData?.daily?.uniqueVisitorCount || 0}
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-3 py-2 bg-black text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50 pointer-events-none">
                  <div className="text-left">
                    <div className="font-bold flex items-center gap-2">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                        <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                      </svg>
                      DAU: {visitorData?.daily?.uniqueVisitorCount || 0}
                    </div>
                    <div>Daily Active Users</div>
                    <div className="text-blue-300 font-medium">
                      {visitorData?.daily?.dateRange ? `Today (${visitorData.daily.dateRange.split(' to ')[0]})` : 'Today'}
                    </div>
                  </div>
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-black"></div>
                </div>
              </div>

              {/* MAU Badge */}
              <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold cursor-pointer relative group">
                {visitorData?.monthly?.uniqueVisitorCount || 0}
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-3 py-2 bg-black text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50 pointer-events-none">
                  <div className="text-left">
                    <div className="font-bold flex items-center gap-2">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                        <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                      </svg>
                      MAU: {visitorData?.monthly?.uniqueVisitorCount || 0}
                    </div>
                    <div>Monthly Active Users</div>
                    <div className="text-blue-300 font-medium">{visitorData?.monthly?.dateRange || ''}</div>
                  </div>
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-black"></div>
                </div>
              </div>
            </div>

            {/* Utility Interaction Items */}
            <ScriptActions />
            <ThemeToggleButton />

            {/* Cookie Trash Trigger Button */}
            <button
              onClick={handleDeleteCookies}
              className="flex items-center justify-center w-10 h-10 text-gray-700 rounded-lg hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 transition-colors duration-200"
              title="Delete All Cookies"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 6H5H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6H19Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            {/* Profile Dropdown */}
            <UserDropdown />
          </div>
        </div>

      </div>
    </header>
  );
};

export default AppHeader;