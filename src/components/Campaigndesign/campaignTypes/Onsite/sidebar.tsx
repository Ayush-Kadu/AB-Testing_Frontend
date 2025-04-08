import { getFilterScript } from "../../CampaignUtils/campaignFilters";
import { commonDetails, postVisitorData } from "../../CampaignUtils/campaignUtils";

export const sideBar = (user: any, content: any, triggerData: any, filters: any) => {
    const commonData = commonDetails(user);
    const filtersScript = getFilterScript(filters.filters)
    
    const domReady = `
    document.addEventListener('DOMContentLoaded',async function() {`;
    
    let popUpData = `
        let popUpShown = false;
        
        function showPopup() {
            if (popUpShown) return; // Prevent multiple popups
            
            popUpShown = true; // Mark as shown

            let popup = document.createElement("div");
            popup.setAttribute("data-popup", "true");
            const heading = document.createElement("h2");
            const Content = document.createElement("p");
            const nameInput = document.createElement("input");
            const emailInput = document.createElement("input");
            const subscribeButton = document.createElement("button");

            popup.style.position = "fixed";
            popup.style.overflow = "auto";
            popup.style.top = "30%";
            popup.style.right = "5%";
            popup.style.zIndex = "9999";
            popup.style.width = "300px";
            popup.style.height = "50%";
            popup.style.border = "1px solid gray";
            popup.style.backgroundSize = "300px 645px";
            popup.style.backgroundColor = "#fff";
            popup.style.textAlign = "center";

            Content.style.fontSize = "18px";

            heading.style.padding = "10px";
            popup.style.backgroundImage = "url(${content.imageURL})";
            heading.textContent = "${content.heading}";
            Content.textContent = "${content.popupContent}";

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
            subscribeButton.style.width = "80%";

            subscribeButton.addEventListener("click", async () => {
                const name = nameInput.value;
                const email = emailInput.value;

                if (!email) {
                    alert("Please enter your email.");
                    return;
                }

                const payload = { name, email, clientId: newClientId };

                // Call postVisitorData and execute returned JavaScript
                ${postVisitorData()};

                // Close the popup
                document.body.removeChild(popup);
            });

            const closeButton = document.createElement("button");
            closeButton.innerHTML = "X";
            closeButton.style.position = "absolute";
            closeButton.style.top = "10px";
            closeButton.style.right = "10px";
            closeButton.style.cursor = "pointer";

            closeButton.addEventListener("click", () => {
                document.body.removeChild(popup);
            });

            popup.appendChild(heading);
            popup.appendChild(Content);
            popup.appendChild(closeButton);
            popup.appendChild(nameInput);
            popup.appendChild(emailInput);
            popup.appendChild(document.createElement("br"));
            popup.appendChild(subscribeButton);

            document.body.appendChild(popup);
        }
    `;

    if (triggerData.triggerType === "Time On Page") {
        popUpData = `${popUpData}
        setTimeout(() => {
            showPopup();
        }, Number("${triggerData.timeOnPage}") * 1000);
        });
        `;
    }

    if (triggerData.triggerType === "scroll") {
        popUpData = `${popUpData}
        window.addEventListener("scroll", () => {
            if (popUpShown) return;
            const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrollPercentage = (window.scrollY / scrollableHeight) * 100;

            if (!popUpShown && scrollPercentage >= ${triggerData.scrollPercentage}) {
                showPopup();
            }
        });
        });
        `;
    }


    if (triggerData.triggerType === "Exit intent") {
        popUpData = `${popUpData}
        document.addEventListener("mouseout", function (evt) {
                if (popUpShown) return;
                if (!popUpShown && evt.toElement == null && evt.relatedTarget == null) {
                    showPopup();
                }
            });
            })
        `;
    }

    if (triggerData.triggerType === "Date And Time") {
        popUpData = `${popUpData}
        function checkTimeForPopup() {
            const startTime = new Date("${triggerData.startDate}").getTime();
            const endTime = new Date("${triggerData.endDate}").getTime();
    
            function showOrHidePopup() {
                const currentTime = new Date().getTime();
                
                if (currentTime >= startTime && currentTime <= endTime) {
                    if (!popUpShown) {
                        showPopup();
                    }
                } else if (currentTime > endTime && popUpShown) {
                    const popup = document.querySelector('[data-popup="true"]');
                    if (popup) {
                        document.body.removeChild(popup);
                        popUpShown = false;
                    }
                }
            }
    
            // Run check every second
            setInterval(showOrHidePopup, 1000);
        }
    
        checkTimeForPopup();
        });
        `;
    }

    if (!["Time On Page", "scroll", "Exit intent", "Date And Time"].includes(triggerData.triggerType)) {
        popUpData = `${popUpData}
        setTimeout(() => {
            showPopup();
        }, 3000); // Show after 3 seconds by default
    })
        `;
    }
    

    return `
        ${domReady}
        ${filtersScript}
        ${commonData}
        ${popUpData}
    `;
};
