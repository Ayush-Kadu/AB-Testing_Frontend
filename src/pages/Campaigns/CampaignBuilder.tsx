import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import CampaignBuilder from "../../components/Campaigndesign/CampaignBuilder";
import useGoBack from "../../hooks/useGoBack";

export default function DesignCampaign() {
    const goBack = useGoBack();

    return (
        <>
            <PageMeta
                title="Campaigns Design | Technians"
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
            <PageBreadcrumb pageTitle="Campaigns" />
            <div className="space-y-6">
                {/* <ComponentCard title="Basic Table 1"> */}
                    <CampaignBuilder />
                {/* </ComponentCard> */}
            </div>
        </>
    );
}
