import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import AdminSettingUI from "../../components/AdminSetting/AdminSetting";

const AdminSettingPage = () => {
  return (
    <>
      <PageMeta
        title="Admin Setting | URLPT"
        description="This is admin setting page"
      />
      <PageBreadcrumb pageTitle="Admin Settings" />
      <div className="space-y-6">
        {/* <AuthLayout> */}
        <AdminSettingUI />
        {/* </AuthLayout> */}
      </div>
    </>
  );
};

export default AdminSettingPage;
