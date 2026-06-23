import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import VisitorsTables from "../../components/VisitorData/VisitorTable";
import useGoBack from "../../hooks/useGoBack";
export default function VisitorTable() {
    const goBack = useGoBack();
    return (
        <>
            <PageMeta
                title="Visitor Table | Technians"
                description=""
            />
             <div className="mb-6">
                <button
                    type="button"
                    onClick={goBack}
                    className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50 dark:text-gray-200 dark:bg-gray-800 dark:border-gray-700 dark:hover:bg-gray-700"
                >
                    ← Back
                </button>
            </div>
            <PageBreadcrumb pageTitle="Visitors" />
            <div className="space-y-6">
                    <VisitorsTables />
            </div>
        </>
    );
}
