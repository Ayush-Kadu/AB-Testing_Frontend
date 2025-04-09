import { ContentUnlock } from "../campaignTypes/Onsite/ContentUnlock";
import { Countdown } from "../campaignTypes/Onsite/CountDown";
import { FloatingBar } from "../campaignTypes/Onsite/FloatingBar";
import { LightBox } from "../campaignTypes/Onsite/LightBox";
import { sideBar } from "../campaignTypes/Onsite/sidebar";
import { SpinWheel } from "../campaignTypes/Onsite/SpinWheel";
import { WelcomeMat } from "../campaignTypes/Onsite/WelcomeMat";

export const PublishCode = async (
  user: any,
  pageTime: any,
  campaignType: any,
  triggerType: any,
  campaignAction: any,
  campaigndesignerName: any,
  scrollPercentage: any,
  imageURL: any,
  heading: any,
  popupContent: any,
  days: any,
  hours: any,
  minutes: any,
  seconds: any,
  startDate: any,
  endDate: any,
  region: any,
  trafficSource: any,
  buttonText: string,
  termsCondition: string,
  timerTime: any,
  filters: any,
  iframeUrl: string
) => {
  const newCampaignData = {
    clientId: user._id,
    pageTime,
    campaignType,
    triggerType,
    campaignAction,
    campaigndesignerName,
    scrollPercentage,
    days,
    hours,
    minutes,
    seconds,
    imageURL,
    heading,
    popupContent,
    startDate,
    endDate,
    region,
    trafficSource,
    buttonText,
    termsCondition,
    timerTime,
    filters,
    iframeUrl
  };

  let contentPopup = "";
  const triggerData: any = {
    triggerType,
    timeOnPage: pageTime,
    scrollPercentage: scrollPercentage,
    startDate,
    endDate,
    iframeUrl

  }

  const content: any = {
    imageURL, heading, popupContent, buttonText, termsCondition, timerTime
  }


  if (campaignType === "Onsite Action") {
    if (campaignAction === "Light Box Popup") {
      const lightBox = LightBox(user, content, triggerData, { filters })
      contentPopup = `
        const userId = "${user?._id}";
        ${lightBox}`

    } else if (campaignAction === "Full Screen Welcome Mat") {
      const welcomeMat = WelcomeMat(user, content, triggerData,  { filters})
      contentPopup = `
        const userId = "${user?._id}";
        ${welcomeMat}`
    } else if (campaignAction === "Content Unlock") {
      const contentUnlock = ContentUnlock(user, content, triggerData,  { filters})
      contentPopup = `
        const userId = "${user?._id}";
        ${contentUnlock}`
    } else if (campaignAction === "Side Bar") {
      const sideBarContent = sideBar(user, content, triggerData, { filters})
      contentPopup = `
        const userId = "${user?._id}";
        ${sideBarContent}`

    } else if (campaignAction === "Floating Bar") {
      const floatingBar = FloatingBar(user, content, triggerData, { filters})
      contentPopup = `
        const userId = "${user?._id}";
        ${floatingBar}`

    } else if (campaignAction === "Side In scroll Bar") {
      contentPopup = `
              const userId = "${user?._id}";

          const newClientId = "${user?._id}";
          let campaignName = "${campaigndesignerName}";
          let campaignAction = "${campaignAction}";
          let campaignType = "${campaignType}";
          let triggerType = "${triggerType}";
          let scrollAmountToShow = "${scrollPercentage}";
          let startDate = new Date("${startDate}");
          let endDate = new Date("${endDate}"); 

          function getCookie(name) {
            const value = "; " + document.cookie;
            const parts = value.split("; " + name + "=");
            return parts.length === 2 ? parts.pop().split(";").shift() : null;
        }
        
        const userIpCookie = getCookie('userCookie');
        var userIp, regionName, trafficSourceName;
        
        try {
            userIp = JSON.parse(userIpCookie);
            regionName = userIp.region_name;
            trafficSourceName = userIp.trafficSource;
        } catch (error) {
            console.error('Error parsing JSON:', error);
        }
        
        const regionType = regionName === "${region}";
        const trafficSourceType = trafficSourceName === "${trafficSource}";
        
        console.log('------>userInfo', regionName, trafficSourceName);
        console.log('---->you selected ', "${region}", "${trafficSource}");
                  
          if (
            campaignType === "Onsite Action" &&
            campaignAction === "Side In scroll Bar" 
          ) {
            if (triggerType === "scroll") {
              let popUpShown = false;
    
              window.addEventListener("scroll", () => {
                const scrollableHeight =
                  document.documentElement.scrollHeight - window.innerHeight;
                const scrollPercentage = (window.scrollY / scrollableHeight) * 100;
    
                if (!popUpShown && scrollPercentage >= scrollAmountToShow) {
                  const popup = document.createElement("div");
                  const heading = document.createElement("h2");
                  const Content = document.createElement("p");
                  const nameInput = document.createElement("input");
                  const emailInput = document.createElement("input");
                  const subscribeButton = document.createElement("button");
    
                  popup.style.position = "fixed";
                  popup.style.overflow = "auto";
                  popup.style.top = "56%";
                  popup.style.right = "10%";
                  popup.style.width = "35%";
                  popup.style.height = "50%";
                  popup.style.border = "1px solid gray";
                  // popup.style.backgroundSize = "300px 645px",
                  popup.style.backgroundColor = "#fff";
                  popup.style.textAlign = "center";
    
                  Content.style.fontSize = "18px";
    
                  heading.style.padding = "10px";
    
                  popup.style.backgroundImage = "url(${imageURL})";
                  heading.textContent = "${heading}";
                  Content.textContent = "${popupContent}";
    
                  nameInput.type = "text";
                  nameInput.placeholder = "Enter your name here...";
                  nameInput.style.width = "70%";
                  nameInput.style.padding = "14px";
                  nameInput.style.outline = "none";
                  nameInput.style.border = "none";
                  nameInput.style.borderRadius = "5px";
    
                  emailInput.type = "email";
                  emailInput.placeholder = "Enter your email here...";
                  emailInput.style.margin = "8px 0px";
                  emailInput.style.width = "70%";
                  emailInput.style.padding = "14px";
                  emailInput.style.outline = "none";
                  emailInput.style.border = "none";
                  emailInput.style.borderRadius = "5px";
    
                  subscribeButton.textContent = "Subscribe";
                  subscribeButton.style.padding = "8px 0px";
                  subscribeButton.style.cursor = "pointer";
                  subscribeButton.style.backgroundColor = "#007bff"; 
                  subscribeButton.style.color = "#fff";
                  subscribeButton.style.border = "none";
                  subscribeButton.style.borderRadius = "5px";
                  subscribeButton.style.fontSize = "16px";
                  subscribeButton.style.width = "76%";
    
                  subscribeButton.addEventListener("click", () => {
                    const email = emailInput.value;
                    console.log("Subscribed email:", email);
                    document.body.removeChild(popup);
                    document.body.removeChild(backgroundLock);
                  });
    
                  const closeButton = document.createElement("button");
                  closeButton.innerHTML = "X";
                  closeButton.style.position = "absolute";
                  closeButton.style.top = "10px";
                  closeButton.style.right = "10px";
                  closeButton.style.cursor = "pointer";
    
                  closeButton.addEventListener("click", () => {
                    document.body.style.opacity = 1; // Restore opacity
                    document.body.removeChild(popup);
                  });
    
                  popup.appendChild(heading);
                  popup.appendChild(Content);
                  popup.appendChild(closeButton);
                  popup.appendChild(nameInput);
    
                  popup.appendChild(emailInput);
                  popup.appendChild(document.createElement("br")); // Line break for layout
    
                  popup.appendChild(subscribeButton);
    
                  document.body.appendChild(popup);
                  popUpShown = true;
                }
              });
            }
          }
      `;
    } else if (campaignAction === "CowntDown Timer") {
      const countDown = Countdown(user, content, triggerData, { filters})
      contentPopup = `
        const userId = "${user?._id}";
        ${countDown}`
    } else if (campaignAction === "Spin and win Coupon wheel") {
      const spinWheel = SpinWheel(user, triggerData,{ filters})
      contentPopup = `
        const userId = "${user?._id}";
        ${spinWheel}`
    }
  } else if (campaignType === "Inline Action") {
    if (campaignAction === "Inline Form") {
      contentPopup = `
              const userId = "${user?._id}";

      const newClientId = "${user?._id}";
      console.log('newClientId: ', newClientId);
      let campaignName = "${campaigndesignerName}";
      let campaignAction = "${campaignAction}";
      let campaignType = "${campaignType}";
      let timeOnPage = "${pageTime}";
      let triggerType = "${triggerType}";
      let scrollAmountToShow = "${scrollPercentage}";
      let startDate = new Date("${startDate}");
      let endDate = new Date("${endDate}");
      
      
      function getCookie(name) {
        const value = "; " + document.cookie;
        const parts = value.split("; " + name + "=");
        return parts.length === 2 ? parts.pop().split(";").shift() : null;
      }

      const userIpCookie = getCookie('userCookie');
      var userIp, regionName, trafficSourceName;

      try {
          const decodedData = decodeURIComponent(userIpCookie);
          let value = decodedData === "null" ? null : decodedData;
          if (value) {
              userIp = JSON.parse(decodedData);
              regionName = userIp.region_name;
              trafficSourceName = userIp.trafficSource;
          }
      } catch (error) {
          console.error('Error parsing JSON:', error);
      }

      function getButtonColor() {
          const button = document.querySelector("button");
          if (button) {
              const buttonColor = getComputedStyle(button).backgroundColor;
              
              if (buttonColor && buttonColor !== "transparent" && buttonColor !== "rgba(0, 0, 0, 0)") {
                  return buttonColor;
              }
          }
          return "#5856d6";
      }

          function shadeColor(color, percent) {
              let r, g, b;
              if (color.startsWith("rgb")) {
                  const rgbValues = color.match(/\d+/g);
                  r = parseInt(rgbValues[0]);
                  g = parseInt(rgbValues[1]);
                  b = parseInt(rgbValues[2]);
              } else {
                  let num = parseInt(color.replace("#", ""), 16);
                  r = (num >> 16);
                  g = (num >> 8) & 0x00ff;
                  b = (num & 0x0000ff);
              }
              r = Math.min(255, Math.max(0, r + Math.round((percent / 100) * 255)));
              g = Math.min(255, Math.max(0, g + Math.round((percent / 100) * 255)));
              b = Math.min(255, Math.max(0, b + Math.round((percent / 100) * 255)));
              return \`rgb(\${r}, \${g}, \${b})\`;
          }






         const createPopup = () => {
          const buttonColor = getButtonColor();
          const popup = document.createElement("div");
          popup.style.position = "fixed";
          popup.style.top = "20%";
          popup.style.left = "50%"; // Move to the center
          popup.style.transform = "translateX(-50%)"; // Proper centering
          popup.style.width = "60%"; // Width as needed
          popup.style.maxWidth = "600px"; // Prevents it from being too large
          popup.style.border = "2px solid #000";
          popup.style.backgroundColor = "#fff";
          popup.style.display = "flex";
          popup.style.flexDirection = "column";
          popup.style.alignItems = "center";
          popup.style.padding = "20px";
          popup.style.boxShadow = "0px 4px 10px rgba(0, 0, 0, 0.2)";
          popup.style.borderRadius = "8px";
          popup.style.backgroundImage = "url(${imageURL})"; // Use template literals
          popup.style.backgroundSize = "cover";
          popup.style.backgroundPosition = "center";
          popup.style.zIndex = "1000";

          const heading = document.createElement("h2");
          heading.textContent = "${heading}";
          heading.style.color = "#333";

          const Content = document.createElement("p");
          Content.textContent = "${popupContent}";
          Content.style.color = "#333";

          const nameInput = document.createElement("input");
          nameInput.type = "text";
          nameInput.placeholder = "Enter your name here...";
          nameInput.style.width = "90%";
          nameInput.style.padding = "12px";
          nameInput.style.marginBottom = "10px"; 
          nameInput.style.borderRadius = "6px";

          const emailInput = document.createElement("input");
          emailInput.type = "email";
          emailInput.placeholder = "Enter your email here...";
          emailInput.style.width = "90%";
          emailInput.style.marginBottom = "10px"; 
          emailInput.style.padding = "12px";
          emailInput.style.borderRadius = "6px";

          const subscribeButton = document.createElement("button");
          subscribeButton.textContent = "Subscribe";
          subscribeButton.style.width = "80%";
          subscribeButton.style.padding = "12px";
          subscribeButton.style.backgroundColor = buttonColor;
          subscribeButton.style.color = "#fff";
          subscribeButton.style.borderRadius = "6px";
          subscribeButton.onmouseover = () => subscribeButton.style.backgroundColor = shadeColor(buttonColor, -20);
          subscribeButton.onmouseout = () => subscribeButton.style.backgroundColor = buttonColor;

          subscribeButton.addEventListener("click", async () => {
              const email = emailInput.value;
              const name = nameInput.value;
              if (!name || !email) return;
              try {
                  await fetch("https://urlptapi.technians.in/api/visitors/visitor-data", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ email, name })
                  });
              } catch (error) {
                  console.error("Error:", error);
              }
              document.body.removeChild(popup);
          });

        const closeButton = document.createElement("button");
        closeButton.innerHTML = "X";
        closeButton.style.position = "absolute";
        closeButton.style.top = "10px";
        closeButton.style.right = "10px";
        closeButton.style.cursor = "pointer";
        closeButton.addEventListener("click", () => document.body.removeChild(popup));

        popup.appendChild(closeButton);
        popup.appendChild(heading);
        popup.appendChild(Content);
        popup.appendChild(nameInput);
        popup.appendChild(emailInput);
        popup.appendChild(subscribeButton);
        document.body.appendChild(popup);
    };

window.onload = function() {
  createPopup();
};

   `;
    }
  }

  // contentPopup = `
  //   const newClientId = ${user?._id};
  //   console.log('newClientId: ', newClientId);
  //   ${popupContent}
  // `
  if (!campaigndesignerName) {
    newCampaignData['campaigndesignerName'] = `${campaignType}_${campaignAction}_${triggerType}`
  }

  const obj = {
    campaignData: newCampaignData,
    popupContent: contentPopup,
  };

  const baseURL = import.meta.env.VITE_API_URL



  await fetch(`${baseURL}/api/v2/campaign`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(obj),
  });
};

