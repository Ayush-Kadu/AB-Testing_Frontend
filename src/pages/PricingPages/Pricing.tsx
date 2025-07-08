import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import PricingUI from "../../components/Pricing/PricingUI";

const PricingPage = () => {
    return (
        <>
            <PageMeta
                title="Pricing | URLPT"
                description="This is account pricing page"
            />
            <PageBreadcrumb pageTitle="Pricing" />
            <div className="space-y-6">
                {/* <AuthLayout> */}
                <PricingUI />
                {/* </AuthLayout> */}
            </div>
        </>
    );
};

export default PricingPage;
