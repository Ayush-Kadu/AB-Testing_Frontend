import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import FormTrackingTable from "../../components/FormTracking/FormTrackingTable";

export default function FormTracking() {
    return (
        <>
            <PageMeta
                title="Form Tracking | Technians"
                description="View all hidden inputs being tracked by the form tracking script"
            />
            <PageBreadcrumb pageTitle="Form Tracking" />
            <div className="space-y-6">
                <FormTrackingTable />
            </div>
        </>
    );
}
