import { ScrollToTop } from "./components/common/ScrollToTop";
import LoginHistory from "./pages/LoginHistory/LoginHistory";
import FormElements from "./pages/Forms/FormElements";
import BasicTables from "./pages/Tables/BasicTables";
import NotFound from "./pages/OtherPage/NotFound";
import UserProfiles from "./pages/UserProfiles";
import { Routes, Route, useLocation } from "react-router-dom";
import Avatars from "./pages/UiElements/Avatars";
import LineChart from "./pages/Charts/LineChart";
import Buttons from "./pages/UiElements/Buttons";
import Videos from "./pages/UiElements/Videos";
import Images from "./pages/UiElements/Images";
import Alerts from "./pages/UiElements/Alerts";
import Badges from "./pages/UiElements/Badges";
import BarChart from "./pages/Charts/BarChart";
import { useNavigate } from "react-router-dom";
import SignUp from "./pages/AuthPages/SignUp";
import SignIn from "./pages/AuthPages/SignIn";
import { setUser } from "./slices/userSlice";
import AppLayout from "./layout/AppLayout";
import Home from "./pages/Dashboard/Home";
import { useDispatch } from "react-redux";
import Calendar from "./pages/Calendar";
import Me from "./services/authServices";
import Auth from "./Guards/AuthGuards";
import Blank from "./pages/Blank";
import { useEffect } from "react";
import Campaign from "./pages/Campaigns/CampaignTable";
import CampaignDesign from "./pages/Campaigns/CampaignDesign";
import Packages from "./pages/Packages/PackageTable";
import AddPackage from "./pages/Packages/CreatePackage";
import VisitorTable from "./pages/VisitorData/VisitorTable";
import ForgotPassword from "./pages/AuthPages/ForgotPassowd";
import ResetPassword from "./pages/AuthPages/ResetPassword";
import Websites from "./components/UserProfile/Websites";
import AccountSettingPage from "./pages/AccountSettingPages/AccountSetting";
import PricingPage from "./pages/PricingPages/Pricing";
import CheckoutForm from "./components/Pricing/Checkout";
import Transactions from "./pages/Transactions/TransactionTable";
import Users from "./pages/Users/UserTable";
import useAutoLogout from "./hooks/useAutoLogout";
import AdminSettingPage from "./pages/AdminSettingPages/AdminSetting"
import UIBuilder from "./components/Templates/Test";
import TemplatesTables from "./pages/Templates/TemplatesTable";
import TemplateDetail from "./pages/Templates/TemplateDetails";
import Conversion from "./pages/ConversionPages/Conversion";
import DesignCampaign from "./pages/Campaigns/CampaignBuilder";
import CampaignDetails from "./components/Campaigndesign/CampaignDetails";
import CampaignLivePreview from "./components/Campaigndesign/CampaignLivePreview";
import Contact from "./pages/ContactPage/Contact";
import AddContact from "./pages/ContactPage/CreateContact";
import ContactDetails from "./pages/ContactPage/ContactDetails";
import UserProfile from "./pages/NewUserProfile/UserProfile";
import UserProfileDetails from "./pages/NewUserProfile/UserProfileDetails";
import AddConversion from "./pages/ConversionPages/CreateConversion";
import CampaignTriggers from "./components/Campaigndesign/CampaignTrigger";
import CreateSegment from "./components/Segments/CreateSegment";
import SegmentPage from "./pages/Segments/Table";
import InvoiceTable from "./components/Invoice/Invoice";
import CampaignStat from "./pages/TempalateStat/TemplateStat";
import TemplatesTablesUsers from "./pages/Templates/TemplateTableUsers";
import CampaignActivityDetail from "./pages/TempalateStat/CampaignActivityDetail";
import DraftTemplatesPage from "./pages/Templates/DraftTemplatesTable";
import TemplateBuilderPage from "./pages/Templates/TemplateBuilderPage";
import FormTracking from "./pages/FormTracking/FormTracking";
import PlanHistory from "./pages/PlanHistory/PlanHistory";
import WabaAccounts from "./pages/WabaAccounts/WabaAccounts";
import WhatsAppSetup from "./pages/WhatsAppSetup";
import { ToastContainer } from "react-toastify";
import SubscriptionBanner from "./components/ui/alert/SubscriptionBanner";
import PushNotification from "./pages/pushNotification/pushNotification";
import AnalyticsDashboard from "./pages/analyticsdashboard";
import ABTesting from "./pages/ABTesting/ABTesting";

