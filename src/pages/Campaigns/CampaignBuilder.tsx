import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import CampaignBuilder from "../../components/Campaigndesign/CampaignBuilder";


export default function DesignCampaign() {
    return (
        <>
            <PageMeta
                title="Campaigns Design | Technians"
                description=""
            />
            <PageBreadcrumb pageTitle="Campaigns" />
            <div className="space-y-6">
                {/* <ComponentCard title="Basic Table 1"> */}
                    <CampaignBuilder />
                {/* </ComponentCard> */}
            </div>
        </>
    );
}
