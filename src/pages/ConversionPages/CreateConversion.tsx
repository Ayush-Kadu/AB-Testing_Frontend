import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import AddConversion from "../../components/Conversion/CreateConversion";
export default function CreateContact() {
    return (
        <>
            <PageMeta
                title="Conversion | Technians"
                description=""
            />
            <PageBreadcrumb pageTitle="Conversion" />
            <div className="space-y-6">
                <AddConversion />
            </div>
        </>
    );
}
