import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import InvoiceTable from "../../components/Invoice/Invoice";


export default function Invoice() {
    return (
        <>
            <PageMeta
                title="Invoices | Technians"
                description=""
            />
            <PageBreadcrumb pageTitle="Invoices" />
            <div className="space-y-6">
                <InvoiceTable />
            </div>
        </>
    );
}