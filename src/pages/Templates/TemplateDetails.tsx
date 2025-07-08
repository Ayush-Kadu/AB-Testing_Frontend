import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import TemplateDetails from "../../components/Templates/TemplateDetails";

export default function TemplateDetail() {
    return (
        <>
            <PageMeta
                title="Templates | Technians"
                description=""
            />
            <PageBreadcrumb pageTitle="Templates" />
            <div className="space-y-6">
                <TemplateDetails />
            </div>
        </>
    );
}