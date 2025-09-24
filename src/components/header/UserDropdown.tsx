import { useState } from "react";
import { DropdownItem } from "../ui/dropdown/DropdownItem";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import apiCall from "../../utils/apiInterceptor";
import {
  BookOpenText,
  ChevronDown,
  User,
  Settings,
  LogOut,
  ExternalLink,
} from "lucide-react";

export default function UserDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const user = useSelector((state: RootState) => state.user.user);
  const navigate = useNavigate();

  function toggleDropdown() {
    setIsOpen(!isOpen);
  }

  function closeDropdown() {
    setIsOpen(false);
  }

  const handleLogOut = async (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const ipData = await fetch("https://api.ipify.org?format=json");
    const convertIp = await ipData.json();
    const data = { IP: convertIp?.ip };

    const responseData: any = await apiCall.post("auth/logout/history", data);
    if (responseData && responseData.success === true) {
      localStorage.clear();
      navigate("/");
    } else {
      console.log("error in logout history");
    }
  };

  return (
    <div className="relative">
      <button
        onClick={toggleDropdown}
        className="flex items-center text-gray-700 dropdown-toggle dark:text-gray-400"
      >
        {/* Avatar */}
        <span
          className="
    mr-3 
    flex items-center justify-center 
    h-10 w-10 sm:h-11 sm:w-11 md:h-12 md:w-12 
    rounded-full 
    bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 
    text-white font-bold text-base sm:text-lg md:text-xl 
    shadow-md
    transition-all duration-300
  "
        >
          {user?.firstName ? user.firstName.charAt(0).toUpperCase() : "U"}
        </span>


        {/* User Name */}
        <span className="hidden sm:block mr-1 font-medium text-theme-sm sm:text-base md:text-lg">
          {user?.firstName}
        </span>

        <ChevronDown
          className={`h-5 w-5 transition-transform duration-200 ${isOpen ? "rotate-180" : ""
            }`}
        />
      </button>

      <Dropdown
        isOpen={isOpen}
        onClose={closeDropdown}
        className="absolute right-0 mt-[17px] flex w-[260px] flex-col rounded-2xl border border-gray-200 bg-white p-3 shadow-theme-lg dark:border-gray-800 dark:bg-gray-dark"
      >
        <div>
          <span className="block font-medium text-gray-700 text-theme-sm dark:text-gray-400">
            {user?.firstName} {user?.lastName}
          </span>
          <span className="mt-0.5 block text-theme-xs text-gray-500 dark:text-gray-400">
            {user?.email}
          </span>
        </div>

        <ul className="flex flex-col gap-1 pt-4 pb-3 border-b border-gray-200 dark:border-gray-800">
          <li>
            <DropdownItem
              onItemClick={closeDropdown}
              tag="a"
              to="/profile"
              className="flex items-center gap-3 px-3 py-2 font-medium text-gray-700 rounded-lg group text-theme-sm hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
            >
              <User className="w-6 h-6 text-gray-500 group-hover:text-gray-700 dark:text-gray-400 dark:group-hover:text-gray-300" />
              Profile
            </DropdownItem>
          </li>
          <li>
            <DropdownItem
              onItemClick={closeDropdown}
              tag="a"
              to="/settings"
              className="flex items-center gap-3 px-3 py-2 font-medium text-gray-700 rounded-lg group text-theme-sm hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
            >
              <Settings className="w-6 h-6 text-gray-500 group-hover:text-gray-700 dark:text-gray-400 dark:group-hover:text-gray-300" />
              Account Settings
            </DropdownItem>
          </li>
          <li>
            <a
              href="https://urlpt.technians.com/docs/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 px-3 py-2 font-medium text-gray-700 rounded-lg group hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
            >
              <div className="flex items-center gap-3">
                <BookOpenText className="w-6 h-6 text-gray-400 dark:text-gray-500" />
                <span>Docs</span>
              </div>
              <ExternalLink className="w-4 h-4 opacity-80 group-hover:opacity-100 text-gray-600 dark:text-gray-300" />
            </a>
          </li>
        </ul>
        <Link
          to="/signin"
          onClick={handleLogOut}
          className="flex items-center gap-3 px-3 py-2 mt-3 font-medium text-gray-700 rounded-lg group text-theme-sm hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
        >
          <LogOut className="w-6 h-6 text-gray-500 group-hover:text-gray-700 dark:text-gray-400 dark:group-hover:text-gray-300" />
          Sign Out
        </Link>
      </Dropdown>
    </div>
  );
}
