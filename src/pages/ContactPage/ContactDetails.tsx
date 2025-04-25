import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import ContactDetails from "../../components/Contact/ContactDetails";
export default function ContactDetail() {
    return (
        <>
            <PageMeta
                title="Contact Details | Technians"
                description=""
            />
            <PageBreadcrumb pageTitle="Contact Details" />
            <div className="space-y-6">
                <ContactDetails />
            </div>
        </>
    );
}
