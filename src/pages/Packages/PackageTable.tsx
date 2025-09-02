import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import PackagesTable from "../../components/Packages/PackagesTable";


export default function Packages() {
    return (
        <>
            <PageMeta
                title="Packages | Technians"
                description=""
            />
            <PageBreadcrumb pageTitle="Packages" />
            <div className="space-y-6">
                {/* <ComponentCard title="Basic Table 1"> */}
                    <PackagesTable />
                {/* </ComponentCard> */}
            </div>
        </>
    );
}