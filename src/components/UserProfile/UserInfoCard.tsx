import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "../../store/store";
import { setUser } from "../../slices/userSlice";
import { useModal } from "../../hooks/useModal";
import { Modal } from "../ui/modal";
import Label from "../form/Label";
import apiCall from "../../utils/apiInterceptor";
import { toast } from "react-toastify";
import Me from "../../services/authServices";
import { Formik, Form, Field, ErrorMessage } from "formik";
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
  });

  useEffect(() => {
    if (user) {
      setUserData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        mobileNumber: user.mobileNumber || "",
        role: user.role || "",
      });
    }
  }, [user]);

  // Validation Schema using Yup
  const validationSchema = Yup.object({
    firstName: Yup.string().min(2, "Too short!").max(50, "Too long!").required("First name is required"),
    lastName: Yup.string().min(2, "Too short!").max(50, "Too long!").required("Last name is required"),
    email: Yup.string().email("Invalid email").required("Email is required"),
    mobileNumber: Yup.string()
      .matches(/^[0-9]{10}$/, "Mobile number must be 10 digits")
      .required("Mobile number is required"),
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
    <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-6">
            Personal Information
          </h4>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-7 2xl:gap-x-32">
            {["firstName", "lastName", "email", "mobileNumber", "role"].map((field, index) => (
              <div key={index}>
                <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">{field.replace(/([A-Z])/g, ' $1')}</p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {userData[field as keyof typeof userData] || "N/A"}
                </p>
              </div>
            ))}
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
            {({ isSubmitting }) => (
              <Form className="flex flex-col">
                <div className="px-2">
                  <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
                    {["firstName", "lastName", "email", "mobileNumber", "role"].map((field, index) => (
                      <div key={index}>
                        <Label>{field.replace(/([A-Z])/g, " $1")}</Label>
                        <Field
                          type={field === "email" ? "email" : "text"}
                          name={field}
                          className="w-full border px-3 py-2 rounded-lg dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                          disabled={field === "role"}
                        />
                        <ErrorMessage name={field} component="p" className="text-red-500 text-sm" />
                      </div>
                    ))}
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
  );
};

export default UserInfoCard;
