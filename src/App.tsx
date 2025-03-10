import { Routes, Route } from "react-router-dom";
import SignIn from "./pages/AuthPages/SignIn";
import SignUp from "./pages/AuthPages/SignUp";
import NotFound from "./pages/OtherPage/NotFound";
import UserProfiles from "./pages/UserProfiles";
import Videos from "./pages/UiElements/Videos";
import Images from "./pages/UiElements/Images";
import Alerts from "./pages/UiElements/Alerts";
import Badges from "./pages/UiElements/Badges";
import Avatars from "./pages/UiElements/Avatars";
import Buttons from "./pages/UiElements/Buttons";
import LineChart from "./pages/Charts/LineChart";
import BarChart from "./pages/Charts/BarChart";
import Calendar from "./pages/Calendar";
import BasicTables from "./pages/Tables/BasicTables";
import FormElements from "./pages/Forms/FormElements";
import Blank from "./pages/Blank";
import AppLayout from "./layout/AppLayout";
import { ScrollToTop } from "./components/common/ScrollToTop";
import Home from "./pages/Dashboard/Home";
import { useEffect } from "react";
import Me from "./services/authServices";
import Auth from "./Guards/AuthGuards";

import { useNavigate } from "react-router-dom"; // react-router-dom import
// import LoginHistoryTable from "./components/loginHistory/LoginHistory";
import LoginHistory from "./pages/LoginHistory/LoginHistory";

export default function App() {
  const navigate = useNavigate();

  const authToken = localStorage.getItem('authToken');

  const getCurrUser = async () => {
    try {
      const pathName = window.location.pathname
      const user: any = await Me();
      if (user?.user) {
        const newPathName = pathName === '/' ? '/dashboard' : pathName
        navigate(newPathName);
      }
    } catch (error) {
      console.log('error: ', error);
    }
  };

  useEffect(() => {
    if (authToken) {
      getCurrUser();
    }
  }, [authToken]);

  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Dashboard Layout */}
        <Route element={<AppLayout />}>
          
          <Route index path="/dashboard" element={<Auth><Home /></Auth>} />
          <Route index path="/login-history" element={<Auth><LoginHistory /></Auth>} />

          {/* Others Page */}
          <Route path="/profile" element={<UserProfiles />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/blank" element={<Blank />} />

          {/* Forms */}
          <Route path="/form-elements" element={<FormElements />} />

          {/* Tables */}
          <Route path="/basic-tables" element={<BasicTables />} />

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

        {/* Fallback Route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
