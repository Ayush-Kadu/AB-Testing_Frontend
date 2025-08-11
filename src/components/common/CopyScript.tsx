import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { toast, ToastContainer } from "react-toastify";


const baseURL = 'https://urlptapi.technians.in'
export const ScriptActions: React.FC = () => {
  const user = useSelector((state: RootState) => state.user.user);

  const copyScript = async () => {
    const clientId = user?._id;
    const scriptUrl = `${baseURL}/api/script?clientId=${clientId}`;
    
    try {
      await navigator.clipboard.writeText(`<script src='${scriptUrl}'></script>`);
      console.log("URL copied to clipboard:", scriptUrl);
    } catch (error) {
      console.error("Failed to copy URL to clipboard:", error);
    }
  };

  const copyScriptWithToast = async () => {
    await copyScript();
    toast.success("Script copy Successfully");
  };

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
    <div className="w-full max-w-full sm:max-w-none flex flex-col sm:flex-row sm:space-x-4 space-y-3 sm:space-y-0">
      <ToastContainer />
      
      <button
        onClick={copyScriptWithToast}
        className="w-full sm:w-auto px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 h-11 flex justify-center items-center"
      >
        Copy Script
      </button>

      <button
        onClick={testScript}
        className="w-full sm:w-auto px-4 py-2 text-white bg-green-600 rounded-lg hover:bg-green-700 h-11 flex justify-center items-center"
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