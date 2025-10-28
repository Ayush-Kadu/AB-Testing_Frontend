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
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import Websites from "./Websites";
import CookieConsent from "./ConsentScript";
import EmailPlatformSelector from "./UserMailOption";
import SMSPlatformSelector from "./UserSMSOption";
// import PushNotificationForm from "./PushNotificationTesting";

const UserInfoCard: React.FC = () => {
  const { isOpen, openModal, closeModal } = useModal();
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((state: RootState) => state.user.user);
  const [activePlan, setActivePlan] = useState<any>(null);

  const [userData, setUserData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    mobileNumber: "",
    role: "",
    clientId: "",
  });

  useEffect(() => {
    if (user) {
      setUserData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        mobileNumber: user.mobileNumber || "",
        role: user.role || "",
        clientId: user._id
      });
    }
  }, [user]);

  useEffect(() => {
    const checkSubscriptionStatus = async () => {
      try {
        const user: any = await Me();

        if (user?.user?.subscription && user?.user?.subscription?.status === "active") {
          setActivePlan(user?.user?.subscription);
        } else {
          await handleCancelSubscription();
        }
      } catch (error) {
        console.error("Error checking subscription status:", error);
      }
    };

    checkSubscriptionStatus();
  }, []);

  const handleCancelSubscription = async () => {
    try {
      const response: any = await apiCall.get(`/subscription/user-subscription`);
      //  console.log("Cancel Response:", response);

      if (Array.isArray(response) && response.length > 0) {
        const newPlan = response[0];

        const formattedPlan = {
          subCriptionType: newPlan.name,
          price: newPlan.price,
          duration: newPlan.billingCycle,
          packageDetails: {
            noOfCampaign: newPlan.noOfCampaign,
            noOfVisitors: newPlan.noOfVisitors,
          },
          status: "deactive",
        };

        setActivePlan(formattedPlan);
      } else {
        console.error("Unexpected response format:", response);
      }
    } catch (error) {
      console.error("Error canceling subscription:", error);
    }
  };

  // Validation Schema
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
      const response: any = await apiCall.put(`/auth/update/profile`, values);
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
                <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Client Id</p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {user?._id}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Account Created</p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })
                    : "N/A"
                  }
                </p>
                {user?.createdAt && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {(() => {
                      const createdDate = new Date(user.createdAt);
                      const now = new Date();
                      const diffTime = Math.abs(now.getTime() - createdDate.getTime());
                      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                      if (diffDays === 1) return "1 day ago";
                      if (diffDays < 30) return `${diffDays} days ago`;
                      if (diffDays < 365) {
                        const months = Math.floor(diffDays / 30);
                        return months === 1 ? "1 month ago" : `${months} months ago`;
                      } else {
                        const years = Math.floor(diffDays / 365);
                        return years === 1 ? "1 year ago" : `${years} years ago`;
                      }
                    })()}
                  </p>
                )}
              </div>

              <div>
                <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Billing Start Date</p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {activePlan?.startDate ? new Date(activePlan.startDate).toLocaleDateString('en-US', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  }) : "N/A"}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Next Billing Date</p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {activePlan?.endDate ? new Date(activePlan.endDate).toLocaleDateString('en-US', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  }) : "N/A"}
                </p>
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
                        <Label>First Name<span className="text-red-500 ml-0.5">*</span></Label>
                        <Field type="text" name="firstName" as={Input} />
                        <ErrorMessage name="firstName" component="div" className="text-red-500 text-xs mt-1" />
                      </div>

                      <div>
                        <Label>Last Name<span className="text-red-500 ml-0.5">*</span></Label>
                        <Field type="text" name="lastName" as={Input} />
                        <ErrorMessage name="lastName" component="div" className="text-red-500 text-xs mt-1" />
                      </div>

                      <div>
                        <Label>Email<span className="text-red-500 ml-0.5">*</span></Label>
                        <Field type="text" name="email" as={Input} disabled />
                        <ErrorMessage name="email" component="div" className="text-red-500 text-xs mt-1" />
                      </div>

                      <div>
                        <Label>Mobile Number<span className="text-red-500 ml-0.5">*</span></Label>
                        <Field type="text" name="mobileNumber" as={Input} />
                        <ErrorMessage name="mobileNumber" component="div" className="text-red-500 text-xs mt-1" />
                      </div>

                      <div>
                        <Label>Role<span className="text-red-500 ml-0.5">*</span></Label>
                        <Field type="text" name="role" as={Input} disabled />
                        <ErrorMessage name="role" component="div" className="text-red-500 text-xs mt-1" />
                      </div>

                      <div>
                        <Label>Client Id<span className="text-red-500 ml-0.5">*</span></Label>
                        <Field type="text" name="clientId" as={Input} disabled />
                        <ErrorMessage name="clientId" component="div" className="text-red-500 text-xs mt-1" />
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
      <CookieConsent />
      <Websites />
      {/* <>

{user ? (
  user.websites?.length ? (
    <PushNotificationForm websites={user.websites} />
  ) : (
    <p>No websites found for this account.</p>
  )
) : (
  <p>Loading user data...</p>
)}

</> */}

      <EmailPlatformSelector />
      <SMSPlatformSelector />
    </>
  );
};

export default UserInfoCard;