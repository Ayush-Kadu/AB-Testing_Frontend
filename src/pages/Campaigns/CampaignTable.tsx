import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import CampaignTable from "../../components/Campaign/CampaignTable";


export default function Campaign() {
    return (
        <>
            <PageMeta
                title="Campaigns | Technians"
                description=""
            />
            <PageBreadcrumb pageTitle="Campaigns" />
            <div className="space-y-6">
                {/* <ComponentCard title="Basic Table 1"> */}
                    <CampaignTable />
                {/* </ComponentCard> */}
            </div>
        </>
    );
}
