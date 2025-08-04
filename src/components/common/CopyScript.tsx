import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { ToastContainer, toast } from "react-toastify";


const baseURL = 'https://urlptapi.technians.in'
export const ScriptActions: React.FC = () => {
  const user = useSelector((state: RootState) => state.user.user);

  const scriptData = async () => {
    const clientId = user?._id;
    const campaignScriptUrl = `${baseURL}/api/script?clientId=${clientId}`

    navigator.clipboard
      .writeText(
        `<script src='${campaignScriptUrl}'></script>        
        `
      )
      .then(() => {
        console.log("URL copied to clipboard:", campaignScriptUrl);
      })
      .catch((error) => {
        console.error("Failed to copy URL to clipboard:", error);
      });
  };



  const copyScript = async () => {
    await scriptData();
    toast.success("Script copy Successfully");
  };


  const testScript = () => {

    const website = user?.websites || []
    const activeWebsite = website.filter((el: any) => el.isPrimary)
    if (activeWebsite?.length) {
      let url = (activeWebsite[0] as any).website;
      
      // Enhanced test parameters to simulate various tracking scenarios
      const testParams = new URLSearchParams({
        // Google Ads parameters
        gclid: '123abc456def789ghi',
        gclsrc: 'aw.ds',
        
        // Facebook Ads parameters
        fbclid: '35iRcsMpnf4JyrBv5pTE_aem_zcE4647YmX2Uz3pak3jPuA',
        
        // Microsoft Ads parameters
        msclkid: '124msclkid567msclkid890',
        
        // UTM parameters
        utm_source: 'google',
        utm_medium: 'cpc',
        utm_campaign: 'spring_sale_2024',
        utm_term: 'running+shoes',
        utm_content: 'ad_version_1',
        utm_id: 'campaign_12345',
        
        // Additional tracking parameters
        ref: 'facebook.com',
        source: 'social_media',
        medium: 'social',
        campaign: 'brand_awareness',
        
        // Custom parameters
        custom_param1: 'test_value_1',
        custom_param2: 'test_value_2',
        user_type: 'new_visitor',
        page_type: 'landing_page',
        
        // Device and browser simulation
        device: 'desktop',
        browser: 'chrome',
        os: 'windows',
        
        // Geographic parameters
        country: 'US',
        region: 'CA',
        city: 'San Francisco',
        
        // Time-based parameters
        timestamp: Date.now().toString(),
        session_id: 'session_' + Math.random().toString(36).substr(2, 9)
      });
      
      url = url + '?' + testParams.toString();
      window.open(url, "_blank");
    } else {
      toast.warn('No primary website found.')
    }

  };

  return (
    <div className="flex space-x-4">
      <ToastContainer />
      <button
        onClick={copyScript}
        className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 h-11 "
      >
        Copy Script
      </button>
      <button
        onClick={testScript}
        className="px-4 py-2 text-white bg-green-600 rounded-lg hover:bg-green-700 h-11 "
      >
        Test Script
      </button>
    </div>
  );
};
