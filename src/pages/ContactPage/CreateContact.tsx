import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import AddContact from "../../components/Contact/CreateContact";
export default function CreateContact() {
    return (
        <>
            <PageMeta
                title="Contacts | Technians"
                description=""
            />
            <PageBreadcrumb pageTitle="Contacts" />
            <div className="space-y-6">
                <AddContact />
            </div>
        </>
    );
}
