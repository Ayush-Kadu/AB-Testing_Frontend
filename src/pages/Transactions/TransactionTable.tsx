import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import TransactionTable from "../../components/Tansactions/TransactionsTable";


export default function Transactions() {
    return (
        <>
            <PageMeta
                title="Transactions | Technians"
                description=""
            />
            <PageBreadcrumb pageTitle="Transactions" />
            <div className="space-y-6">
                <TransactionTable />
            </div>
        </>
    );
}