import React, { useState, ChangeEvent, FormEvent } from "react";
import { data, Link, useNavigate } from "react-router-dom";
import { CiRead } from "react-icons/ci";
// import "./style/SignUp.css";
// import { Slideshow } from "./imageslider";
import { ToastContainer, toast } from 'react-toastify';
// import apiCall from "../../utils/apiInterceptor";
// import axios from "axios";

interface FormData {
  firstName: string;
  middleName: string;
  lastName: string;
  websiteUrl: string;
  email: string;
  mobileNumber: string;
  password: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
}

const SignUp: React.FC = () => {
  const [show, setShow] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const navigate = useNavigate();
  const [passwordError, setPasswordError] = useState<string>("");

  const initialState: FormData = {
    firstName: "",
    middleName: "",
    lastName: "",
    websiteUrl: "",
    email: "",
    mobileNumber: "",
    password: "",
    address1: "",
    address2: "",
    city: "",
    state: "",
    country: "",
    pincode: "",
  };
  const [formData, setFormData] = useState<FormData>(initialState);

  const handleChange = (e: { target: { name: any; value: any; }; }) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: { preventDefault: () => void; }) => {
    e.preventDefault();
    try {
      console.log("form data", formData);

      const response = await fetch("https://urlptapi.technians.in/api/v2/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      // const data: any = await apiCall.post('auth/register', JSON.stringify(formData),{
      //   headers: {
      //     'Content-Type': 'application/json'
      //   }
      // });
      console.log("Response ", response);

      const data = await response.json();
      console.log("Data after json", data);

      if (data.Success) {
        localStorage.setItem("AutoRedirectToken", data.token);
        localStorage.setItem("AutoRedirectUser", JSON.stringify(data.user));

        navigate("/");
        setFormData(initialState);
        toast.success(data.message);
      } else {
        if (data.error) {
          const emailError = data.error.find((err: { param: string }) => err.param === "email");
          if (emailError) {
            toast.error(emailError.msg);
          } else {
            toast.error(data.error[0].msg);
          }
        } else {
          toast.error(data.message);
        }
      }
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <>
      <ToastContainer />
      <div style={{ backgroundImage: `url('https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/bg.png')` }}>
        <div className="container md:container md:h-screen flex flex-col md:flex-row items-center justify-center mx-auto">
          <div className="w-full lg:w-10/12 py-5 md:flex bg-white c-pad items-center justify-between mx-auto shadow-lg">
            <div className="w-full md:flex bg-white items-center justify-between mx-auto">
              {/* Left Section */}
              <div className="left w-full lg:w-5/12 border-r">
                <div
                  className="m-auto block lg:max-w-sm text-center rounded-lg bg-white bg-cover mb-4 md:mb-0"
                  style={{ minHeight: "500px" }} // Fix the height to prevent layout shifts
                >
                  <img src="https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/girl.gif" className="w-full" alt="Animation" />
                  <h2 className="text-base font-normal text-black mb-2 lg:text-[18px] sm:text-sm p-2">
                    AUTOMATE ACROSS YOUR TEAMS
                  </h2>
                  <p className="text-black px-3 mb-4 text-xs lg:text-xs">
                    URL Pt Empowers Everyone In Your Business To Securely Automate
                    Their Work In Minutes, Not Months. No Coding Required.
                  </p>
                  <button className="bg-cyan-500 text-white py-3 px-10 rounded-[5px] hover:bg-cyan-500 focus:outline-none md:w-auto text-center font-semibold text-[14px]">
                    Learn More
                  </button>
                </div>
              </div>

              {/* Right Section */}
              <div
                className="w-full lg:w-7/12"
                style={{ minHeight: "500px" }} // Add min-height here to prevent shifting
              >
                <div className="flex flex-col justify-between h-full">
                  {/* Flex parent to ensure alignment */}
                  <div>
                    <div className="flex justify-center items-center pt-4 px-4 md:px-0 .c-pad">
                      <div className="w-full rounded-lg md:px-6">
                        <h2 className="text-xl md:text-2xl font-extrabold text-black text-left">
                          Sign Up
                        </h2>
                        <p className="text-[15px] text-black text-left mb-6 py-2">
                          To Access URL Pt Home
                        </p>
                        <form onSubmit={handleSubmit}>
                          <div className="mt-2 flex gap-1.5">
                            <input
                              type="text"
                              name="firstName"
                              placeholder="First name*"
                              className="relative border-[#bebebe] border bg-[#F4F4F4] text-[15px] p-3 md:py-2  md:px-2 w-full rounded-sm focus:outline-none focus:border focus:border-[#bfbfbf] text-black"
                              value={formData.firstName} onChange={handleChange} required

                            />
                            {/* {errors.email && <span className="error-message">{errors.email.message}</span>} */}


                            <input
                              type="text"
                              name="middleName"
                              placeholder="Middle name"
                              className="relative border-[#bebebe] border bg-[#F4F4F4] text-[15px] p-3 md:py-2  md:px-2 w-full rounded-sm focus:outline-none focus:border focus:border-[#bfbfbf] text-black"
                              value={formData.middleName} onChange={handleChange}
                            />
                            {/* {errors.email && <span className="error-message">{errors.email.message}</span>} */}

                            <input
                              type="text"
                              name="lastName"
                              placeholder="Last name*"
                              className="relative border-[#bebebe] border bg-[#F4F4F4] text-[15px] p-3 md:py-2  md:px-2 w-full rounded-sm focus:outline-none focus:border focus:border-[#bfbfbf] text-black"
                              value={formData.lastName} onChange={handleChange} required
                            />
                            {/* {errors.email && <span className="error-message">{errors.email.message}</span>} */}
                          </div>
                          <div className="mt-2 flex gap-1.5">
                            <input
                              type="text"
                              name="websiteUrl"
                              placeholder="Website Url*"
                              className="relative border-[#bebebe] border bg-[#F4F4F4] text-[15px] p-3 md:py-2 md:px-2 w-full rounded-sm focus:outline-none focus:border focus:border-[#bfbfbf] text-black"
                              value={formData.websiteUrl} onChange={handleChange} required
                            />
                            {/* {errors.email && <span className="error-message">{errors.email.message}</span>} */}

                            <input
                              type="tel"
                              name="mobileNumber"
                              placeholder="Mobile no.*"
                              className="relative border-[#bebebe] border bg-[#F4F4F4] text-[15px] p-3 md:py-2 md:px-2 w-full rounded-sm focus:outline-none focus:border focus:border-[#bfbfbf] text-black"
                              value={formData.mobileNumber} onChange={handleChange} required
                            />
                            {/* {errors.email && <span className="error-message">{errors.email.message}</span>} */}


                          </div>
                          


                          {/* <div className="mt-2 flex gap-1.5">
                            
                            

                          </div> */}
                          <div className="mt-2 flex gap-1.5">
                          <input
                              type="text"
                              name="address1"
                              placeholder="address1*"
                              className="relative border-[#bebebe] border bg-[#F4F4F4] text-[15px] p-3 md:py-2 md:px-2 w-full rounded-sm focus:outline-none focus:border focus:border-[#bfbfbf] text-black"
                              value={formData.address1} onChange={handleChange} required
                            />

                          <input
                              type="text"
                              name="address2"
                              placeholder="address2"
                              className="relative border-[#bebebe] border bg-[#F4F4F4] text-[15px] p-3 md:py-2 md:px-2 w-full rounded-sm focus:outline-none focus:border focus:border-[#bfbfbf] text-black"
                              value={formData.address2} onChange={handleChange}  
                            />

                            <input
                              type="text"
                              name="city"
                              placeholder="city*"
                              className="relative border-[#bebebe] border bg-[#F4F4F4] text-[15px] p-3 md:py-2 md:px-2 w-full rounded-sm focus:outline-none focus:border focus:border-[#bfbfbf] text-black"
                              value={formData.city} onChange={handleChange} required
                            />
                            {/* {errors.email && <span className="error-message">{errors.email.message}</span>} */}

                            
                            {/* {errors.email && <span className="error-message">{errors.email.message}</span>} */}


                          </div>
                          <div className="mt-2 flex gap-1.5">
                          <input
                              type="text"
                              name="state"
                              placeholder="state*"
                              className="relative border-[#bebebe] border bg-[#F4F4F4] text-[15px] p-3 md:py-2 md:px-2 w-full rounded-sm focus:outline-none focus:border focus:border-[#bfbfbf] text-black"
                              value={formData.state} onChange={handleChange} required
                            />

                            <input
                              type="text"
                              name="country"
                              placeholder="country*"
                              className="relative border-[#bebebe] border bg-[#F4F4F4] text-[15px] p-3 md:py-2 md:px-2 w-full rounded-sm focus:outline-none focus:border focus:border-[#bfbfbf] text-black"
                              value={formData.country} onChange={handleChange} required
                            />
                            {/* {errors.email && <span className="error-message">{errors.email.message}</span>} */}

                            <input
                              type="number"
                              name="pincode"
                              placeholder="pincode*"
                              className="relative border-[#bebebe] border bg-[#F4F4F4] text-[15px] p-3 md:py-2 md:px-2 w-full rounded-sm focus:outline-none focus:border focus:border-[#bfbfbf] text-black"
                              value={formData.pincode} onChange={handleChange} required
                            />
                            {/* {errors.email && <span className="error-message">{errors.email.message}</span>} */}


                          </div>
                          <div className="mt-2 flex gap-1.5">

                            <input
                              type="email"
                              name="email"
                              placeholder="Email*"
                              className="relative border-[#bebebe] border bg-[#F4F4F4] text-[15px] p-3 md:py-2 md:px-2 w-full rounded-sm focus:outline-none focus:border focus:border-[#bfbfbf] text-black"
                              value={formData.email} onChange={handleChange} required
                            />
                            {/* {errors.email && <span className="error-message">{errors.email.message}</span>} */}

                            <div className="relative">
                              <input
                                type={show ? "text" : 'password'}
                                name="password"
                                placeholder="password*"
                                className="relative border-[#bebebe] border bg-[#F4F4F4] text-[15px] p-3 md:py-2 md:px-2 w-full rounded-sm focus:outline-none focus:border focus:border-[#bfbfbf] text-black"
                                value={formData.password} onChange={handleChange} required
                              />
                              <span
                                onClick={() => setShow(!show)}
                                className="absolute flex items-center m-auto right-3 top-0 bottom-0 text-2xl cursor-pointer text-[#bebebe] hover:text-cyan-500"
                              >
                                <CiRead />
                              </span>
                              {/* {errors.password && <span className="error-message">{errors.password.message}</span>} */}
                            </div>
                          </div>


                          <div className="mt-2 mb-2 text-left">
                            <span className="text-cyan-500 text-sm md:text-sm cursor-pointer hover:underline">
                              <button
                                type="button"
                                onClick={() => console.log('Push forgot password route')}
                              >
                                Forgot password?
                              </button>
                            </span>
                          </div>

                          <div className="mt-2 py-1">
                            <button
                              type="submit"
                              disabled={loading}
                              className={`bg-cyan-500 text-white text-sm font-medium w-full p-5 md:p-6 rounded-sm ${loading ? "opacity-50 cursor-not-allowed" : "hover:bg-cyan-600"
                                } transition duration-300 focus:outline-none focus:ring-2 focus:ring-cyan-500`}
                            >
                              {loading ? "Sign in..." : "Sign In"}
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

                    <div className="flex flex-col md:flex-row items-center justify-center md:px-6 px-4">
                      <button
                        onClick={() => 'handle log in with google'}

                        className="items-center w-full p-5 border flex gap-2 border-[#C1D5F6] text-center text-black bg-[#F2F2F2] rounded-md hover:border-slate-400 hover:shadow transition duration-150">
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
                  </div>
                  <div className="mt-4 text-center">
                    <p className="text-sm text-black font-normal text-[13px]">
                      Already have a URL Pt account?
                      <a

                        className="text-cyan-500 hover:underline cursor-pointer"
                      >
                        <Link to="/">Login</Link>
                      </a>
                    </p>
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
