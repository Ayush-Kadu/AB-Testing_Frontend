import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import ConversionTable from "../../components/Conversion/Conversion";
export default function LoginHistory() {
    return (
        <>
            <PageMeta
                title="Conversion | Technians"
                description=""
            />
            <PageBreadcrumb pageTitle="Conversion" />
            <div className="space-y-6">
                <ConversionTable />
            </div>
        </>
    );
}
