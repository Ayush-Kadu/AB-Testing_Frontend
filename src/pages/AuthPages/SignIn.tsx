import PageMeta from "../../components/common/PageMeta";
// import SignInForm from "../../components/auth/SignInForm";
import Login from "../../components/auth/SignInForm";

const SignIn = () => {
  return (
    <>
      <PageMeta
        title="Sign In | URLPT"
        description="This is React.js SignIn page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      {/* <AuthLayout> */}
        <Login />
      {/* </AuthLayout> */}
    </>
  );
};

export default SignIn;
