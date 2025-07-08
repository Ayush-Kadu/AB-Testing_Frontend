import { Link } from "react-router-dom";

interface BreadcrumbProps {
  pageTitle: string;
}

const PageBreadcrumb: React.FC<BreadcrumbProps> = ({ pageTitle }) => {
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
    <div className="flex flex-wrap items-center justify-between gap-3 sticky top-[77px] bg-white z-[9] py-[5px] px-[15px] items-center">
      <h2
        style={{ marginBottom: 0 }}
        className="text-xl font-semibold text-gray-800 dark:text-white/90 mb-[0px]">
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
                  <svg
                    className="stroke-current"
                    width="17"
                    height="16"
                    viewBox="0 0 17 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M6.0765 12.667L10.2432 8.50033L6.0765 4.33366"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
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
