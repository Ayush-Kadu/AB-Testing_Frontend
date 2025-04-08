import { getFilterScript } from "../../CampaignUtils/campaignFilters";
import { commonDetails, postVisitorData } from "../../CampaignUtils/campaignUtils";
import { DateAndTime, ExitIntent, Scroll, TimeOnPage } from "../../CampaignUtils/triggers";


export const ContentUnlock = (user: any, content: any, triggerData: any, filters: any) => {
    const filtersScript = getFilterScript(filters.filters)

    const commonData = commonDetails(user);
    const domReady = `
    document.addEventListener('DOMContentLoaded', async function() {`;

    let popUpData = `
        let popUpShown = false;
        function showPopup() {
            if (popUpShown) return; // Prevent multiple popups
            popUpShown = true; // Mark as shown

            const backgroundLock = document.createElement("div");
            backgroundLock.setAttribute('data-popup', 'true');
            backgroundLock.style.position = "fixed";
            backgroundLock.style.top = "0";
            backgroundLock.style.left = "0";
            backgroundLock.style.width = "100%";
            backgroundLock.style.height = "100%";
            backgroundLock.style.backgroundColor = "rgba(0, 0, 0, 0.5)"; // semi-transparent black background
            backgroundLock.style.zIndex = "999"; // Place it above other content
            document.body.appendChild(backgroundLock);

            const popup = document.createElement("div");
            popup.setAttribute('data-popup', 'true');
            const heading = document.createElement("h2");
            const content = document.createElement("p");
            const nameInput = document.createElement("input");
    
            const emailInput = document.createElement("input");
            const subscribeButton = document.createElement("button");
    
            popup.style.position = "fixed";
            popup.style.top = "50%";
            popup.style.left = "50%";
            popup.style.transform = "translate(-50%, -50%)";
            popup.style.width = "50%";
            popup.style.height = "50%";
            popup.style.border = "1px solid gray";
            popup.style.backgroundColor = "#fff";
            popup.style.textAlign = "center"; // Center align content
            popup.style.zIndex = "1000"; // Place it above the background lock
            heading.textContent = "${content.heading}";
            content.textContent = "${content.popupContent}";
            popup.style.backgroundImage = "url(${content.imageURL})";

    
            nameInput.type = "text";
            nameInput.style.width = "80%";
            nameInput.placeholder = "Enter your name here...";
            nameInput.style.outline = "none";
            nameInput.style.padding = "10px";
            nameInput.style.borderRadius = "5px";
            nameInput.style.border = "none";

            emailInput.placeholder = "Enter your email here...";
            emailInput.type = "email";
            emailInput.style.width = "80%";
            emailInput.style.margin = "8px 0";
            emailInput.style.outline = "none";
            emailInput.style.padding = "10px";
            emailInput.style.borderRadius = "5px";
            emailInput.style.border = "none";

    
            subscribeButton.textContent = "Subscribe";
            subscribeButton.style.padding = "8px 20px";
            subscribeButton.style.cursor = "pointer";
            subscribeButton.style.backgroundColor = "#007bff"; // Blue color for the button
            subscribeButton.style.color = "#fff";
            subscribeButton.style.border = "none";
            subscribeButton.style.borderRadius = "5px";
    
            subscribeButton.addEventListener("click", async() => {
                const email = emailInput.value;
                const name = nameInput.value;
                const payload = { name, email, clientId: userId };

                ${postVisitorData()};
                document.body.removeChild(popup);
                document.body.removeChild(popup);
                document.body.removeChild(backgroundLock);
            });
    
            // const closeButton = document.createElement("button");
            // closeButton.innerHTML = "X";
            // closeButton.style.position = "absolute";
            // closeButton.style.top = "10px";
            // closeButton.style.right = "10px";
            // closeButton.style.cursor = "pointer";
    
            // closeButton.addEventListener("click", () => {
            //     document.body.removeChild(popup);
            //     document.body.removeChild(backgroundLock); // Remove the background lock
            // });
    
            popup.appendChild(heading);
            popup.appendChild(content);
            // popup.appendChild(closeButton);
            popup.appendChild(nameInput);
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