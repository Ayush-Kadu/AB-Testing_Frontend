import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import ContactTable from "../../components/Contact/Contact";
export default function Contact() {
    return (
        <>
            <PageMeta
                title="Contacts | Technians"
                description=""
            />
            <PageBreadcrumb pageTitle="Contacts" />
            <div className="space-y-6">
                <ContactTable />
            </div>
        </>
    );
}
