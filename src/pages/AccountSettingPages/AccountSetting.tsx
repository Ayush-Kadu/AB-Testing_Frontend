import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import AccountSettingUI from "../../components/AccountSetting/AccountSetting";

const AccountSettingPage = () => {
  return (
    <>
      <PageMeta
        title="Account Setting | URLPT"
        description="This is account setting page"
      />
      <PageBreadcrumb pageTitle="Account Settings" />
      <div className="space-y-6">
        {/* <AuthLayout> */}
        <AccountSettingUI />
        {/* </AuthLayout> */}
      </div>
    </>
  );
};

export default AccountSettingPage;
