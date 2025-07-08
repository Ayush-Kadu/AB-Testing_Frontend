import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import CampaignActivityDetail from "../../components/Campaign/CampaignActivityDetail";


export default function CampaignStat() {
    return (
        <>
            <PageMeta
                title="Campaigns Details | Technians"
                description=""
            />
            <PageBreadcrumb pageTitle="Campaigns Details" />
            <div className="space-y-6">
                <CampaignActivityDetail />
            </div>
        </>
    );
}
