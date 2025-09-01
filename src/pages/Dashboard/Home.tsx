import EcommerceMetrics from "../../components/ecommerce/EcommerceMetrics";
import MonthlySalesChart from "../../components/ecommerce/MonthlySalesChart";
import StatisticsChart from "../../components/ecommerce/StatisticsChart";
import MonthlyTarget from "../../components/ecommerce/MonthlyTarget";
import RecentOrders from "../../components/ecommerce/RecentOrders";
import DemographicCard from "../../components/ecommerce/DemographicCard";
import PageMeta from "../../components/common/PageMeta";
import UserOnboarding from "../../components/onboarding/UserOnboarding";
import UniqueVisitorsStrip from "../../components/common/UniqueVisitorsStrip";
import { useEffect, useState } from "react";
import { useSubscription } from "./../../context/SubscriptionContext";
import { ToastContainer } from "react-toastify";

export default function Home() {

  const [userRole, setUserRole] = useState<any>(null);

  // const { subscription, status, startDate, endDate } = useSubscription();
  // console.log("subscription status in home:", status);
  // console.log("subscription details in home:", subscription);
  // console.log("subscription startDate in home:", startDate);
  // console.log("subscription endDate in home:", endDate);


  useEffect(() => {
    const user = localStorage.getItem("user");
    if (user) {
      const userDatas = JSON.parse(user);
      setUserRole(userDatas?.role);
    }
  }, []);

  return (
    <>
    <ToastContainer />
      <PageMeta
        title="URLPT - Dashboard"
        description="This is URLPT Dashboard. Here you can find an overview of your account and activities."
      />
      <div className="space-y-6">
        {/* User Onboarding */}
        <UserOnboarding />

        {userRole === "admin" || userRole === 'template_manager' ?
          <></>
          :
          <UniqueVisitorsStrip />
        }


        <div className="grid grid-cols-12 gap-4 md:gap-6">
          <div className="col-span-12 space-y-6 xl:col-span-7">
            <EcommerceMetrics />

            <MonthlySalesChart />
          </div>

          <div className="col-span-12 xl:col-span-5">
            <MonthlyTarget />
          </div>

          <div className="col-span-12">
            <StatisticsChart />
          </div>

          <div className="col-span-12 xl:col-span-5">
            <DemographicCard />
          </div>

          <div className="col-span-12 xl:col-span-7">
            <RecentOrders />
          </div>
        </div>
      </div>
    </>
  );
}