export const updateCampaign = async (
  id: any,
  user: any,
  pageTime: any,
  campaignType: any,
  triggerType: any,
  campaignAction: any,
  campaigndesignerName: any,
  scrollPercentage: any,
  imageURL: any,
  heading: any,
  popupContent: any,
  days: any,
  hours: any,
  minutes: any,
  seconds: any,
  startDate: any,
  endDate: any,
  region: any,
  trafficSource: any,
  buttonText: string,
  termsCondition: string,
  timerTime: any,
  filters: any
) => {
  let updateCampaignData = {
    clientId: user._id,
    pageTime,
    campaignType,
    triggerType,
    campaignAction,
    campaigndesignerName,
    scrollPercentage,
    days,
    hours,
    minutes,
    seconds,
    imageURL,
    heading,
    popupContent,
    startDate,
    endDate,
    region,
    trafficSource,
    timerTime,
    filters
  };

  if (triggerType === "scroll") {
    updateCampaignData = {
      ...updateCampaignData,
      pageTime: null,
    };
  } else if (triggerType === "Time On Page") {
    updateCampaignData = {
      ...updateCampaignData,
      scrollPercentage: null,
    };
  } else if (triggerType === "Exit intent") {
    updateCampaignData = {
      ...updateCampaignData,
      scrollPercentage: null,
      pageTime: null,
    };
  }

  const triggerData: any = {
    triggerType,
    timeOnPage: pageTime,
    scrollPercentage: scrollPercentage,
    startDate,
    endDate,

  }

  const content: any = {
    imageURL, heading, popupContent, buttonText, termsCondition, timerTime
  }


  let contentPopup = "";
  if (campaignType === "Onsite Action") {
    if (campaignAction === "Light Box Popup") {
      const sideBarContent = LightBox(user, content, triggerData, { filters})
      contentPopup = `
        const userId = "${user?._id}";
        ${sideBarContent}`

    } else if (campaignAction === "Full Screen Welcome Mat") {
      const welcomeMat = WelcomeMat(user, content, triggerData,  { filters})
      contentPopup = `
        const userId = "${user?._id}";
        ${welcomeMat}`
    } else if (campaignAction === "Content Unlock") {
      const contentUnlock = ContentUnlock(user, content, triggerData,  { filters})
      contentPopup = `
        const userId = "${user?._id}";
        ${contentUnlock}`
    } else if (campaignAction === "Side Bar") {
      const sideBarContent = sideBar(user, content, triggerData, { filters})
      contentPopup = `
          const userId = "${user?._id}";
          ${sideBarContent}`

    } else if (campaignAction === "Floating Bar") {
      const floatingBar = FloatingBar(user, content, triggerData, { filters})
      contentPopup = `
        const userId = "${user?._id}";
        ${floatingBar}`

    } else if (campaignAction === "Inline Form") {
      contentPopup = `
              const userId = "${user?._id}";

      const newClientId = "${user?._id}";
       let campaignName = "${campaigndesignerName}";
       let campaignAction = "${campaignAction}";
       let campaignType = "${campaignType}";
       let timeOnPage = "${pageTime}";
       let triggerType = "${triggerType}";
       let scrollAmountToShow = "${scrollPercentage}";
       let startDate = new Date("${startDate}");
       let endDate = new Date("${endDate}"); 

       function getCookie(name) {
        const value = "; " + document.cookie;
        const parts = value.split("; " + name + "=");
        return parts.length === 2 ? parts.pop().split(";").shift() : null;
    }
    
    const userIpCookie = getCookie('userCookie');
    var userIp, regionName, trafficSourceName;
    
    try {
        userIp = JSON.parse(userIpCookie);
        regionName = userIp.region_name;
        trafficSourceName = userIp.trafficSource;
    } catch (error) {
        console.error('Error parsing JSON:', error);
    }
    
    const regionType = regionName === "${region}";
    const trafficSourceType = trafficSourceName === "${trafficSource}";
    
    console.log('------>userInfo', regionName, trafficSourceName);
    console.log('---->you selected ', "${region}", "${trafficSource}");
               
       if (
         campaignType === "Onsite Action" &&
         campaignAction === "Inline Form"
       ) {
         if (triggerType === "Time On Page") {
          const popup = document.createElement("div");
            const headingContentDiv = document.createElement("div");
            const formDiv = document.createElement("div");
            const heading = document.createElement("h2");
            const Content = document.createElement("p");
            const nameInput = document.createElement("input");
            const emailInput = document.createElement("input");
            const subscribeButton = document.createElement("button");

            popup.style.position = "fixed";
            popup.style.overflow = "auto";
            popup.style.top = "26%";
            popup.style.right = "0%";
            popup.style.width = "100%";
            popup.style.height = "24%";
            popup.style.border = "2px solid #000";
            popup.style.backgroundColor = "#fff";
            (popup.style.backgroundSize = "300px 645px"),
              (popup.style.border = "1px solid gray");
            popup.style.backgroundColor = "#fff";
            popup.style.display = "flex";
            popup.style.alignItems = "center";

           popup.style.backgroundImage = "url(${imageURL})";
           heading.textContent = "${heading}";
           heading.style.paddingLeft = "24px";
          heading.style.marginTop = "10px";
          heading.style.width = "max-content";
          heading.style.fontSize = "28px";

           Content.textContent = "${popupContent}";
           Content.style.paddingLeft = "50px";
           Content.style.fontStyle = "normal";
           Content.style.fontSize = "24px";
           Content.style.color = "white";
           Content.style.width = "78%";


        nameInput.type = "text";
            nameInput.placeholder = "Enter your name here...";
            nameInput.style.width = "70%";
            nameInput.style.padding = "10px";
            nameInput.style.outline = "none";
            nameInput.style.border = "none";
            nameInput.style.borderRadius = "5px";

            emailInput.type = "email";
            emailInput.placeholder = "Enter your email here...";
            emailInput.style.margin = "8px 0";
            emailInput.style.width = "70%";
            emailInput.style.padding = "10px";
            emailInput.style.outline = "none";
            emailInput.style.border = "none";
            emailInput.style.borderRadius = "5px";

            subscribeButton.textContent = "Subscribe";
            subscribeButton.style.width = "72%";
            subscribeButton.style.padding = "10px";
            subscribeButton.style.cursor = "pointer";
            subscribeButton.style.backgroundColor = "#007bff";
                   subscribeButton.style.color = "#fff";
            subscribeButton.style.border = "none";
            subscribeButton.style.borderRadius = "5px";
            subscribeButton.style.fontSize = "16px";
            subscribeButton.style.margin = "0px 10px 0px 10px";

            subscribeButton.addEventListener("click", () => {
              const email = emailInput.value;
              console.log("Subscribed email:", email);
          
              document.body.removeChild(popup);
              document.body.removeChild(backgroundLock);
            });

            formDiv.style.display = "flex";
            formDiv.style.flexDirection = "column";
            formDiv.style.alignItems = "center";
            // formDiv.style.marginTop = "20px";
            formDiv.style.width = "70%";

            // headingContentDiv.style.width = "80%";
            headingContentDiv.appendChild(heading);
            headingContentDiv.appendChild(Content);

            formDiv.appendChild(nameInput);
            formDiv.appendChild(emailInput);
            formDiv.appendChild(subscribeButton);

            const closeButton = document.createElement("button");
            closeButton.innerHTML = "X";
            closeButton.style.position = "absolute";
            closeButton.style.top = "10px";
            closeButton.style.right = "10px";
            closeButton.style.cursor = "pointer";

            closeButton.addEventListener("click", () => {
              document.body.style.opacity = 1; // Restore opacity
              document.body.removeChild(popup);
            });

            popup.appendChild(closeButton);
            popup.appendChild(headingContentDiv);
            popup.appendChild(formDiv);
            document.body.appendChild(popup);
 
           setTimeout(() => {
             closeButton.click();
           }, Number(timeOnPage) * 1000);
         }
       }
       if (triggerType === "Date And Time") {

        const currentDate = new Date(); // Get the current date
        const currentSecond = currentDate.getSeconds(); // Get the current seconds                 
        console.log("startDate", startDate, "endDate", endDate, "currentDate", currentDate);
      
        if (
          campaignType === "Onsite Action" &&
          campaignAction === "Inline Form" &&
          currentDate >= startDate &&
          currentDate <= endDate
           ){
            const popup = document.createElement("div");
            const headingContentDiv = document.createElement("div");
            const formDiv = document.createElement("div");
            const heading = document.createElement("h2");
            const Content = document.createElement("p");
            const nameInput = document.createElement("input");
            const emailInput = document.createElement("input");
            const subscribeButton = document.createElement("button");

            popup.style.position = "fixed";
            popup.style.overflow = "auto";
            popup.style.top = "26%";
            popup.style.right = "0%";
            popup.style.width = "100%";
            popup.style.height = "24%";
            popup.style.border = "2px solid #000";
            popup.style.backgroundColor = "#fff";
            (popup.style.backgroundSize = "300px 645px"),
              (popup.style.border = "1px solid gray");
            popup.style.backgroundColor = "#fff";
            popup.style.display = "flex";
            popup.style.alignItems = "center";

             popup.style.backgroundImage = "url(${imageURL})";
             heading.textContent = "${heading}";
             heading.style.paddingLeft = "24px";
            heading.style.marginTop = "10px";
            heading.style.width = "max-content";
            heading.style.fontSize = "28px";

             Content.textContent = "${popupContent}";
             Content.style.paddingLeft = "50px";
             Content.style.fontStyle = "normal";
             Content.style.fontSize = "24px";
             Content.style.color = "white";
             Content.style.width = "78%";
 
             nameInput.type = "text";
             nameInput.placeholder = "Enter your name here...";
             nameInput.style.width = "70%";
             nameInput.style.padding = "10px";
             nameInput.style.outline = "none";
             nameInput.style.border = "none";
             nameInput.style.borderRadius = "5px";
 
             emailInput.type = "email";
             emailInput.placeholder = "Enter your email here...";
             emailInput.style.margin = "8px 0";
             emailInput.style.width = "70%";
             emailInput.style.padding = "10px";
             emailInput.style.outline = "none";
             emailInput.style.border = "none";
             emailInput.style.borderRadius = "5px";
 
             subscribeButton.textContent = "Subscribe";
             subscribeButton.style.width = "72%";
             subscribeButton.style.padding = "10px";
             subscribeButton.style.cursor = "pointer";
             subscribeButton.style.backgroundColor = "#007bff";
                    subscribeButton.style.color = "#fff";
             subscribeButton.style.border = "none";
             subscribeButton.style.borderRadius = "5px";
             subscribeButton.style.fontSize = "16px";
             subscribeButton.style.margin = "0px 10px 0px 10px";
 
             subscribeButton.addEventListener("click", () => {
               const email = emailInput.value;
               console.log("Subscribed email:", email);
           
               document.body.removeChild(popup);
               document.body.removeChild(backgroundLock);
             });
 
             formDiv.style.display = "flex";
             formDiv.style.flexDirection = "column";
             formDiv.style.alignItems = "center";
             // formDiv.style.marginTop = "20px";
             formDiv.style.width = "70%";
 
             // headingContentDiv.style.width = "80%";
             headingContentDiv.appendChild(heading);
             headingContentDiv.appendChild(Content);
 
             formDiv.appendChild(nameInput);
             formDiv.appendChild(emailInput);
             formDiv.appendChild(subscribeButton);
 
             const closeButton = document.createElement("button");
             closeButton.innerHTML = "X";
             closeButton.style.position = "absolute";
             closeButton.style.top = "10px";
             closeButton.style.right = "10px";
             closeButton.style.cursor = "pointer";
 
             closeButton.addEventListener("click", () => {
               document.body.style.opacity = 1; // Restore opacity
               document.body.removeChild(popup);
             });
 
             popup.appendChild(closeButton);
             popup.appendChild(headingContentDiv);
             popup.appendChild(formDiv);
             document.body.appendChild(popup);
           }

        }
 
       if (triggerType === "Exit intent") {
         let popUpShown = false;
 
         const createPopup = () => {
          const popup = document.createElement("div");
          const headingContentDiv = document.createElement("div");
          const formDiv = document.createElement("div");
          const heading = document.createElement("h2");
          const Content = document.createElement("p");
          const nameInput = document.createElement("input");
          const emailInput = document.createElement("input");
          const subscribeButton = document.createElement("button");

          popup.style.position = "fixed";
          popup.style.overflow = "auto";
          popup.style.top = "26%";
          popup.style.right = "0%";
          popup.style.width = "100%";
          popup.style.height = "24%";
          popup.style.border = "2px solid #000";
          popup.style.backgroundColor = "#fff";
          (popup.style.backgroundSize = "300px 645px"),
            (popup.style.border = "1px solid gray");
          popup.style.backgroundColor = "#fff";
          popup.style.display = "flex";
          popup.style.alignItems = "center";

           popup.style.backgroundImage = "url(${imageURL})";
           heading.textContent = "${heading}";
           heading.style.paddingLeft = "24px";
          heading.style.marginTop = "10px";
          heading.style.width = "max-content";
          heading.style.fontSize = "28px";

           Content.textContent = "${popupContent}";
           Content.style.paddingLeft = "50px";
           Content.style.fontStyle = "normal";
           Content.style.fontSize = "24px";
           Content.style.color = "white";
           Content.style.width = "78%";

           nameInput.type = "text";
           nameInput.placeholder = "Enter your name here...";
           nameInput.style.width = "70%";
           nameInput.style.padding = "10px";
           nameInput.style.outline = "none";
           nameInput.style.border = "none";
           nameInput.style.borderRadius = "5px";

           emailInput.type = "email";
           emailInput.placeholder = "Enter your email here...";
           emailInput.style.margin = "8px 0";
           emailInput.style.width = "70%";
           emailInput.style.padding = "10px";
           emailInput.style.outline = "none";
           emailInput.style.border = "none";
           emailInput.style.borderRadius = "5px";

           subscribeButton.textContent = "Subscribe";
           subscribeButton.style.width = "72%";
           subscribeButton.style.padding = "10px";
           subscribeButton.style.cursor = "pointer";
           subscribeButton.style.backgroundColor = "#007bff";
                  subscribeButton.style.color = "#fff";
           subscribeButton.style.border = "none";
           subscribeButton.style.borderRadius = "5px";
           subscribeButton.style.fontSize = "16px";
           subscribeButton.style.margin = "0px 10px 0px 10px";

           subscribeButton.addEventListener("click", () => {
             const email = emailInput.value;
             console.log("Subscribed email:", email);
         
             document.body.removeChild(popup);
             document.body.removeChild(backgroundLock);
           });

           formDiv.style.display = "flex";
           formDiv.style.flexDirection = "column";
           formDiv.style.alignItems = "center";
           // formDiv.style.marginTop = "20px";
           formDiv.style.width = "70%";

           // headingContentDiv.style.width = "80%";
           headingContentDiv.appendChild(heading);
           headingContentDiv.appendChild(Content);

           formDiv.appendChild(nameInput);
           formDiv.appendChild(emailInput);
           formDiv.appendChild(subscribeButton);

           const closeButton = document.createElement("button");
           closeButton.innerHTML = "X";
           closeButton.style.position = "absolute";
           closeButton.style.top = "10px";
           closeButton.style.right = "10px";
           closeButton.style.cursor = "pointer";

           closeButton.addEventListener("click", () => {
             document.body.style.opacity = 1; // Restore opacity
             document.body.removeChild(popup);
           });

           popup.appendChild(closeButton);
           popup.appendChild(headingContentDiv);
           popup.appendChild(formDiv);
           document.body.appendChild(popup);
           popUpShown = true;
         };
         document.addEventListener("mouseout", function (evt) {
           if (evt.toElement == null && evt.relatedTarget == null) {
             createPopup(); // Call createPopup when mouse leaves the window
           }
         });
       }
       if (triggerType === "scroll") {
         let popUpShown = false;
 
         window.addEventListener("scroll", () => {
           const scrollableHeight =
             document.documentElement.scrollHeight - window.innerHeight;
           const scrollPercentage =
             (window.scrollY / scrollableHeight) * 100;

           if (!popUpShown && scrollPercentage >= scrollAmountToShow) {
            const popup = document.createElement("div");
            const headingContentDiv = document.createElement("div");
            const formDiv = document.createElement("div");
            const heading = document.createElement("h2");
            const Content = document.createElement("p");
            const nameInput = document.createElement("input");
            const emailInput = document.createElement("input");
            const subscribeButton = document.createElement("button");

            popup.style.position = "fixed";
            popup.style.overflow = "auto";
            popup.style.top = "26%";
            popup.style.right = "0%";
            popup.style.width = "100%";
            popup.style.height = "24%";
            popup.style.border = "2px solid #000";
            popup.style.backgroundColor = "#fff";
            (popup.style.backgroundSize = "300px 645px"),
              (popup.style.border = "1px solid gray");
            popup.style.backgroundColor = "#fff";
            popup.style.display = "flex";
            popup.style.alignItems = "center";

             popup.style.backgroundImage = "url(${imageURL})";
             heading.textContent = "${heading}";
             heading.style.paddingLeft = "24px";
            heading.style.marginTop = "10px";
            heading.style.width = "max-content";
            heading.style.fontSize = "28px";

             Content.textContent = "${popupContent}";
             Content.style.paddingLeft = "50px";
             Content.style.fontStyle = "normal";
             Content.style.fontSize = "24px";
             Content.style.color = "white";
             Content.style.width = "78%";
 
             nameInput.type = "text";
             nameInput.placeholder = "Enter your name here...";
             nameInput.style.width = "70%";
             nameInput.style.padding = "10px";
             nameInput.style.outline = "none";
             nameInput.style.border = "none";
             nameInput.style.borderRadius = "5px";
 
             emailInput.type = "email";
             emailInput.placeholder = "Enter your email here...";
             emailInput.style.margin = "8px 0";
             emailInput.style.width = "70%";
             emailInput.style.padding = "10px";
             emailInput.style.outline = "none";
             emailInput.style.border = "none";
             emailInput.style.borderRadius = "5px";
 
             subscribeButton.textContent = "Subscribe";
             subscribeButton.style.width = "72%";
             subscribeButton.style.padding = "10px";
             subscribeButton.style.cursor = "pointer";
             subscribeButton.style.backgroundColor = "#007bff";
                    subscribeButton.style.color = "#fff";
             subscribeButton.style.border = "none";
             subscribeButton.style.borderRadius = "5px";
             subscribeButton.style.fontSize = "16px";
             subscribeButton.style.margin = "0px 10px 0px 10px";
 
             subscribeButton.addEventListener("click", () => {
               const email = emailInput.value;
               console.log("Subscribed email:", email);
           
               document.body.removeChild(popup);
               document.body.removeChild(backgroundLock);
             });
 
             formDiv.style.display = "flex";
             formDiv.style.flexDirection = "column";
             formDiv.style.alignItems = "center";
             // formDiv.style.marginTop = "20px";
             formDiv.style.width = "70%";
 
             // headingContentDiv.style.width = "80%";
             headingContentDiv.appendChild(heading);
             headingContentDiv.appendChild(Content);
 
             formDiv.appendChild(nameInput);
             formDiv.appendChild(emailInput);
             formDiv.appendChild(subscribeButton);
 
             const closeButton = document.createElement("button");
             closeButton.innerHTML = "X";
             closeButton.style.position = "absolute";
             closeButton.style.top = "10px";
             closeButton.style.right = "10px";
             closeButton.style.cursor = "pointer";
 
             closeButton.addEventListener("click", () => {
               document.body.style.opacity = 1; // Restore opacity
               document.body.removeChild(popup);
             });
 
             popup.appendChild(closeButton);
             popup.appendChild(headingContentDiv);
             popup.appendChild(formDiv);
             document.body.appendChild(popup);
             popUpShown = true;
           }
         });
       }
   `;
    } else if (campaignAction === "Side In scroll Bar") {
      contentPopup = `
              const userId = "${user?._id}";

      const newClientId = "${user?._id}";
          let campaignName = "${campaigndesignerName}";
          let campaignAction = "${campaignAction}";
          let campaignType = "${campaignType}";
          let triggerType = "${triggerType}";
          let scrollAmountToShow = "${scrollPercentage}";
          let startDate = new Date("${startDate}");
          let endDate = new Date("${endDate}"); 

          function getCookie(name) {
            const value = "; " + document.cookie;
            const parts = value.split("; " + name + "=");
            return parts.length === 2 ? parts.pop().split(";").shift() : null;
        }
        
        const userIpCookie = getCookie('userCookie');
        var userIp, regionName, trafficSourceName;
        
        try {
            userIp = JSON.parse(userIpCookie);
            regionName = userIp.region_name;
            trafficSourceName = userIp.trafficSource;
        } catch (error) {
            console.error('Error parsing JSON:', error);
        }
        
        const regionType = regionName === "${region}";
        const trafficSourceType = trafficSourceName === "${trafficSource}";
        
        console.log('------>userInfo', regionName, trafficSourceName);
        console.log('---->you selected ', "${region}", "${trafficSource}");
                  
          if (
            campaignType === "Onsite Action" &&
            campaignAction === "Side In scroll Bar"
          ) {
            if (triggerType === "scroll") {
              let popUpShown = false;
    
              window.addEventListener("scroll", () => {
                const scrollableHeight =
                  document.documentElement.scrollHeight - window.innerHeight;
                const scrollPercentage = (window.scrollY / scrollableHeight) * 100;
    
                if (!popUpShown && scrollPercentage >= scrollAmountToShow) {
                  const popup = document.createElement("div");
                  const heading = document.createElement("h2");
                  const Content = document.createElement("p");
                  const nameInput = document.createElement("input");
                  const emailInput = document.createElement("input");
                  const subscribeButton = document.createElement("button");
    
                  popup.style.position = "fixed";
                  popup.style.overflow = "auto";
                  popup.style.top = "56%";
                  popup.style.right = "10%";
                  popup.style.width = "35%";
                  popup.style.height = "50%";
                  popup.style.border = "1px solid gray";
                  // popup.style.backgroundSize = "300px 645px",
                  popup.style.backgroundColor = "#fff";
                  popup.style.textAlign = "center";
    
                  Content.style.fontSize = "18px";
    
                  heading.style.padding = "10px";
    
                  popup.style.backgroundImage = "url(${imageURL})";
                  heading.textContent = "${heading}";
                  Content.textContent = "${popupContent}";
    
                  nameInput.type = "text";
                  nameInput.placeholder = "Enter your name here...";
                  nameInput.style.width = "70%";
                  nameInput.style.padding = "14px";
                  nameInput.style.outline = "none";
                  nameInput.style.border = "none";
                  nameInput.style.borderRadius = "5px";
    
                  emailInput.type = "email";
                  emailInput.placeholder = "Enter your email here...";
                  emailInput.style.margin = "8px 0px";
                  emailInput.style.width = "70%";
                  emailInput.style.padding = "14px";
                  emailInput.style.outline = "none";
                  emailInput.style.border = "none";
                  emailInput.style.borderRadius = "5px";
    
                  subscribeButton.textContent = "Subscribe";
                  subscribeButton.style.padding = "8px 0px";
                  subscribeButton.style.cursor = "pointer";
                  subscribeButton.style.backgroundColor = "#007bff"; 
                  subscribeButton.style.color = "#fff";
                  subscribeButton.style.border = "none";
                  subscribeButton.style.borderRadius = "5px";
                  subscribeButton.style.fontSize = "16px";
                  subscribeButton.style.width = "76%";
    
                  subscribeButton.addEventListener("click", () => {
                    const email = emailInput.value;
                    console.log("Subscribed email:", email);
                    document.body.removeChild(popup);
                    document.body.removeChild(backgroundLock);
                  });
    
                  const closeButton = document.createElement("button");
                  closeButton.innerHTML = "X";
                  closeButton.style.position = "absolute";
                  closeButton.style.top = "10px";
                  closeButton.style.right = "10px";
                  closeButton.style.cursor = "pointer";
    
                  closeButton.addEventListener("click", () => {
                    document.body.style.opacity = 1; // Restore opacity
                    document.body.removeChild(popup);
                  });
    
                  popup.appendChild(heading);
                  popup.appendChild(Content);
                  popup.appendChild(closeButton);
                  popup.appendChild(nameInput);
    
                  popup.appendChild(emailInput);
                  popup.appendChild(document.createElement("br")); // Line break for layout
    
                  popup.appendChild(subscribeButton);
    
                  document.body.appendChild(popup);
                  popUpShown = true;
                }
              });
            }
          }
      `;
    } else if (campaignAction === "CowntDown Timer") {
      const countDown = Countdown(user, content, triggerData, { filters})
      contentPopup = `
        const userId = "${user?._id}";
        ${countDown}`
    } else if (campaignAction === "Spin and win Coupon wheel") {
      const spinWheel = SpinWheel(user, triggerData, { filters})
      contentPopup = `
        const userId = "${user?._id}";
        ${spinWheel}`
    }
  }
  const obj = {
    campaignData: updateCampaignData,
    popupContent: contentPopup,
  };

  // Data calling for edit
  const updateUrl = `https://urlptapi.technians.in/api/v2/campaign/update/${id}`;
  await fetch(updateUrl, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(obj),
  });
};
