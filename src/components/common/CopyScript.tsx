import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { toast, ToastContainer } from "react-toastify";

const baseURL = ihttps://urlpt-api.onrender.comACKEND_URL;export const ScriptActions: React.FC = () => {
  const user = useSelector((state: RootState) => state.user.user);

  const testScript = () => {
    const website = user?.websites || []
    const primaryWebsite = website.filter((el: any) => el.isPrimary)
    
    if (primaryWebsite?.length) {
      const websiteData = primaryWebsite[0] as any;
      
      // Check if the primary website is also active
      if (!websiteData.isActive) {
        toast.warn('Please activate your primary website to test the script.')
        return;
      }
      
      let url = websiteData.website;
      // Add test parameters to simulate campaign tracking
      url = url + "?gclid=123abc&fbclid=35iRcsMpnf4JyrBv5pTE_aem_zcE4647YmX2Uz3pak3jPuA&msclkid=124msclkid&utm_source=google&utm_medium=cpc&utm_campaign=spring_sale&utm_term=shoes&utm_content=ad_version_1";
      window.open(url, "_blank");
    } else {
      toast.warn('No primary website found. Please add a website in your profile and set it as primary.')
    }
  };

  return (
    <div className="w-full max-w-full sm:max-w-none flex flex-col sm:flex-row sm:space-x-4 space-y-3 sm:space-y-0">
      <ToastContainer />
      
      <button
        onClick={testScript}
        className="w-full sm:w-auto px-4 py-2 text-white bg-green-600 rounded-lg hover:bg-green-700 h-11 flex justify-center items-center transition-colors duration-200"
        title="Test your campaign script on your website"
      >
        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Test Script
      </button>
    </div>
  );
};