export default function App() {
  const dispatch = useDispatch()
  const navigate = useNavigate();
  const location = useLocation()
  const queryParams = new URLSearchParams(location.search);
  const token = queryParams.get('token');
  const authToken = localStorage.getItem('authToken');

  const getCurrUser = async () => {
    try {
      const pathName = window.location.pathname

      // Only make API call if we have an auth token
      if (!authToken) {
        console.log('🔒 No auth token found, skipping user fetch');
        return;
      }

      const user: any = await Me();

      if (user?.user) {
        dispatch(setUser(user?.user))
        const newPathName = pathName === '/' ? '/dashboard' : pathName
        navigate(newPathName);
      }
    } catch (error) {
      console.log('error: ', error);
      // If there's an error and we're on an auth page, don't redirect
      if (location.pathname === '/signup' || location.pathname === '/login' || location.pathname === '/') {
        console.log('🔒 On auth page, not redirecting due to error');
        return;
      }
    }
  };

  useEffect(() => {
    if (authToken) {
      getCurrUser();
    }
  }, [authToken]);

  useEffect(() => {
    if (token) {
      localStorage.setItem('authToken', token)
      getCurrUser()
    }
  }, [token])


  const AutoLogoutWrapper = () => {
    useAutoLogout();
    return null;
  };




  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
      {authToken && <AutoLogoutWrapper />}
      <ScrollToTop />
      <SubscriptionBanner />

      <Routes>

        {/* Dashboard Layout */}
        <Route element={<AppLayout />}>

          <Route index path="/dashboard" element={<Auth><Home /></Auth>} />
          <Route index path="/login-history" element={<Auth><LoginHistory /></Auth>} />
          <Route index path="/campaign" element={<Auth><Campaign /></Auth>} />
          <Route index path="/push-notification" element={<Auth><PushNotification /></Auth>} />
          <Route index path="/campaign-design" element={<Auth><CampaignDesign /></Auth>} />
          <Route index path="/campaign-design/:id" element={<Auth><CampaignDesign /></Auth>} />
          <Route index path="/packages" element={<Auth><Packages /></Auth>} />
          <Route index path="/add-package" element={<Auth><AddPackage /></Auth>} />
          <Route index path="/visitors" element={<Auth><VisitorTable /></Auth>} />
          <Route index path="/settings" element={<Auth><AccountSettingPage /></Auth>} />
          <Route index path="/plan-history" element={<Auth><PlanHistory /></Auth>} />
          <Route index path="/waba-accounts" element={<Auth><WabaAccounts /></Auth>} />
          <Route index path="/pricing" element={<Auth><PricingPage /></Auth>} />
          <Route index path="/pricing/checkout" element={<Auth><CheckoutForm /></Auth>} />
          <Route index path="/create-campaign" element={<Auth><DesignCampaign /></Auth>} />
          <Route index path="/create-template/:id" element={<Auth><UIBuilder /></Auth>} />
          <Route index path="/campaign/:id/builder" element={<Auth><DesignCampaign /></Auth>} />
          <Route index path="/template-details" element={<Auth><TemplateDetail /></Auth>} />
          <Route index path="/template-details/:id" element={<Auth><TemplateDetail /></Auth>} />
          <Route index path="/template-builder" element={<Auth><TemplateBuilderPage /></Auth>} />
          <Route index path="/template-builder/:id" element={<Auth><TemplateBuilderPage /></Auth>} />



          <Route index path="/campaign-details" element={<Auth><CampaignDetails /></Auth>} />
          <Route index path="/campaign-details/:id" element={<Auth><CampaignDetails /></Auth>} />
          <Route index path="/campaign/triggers/:id" element={<Auth><CampaignTriggers /></Auth>} />
          <Route index path="/campaign/stat/:id" element={<Auth><CampaignStat /></Auth>} />
          <Route index path="/campaign/:id/activity/:type" element={<Auth><CampaignActivityDetail /></Auth>} />
          <Route index path="/ab-testing" element={<Auth><ABTesting /></Auth>} />
          <Route index path="/ab-testing/:experimentId/analytics" element={<Auth><AnalyticsDashboard /></Auth>} />


          <Route index path="/segment" element={<SegmentPage />} />
          <Route index path="/create-segment" element={<CreateSegment />} />


          <Route index path="/templates" element={<Auth><TemplatesTables /></Auth>} />
          <Route index path="/draft-templates" element={<Auth><DraftTemplatesPage /></Auth>} />
          <Route index path="/templates/:category/:subCategory" element={<Auth><TemplatesTablesUsers /></Auth>} />
          <Route index path="/transaction" element={<Auth><Transactions /></Auth>} />
          <Route index path="/user" element={<Auth><Users /></Auth>} />
          <Route index path="/adminsetting" element={<Auth><AdminSettingPage /></Auth>} />
          <Route index path="/conversion" element={<Auth><Conversion /></Auth>} />
          <Route index path="/contact" element={<Auth><Contact /></Auth>} />
          <Route index path="/add-contact" element={<Auth><AddContact /></Auth>} />
          <Route path="/contact/:id" element={<ContactDetails />} />
          <Route index path="/u-profile" element={<Auth><UserProfile /></Auth>} />
          <Route path="/u-profile/:id" element={<UserProfileDetails />} />
          <Route index path="/add-conversion" element={<Auth><AddConversion /></Auth>} />
          <Route index path="/invoice" element={<Auth><InvoiceTable /></Auth>} />
          <Route index path="/form-tracking" element={<Auth><FormTracking /></Auth>} />
          <Route index path="/whatsapp-setup" element={<Auth><WhatsAppSetup /></Auth>} />

          {/* Others Page */}
          <Route path="/profile" element={<UserProfiles />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/blank" element={<Blank />} />

          {/* Forms */}
          <Route path="/form-elements" element={<FormElements />} />

          <Route path="/basic-tables" element={<BasicTables />} />
          <Route path="/websites" element={<Websites />} />

          {/* Ui Elements */}
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/avatars" element={<Avatars />} />
          <Route path="/badge" element={<Badges />} />
          <Route path="/buttons" element={<Buttons />} />
          <Route path="/images" element={<Images />} />
          <Route path="/videos" element={<Videos />} />

          {/* Charts */}
          <Route path="/line-chart" element={<LineChart />} />
          <Route path="/bar-chart" element={<BarChart />} />

        </Route>

        {/* Auth Layout */}
        <Route path="/" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        {/* <Route path="/ui-builder" element={<UIBuilder />} /> */}
        <Route path="/campaign/:id/preview" element={<CampaignLivePreview />} />

        {/* Fallback Route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
