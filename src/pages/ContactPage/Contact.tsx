import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import ContactTable from "../../components/Contact/Contact";
export default function Contact() {
    return (
        <>
            <PageMeta
                title="Conversion | Technians"
                description=""
            />
            <PageBreadcrumb pageTitle="Conversion" />
            <div className="space-y-6">
                <ContactTable />
            </div>
        </>
    );
}
