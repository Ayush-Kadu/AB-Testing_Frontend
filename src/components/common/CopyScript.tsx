import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { toast } from "react-toastify";


const baseURL = 'https://urlptapi.technians.in'
export const ScriptActions: React.FC = () => {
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
      url = url + "?gclid=123abc&fbclid=35iRcsMpnf4JyrBv5pTE_aem_zcE4647YmX2Uz3pak3jPuA&msclkid=124msclkid&utm_source=google&utm_medium=cpc&utm_campaign=spring_sale&utm_term=shoes&utm_content=ad_version_1";
      window.open(url, "_blank");
    } else {
      toast.warn('No primary website found.')
    }

  };

  return (
    <div className="flex space-x-4">
      <button
        onClick={testScript}
        className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 transition-colors duration-200 shadow-sm hover:shadow-md"
        title="Test your campaign script on your website"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Test Script
      </button>
    </div>
  );
};