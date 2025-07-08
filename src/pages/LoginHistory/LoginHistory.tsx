import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import LoginHistoryTable from "../../components/loginHistory/LoginHistory";
export default function LoginHistory() {
    return (
        <>
            <PageMeta
                title="Login History | Technians"
                description=""
            />
            <PageBreadcrumb pageTitle="Login History" />
            <div className="space-y-6">
                {/* <ComponentCard title="Basic Table 1"> */}
                    <LoginHistoryTable />
                {/* </ComponentCard> */}
            </div>
        </>
    );
}
