import PageMeta from "../../components/common/PageMeta";
import ResetPassword from "../../components/auth/ResetPasswordForm";

const ResetPasswordPage = () => {
  return (
    <>
      <PageMeta
        title="Reset Password | URLPT"
        description="This is the reset password page"
      />
      {/* <AuthLayout> */}
      <ResetPassword />
      {/* </AuthLayout> */}
    </>
  );
};

export default ResetPasswordPage;
