import { getFilterScript } from "../../CampaignUtils/campaignFilters";
import { commonDetails, postVisitorData } from "../../CampaignUtils/campaignUtils";
import { DateAndTime, ExitIntent, Scroll, TimeOnPage } from "../../CampaignUtils/triggers";


export const FloatingBar = (user: any, content: any, triggerData: any, filters: any) => {
    const filtersScript = getFilterScript(filters.filters)
    
    const commonData = commonDetails(user);
    const domReady = `
    document.addEventListener('DOMContentLoaded',async function() {`;

    let popUpData = `
        let popUpShown = false;
        function showPopup() {
            if (popUpShown) return; // Prevent multiple popups
            popUpShown = true; // Mark as shown

            const popup = document.createElement("div");
            popup.setAttribute('data-popup', 'true');
            const heading = document.createElement("h2");
            const Content = document.createElement("p");
            const emailInput = document.createElement("input");
            const subscribeButton = document.createElement("button");
            
            popup.style.position = "fixed";
            popup.style.overflow = "auto";
            popup.style.top = "77%";
            popup.style.right = "0%";
            popup.style.width = "100%";
            popup.style.height = "23%";
            popup.style.border = "2px solid #000";
            popup.style.backgroundColor = "#fff";
            (popup.style.backgroundSize = "300px 645px"),
              (popup.style.border = "1px solid gray");
            popup.style.backgroundColor = "#fff";
            popup.style.display = "flex";
            popup.style.alignItems = "center";
  
            Content.style.padding = "10px";
            heading.style.padding = "10px";
            popup.style.backgroundImage = "url(${content.imageURL})";
            heading.textContent = "${content.heading}";
            heading.style.padding = "10px";
            heading.style.marginTop = "10px";
            heading.style.width = "45%";
            heading.style.fontSize = "28px";

            Content.textContent = "${content.popupContent}";
            Content.style.padding = "10px";
            Content.style.fontStyle = "normal";
            Content.style.fontSize = "24px";
            Content.style.color = "white";
            Content.style.width = "40%";

            emailInput.type = "email";
            emailInput.placeholder = "Enter your email here...";
            emailInput.style.margin = "8px 0";
            emailInput.style.width = "40%";
            emailInput.style.padding = "14px";
            emailInput.style.outline = "none";
            emailInput.style.border = "none";
            emailInput.style.borderRadius = "5px";

            subscribeButton.textContent = "Subscribe";
            subscribeButton.style.padding = "8px 20px";
            subscribeButton.style.padding = "10px";

            subscribeButton.style.cursor = "pointer";
            subscribeButton.style.backgroundColor = "#007bff"; // Blue color for the button
            subscribeButton.style.color = "#fff";
            subscribeButton.style.border = "none";
            subscribeButton.style.borderRadius = "5px";
            subscribeButton.style.fontSize = "16px";
            subscribeButton.style.margin = "0px 10px 0px 10px";

            subscribeButton.addEventListener("click", () => {
                const email = emailInput.value;
                const payload = { email }
                ${postVisitorData()}
                document.body.removeChild(popup);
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
            popup.appendChild(emailInput);
            popup.appendChild(document.createElement("br")); // Line break for layout
            popup.appendChild(subscribeButton);
            document.body.appendChild(popup);
        }
    `;

    if (triggerData.triggerType === "Time On Page") {
        popUpData = `${popUpData}
    ${TimeOnPage(triggerData.timeOnPage)}
    `;
    }else if (triggerData.triggerType === "scroll") {
        popUpData = `${popUpData}
        ${Scroll(triggerData.scrollPercentage)}`;
    }else if (triggerData.triggerType === "Exit intent") {
        popUpData = `${popUpData}
        ${ExitIntent()}`;
    }else if (triggerData.triggerType === "Date And Time") {
        popUpData = `${popUpData}
        ${DateAndTime(triggerData.startDate, triggerData.endDate)}`;
    }else {
        popUpData = `${popUpData}
            showPopup()
        })`;
    }


    return `
        ${domReady}
        ${filtersScript}
        ${commonData}
        ${popUpData}
    `;
};