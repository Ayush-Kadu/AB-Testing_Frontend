import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import TemplateTable from "../../components/Templates/TemplateTable";


export default function TemplatesTables() {
    return (
        <>
            <PageMeta
                title="Templates | Technians"
                description=""
            />
            <PageBreadcrumb pageTitle="Templates" />
            <div className="space-y-6">
                <TemplateTable />
            </div>
        </>
    );
}