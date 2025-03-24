import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "../../store/store";
import { setUser } from "../../slices/userSlice";
import { useModal } from "../../hooks/useModal";
import { Modal } from "../ui/modal";
import Label from "../form/Label";
import apiCall from "../../utils/apiInterceptor";
import { ToastContainer, toast } from 'react-toastify';
import Me from "../../services/authServices";
import Input from "../form/input/InputField";
import { Formik, Form, Field, ErrorMessage, FieldArray } from "formik";
import * as Yup from "yup";

const UserInfoCard: React.FC = () => {
  const { isOpen, openModal, closeModal } = useModal();
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((state: RootState) => state.user.user);

  const [userData, setUserData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    mobileNumber: "",
    role: "",
    websites: [""],
  });

  useEffect(() => {
    if (user) {
      setUserData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        mobileNumber: user.mobileNumber || "",
        role: user.role || "",
        websites: user.websites?.length ? user.websites : [""],
      });
    }
  }, [user]);

  // Validation Schema
  const validationSchema = Yup.object({
    firstName: Yup.string().min(2, "Too short!").max(50, "Too long!").required("First name is required"),
    lastName: Yup.string().min(2, "Too short!").max(50, "Too long!").required("Last name is required"),
    email: Yup.string().email("Invalid email").required("Email is required"),
    mobileNumber: Yup.string()
      .matches(/^[0-9]{10}$/, "Mobile number must be 10 digits")
      .required("Mobile number is required"),
    websites: Yup.array().of(
      Yup.string().url("Invalid URL").required("Website URL is required")
    ),
  });

  const handleUpdateProfile = async (values: any) => {
    try {
      const response: any = await apiCall.put(`/auth/update/profile/${user?._id}`, values);
      if (response?.success) {
        const updatedUser: any = await Me();
        if (updatedUser?.user) {
          dispatch(setUser(updatedUser?.user));
          toast.success("Profile updated successfully!");
        }
        closeModal();
      } else {
        toast.error("Failed to update profile.");
      }
    } catch (error: any) {
      console.error("API Error:", error);
      toast.error(error?.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <>
      <ToastContainer />
      <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-6">
              Personal Information
            </h4>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-7 2xl:gap-x-32">
              <div>
                <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">First Name</p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {user?.firstName.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase())}
                </p>
              </div>
              <div>
                <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Last Name</p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {user?.lastName.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase())}
                </p>
              </div>
              <div>
                <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Email</p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {user?.email}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Mobile Number</p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {user?.mobileNumber}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Role</p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {user?.role.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase())}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Website</p>
                {user?.websites?.length ? (
                  <ul className="text-sm font-medium text-gray-800 dark:text-white/90">
                    {user.websites.map((site, index) => (
                      <li key={index}>
                        <a href={site} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                          {site}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm font-medium text-gray-800 dark:text-white/90">N/A</p>
                )}

              </div>
            </div>
          </div>

          <button
            onClick={openModal}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200 lg:inline-flex lg:w-auto"
          >
            Edit
          </button>
        </div>


        {/* Modal for Editing */}
        <Modal isOpen={isOpen} onClose={closeModal} className="max-w-[700px] m-4">
          <div className="w-full max-w-[700px] bg-white p-4 dark:bg-gray-900 lg:p-11 rounded-3xl">
            <h4 className="mb-4 text-2xl font-semibold text-gray-800 dark:text-white/90">
              Edit Personal Information
            </h4>

            <Formik
              initialValues={userData}
              validationSchema={validationSchema}
              onSubmit={(values) => handleUpdateProfile(values)}
              enableReinitialize
            >
              {({ isSubmitting, values }) => (
                <Form className="flex flex-col">
                  <div className="px-2">
                    <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
                      <div>
                        <Label>First Name</Label>
                        <Field type="text" name="firstName" as={Input} />
                        <ErrorMessage name="firstName" component="div" className="text-red-500 text-xs mt-1" />
                      </div>

                      <div>
                        <Label>Last Name</Label>
                        <Field type="text" name="lastName" as={Input} />
                        <ErrorMessage name="lastName" component="div" className="text-red-500 text-xs mt-1" />
                      </div>

                      <div>
                        <Label>Email</Label>
                        <Field type="text" name="email" as={Input} />
                        <ErrorMessage name="email" component="div" className="text-red-500 text-xs mt-1" />
                      </div>

                      <div>
                        <Label>Mobile Number</Label>
                        <Field type="text" name="mobileNumber" as={Input} />
                        <ErrorMessage name="mobileNumber" component="div" className="text-red-500 text-xs mt-1" />
                      </div>

                      <div>
                        <Label>Role</Label>
                        <Field type="text" name="role" as={Input} disabled />
                        <ErrorMessage name="role" component="div" className="text-red-500 text-xs mt-1" />
                      </div>

                      <div>
                        <Label>Websites</Label>
                        <FieldArray name="websites">
                          {({ push, remove }) => (
                            <div className="flex flex-col gap-2">
                              {values.websites.map((website, index) => (
                                <div key={index} className="flex items-center gap-2">
                                  <div className="flex-grow">
                                    <Field
                                      type="text"
                                      name={`websites.${index}`}
                                      as={Input}
                                      className="w-full border rounded px-2 py-1"
                                    />
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => remove(index)}
                                    className="bg-white-500 text-white px-2 py-1 rounded hover:bg-gray-200"
                                    disabled={values.websites.length === 1}
                                  >
                                    ❌
                                  </button>
                                  {index === values.websites.length - 1 && (
                                    <button
                                      type="button"
                                      onClick={() => push("")}
                                      className="bg-white-500 text-white px-2 py-1 rounded hover:bg-gray-200"
                                    >
                                      ➕
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </FieldArray>
                        <ErrorMessage name="websites" component="div" className="text-red-500 text-xs mt-1" />
                      </div>


                    </div>
                  </div>
                  <div className="mt-6 px-2">
                    <button type="submit" className="w-full bg-blue-500 p-[10px] rounded-sm text-white" disabled={isSubmitting}>
                      {isSubmitting ? "Updating..." : "Save Changes"}
                    </button>
                  </div>
                </Form>
              )}
            </Formik>

          </div>
        </Modal>
      </div>
    </>
  );
};

export default UserInfoCard;
