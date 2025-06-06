import { useCallback } from "react";
import { Link, useLocation } from "react-router-dom";
import { LuHistory } from "react-icons/lu";
import { MdCampaign } from "react-icons/md";
import { RxBackpack } from "react-icons/rx";
import { CgUserList } from "react-icons/cg";
import { MdDashboard } from "react-icons/md";
import { GrTransaction } from "react-icons/gr";
import { FaUsers } from "react-icons/fa6";
import { IoMdSettings } from "react-icons/io";
import { GoRepoTemplate } from "react-icons/go";
import { SiConvertio } from "react-icons/si";
import { IoMdContact } from "react-icons/io";
import { ImProfile } from "react-icons/im";
import { IoFilterSharp } from "react-icons/io5";
import { FaFileInvoice } from "react-icons/fa6";



// Assume these icons are imported from an icon library
// import {
//   BoxCubeIcon,
//   CalenderIcon,
//   ChevronDownIcon,
//   GridIcon,
//   HorizontaLDots,
//   ListIcon,
//   PageIcon,
//   PieChartIcon,
//   PlugInIcon,
//   TableIcon,
//   UserCircleIcon,
// } from "../icons";
import { useSidebar } from "../context/SidebarContext";
import { HorizontaLDots } from "../icons";
import { useSelector } from "react-redux";
import { RootState } from "../store/store";

type NavItem = {
  label: string;
  icon: React.ReactNode;
  route?: string;
};

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const user = useSelector((state: RootState) => state.user.user);

  const location = useLocation();
  const isActive = useCallback(
    (path: string) => location.pathname.includes(path),
    [location.pathname]
  );

  // Define menu items dynamically based on role
  const navItems: NavItem[] = [
    {
      icon: <MdDashboard />,
      label: "Dashboard",
      route: "/dashboard",
    },
    {
      icon: <LuHistory className="w-5 h-5" />,
      label: "Login History",
      route: "/login-history",
    },
    {
      icon: <MdCampaign className="w-5 h-5" />,
      label: "Campaign",
      route: "/campaign",
    },
    {
      icon: <IoFilterSharp className="w-5 h-5" />,
      label: "Segment",
      route: "/segment",
    },
    {
      icon: <FaFileInvoice className="w-5 h-5" />,
      label: "Invoice",
      route: "/invoice",
    },
    ...(user?.role === "admin"
      ? [
        {
          icon: <RxBackpack className="w-5 h-5" />,
          label: "Package",
          route: "/packages",
        },
        {
          icon: <GoRepoTemplate className="w-5 h-5" />,
          label: "Templates",
          route: "/templates",
        },
        {
          icon: <GrTransaction className="w-5 h-5" />,
          label: "Transactions",
          route: "/transaction",
        },
        {
          icon: <FaUsers className="w-5 h-5" />,
          label: "Users",
          route: "/user",
        },
        {
          icon: <IoMdSettings className="w-5 h-5" />,
          label: "Admin Setting",
          route: "/adminsetting",
        },
        {
          icon: <ImProfile className="w-5 h-5" />,
          label: "User Profile",
          route: "/u-profile",
        },
      ]
      : []),
    {
      icon: <IoMdContact className="w-5 h-5" />,
      label: "Contacts",
      route: "/contact",
    },
    {
      icon: <SiConvertio className="w-5 h-5" />,
      label: "Conversion",
      route: "/conversion",
    },
    {
      icon: <CgUserList className="w-5 h-5" />,
      label: "Visitors",
      route: "/visitors",
    },
  ];


  const renderMenuItems = (items: NavItem[]) => (
    <ul className="flex flex-col gap-4">
      {items.map((nav, index) => (
        <li key={index}>
          {nav.route && (
            <Link
              to={nav.route}
              className={`menu-item group ${isActive(nav.route) ? "menu-item-active" : "menu-item-inactive"
                }`}
            >
              <span
                className={`menu-item-icon-size ${isActive(nav.route)
                  ? "menu-item-icon-active"
                  : "menu-item-icon-inactive"
                  }`}
              >
                {nav.icon}
              </span>
              {(isExpanded || isHovered || isMobileOpen) && (
                <span className="menu-item-text">{nav.label}</span>
              )}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 
        ${isExpanded || isMobileOpen
          ? "w-[290px]"
          : isHovered
            ? "w-[290px]"
            : "w-[90px]"
        }
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`py-8 flex ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
          }`}
      >
        <Link to="/dashboard">
          {isExpanded || isHovered || isMobileOpen ? (
            <>
              <img
                className="dark:hidden"
                src="https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/technians-logo.jpg"
                alt="Logo"
                width={150}
                height={40}
              />
              <img
                className="hidden dark:block"
                src="https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/technians-logo.jpg"
                alt="Logo"
                width={150}
                height={40}
              />
            </>
          ) : (
            <img
              src="https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/technians-logo.jpg"
              alt="Logo"
              width={32}
              height={32}
            />
          )}
        </Link>
      </div>
      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${!isExpanded && !isHovered
                  ? "lg:justify-center"
                  : "justify-start"
                  }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  "Menu"
                ) : (
                  <HorizontaLDots className="size-6" />
                )}
              </h2>
              {renderMenuItems(navItems)}
            </div>
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;


