import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import { Campaigndesigner } from "../../components/Campaigndesign/Campaigndesigner";


export default function CampaignDesign() {
    return (
        <>
            <PageMeta
                title="Campaigns Design | Technians"
                description=""
            />
            <PageBreadcrumb pageTitle="Campaigns" />
            <div className="space-y-6">
                {/* <ComponentCard title="Basic Table 1"> */}
                    <Campaigndesigner />
                {/* </ComponentCard> */}
            </div>
        </>
    );
}
