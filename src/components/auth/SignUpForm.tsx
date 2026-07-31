import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { CiRead } from "react-icons/ci";
import { ToastContainer, toast } from 'react-toastify';
import apiCall from "../../utils/apiInterceptor";
import Me from "../../services/authServices";
import { setUser } from "../../slices/userSlice";
import { useDispatch } from "react-redux";
import CryptoJS from 'crypto-js';
import { FiCheckCircle } from "react-icons/fi";

interface FormData {
  firstName: string;
  middleName: string;
  lastName: string;
  website: string;
  email: string;
  mobileNumber: string;
  password: string;
}



const SignUp: React.FC = () => {

  const [show, setShow] = useState<boolean>(false);
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(false);
  const { register, handleSubmit, getValues, formState: { errors } } = useForm<FormData>();
  const dispatch = useDispatch();

  interface SignUpResponse {
    success: boolean;
    message: string;
    token: string;
    user: any; // can refine this if you have a User type
  }

  const onSubmit = async (data: FormData) => {
    try {
      setLoading(true);
      const ipData = await fetch('https://api.ipify.org?format=json');
      const convertIp = await ipData.json();
      const finalData = { ...(data || {}), IP: convertIp?.ip };

      const responseData: SignUpResponse = await apiCall.post("auth/sign-up", finalData);
// console.log("SignUp Response:", responseData);
      if (responseData?.success) {
        localStorage.setItem("authToken", responseData.token);
        localStorage.setItem("user", JSON.stringify(responseData.user));

        const user: any = await Me();
        if (user?.user) {
          dispatch(setUser(user.user));
        }

        navigate("/dashboard");
        toast.success(responseData.message);
      } else {
        toast.error(responseData?.message || "Registration failed. Please try again.");
      }

    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  //sanjeev-code
  const [otpSent, setOtpSent] = useState<boolean>(false);
  const [emailOtp, setEmailOtp] = useState("");
  const [serverOtp, setServerOtp] = useState("");
  const [emailVerified, setEmailVerified] = useState<boolean>(false);
  const [isOtpSend, setIsOtpSend] = useState<boolean>(false);

  const baseURL = ihttps://urlpt-api.onrender.comACKEND_URL;const secretKey = 'OTPHashingBySanjeevTechnians$'; // Use a secure key in production

  const handleEmailOtpSubmit = async (e?: React.MouseEvent<HTMLButtonElement>) => {
    if (e) e.preventDefault();
    setIsOtpSend(true);
    const email = getValues("email");
    if (!email) {
      toast.error("Please enter your email first.");
      setIsOtpSend(false);
      return;
    }

    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const encryptedOtp = CryptoJS.AES.encrypt(generatedOtp, secretKey).toString();

    try {
      const response = await fetch(`${baseURL}/api/auth/send-emailotp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          otp: encryptedOtp, // Use encrypted OTP
        }),
      });

      const responseData = await response.json();

      if (!response.ok) {
        setIsOtpSend(false);
        throw new Error(responseData.message || "Failed to send OTP");
      }

      setServerOtp(generatedOtp);
      setOtpSent(true);
      toast.success(`OTP sent to ${email}`);
    } catch (err) {
      toast.error("Failed to send OTP: " + (err instanceof Error ? err.message : "Unknown error"));
      console.error("Send OTP error:", err);
    }
  };

  const handleGoogleLogin = async () => {
    window.location.href = `${baseURL}/api/auth/auth/google`;
  };


  const handleVerifyEmailOtp = () => {
    if (emailOtp === serverOtp) {
      setEmailVerified(true);
      toast.success("Email verified successfully!");
    } else {
      toast.error("Incorrect OTP. Please try again.");
    }
  };
  return (
    <>
      <ToastContainer />
      <div style={{ backgroundImage: `url('https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/bg.png')` }}>
        <div className="container md:container md:h-screen flex flex-col md:flex-row items-center justify-center mx-auto">
          <div className="w-full lg:w-10/12 py-5 md:flex bg-white c-pad items-center justify-between mx-auto shadow-lg">
            <div className="w-full md:flex bg-white items-center justify-between mx-auto">
              <div className="left w-full lg:w-5/12 border-r">
                <div className="m-auto block lg:max-w-sm text-center rounded-lg bg-white bg-cover mb-4 md:mb-0" style={{ minHeight: "500px" }}>
                  <img src="https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/girl.gif" className="w-full" alt="Animation" />
                  <h2 className="text-base font-normal text-black mb-2 lg:text-[18px] sm:text-sm p-2">
                    AUTOMATE ACROSS YOUR TEAMS
                  </h2>
                  <p className="text-black px-3 mb-4 text-xs lg:text-xs">URLPT Empowers Everyone In Your Business To Securely Automate Their Work In Minutes, Not Months. No Coding Required.</p>
                  <button className="bg-cyan-500 text-white py-3 px-10 rounded-[5px] hover:bg-cyan-500 focus:outline-none md:w-auto text-center font-semibold text-[14px]">Learn More</button>
                </div>
              </div>
              <div className="w-full lg:w-7/12" style={{ minHeight: "500px" }}>
                <div className="flex flex-col justify-between h-full">
                  <div>
                    <div className="flex justify-center items-center pt-4 px-4 md:px-0 .c-pad">
                      <div className="w-full rounded-lg md:px-6">
                        <h2 className="text-xl md:text-2xl font-extrabold text-black text-left">Sign Up</h2>
                        <p className="text-[15px] text-black text-left mb-6 py-2">To Access URLPT Home</p>
                        <form onSubmit={handleSubmit(onSubmit)}>
                          <div className="mt-2 flex gap-1.5">
                            <div className="flex-1 pb-5 relative">
                              <label htmlFor="firstName" className="block text-sm font-medium text-black mb-1">
                                First Name <span className="text-red-600">*</span>
                              </label>
                              <input
                                id="firstName"
                                {...register("firstName", { required: "First name is required" })}
                                type="text"
                                placeholder="Enter your first name"
                                className="border-[#bebebe] border bg-[#F4F4F4] text-[15px] p-3 md:py-4 md:px-2 w-full rounded-sm focus:outline-none focus:border focus:border-[#bfbfbf] text-black"
                              />
                              {errors.firstName && (
                                <p className="error-message text-sm text-red-600 absolute bottom-[0px]">{errors.firstName.message}</p>
                              )}
                            </div>

                            <div className="flex-1 pb-5 relative">
                              <label htmlFor="lastName" className="block text-sm font-medium text-black mb-1">
                                Last Name <span className="text-red-600">*</span>
                              </label>
                              <input
                                id="lastName"
                                {...register("lastName", { required: "Last name is required" })}
                                type="text"
                                placeholder="Enter your last name"
                                className="border-[#bebebe] border bg-[#F4F4F4] text-[15px] p-3 md:py-4 md:px-2 w-full rounded-sm focus:outline-none focus:border focus:border-[#bfbfbf] text-black"
                              />
                              {errors.lastName && (
                                <p className="error-message text-sm text-red-600 absolute bottom-[0px]">{errors.lastName.message}</p>
                              )}
                            </div>
                          </div>
                          {/* Code By Sanjeev for EMail verification Via Mail */}


                          <div className="pb-5">
                            <label htmlFor="email" className="block text-sm font-medium text-black mb-1">
                              Email <span className="text-red-600">*</span>
                            </label>

                            <div className="flex flex-col md:flex-row gap-3">
                              {/* Email Input */}
                              <input
                                id="email"
                                {...register("email", { required: "Email is required" })}
                                type="email"
                                placeholder="Enter your email"
                                className="flex-1 border-[#bebebe] border bg-[#F4F4F4] text-[15px] p-3 rounded-sm focus:outline-none focus:border focus:border-[#bfbfbf] text-black"
                                disabled={emailVerified}
                              />


                              {/* Verified Badge */}
                              {emailVerified && (
                                <div className="flex items-center text-green-600 text-sm font-medium space-x-1">
                                  <FiCheckCircle className="text-lg" />
                                  <span>Verified</span>
                                </div>
                              )}
                            </div>

                            {/* Email Error */}
                            {errors.email && (
                              <p className="text-sm text-red-600 mt-1">{errors.email.message}</p>
                            )}


                            {/* Send OTP button */}
                            <div className="mt-3 flex flex-col md:flex-left gap-3">
                              {!otpSent && !emailVerified && (
                                <button
                                  type="button"
                                  onClick={handleEmailOtpSubmit}
                                  className="bg-cyan-500 text-white py-3 px-10 rounded-[5px] hover:bg-cyan-500 focus:outline-none md:w-auto text-center font-semibold text-[14px]"
                                  disabled={isOtpSend}
                                >
                                  {isOtpSend ? 'Please Wait...' : 'Verify Your Email'}
                                </button>
                              )}
                            </div>

                            {/* OTP Input & Verify Button (only after sending OTP & before verification) */}
                            {otpSent && !emailVerified && (
                              <div className="mt-3 flex flex-col md:flex-row gap-3">
                                <input
                                  type="text"
                                  value={emailOtp}
                                  onChange={(e) => setEmailOtp(e.target.value)}
                                  placeholder="Enter OTP"
                                  className="flex-1 border-[#bebebe] border bg-white text-[15px] p-3 rounded-sm focus:outline-none focus:border focus:border-[#bfbfbf]"
                                />
                                <button
                                  type="button"
                                  onClick={handleVerifyEmailOtp}
                                  className="bg-green-500 text-white text-sm px-4 py-2 rounded-sm hover:bg-green-600 transition"
                                >
                                  Verify OTP
                                </button>
                              </div>
                            )}
                          </div>

                          {emailVerified ? <>

                            {/* <div className="pb-5 flex-col relative">
                              <label htmlFor="mobileNumber" className="block text-sm font-medium text-black mb-1">
                                Mobile Number <span className="text-red-600">*</span>
                              </label>
                              <input
                                id="mobileNumber"
                                {...register("mobileNumber", { required: "Mobile no. is required" })}
                                type="tel"
                                placeholder="Enter your mobile number"
                                className="border-[#bebebe] border bg-[#F4F4F4] text-[15px] p-3 md:py-4 md:px-2 w-full rounded-sm focus:outline-none focus:border focus:border-[#bfbfbf] text-black"
                              />
                              {errors.mobileNumber && (
                                <p className="error-message text-sm text-red-600 absolute bottom-[0px]">{errors.mobileNumber.message}</p>
                              )}
                            </div> */}

                            <div className="flex-col pb-5 relative">
                              <label htmlFor="website" className="block text-sm font-medium text-black mb-1">
                                Website <span className="text-red-600">*</span>
                              </label>
                              <input
                                id="website"
                                {...register("website")}
                                type="text"
                                placeholder="Enter your website"
                                className="border-[#bebebe] border bg-[#F4F4F4] text-[15px] p-3 md:py-4 md:px-2 w-full rounded-sm focus:outline-none focus:border focus:border-[#bfbfbf] text-black"
                              />
                              <p className="text-sm text-black-600">You can add more websites later</p>
                              {errors.website && (
                                <p className="error-message text-sm text-red-600 absolute bottom-[0px]">{errors.website.message}</p>
                              )}
                            </div>

                            <div className="relative pb-5">
                              <label htmlFor="password" className="block text-sm font-medium text-black mb-1">
                                Password <span className="text-red-600">*</span>
                              </label>
                              <input
                                id="password"
                                {...register("password", { required: "Password is required" })}
                                type={show ? "text" : "password"}
                                placeholder="Enter your password"
                                className="border-[#bebebe] border bg-[#F4F4F4] text-[15px] p-3 md:py-4 md:px-2 w-full rounded-sm focus:outline-none focus:border focus:border-[#bfbfbf] text-black"
                              />
                              <span
                                onClick={() => setShow(!show)}
                                className="absolute flex items-center m-auto right-3 top-0 bottom-5 text-2xl cursor-pointer text-[#bebebe] hover:text-cyan-500"
                              >
                                <CiRead />
                              </span>
                            </div>

                            <div className="mt-2 py-1">
                              <button
                                type="submit"
                                disabled={loading || !emailVerified}
                                className={`bg-cyan-500 text-white text-sm font-medium w-full md:p-4 rounded-sm ${loading ? "opacity-50 cursor-not-allowed" : "hover:bg-cyan-600"} transition duration-300 focus:outline-none focus:ring-2 focus:ring-cyan-500`}
                              >
                                {loading ? "Sign up..." : "Sign Up"}
                              </button>
                            </div>
                          </>
                            : <></>}
                        </form>

                      </div>
                    </div>
                    <div className="flex flex-row items-center my-3 px-4">
                      <hr className="flex-grow border-gray-400" />
                      <span className="px-3 text-gray-500">Or</span>
                      <hr className="flex-grow border-gray-400" />
                    </div>
                    <div className="flex flex-col md:flex-row items-center justify-center md:px-6 px-4">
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
                    </div>
                    <div className="mt-4 text-center">
                      <p className="text-sm text-black font-normal text-[13px]">Already have a URLPT account?
                        <Link to="/" className="text-cyan-500 hover:underline cursor-pointer">Login</Link>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default SignUp;
