import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
// import apiCall from "../../utils/apiInterceptor";
import { ToastContainer, toast } from "react-toastify";
import { CiRead } from "react-icons/ci";
import apiCall from "../../utils/apiInterceptor";
import Me from "../../services/authServices";
import { setUser } from "../../slices/userSlice";
import { useDispatch } from "react-redux";
const baseURL = ihttps://urlpt-api.onrender.comACKEND_URL;type FormValues = {
  email: string;
  password: string;
};

const Login: React.FC = () => {
  const [show, setShow] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [emailId, setEmailID] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>();


  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const userStr = params.get("user"); // optional
    if (token) {
      localStorage.setItem("authToken", token);
      if (userStr) {
        const user = JSON.parse(atob(userStr));
        localStorage.setItem("user", JSON.stringify(user));
        dispatch(setUser(user));
      } else {
        Me().then((res) => {
          if (res.data?.user) {
            dispatch(setUser(res.data.user));
          }
        });
      }
      navigate("/dashboard");
    } else {
      navigate("/");
    }
  }, []);

  const onSubmit = async (data: FormValues) => {

    try {
      setEmailID(data.email);
      setLoading(true);
      const ipData = await fetch('https://api.ipify.org?format=json');
      const convertIp = await ipData.json();
      const finalData = { ...(data || {}), IP: convertIp?.ip };

      const res: any = await apiCall.post('auth/login', finalData);
      if (res.success) {
        localStorage.setItem('authToken', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));
        const user: any = await Me();
        if (user?.user) {
          dispatch(setUser(user?.user));
        }
        navigate('/dashboard');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Login failed. Please try again.';
      toast.error(errorMessage);
      setErrorMessage(errorMessage);
      if (error.response?.status === 403 || error.status === 403) {
        setShowErrorModal(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    window.location.href = `${baseURL}/api/auth/google`;
  };

  const handleMicrosoftLogin = async () => {
    try {
      const { microsoftAuthService } = await import('../../services/microsoftAuthService');
      const response = await microsoftAuthService.login();
      
      // Send Microsoft token to backend for validation and user creation
      const res: any = await apiCall.post('auth/microsoft/login', {
        accessToken: response.accessToken,
        account: response.account,
      });
      
      if (res.success) {
        localStorage.setItem('authToken', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));
        const user: any = await Me();
        if (user?.user) {
          dispatch(setUser(user?.user));
        }
        navigate('/dashboard');
      }
    } catch (error: any) {
      // Fallback to backend redirect if MSAL fails
      window.location.href = `${baseURL}/api/auth/microsoft`;
    }
  };

  const handleUserActive = async () => {
    const response: any = await apiCall.post(`auth/activation-mail/${emailId}`);
    if (response.success) {
      toast.success(response.message);
      setTimeout(() => {
        navigate('/dashboard');
      }, 5000);
    }
  };

  return (
    <>
      <ToastContainer />
      <div style={{ backgroundImage: 'url(https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/bg.png)' }}>
        <div className="container md:container md:h-screen flex flex-col md:flex-row items-center justify-center mx-auto">
          <div className="w-full lg:w-10/12 md:flex bg-white py-4 c-pad items-center justify-between mx-auto shadow-lg ">
            <div className="w-full md:flex bg-white items-center justify-between mx-auto">
              {/* Left Section */}
              <div className="left w-full lg:w-5/12 border-r">
                <img src="https://nians.com/wp-content/uploads/2025/09/nians-logo.png" alt="Logo" className="w-52 h-auto mx-auto" />
                <div
                  className="m-auto block lg:max-w-sm text-center rounded-lg bg-white bg-cover mb-4 md:mb-0"
                  style={{ minHeight: "500px" }}
                >
                  <img src="https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/girl.gif" className="w-full" alt="Animation" />
                  <h2 className="text-base font-normal text-black mb-2 lg:text-[18px] sm:text-sm p-2">
                    AUTOMATE ACROSS YOUR TEAMS
                  </h2>
                  <p className="text-black px-3 mb-4 text-xs lg:text-xs">
                    URLPT Empowers Everyone In Your Business To Securely Automate
                    Their Work In Minutes, Not Months. No Coding Required.
                  </p>
                  <button className="bg-cyan-500 text-white py-3 px-10 rounded-[5px] hover:bg-cyan-500 focus:outline-none md:w-auto text-center font-semibold text-[14px]">
                    Learn More
                  </button>
                </div>
              </div>

              {/* Right Section */}
              <div className="w-full lg:w-7/12" style={{ minHeight: "500px" }}>
                <div className="flex flex-col justify-between h-full">
                  <div>
                    <div className="flex justify-center items-center pt-4 px-4 md:px-0 .c-pad">
                      <div className="w-full rounded-lg md:px-6">
                        <h2 className="text-xl md:text-2xl font-extrabold text-black text-left">
                          Log In
                        </h2>
                        <p className="text-[15px] text-black text-left mb-6 py-2">
                          To Access URLPT Home
                        </p>
                        <form onSubmit={handleSubmit(onSubmit)}>
                          <div className="pb-5 relative flex-col">
                            <input
                              type="text"
                              placeholder="Enter email"
                              className="relative border-[#bebebe] border bg-[#F4F4F4] text-[15px]   md:py-4 md:px-2 w-full rounded-sm focus:outline-none focus:border focus:border-[#bfbfbf] text-black"
                              {...register('email', {
                                required: 'Email is required',
                                pattern: {
                                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                  message: 'Invalid email address',
                                },
                              })}
                            />
                            {errors.email && <p className="error-message text-sm text-red-600 absolute bottom-[0px]">{errors.email.message}</p>}
                          </div>

                          <div className="relative pb-5">
                            <input
                              type={show ? "text" : 'password'}
                              placeholder="Enter password"
                              className="relative border-[#bebebe] border bg-[#F4F4F4] text-[15px]   md:py-4 md:px-2 w-full rounded-sm focus:outline-none focus:border focus:border-[#bfbfbf] text-black"
                              {...register('password', {
                                required: 'Password is required',
                                minLength: {
                                  value: 6,
                                  message: 'Password must be at least 6 characters',
                                },
                              })}
                            />
                            <span
                              onClick={() => setShow(!show)}
                              className="absolute flex items-center m-auto right-3 top-0 bottom-5 text-2xl cursor-pointer text-[#bebebe] hover:text-cyan-500"
                            >
                              <CiRead />
                            </span>
                            {errors.password && <p className="error-message text-sm text-red-600 absolute bottom-[0px]">{errors.password.message}</p>}
                          </div>

                          <div className="mt-2 mb-2 text-left">
                            <span className="text-cyan-500 text-sm md:text-sm cursor-pointer hover:underline">
                              <Link to="/forgot-password">
                                <a
                                  onClick={() => console.log('forgot page')}
                                  className="text-cyan-500 hover:underline cursor-pointer"
                                >
                                  Forgot Password?
                                </a>
                              </Link>
                            </span>
                          </div>

                          <div className="mt-2 py-1">
                            <button
                              type="submit"
                              disabled={loading}
                              className={`bg-cyan-500 text-white text-sm font-medium w-full md:p-4 rounded-sm ${loading ? "opacity-50 cursor-not-allowed" : "hover:bg-cyan-600"} transition duration-300 focus:outline-none focus:ring-2 focus:ring-cyan-500`}
                            >
                              {loading ? "Logging in..." : "Login"}
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                    <div className="flex flex-row items-center my-3 px-4">
                      <hr className="flex-grow border-gray-400" />
                      <span className="px-3 text-gray-500">Or</span>
                      <hr className="flex-grow border-gray-400" />
                    </div>

                    <div className="flex flex-col md:flex-row items-center justify-center md:px-6 px-4 gap-3">
                      <button
                        onClick={handleGoogleLogin}
                        className="items-center w-full p-3 border flex gap-2 border-[#C1D5F6] text-center text-black bg-[#F2F2F2] rounded-md hover:border-slate-400 hover:shadow transition duration-150"
                      >
                        <img
                          className="w-7 h-7"
                          src="https://www.svgrepo.com/show/475656/google-color.svg"
                          loading="lazy"
                          alt="Google logo"
                        />
                        <span className="text-center w-full font-semibold text-[15px]">
                          Continue With Google
                        </span>
                      </button>
                      <button
                        onClick={handleMicrosoftLogin}
                        className="items-center w-full p-3 border flex gap-2 border-[#0078D4] text-center text-black bg-[#F2F2F2] rounded-md hover:border-[#005A9E] hover:shadow transition duration-150"
                      >
                        <img
                          className="w-7 h-7"
                          src="https://cdn-icons-png.flaticon.com/512/732/732221.png"
                          loading="lazy"
                          alt="Microsoft logo"
                        />
                        <span className="text-center w-full font-semibold text-[15px]">
                          Continue With Microsoft
                        </span>
                      </button>
                    </div>
                  </div>
                  <div className="mt-4 text-center">
                    <p className="text-sm text-black font-normal text-[13px]">
                      <span className="mr-1">Don't have a URLPT account yet?</span>
                      <Link to="/signup">
                        <a
                          onClick={() => console.log('sign up page')}
                          className="text-cyan-500 hover:underline cursor-pointer"
                        >
                          Sign Up
                        </a>
                      </Link>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Error Modal */}
      {showErrorModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-100 rounded-lg shadow-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Login Failed</h2>
            <p className="text-gray-700 mb-6 text-center">{errorMessage}</p>

            <div className="flex justify-between gap-4">
              <button
                onClick={() => setShowErrorModal(false)}
                className="w-1/2 bg-red-500 text-white py-2 rounded hover:bg-red-600 transition"
              >
                CANCEL
              </button>
              <button
                onClick={handleUserActive}
                className="w-1/2 bg-cyan-500 text-white py-2 rounded hover:bg-cyan-600 transition"
              >
                ACTIVATE
              </button>
            </div>
          </div>
        </div>


      )}
    </>
  );
};

export default Login;
