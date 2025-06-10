import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import CampaignInsights from "../../components/Campaign/CampaignStats";


export default function CampaignStat() {
    return (
        <>
            <PageMeta
                title="Campaigns Stat | Technians"
                description=""
            />
            <PageBreadcrumb pageTitle="Campaigns Stats" />
            <div className="space-y-6">
                {/* <ComponentCard title="Basic Table 1"> */}
                    <CampaignInsights />
                {/* </ComponentCard> */}
            </div>
        </>
    );
}
