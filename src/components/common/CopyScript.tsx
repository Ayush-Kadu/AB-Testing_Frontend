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
        onClick={copyScript}
        className="w-full sm:w-auto px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 h-11 flex justify-center items-center"
      >
        Copy Script
      </button>

      <button
        onClick={testScript}
        className="w-full sm:w-auto px-4 py-2 text-white bg-green-600 rounded-lg hover:bg-green-700 h-11 flex justify-center items-center"
      >
        Test Script
      </button>
    </div>
  );
};