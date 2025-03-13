import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import AddPackageForm from "../../components/Packages/CreatePackage";


export default function AddPackage() {
    return (
        <>
            <PageMeta
                title="Packages | Technians"
                description=""
            />
            <PageBreadcrumb pageTitle="Packages" />
            <div className="space-y-6">
                    <AddPackageForm />
            </div>
        </>
    );
}