import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import UsersTable from "../../components/Users/UsersTable";


export default function Packages() {
    return (
        <>
            <PageMeta
                title="Users | Technians"
                description=""
            />
            <PageBreadcrumb pageTitle="Users" />
            <div className="space-y-6">
                <UsersTable />
            </div>
        </>
    );
}