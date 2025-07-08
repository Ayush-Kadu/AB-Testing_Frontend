import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import TemplateTableUser from "../../components/Templates/TemplateTableUser";


export default function TemplatesTablesUsers() {
    return (
        <>
            <PageMeta
                title="Templates | Technians"
                description=""
            />
            <PageBreadcrumb pageTitle="Templates" />
            <div className="space-y-6">
                <TemplateTableUser />
            </div>
        </>
    );
}