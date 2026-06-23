import { Link } from "react-router-dom";
import { FiChevronRight } from "react-icons/fi";
import { useTheme } from "@mui/material/styles";

interface BreadcrumbProps {
  pageTitle: string;
}

const PageBreadcrumb: React.FC<BreadcrumbProps> = ({ pageTitle }) => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === "dark";

  const basePath: { title: string; url?: string }[] = [
    { title: "Dashboard", url: "/dashboard" }
  ];

  if (pageTitle === "Contact Details") {
    basePath.push({ title: "Contact", url: "/contact" });
  }

  if (pageTitle === "User Profile Details") {
    basePath.push({ title: "User Profile", url: "/u-profile" });
  }


  basePath.push({ title: pageTitle });

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 sticky top-[49px] bg-white dark:bg-gray-900 z-[9] py-[5px] px-[15px]">
      <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90 mb-0">
        {pageTitle}
      </h2>
      <nav>
        <ol className="flex items-center gap-1.5">
          {basePath.map((item, index) => (
            <li key={index} className="flex items-center text-sm">
              {item.url ? (
                <Link
                  to={item.url}
                  className="inline-flex items-center gap-1.5 text-gray-500 dark:text-gray-400"
                >
                  {item.title}
                  <FiChevronRight
                    size={16}
                    color={isDarkMode ? "#ccc" : "#6b7280"} // Tailwind gray-400 for light mode
                  />
                </Link>
              ) : (
                <span className="text-gray-800 dark:text-white/90">{item.title}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
};

export default PageBreadcrumb;
