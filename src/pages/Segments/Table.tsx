import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import SegmentTable from "../../components/Segments/SegmentTable";

const SegmentPage = () => {
    return (
        <>
            <PageMeta
                title="Segment | URLPT"
                description="Segment"
            />
            <PageBreadcrumb pageTitle="Segment" />
            <div className="space-y-6">
                {/* <AuthLayout> */}
                <SegmentTable />
                {/* </AuthLayout> */}
            </div>
        </>
    );
};

export default SegmentPage;
