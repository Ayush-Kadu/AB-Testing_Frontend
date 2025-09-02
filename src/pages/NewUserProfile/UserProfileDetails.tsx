import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import UserProfileDetails from "../../components/NewUserProfile/UserProfileDetails";
export default function ContactDetail() {
    return (
        <>
            <PageMeta
                title="User Profile Details | Technians"
                description=""
            />
            <PageBreadcrumb pageTitle="User Profile Details" />
            <div className="space-y-6">
                <UserProfileDetails />
            </div>
        </>
    );
}
