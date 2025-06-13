import { useModal } from "../../hooks/useModal";
import { Modal } from "../ui/modal";
import Input from "../form/input/InputField";
import Label from "../form/Label";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../store/store";
import { setUser } from "../../slices/userSlice";
import apiCall from "../../utils/apiInterceptor";
import { ToastContainer, toast } from 'react-toastify';
import Me from "../../services/authServices";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import Select from "react-select";
import { Country, State, City } from "country-state-city";
import { useEffect, useState } from "react";


const UserAddressCard: React.FC = () => {
  const { isOpen, openModal, closeModal } = useModal();
  const user = useSelector((state: RootState) => state.user.user);
  const dispatch = useDispatch();
  const [countryOptions, setCountryOptions] = useState([]);
  const [stateOptions, setStateOptions] = useState([]);
  const [cityOptions, setCityOptions] = useState([]);

  const [selectedCountry, setSelectedCountry] = useState<any>(null);
  const [selectedState, setSelectedState] = useState<any>(null);
  const [selectedCity, setSelectedCity] = useState<any>(null);

  useEffect(() => {
    if (!user) return;

    const countries: any = Country.getAllCountries().map((country) => ({
      label: country.name,
      value: country.isoCode,
    }));
    setCountryOptions(countries);

    if (user.country) {
      const countryMatch = countries.find((c: any) => c.label === user.country);
      setSelectedCountry(countryMatch || null);
    }
  }, [user]);



  useEffect(() => {
    if (selectedCountry) {
      const states: any = State.getStatesOfCountry(selectedCountry.value).map((state) => ({
        label: state.name,
        value: state.isoCode,
      }));
      setStateOptions(states);
      setSelectedState(null); // reset
      setCityOptions([]);

      if (user?.state) {
        const stateMatch = states.find((s: any) => s.label === user.state);
        setSelectedState(stateMatch || null);
      }
    }
  }, [selectedCountry]);

  useEffect(() => {
    if (selectedCountry && selectedState) {
      const cities: any = City.getCitiesOfState(selectedCountry.value, selectedState.value).map((city) => ({
        label: city.name,
        value: city.name,
      }));
      setCityOptions(cities);
      setSelectedCity(null); // reset

      if (user?.city) {
        const cityMatch = cities.find((c: any) => c.label === user.city);
        setSelectedCity(cityMatch || null);
      }
    }
  }, [selectedState]);



  const hasAddress = user?.address1 && user?.city && user?.state && user?.country && user?.pinCode;

  const validationSchema = Yup.object({
    address1: Yup.string().required("Address Line 1 is required"),
    address2: Yup.string().required("Address Line 2 is required"),
    city: Yup.string().required("City is required"),
    state: Yup.string().required("State is required"),
    country: Yup.string().required("Country is required"),
    pinCode: Yup.string()
      .matches(/^\d{5,6}$/, "Enter a valid Pin Code")
      .required("Pin Code is required"),
  });

  const initialValues = {
    address1: user?.address1 || "",
    address2: user?.address2 || "",
    city: user?.city || "",
    state: user?.state || "",
    country: user?.country || "",
    pinCode: user?.pinCode ? String(user.pinCode) : "",
  };

  const handleSave = async (values: any, { setSubmitting }: any) => {
    try {
      const response: any = await apiCall.put(`/auth/update/profile`, values);

      if (response?.success) {
        const updatedUser: any = await Me();
        if (updatedUser?.user) {
          dispatch(setUser(updatedUser?.user));
          toast.success(hasAddress ? "Address updated successfully!" : "Address added successfully!");
        }
        closeModal();
      } else {
        toast.error("Failed to update address.");
      }
    } catch (error: any) {
      console.error("API Error:", error);
      toast.error(error?.response?.data?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <ToastContainer />
      <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          {hasAddress ? (
            <div>
              <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-6">Address</h4>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-7 2xl:gap-x-32">
                <div>
                  <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">City/State</p>
                  <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                    {user?.address1?.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase())}, {user?.city?.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase())}, {user?.state?.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase())}
                  </p>
                </div>
                <div>
                  <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Country</p>
                  <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                    {user?.country?.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase())}
                  </p>
                </div>
                <div>
                  <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Pin Code</p>
                  <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                    {user?.pinCode}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-gray-500">No address available. Please add your address.</p>
          )}

          <button
            onClick={openModal}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200 lg:inline-flex lg:w-auto"
          >
            {hasAddress ? "Edit " : "Add Address"}
          </button>
        </div>
      </div>

      {/* Modal for Editing Address */}
      <Modal isOpen={isOpen} onClose={closeModal} className="max-w-[700px] m-4">
        <div className="relative w-full p-4 bg-white rounded-3xl dark:bg-gray-900 lg:p-11">
          <div className="px-2 pr-14">
            <h4 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
              {hasAddress ? "Edit Address" : "Add Address"}
            </h4>
            <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
              {hasAddress ? "Update your details to keep your profile up-to-date." : "Enter your address details."}
            </p>
          </div>

          <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={handleSave}>
            {({ isSubmitting, setFieldValue }) => (

              <Form className="flex flex-col">
                <div className="px-2">

                  <div>
                    <Label>Address Line 1<span className="text-red-500 ml-0.5">*</span></Label>
                    <Field type="text" name="address1" as={Input} />
                    <ErrorMessage name="address1" component="div" className="text-red-500 text-xs mt-1" />
                  </div>

                  <div className="mt-4">
                    <Label>Address Line 2<span className="text-red-500 ml-0.5">*</span></Label>
                    <Field type="text" name="address2" as={Input} />
                    <ErrorMessage name="address2" component="div" className="text-red-500 text-xs mt-1" />
                  </div>
                  <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2 mt-4">
                    <div>
                      <Label>Country<span className="text-red-500 ml-0.5">*</span></Label>
                      <Select
                        options={countryOptions}
                        value={selectedCountry}
                        onChange={(val) => {
                          setSelectedCountry(val);
                          setFieldValue("country", val?.label || "");
                        }}
                      />
                      <ErrorMessage name="country" component="div" className="text-red-500 text-xs mt-1" />
                    </div>

                    <div>
                      <Label>State<span className="text-red-500 ml-0.5">*</span></Label>
                      <Select
                        options={stateOptions}
                        value={selectedState}
                        onChange={(val) => {
                          setSelectedState(val);
                          setFieldValue("state", val?.label || "");
                        }}
                        isDisabled={!selectedCountry}
                      />

                      <ErrorMessage name="state" component="div" className="text-red-500 text-xs mt-1" />
                    </div>

                    <div>
                      <Label>City<span className="text-red-500 ml-0.5">*</span></Label>
                      <Select
                        options={cityOptions}
                        value={selectedCity}
                        onChange={(val) => {
                          setSelectedCity(val);
                          setFieldValue("city", val?.label || "");
                        }}
                        isDisabled={!selectedState}
                      />

                      <ErrorMessage name="city" component="div" className="text-red-500 text-xs mt-1" />
                    </div>


                    <div>
                      <Label>Pin Code<span className="text-red-500 ml-0.5">*</span></Label>
                      <Field type="text" name="pinCode" as={Input} />
                      <ErrorMessage name="pinCode" component="div" className="text-red-500 text-xs mt-1" />
                    </div>
                  </div>
                </div>

                <div className="mt-6 px-2">
                  <button type="submit" className="w-full bg-blue-500 p-[10px] rounded-sm text-white" disabled={isSubmitting}>
                    {isSubmitting ? "Saving..." : hasAddress ? "Save Changes" : "Add Address"}
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      </Modal>
    </>
  );
};

export default UserAddressCard;
