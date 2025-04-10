import { getFilterScript } from "../../CampaignUtils/campaignFilters";
import { commonDetails, postVisitorData } from "../../CampaignUtils/campaignUtils";
import { DateAndTime, ExitIntent, Scroll, TimeOnPage } from "../../CampaignUtils/triggers";


export const WelcomeMat = (user: any, content: any, triggerData: any, filters: any) => {
    const filtersScript = getFilterScript(filters.filters)

    const commonData = commonDetails(user);
    const domReady = `
    document.addEventListener('DOMContentLoaded', async function() {`;

    let popUpData = `
    (function () {
        let popUpShown = false;
        function showPopup() {
            if (popUpShown) return; // Prevent multiple popups
            popUpShown = true; // Mark as shown

            const popup = document.createElement("div");
            popup.setAttribute('data-popup', 'true');
            const headingElement = document.createElement("h1");
            const contentElement = document.createElement("p");
            const emailInput = document.createElement("input");
            const subscribeButton = document.createElement("button");
            
            popup.style.position = "fixed";
            popup.style.top = "7%";
            popup.style.left = "7%";
            popup.style.width = "85vw"; // Set width to full viewport width
            popup.style.height = "85vh";
            popup.style.border = "1px solid gray";
            popup.style.backgroundColor = "#fff";
            popup.style.backgroundSize = "cover"; 
            popup.style.display = "flex";
            popup.style.justifyContent = "center";
            popup.style.alignItems = "center";
            popup.style.flexDirection = "column";
            popup.style.zIndex = "999";
            contentElement.style.fontSize = "20px";
            popup.style.backgroundImage = "url(${content.imageURL})";
            headingElement.textContent = "${content.heading}";
            contentElement.textContent = "${content.popupContent}";

            emailInput.type = "email";
            emailInput.placeholder = "Enter your email here...";
            emailInput.style.width = "45%";
            emailInput.style.padding = "10px";
            emailInput.style.margin = "20px 0";
            emailInput.style.outline ="none";
            emailInput.style.borderRadius= "5px";

            emailInput.style.border = "none"
            subscribeButton.textContent = "Subscribe";
            subscribeButton.style.width = "30%";
            subscribeButton.style.padding = "10px";
            subscribeButton.style.cursor = "pointer";
            subscribeButton.style.backgroundColor = "#007bff"; // Blue color for the button
            subscribeButton.style.color = "#fff";
            subscribeButton.style.border = "none";
            subscribeButton.style.borderRadius = "5px";
    
            subscribeButton.addEventListener("click", async() => {
                const email = emailInput.value;
                const payload = { email, clientId: userId };

                ${postVisitorData()};
                document.body.removeChild(popup);
            });
    
            const closeButton = document.createElement("button");
            closeButton.innerHTML = "X";
            closeButton.style.position = "absolute";
            closeButton.style.top = "10px";
            closeButton.style.right = "10px";
            closeButton.style.cursor = "pointer";
    
            closeButton.addEventListener("click", () => {
                document.body.style.opacity = 1;
                document.body.removeChild(popup);
                document.body.removeChild(backgroundLock)
                popUpShown = false;
            });
    
            popup.appendChild(headingElement);
            popup.appendChild(contentElement);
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
        })
            })()`;
    }


    return `
        ${domReady}
        ${filtersScript}
        ${commonData}
        ${popUpData}
    `;
};