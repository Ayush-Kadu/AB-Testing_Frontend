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
  const [visitorWarning, setVisitorWarning] = useState<{
    show: boolean;
    percentage: number;
    remaining: number;
    max: number;
  }>({
    show: false,
    percentage: 0,
    remaining: 0,
    max: 0
  });

  const { isMobileOpen, toggleSidebar, toggleMobileSidebar } = useSidebar();

  const fetchVisitorLimit = async () => {
    try {
      const response: any = await apiCall.get("visitors/get-visitor-limit");

      if (response.success) {
        const { maxVisitors, currentVisitorCount } = response.data;
        const remainingSlots = maxVisitors - currentVisitorCount;
        const percentageRemaining = (remainingSlots / maxVisitors) * 100;

        if (percentageRemaining <= 10) {
          setVisitorWarning({
            show: true,
            percentage: Math.round(percentageRemaining),
            remaining: remainingSlots,
            max: maxVisitors
          });
        } else {
          setVisitorWarning({
            show: false,
            percentage: 0,
            remaining: 0,
            max: 0
          });
        }
      } else {
        console.log(response.message);

      }
    } catch (error) {
      console.error("Error fetching visitor limit:", error);
    }
  };

  useEffect(() => {
    fetchVisitorLimit();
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
    const activeWebsite = website.filter((el: any) => el.isPrimary);
    
    if (activeWebsite?.length) {
      const userWebsite = (activeWebsite[0] as any).website;
      
      // Create a script that shows confirmation and deletes cookies
      const deleteCookiesScript = `
        (function() {
          // Show confirmation dialog
          const confirmed = confirm('🧹 Delete All Cookies?\\n\\nThis will delete:\\n• All cookies\\n• localStorage data\\n• sessionStorage data\\n• IndexedDB data\\n\\nThe page will refresh after deletion.\\n\\nClick OK to proceed or Cancel to abort.');
          
          if (!confirmed) {
            console.log('❌ Cookie deletion cancelled by user');
            return;
          }
          
          console.log('🔍 Starting cookie deletion process...');
          
          // Function to clear all cookies
          function clearAllCookies() {
            const cookies = document.cookie.split(';');
            let deletedCount = 0;
            
            for (let i = 0; i < cookies.length; i++) {
              const cookie = cookies[i];
              const eqPos = cookie.indexOf('=');
              const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
              
              if (name) {
                // Delete cookie from current domain
                document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                
                // Delete cookie from root domain
                const domainParts = window.location.hostname.split('.');
                if (domainParts.length > 1) {
                  const rootDomain = '.' + domainParts.slice(-2).join('.');
                  document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=' + rootDomain + ';';
                }
                
                deletedCount++;
              }
            }
            
            return deletedCount;
          }
          
          // Function to clear all storage
          function clearAllStorage() {
            let clearedItems = 0;
            
            // Clear localStorage
            try {
              const localStorageCount = localStorage.length;
              localStorage.clear();
              clearedItems += localStorageCount;
            } catch (e) {
              console.warn('Could not clear localStorage:', e);
            }
            
            // Clear sessionStorage
            try {
              const sessionStorageCount = sessionStorage.length;
              sessionStorage.clear();
              clearedItems += sessionStorageCount;
            } catch (e) {
              console.warn('Could not clear sessionStorage:', e);
            }
            
            // Clear IndexedDB
            if ('indexedDB' in window) {
              try {
                indexedDB.databases().then(databases => {
                  databases.forEach(db => {
                    if (db.name) {
                      indexedDB.deleteDatabase(db.name);
                      clearedItems++;
                    }
                  });
                });
              } catch (e) {
                console.warn('Could not clear IndexedDB:', e);
              }
            }
            
            return clearedItems;
          }
          
          // Execute the cleanup
          const deletedCookies = clearAllCookies();
          const clearedStorage = clearAllStorage();
          
          // Show success message
          const message = \`✅ Cookie deletion completed!\\n\\nDeleted \${deletedCookies} cookies\\nCleared \${clearedStorage} storage items\\n\\nPage will refresh in 3 seconds...\`;
          
          // Create a nice notification
          const notification = document.createElement('div');
          notification.style.cssText = \`
            position: fixed;
            top: 20px;
            right: 20px;
            background: #10b981;
            color: white;
            padding: 16px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 999999;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            font-size: 14px;
            line-height: 1.4;
            max-width: 300px;
            white-space: pre-line;
          \`;
          notification.textContent = message;
          document.body.appendChild(notification);
          
          // Remove notification after 3 seconds and refresh
          setTimeout(() => {
            if (notification.parentNode) {
              notification.parentNode.removeChild(notification);
            }
            // Refresh the page
            window.location.reload();
          }, 3000);
          
          console.log(\`🎉 Cookie deletion completed: \${deletedCookies} cookies, \${clearedStorage} storage items\`);
        })();
      `;
      
      // Open user's website in a new tab
      const newWindow = window.open(userWebsite, '_blank');
      
      if (newWindow) {
        // Wait for the page to load, then inject the script
        setTimeout(() => {
          try {
            // Create a script element and inject it
            const script = newWindow.document.createElement('script');
            script.textContent = deleteCookiesScript;
            newWindow.document.head.appendChild(script);
            
            // Show success message in the dashboard
            alert(`✅ Cookie deletion script injected!\n\nYour website (${userWebsite}) has been opened in a new tab.\n\nA confirmation dialog will appear asking if you want to delete all cookies.\n\nClick "OK" to proceed with deletion or "Cancel" to abort.`);
            
          } catch (error) {
            console.error('Error injecting script:', error);
            alert(`❌ Could not inject script automatically.\n\nPlease manually run this in the browser console:\n\n${deleteCookiesScript}`);
          }
        }, 2000); // Wait 2 seconds for page to load
        
      } else {
        alert(`❌ Popup blocked!\n\nPlease allow popups for this site and try again.\n\nOr manually visit: ${userWebsite}\n\nThen run this in browser console:\n\n${deleteCookiesScript}`);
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
    <header className="sticky top-0 flex w-full bg-white border-gray-200 z-99999 dark:border-gray-800 dark:bg-gray-900 lg:border-b">
      <div className="flex flex-col items-center justify-between grow lg:flex-row lg:px-6">
        <div className="flex items-center justify-between w-full gap-2 px-3 py-3 border-b border-gray-200 dark:border-gray-800 sm:gap-4 lg:justify-normal lg:border-b-0 lg:px-0 lg:py-4">
          

          <button
            className="items-center justify-center w-10 h-10 text-gray-500 border-gray-200 rounded-lg z-99999 dark:border-gray-800 lg:flex dark:text-gray-400 lg:h-[30px] lg:w-[30px] lg:border" style={{position:"absolute",left: 0,borderRadius: "0 5px 5px 0",border: 0,top:0}}
            onClick={handleToggle}
            aria-label="Toggle Sidebar"
          >
            {isMobileOpen ? (
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M6.21967 7.28131C5.92678 6.98841 5.92678 6.51354 6.21967 6.22065C6.51256 5.92775 6.98744 5.92775 7.28033 6.22065L11.999 10.9393L16.7176 6.22078C17.0105 5.92789 17.4854 5.92788 17.7782 6.22078C18.0711 6.51367 18.0711 6.98855 17.7782 7.28144L13.0597 12L17.7782 16.7186C18.0711 17.0115 18.0711 17.4863 17.7782 17.7792C17.4854 18.0721 17.0105 18.0721 16.7176 17.7792L11.999 13.0607L7.28033 17.7794C6.98744 18.0722 6.51256 18.0722 6.21967 17.7794C5.92678 17.4865 5.92678 17.0116 6.21967 16.7187L10.9384 12L6.21967 7.28131Z"
                  fill="currentColor"
                />
              </svg>
            ) : (
              <svg
                width="22"
                height="18"
                viewBox="0 0 16 12"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M0.583252 1C0.583252 0.585788 0.919038 0.25 1.33325 0.25H14.6666C15.0808 0.25 15.4166 0.585786 15.4166 1C15.4166 1.41421 15.0808 1.75 14.6666 1.75L1.33325 1.75C0.919038 1.75 0.583252 1.41422 0.583252 1ZM0.583252 11C0.583252 10.5858 0.919038 10.25 1.33325 10.25L14.6666 10.25C15.0808 10.25 15.4166 10.5858 15.4166 11C15.4166 11.4142 15.0808 11.75 14.6666 11.75L1.33325 11.75C0.919038 11.75 0.583252 11.4142 0.583252 11ZM1.33325 5.25C0.919038 5.25 0.583252 5.58579 0.583252 6C0.583252 6.41421 0.919038 6.75 1.33325 6.75L7.99992 6.75C8.41413 6.75 8.74992 6.41421 8.74992 6C8.74992 5.58579 8.41413 5.25 7.99992 5.25L1.33325 5.25Z"
                  fill="currentColor"
                />
              </svg>
            )}
            {/* Cross Icon */}
          </button>

          {/* <Link to="/" className="lg:hidden">
            <img
              className="dark:hidden"
              src="https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/technians-logo.jpg"
              alt="Logo"
            />
            <img
              className="hidden dark:block"
              src="https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/technians-logo.jpg"
              alt="Logo"
            />
          </Link> */}

          <button
            onClick={toggleApplicationMenu}
            className="flex items-center justify-center w-10 h-10 text-gray-700 rounded-lg z-99999 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 lg:hidden"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M5.99902 10.4951C6.82745 10.4951 7.49902 11.1667 7.49902 11.9951V12.0051C7.49902 12.8335 6.82745 13.5051 5.99902 13.5051C5.1706 13.5051 4.49902 12.8335 4.49902 12.0051V11.9951C4.49902 11.1667 5.1706 10.4951 5.99902 10.4951ZM17.999 10.4951C18.8275 10.4951 19.499 11.1667 19.499 11.9951V12.0051C19.499 12.8335 18.8275 13.5051 17.999 13.5051C17.1706 13.5051 16.499 12.8335 16.499 12.0051V11.9951C16.499 11.1667 17.1706 10.4951 17.999 10.4951ZM13.499 11.9951C13.499 11.1667 12.8275 10.4951 11.999 10.4951C11.1706 10.4951 10.499 11.1667 10.499 11.9951V12.0051C10.499 12.8335 11.1706 13.5051 11.999 13.5051C12.8275 13.5051 13.499 12.8335 13.499 12.0051V11.9951Z"
                fill="currentColor"
              />
            </svg>
          </button>
          {/* Centered Visitor Warning Message */}
          <div className="absolute left-1/2 transform -translate-x-1/2">
            {visitorWarning.show && (
              <div className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-md text-sm flex items-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 mr-1"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                Only {visitorWarning.percentage}% slots remaining ({visitorWarning.remaining}/{visitorWarning.max})
              </div>
            )}
          </div>

          {/* <div className="hidden lg:block">
            <form>
              <div className="relative">
                <span className="absolute -translate-y-1/2 pointer-events-none left-4 top-1/2">
                  <svg
                    className="fill-gray-500 dark:fill-gray-400"
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M3.04175 9.37363C3.04175 5.87693 5.87711 3.04199 9.37508 3.04199C12.8731 3.04199 15.7084 5.87693 15.7084 9.37363C15.7084 12.8703 12.8731 15.7053 9.37508 15.7053C5.87711 15.7053 3.04175 12.8703 3.04175 9.37363ZM9.37508 1.54199C5.04902 1.54199 1.54175 5.04817 1.54175 9.37363C1.54175 13.6991 5.04902 17.2053 9.37508 17.2053C11.2674 17.2053 13.003 16.5344 14.357 15.4176L17.177 18.238C17.4699 18.5309 17.9448 18.5309 18.2377 18.238C18.5306 17.9451 18.5306 17.4703 18.2377 17.1774L15.418 14.3573C16.5365 13.0033 17.2084 11.2669 17.2084 9.37363C17.2084 5.04817 13.7011 1.54199 9.37508 1.54199Z"
                      fill=""
                    />
                  </svg>
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Search or type command..."
                  className="dark:bg-dark-900 h-11 w-full rounded-lg border border-gray-200 bg-transparent py-2.5 pl-12 pr-14 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-800 dark:bg-gray-900 dark:bg-white/[0.03] dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800 xl:w-[430px]"
                />

                <button className="absolute right-2.5 top-1/2 inline-flex -translate-y-1/2 items-center gap-0.5 rounded-lg border border-gray-200 bg-gray-50 px-[7px] py-[4.5px] text-xs -tracking-[0.2px] text-gray-500 dark:border-gray-800 dark:bg-white/[0.03] dark:text-gray-400">
                  <span> ⌘ </span>
                  <span> K </span>
                </button>
              </div>
            </form>
          </div> */}
        </div>

        <div
          className={`${isApplicationMenuOpen ? "flex" : "hidden"
            } items-center justify-between w-full gap-4 px-5 py-4 lg:flex shadow-theme-md lg:justify-end lg:px-0 lg:shadow-none`}
        >
          <div className="flex items-center gap-2 2xsm:gap-3">
            {/* <!-- Dark Mode Toggler --> */}
            <ScriptActions/>
            <ThemeToggleButton />
            
            {/* <!-- Delete Cookies Button --> */}
            <button
              onClick={handleDeleteCookies}
              className="flex items-center justify-center w-10 h-10 text-gray-700 rounded-lg hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 transition-colors duration-200"
              title="Delete All Cookies"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M3 6H5H21"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6H19Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            
            {/* <!-- Notification Menu Area --> */}
          </div>
          {/* <!-- User Area --> */}
          <UserDropdown />
        </div>
      </div>
    </header>
  );
};

export default AppHeader;
