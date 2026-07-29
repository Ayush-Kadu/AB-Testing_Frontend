import { useCallback, useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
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
import { FaFileInvoice } from "react-icons/fa6";
import { BiDollar } from "react-icons/bi";
import { IoChevronDown, IoChevronForward } from "react-icons/io5";
import { Plus, List, FileText, FormInput, History, FlaskConical } from "lucide-react";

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
  icon?: React.ReactNode;
  route?: string;
  isHeading?: boolean;
  children?: NavItem[];
};

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, toggleSidebar, toggleMobileSidebar } = useSidebar();
  const user = useSelector((state: RootState) => state.user.user);
  const [billingOpen, setBillingOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [campaignOpen, setCampaignOpen] = useState(false);

  //sanjeev code start

  const userRole = user?.role;
  const location = useLocation();
  const navigate = useNavigate();

  // Arrow function for checking and redirecting
  const checkAccessAndRedirect = (
    userRole: string,
    currentPath: string,
    navigate: (path: string) => void
  ): void => {
    const adminOnlyPaths = [
      "/packages",
      "/segment",
      "/transaction",
      "/user",
      "/adminsetting",
      "/u-profile",
      "/waba-accounts",
    ];

    const templateManagerAllowedPaths = [
      "/dashboard",
      "/login-history",
      "/templates",
      "/template-details",
      "/template-builder",
      "/settings",
      "/plan-history",
    ];

    const isAdminRoute = adminOnlyPaths.includes(currentPath);
    const isTemplateManagerAllowedRoute = templateManagerAllowedPaths.some(
      (path) => currentPath.startsWith(path)
    );

    // Check if user has access to the current path
    let hasAccess = false;

    if (userRole === "admin") {
      hasAccess = true; // Admin has access to everything
    } else if (userRole === "template_manager") {
      hasAccess = isTemplateManagerAllowedRoute; // Template manager only has access to allowed paths
    } else {
      hasAccess = !isAdminRoute; // Regular users have access to non-admin and non-template-manager routes
    }

    if (!hasAccess) {
      const lastPath = localStorage.getItem("lastVisitedRoute") || "/dashboard";
      if (currentPath !== lastPath) {
        navigate(lastPath);
      }
    } else {
      // Save this route as last valid route for non-admin users
      if (userRole !== "admin") {
        localStorage.setItem("lastVisitedRoute", currentPath);
      }
    }
  };

  useEffect(() => {
    if (userRole) {
      checkAccessAndRedirect(userRole, location.pathname, navigate);
    }
  }, [location.pathname, userRole]);

  //sanjeev code end

  // const location = useLocation();
  const isActive = useCallback(
    (path: string) => {
      if (!path) return false;

      // Handle exact matches first
      if (location.pathname === path) return true;

      // Handle template-builder specifically
      if (
        path === "/template-builder" &&
        location.pathname.startsWith("/template-builder")
      ) {
        return true;
      }

      // Handle other routes
      const curr = path.split("/")[1];
      return location.pathname.includes(curr);
    },
    [location.pathname]
  );

  // Define Billing children routes for easy checking
  const billingChildRoutes = ["/invoice", "/transaction"];
  const templatesChildRoutes = [
    "/templates",
    "/template-details",
    "/draft-templates",
    "/template-builder",
  ];
  const campaignChildRoutes = ["/campaign"];

  // for campaign auto-collapse
  useEffect(() => {
    if (
      campaignChildRoutes.some((route) => location.pathname.startsWith(route))
    ) {
      setCampaignOpen(true);
    } else {
      setCampaignOpen(false);
    }
  }, [location.pathname]);

  // Auto-collapse Billing when navigating away from its children
  useEffect(() => {
    if (
      billingChildRoutes.some((route) => location.pathname.startsWith(route))
    ) {
      setBillingOpen(true);
    } else {
      setBillingOpen(false);
    }
  }, [location.pathname]);

  // Auto-collapse Templates when navigating away from its children
  useEffect(() => {
    if (
      templatesChildRoutes.some((route) => location.pathname.startsWith(route))
    ) {
      setTemplatesOpen(true);
    } else {
      setTemplatesOpen(false);
    }
  }, [location.pathname]);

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
    // Only show Campaign for non-template-manager users

        {
      icon: <MdCampaign className="w-5 h-5" />,
      label: "Campaign",
      route: "/campaign",
    },
    {
      icon: <FlaskConical className="w-5 h-5" />,
      label: "A/B Testing",
      route: "/ab-testing",
    },

    // Only show Invoice for non-admin and non-template-manager users
    ...(!user?.role ||
    (user?.role !== "admin" && user?.role !== "template_manager")
      ? [
          {
            icon: <FaFileInvoice className="w-5 h-5" />,
            label: "Invoice",
            route: "/invoice",
          },
        ]
      : []),
    // Only show Billing group for admin users
    ...(user?.role === "admin"
      ? [
          {
            icon: <BiDollar className="w-5 h-5" />,
            label: "Billing",
            children: [
              {
                icon: <FaFileInvoice className="w-4 h-4" />,
                label: "Invoice",
                route: "/invoice",
              },
              {
                icon: <GrTransaction className="w-4 h-4" />,
                label: "Transactions",
                route: "/transaction",
              },
            ],
          },
          {
            icon: <RxBackpack className="w-5 h-5" />,
            label: "Package",
            route: "/packages",
          },
          {
            icon: <GoRepoTemplate className="w-5 h-5" />,
            label: "Templates",
            children: [
              {
                icon: <List className="w-4 h-4" />,
                label: "View All Templates",
                route: "/templates",
              },
              {
                icon: <FileText className="w-4 h-4" />,
                label: "Draft Templates",
                route: "/draft-templates",
              },
            ],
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
          {
            icon: <History className="w-5 h-5" />,
            label: "Plan History",
            route: "/plan-history",
          },
          {
            icon: <FaUsers className="w-5 h-5" />,
            label: "WABA Accounts",
            route: "/waba-accounts",
          },
        ]
      : []),
    // Show Templates for template_manager role
    ...(user?.role === "template_manager"
      ? [
          {
            icon: <GoRepoTemplate className="w-5 h-5" />,
            label: "Templates",
            children: [
              {
                icon: <Plus className="w-4 h-4" />,
                label: "Create New Template",
                route: "/template-builder",
              },
              {
                icon: <List className="w-4 h-4" />,
                label: "View All Templates",
                route: "/templates",
              },
            ],
          },
          {
            icon: <IoMdSettings className="w-5 h-5" />,
            label: "Account Settings",
            route: "/settings",
          },
          {
            icon: <History className="w-5 h-5" />,
            label: "Plan History",
            route: "/plan-history",
          },
        ]
      : []),
    // Only show Contacts for non-template-manager users
    ...(!user?.role || user?.role !== "template_manager"
      ? [
          {
            icon: <IoMdContact className="w-5 h-5" />,
            label: "Contacts",
            route: "/contact",
          },
        ]
      : []),
    // Only show Conversion for non-template-manager users
    ...(!user?.role || user?.role !== "template_manager"
      ? [
          {
            icon: <SiConvertio className="w-5 h-5" />,
            label: "Conversion",
            route: "/conversion",
          },
        ]
      : []),
    // Only show Visitors for non-template-manager users
    ...(!user?.role || user?.role !== "template_manager"
      ? [
          {
            icon: <CgUserList className="w-5 h-5" />,
            label: "Visitors",
            route: "/visitors",
          },
        ]
      : []),
    // Only show Form Tracking for non-template-manager users
    ...(!user?.role || user?.role !== "template_manager"
      ? [
          {
            icon: <FormInput className="w-5 h-5" />,
            label: "Form Tracking",
            route: "/form-tracking",
          },
        ]
      : []),
    // Only show Plan History for non-template-manager users
    ...(!user?.role || user?.role !== "template_manager"
      ? [
          {
            icon: <History className="w-5 h-5" />,
            label: "Plan History",
            route: "/plan-history",
          },
        ]
      : []),
  ];

  const renderMenuItems = (items: NavItem[]) => (
    <ul className="flex flex-col gap-4">
      {items.map((nav, index) => (
        <li key={index}>
          {nav.children ? (
            // Collapsible Billing menu

            nav.label === "Billing" ? (
              <>
                <div
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer select-none ${
                    billingChildRoutes.some((route) =>
                      location.pathname.startsWith(route)
                    )
                      ? "bg-slate-700/50 text-slate-100 dark:bg-slate-600/50 dark:text-slate-100 border border-slate-600/50"
                      : "text-slate-200 hover:bg-slate-700/50 dark:text-slate-300 dark:hover:bg-slate-700/50"
                  }`}
                  onClick={() => setBillingOpen((open) => !open)}
                >
                  <span
                    className={`w-5 h-5 ${
                      billingChildRoutes.some((route) =>
                        location.pathname.startsWith(route)
                      )
                        ? "text-slate-100 dark:text-slate-100"
                        : "text-slate-300 dark:text-slate-400"
                    }`}
                  >
                    {nav.icon}
                  </span>
                  {(isExpanded || isHovered || isMobileOpen) && (
                    <>
                      <span className="text-sm font-medium flex-1">
                        {nav.label}
                      </span>
                      {billingOpen ? (
                        <IoChevronDown className="w-4 h-4 ml-auto" />
                      ) : (
                        <IoChevronForward className="w-4 h-4 ml-auto" />
                      )}
                    </>
                  )}
                </div>
                {(isExpanded || isHovered || isMobileOpen) && billingOpen && (
                  <ul className="ml-6 mt-2 space-y-1">
                    {nav.children.map((child, childIndex) => (
                      <li key={childIndex}>
                        {child.isHeading ? (
                          <div className="px-3 py-1 text-xs uppercase text-slate-400 font-medium select-none">
                            {child.label}
                          </div>
                        ) : (
                          <Link
                            to={child.route || ""}
                            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                              isActive(child.route || "")
                                ? "bg-slate-700/50 text-slate-100 dark:bg-slate-600/50 dark:text-slate-100 border border-slate-600/50"
                                : "text-slate-200 hover:bg-slate-700/50 dark:text-slate-300 dark:hover:bg-slate-700/50"
                            }`}
                          >
                            <span
                              className={`w-4 h-4 ${
                                isActive(child.route || "")
                                  ? "text-slate-100 dark:text-slate-100"
                                  : "text-slate-300 dark:text-slate-400"
                              }`}
                            >
                              {child.icon}
                            </span>
                            <span>{child.label}</span>
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : nav.label === "Templates" ? (
              // Collapsible Templates menu
              <>
                <div
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer select-none ${
                    templatesChildRoutes.some((route) =>
                      location.pathname.startsWith(route)
                    )
                      ? "bg-slate-700/50 text-slate-100 dark:bg-slate-600/50 dark:text-slate-100 border border-slate-600/50"
                      : "text-slate-200 hover:bg-slate-700/50 dark:text-slate-300 dark:hover:bg-slate-700/50"
                  }`}
                  onClick={() => setTemplatesOpen((open) => !open)}
                >
                  <span
                    className={`w-5 h-5 ${
                      templatesChildRoutes.some((route) =>
                        location.pathname.startsWith(route)
                      )
                        ? "text-slate-100 dark:text-slate-100"
                        : "text-slate-300 dark:text-slate-400"
                    }`}
                  >
                    {nav.icon}
                  </span>
                  {(isExpanded || isHovered || isMobileOpen) && (
                    <>
                      <span className="text-sm font-medium flex-1">
                        {nav.label}
                      </span>
                      {templatesOpen ? (
                        <IoChevronDown className="w-4 h-4 ml-auto" />
                      ) : (
                        <IoChevronForward className="w-4 h-4 ml-auto" />
                      )}
                    </>
                  )}
                </div>
                {(isExpanded || isHovered || isMobileOpen) && templatesOpen && (
                  <ul className="ml-6 mt-2 space-y-1">
                    {nav.children.map((child, childIndex) => (
                      <li key={childIndex}>
                        {child.isHeading ? (
                          <div className="px-3 py-1 text-xs uppercase text-slate-400 font-medium select-none">
                            {child.label}
                          </div>
                        ) : (
                          <Link
                            to={child.route || ""}
                            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                              isActive(child.route || "")
                                ? "bg-slate-700/50 text-slate-100 dark:bg-slate-600/50 dark:text-slate-100 border border-slate-600/50"
                                : "text-slate-200 hover:bg-slate-700/50 dark:text-slate-300 dark:hover:bg-slate-700/50"
                            }`}
                          >
                            <span
                              className={`w-4 h-4 ${
                                isActive(child.route || "")
                                  ? "text-slate-100 dark:text-slate-100"
                                  : "text-slate-300 dark:text-slate-400"
                              }`}
                            >
                              {child.icon}
                            </span>
                            <span>{child.label}</span>
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : nav.label === "Campaign" ? (
              // Collapsible Campaign menu
              <>
                <div
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer select-none ${
                    campaignChildRoutes.some((r) =>
                      location.pathname.startsWith(r)
                    )
                      ? "bg-slate-700/50 text-slate-100 border border-slate-600/50"
                      : "text-slate-200 hover:bg-slate-700/50"
                  }`}
                  onClick={() => setCampaignOpen((open) => !open)}
                >
                  <span className="w-5 h-5">{nav.icon}</span>
                  {(isExpanded || isHovered || isMobileOpen) && (
                    <>
                      <span className="text-sm font-medium flex-1">
                        {nav.label}
                      </span>
                      {campaignOpen ? <IoChevronDown /> : <IoChevronForward />}
                    </>
                  )}
                </div>
                {(isExpanded || isHovered || isMobileOpen) && campaignOpen && (
                  <ul className="ml-6 mt-2 space-y-1">
                    {nav.children.map((child, childIndex) => (
                      <li key={childIndex}>
                        <Link
                          to={child.route || ""}
                          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                            isActive(child.route || "")
                              ? "bg-slate-700/50 text-slate-100 border border-slate-600/50"
                              : "text-slate-200 hover:bg-slate-700/50"
                          }`}
                        >
                          <span className="w-4 h-4">{child.icon}</span>
                          <span>{child.label}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              // Render other parent items (if any in future)
              <div className="menu-item group">
                <div
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer ${
                    nav.children.some((child) => isActive(child.route || ""))
                      ? "bg-slate-700/50 text-slate-100 dark:bg-slate-600/50 dark:text-slate-100 border border-slate-600/50"
                      : "text-slate-200 hover:bg-slate-700/50 dark:text-slate-300 dark:hover:bg-slate-700/50"
                  }`}
                >
                  <span
                    className={`w-5 h-5 ${
                      nav.children.some((child) => isActive(child.route || ""))
                        ? "text-slate-100 dark:text-slate-100"
                        : "text-slate-300 dark:text-slate-400"
                    }`}
                  >
                    {nav.icon}
                  </span>
                  {(isExpanded || isHovered || isMobileOpen) && (
                    <span className="text-sm font-medium">{nav.label}</span>
                  )}
                </div>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <ul className="ml-6 mt-2 space-y-1">
                    {nav.children.map((child, childIndex) => (
                      <li key={childIndex}>
                        {child.isHeading ? (
                          <div className="px-3 py-1 text-xs uppercase text-slate-400 font-medium select-none">
                            {child.label}
                          </div>
                        ) : (
                          <Link
                            to={child.route || ""}
                            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                              isActive(child.route || "")
                                ? "bg-slate-700/50 text-slate-100 dark:bg-slate-600/50 dark:text-slate-100 border border-slate-600/50"
                                : "text-slate-200 hover:bg-slate-700/50 dark:text-slate-300 dark:hover:bg-slate-700/50"
                            }`}
                          >
                            <span
                              className={`w-4 h-4 ${
                                isActive(child.route || "")
                                  ? "text-slate-100 dark:text-slate-100"
                                  : "text-slate-300 dark:text-slate-400"
                              }`}
                            >
                              {child.icon}
                            </span>
                            <span>{child.label}</span>
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )
          ) : (
            // Render regular menu item
            nav.route && (
              <Link
                to={nav.route}
                className={`menu-item group ${
                  isActive(nav.route)
                    ? "menu-item-active"
                    : "menu-item-inactive"
                }`}
              >
                <span
                  className={`menu-item-icon-size ${
                    isActive(nav.route)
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
            )
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-slate-900 dark:bg-slate-950 text-white h-screen transition-all duration-300 ease-in-out z-50 border-r border-slate-700/50 shadow-2xl
        ${isExpanded || isMobileOpen ? "w-[290px]" : "w-[90px]"}
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
    >
      <div
        className={`py-8 flex ${
          !isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
        }`}
      >
        <Link to="/dashboard">
          {isExpanded || isHovered || isMobileOpen ? (
            <>
              <img
                className="dark:hidden"
                src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRkdRRxMNkG5hyvH3vdJWR99RplqIhJG8j2ZERwqjaz&s"
                alt="Logo"
                width={150}
                height={40}
              />
              <img
                className="hidden dark:block"
                src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRkdRRxMNkG5hyvH3vdJWR99RplqIhJG8j2ZERwqjaz&s"
                alt="Logo"
                width={150}
                height={40}
              />
            </>
          ) : (
            <img
              src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRkdRRxMNkG5hyvH3vdJWR99RplqIhJG8j2ZERwqjaz&s"
              alt="Logo"
              width={32}
              height={32}
            />
          )}
        </Link>
      </div>
      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar flex-1">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-slate-300 font-semibold tracking-wider ${
                  !isExpanded && !isHovered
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

      <div className={`mt-auto mb-6 flex ${!isExpanded && !isHovered && !isMobileOpen ? 'justify-center' : 'justify-end pr-4'}`}>
        <button
          onClick={() => {
            if (window.innerWidth >= 991) {
              toggleSidebar();
            } else {
              toggleMobileSidebar();
            }
          }}
          className="flex items-center justify-center w-10 h-10 text-slate-400 bg-slate-800 rounded-lg hover:bg-slate-700 hover:text-slate-200 transition-colors"
          aria-label="Toggle Sidebar"
        >
          <IoChevronForward className={`w-5 h-5 transition-transform duration-300 ${isExpanded || isMobileOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>
    </aside>
  );
};

export default AppSidebar;

