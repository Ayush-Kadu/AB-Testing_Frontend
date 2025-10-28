import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import { useSelector} from "react-redux";
import { RootState } from "../../store/store";
import PushNotificationForm from "../../components/UserProfile/PushNotificationTesting";



export default function PushNotificationPage() {
    const user = useSelector((state: RootState) => state.user.user);
  return (
    <>
      <PageMeta title="Push Notification | Technians" description="" />
      <PageBreadcrumb pageTitle="Push Notification" />
      <div className="space-y-6">
        {/* <ComponentCard title="Basic Table 1"> */}
        {user ? (
          user.websites?.length ? (
            <PushNotificationForm websites={user.websites} />
          ) : (
            <p>No websites found for this account.</p>
          )
        ) : (
          <p>Loading user data...</p>
        )}
        {/* </ComponentCard> */}
      </div>
    </>
  );
}
