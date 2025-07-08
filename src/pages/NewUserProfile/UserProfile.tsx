import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import UserProfileTable from "../../components/NewUserProfile/UserProfile";
export default function Contact() {
    return (
        <>
            <PageMeta
                title="User Profile | Technians"
                description=""
            />
            <PageBreadcrumb pageTitle="User Profile" />
            <div className="space-y-6">
                <UserProfileTable />
            </div>
        </>
    );
}
