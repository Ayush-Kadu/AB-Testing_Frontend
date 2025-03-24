import PageMeta from "../../components/common/PageMeta";
import ForgotPassword from "../../components/auth/ForgotPasswordForm";

const ForgotPasswordPage = () => {
  return (
    <>
      <PageMeta
        title="Forgot Password | URLPT"
        description="This is the forgot password page"
      />
      {/* <AuthLayout> */}
      <ForgotPassword />
      {/* </AuthLayout> */}
    </>
  );
};

export default ForgotPasswordPage;
