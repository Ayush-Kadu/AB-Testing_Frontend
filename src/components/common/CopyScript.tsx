import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import toast from "react-hot-toast";

export const ScriptActions: React.FC = () => {
    const user = useSelector((state: RootState) => state.user.user);

    const scriptData = async () => {
        const clientId = user?._id;
        console.log('clientId: ', clientId);
        const url = `https://urlptapi.technians.in/api/v2/script?clientId=${clientId}`;
        console.log("scripturl ", url);
    
        // Copy the URL to the clipboard
        navigator.clipboard
          .writeText(
            `<script src='${url}'></script><script src="https://urlptapi.technians.in/api/v2/script?clientId=postScript"></script>`
          )
          .then(() => {
            console.log("URL copied to clipboard:", url);
            // Optionally, you can show a notification or perform other actions
          })
          .catch((error) => {
            console.error("Failed to copy URL to clipboard:", error);
          });
      };



    const copyScript = async() => {
        await scriptData();
    toast.success("Script copy Successfully");
    };


    const testScript = () => {
      const website = (user?.websites?.[0] as any)
      console.log('website: ', website);
        const url = website?.website+"?gclid=123abc&fbclid=IwZXh0bgNhZW0CMTEAAR0EL02ZkayDECYyuLLblXdF3XozGEjZVP56y4-35iRcsMpnf4JyrBv5pTE_aem_zcE4647YmX2Uz3pak3jPuA&msclkid=124msclkid&utm_source=google&utm_medium=cpc&utm_campaign=spring_sale&utm_term=shoes&utm_content=ad_version_1";
        window.open(url, "_blank"); // Opens the URL in a new tab
        // For navigating within the same window, use history.push(url);
      };
  
    return (
      <div className="flex space-x-4">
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
  