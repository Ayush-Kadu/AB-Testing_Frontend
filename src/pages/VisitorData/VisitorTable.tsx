import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import VisitorsTables from "../../components/VisitorData/VisitorTable";

export default function VisitorTable() {
    return (
        <>
            <PageMeta
                title="Visitor Table | Technians"
                description=""
            />
            <PageBreadcrumb pageTitle="Campaigns" />
            <div className="space-y-6">
                {/* <ComponentCard title="Basic Table 1"> */}
                    <VisitorsTables />
                {/* </ComponentCard> */}
            </div>
        </>
    );
}
