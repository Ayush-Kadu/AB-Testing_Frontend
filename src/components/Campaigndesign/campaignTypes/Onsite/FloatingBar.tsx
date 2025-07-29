import { getFilterScript } from "../../CampaignUtils/campaignFilters";
import { commonDetails, DOMContentLoaded, postVisitorData } from "../../CampaignUtils/campaignUtils";

const baseURL = 'https://urlptapi.technians.in';

export const FloatingBar = (user: any, content: any, triggerData: any, filters: any) => {
    const commonData = commonDetails(user);
    const filtersScript = getFilterScript(filters.filters)
    
    const domReady = DOMContentLoaded
    
    let popUpData = `
        let popUpShown = false;
        let sessionShown = false;
        
        console.log('🔧 Floating Bar: Script initialized');
        console.log('🔧 Floating Bar: visitorId =', visitorId);
        console.log('🔧 Floating Bar: visitId =', visitId);
        
        function getCookie(name) {
            const nameEQ = name + '=';
            const ca = document.cookie.split(';');
            for (let i = 0; i < ca.length; i++) {
                let c = ca[i];
                while (c.charAt(0) === ' ') c = c.substring(1);
                if (c.indexOf(nameEQ) === 0) return decodeURIComponent(c.substring(nameEQ.length));
            }
            return null;
        }

        var visitorId = getCookie('visitorId');
        var visitId = getCookie('visitId');
        
        async function postData(endpoint, body) {
            try {
                console.log('📡 API Call:', endpoint, body);
                const response = await fetch('https://urlptapi.technians.in/api/campaign/' + endpoint, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(body)
                });
                const data = await response.json();
                console.log('✅ API Response:', endpoint, data);
                return data;
            } catch (error) {
                console.error('❌ API Error:', endpoint, error);
                throw error;
            }
        }
        
        function showPopup() {
            console.log('🚀 Floating Bar: showPopup() called');
            if (popUpShown) {
                console.log('⚠️ Floating Bar: Popup already shown, returning');
                return; // Prevent multiple popups
            }
            console.log('✅ Floating Bar: Setting popUpShown = true');
            popUpShown = true; // Mark as shown
            
            // Track popup appearance only once per session
            if (!sessionShown) {
                console.log('📊 Floating Bar: Tracking appearance');
                postData('increase-appear', {
                    campaignId: '{{CAMPAIGN_ID}}',
                    visitorId, 
                    visitId
                });
                sessionShown = true;
                console.log('✅ Floating Bar: Appearance tracked successfully');
            }

            let popup = document.createElement("div");
            popup.setAttribute("data-popup", "true");
            const heading = document.createElement("h2");
            const Content = document.createElement("p");
            const nameInput = document.createElement("input");
            const emailInput = document.createElement("input");
            const subscribeButton = document.createElement("button");

            popup.style.position = "fixed";
            popup.style.overflow = "auto";
            popup.style.bottom = "20px";
            popup.style.left = "50%";
            popup.style.transform = "translateX(-50%)";
            popup.style.zIndex = "9999";
            popup.style.width = "80%";
            popup.style.maxWidth = "600px";
            popup.style.height = "auto";
            popup.style.border = "1px solid gray";
            popup.style.backgroundSize = "600px 645px";
            popup.style.backgroundColor = "#fff";
            popup.style.textAlign = "center";
            popup.style.padding = "20px";
            popup.style.borderRadius = "10px";
            popup.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";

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

                console.log('📊 Floating Bar: Tracking subscribe button click');
                // Track button click
                const trackingPayload = {
                    campaignId: '{{CAMPAIGN_ID}}',
                    buttonValue: subscribeButton.textContent,
                    visitorId, 
                    visitId
                };
                
                await postData('increase-counter', trackingPayload);
                console.log('✅ Floating Bar: Subscribe button tracked successfully');

                // Store email in visitor data
                try {
                    console.log('📧 Floating Bar: Storing email submission -', email, name ? '(' + name + ')' : '');
                    await fetch("https://urlptapi.technians.in/api/visitors/email-submission", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ 
                            email, 
                            name,
                            clientId: '{{USER_ID}}',
                            visitorId,
                            visitId,
                            campaignId: '{{CAMPAIGN_ID}}'
                        })
                    });
                    console.log("✅ Floating Bar: Content unlocked for:", email);
                } catch (error) {
                    console.error("❌ Floating Bar: Error storing email submission:", error);
                }

                // Close the popup
                document.body.removeChild(popup);
            });

            const closeButton = document.createElement("button");
            closeButton.innerHTML = "×";
            closeButton.style.position = "absolute";
            closeButton.style.top = "10px";
            closeButton.style.right = "10px";
            closeButton.style.cursor = "pointer";
            closeButton.style.backgroundColor = "transparent";
            closeButton.style.border = "none";
            closeButton.style.color = "#666";
            closeButton.style.fontSize = "1.5rem";
            closeButton.style.fontWeight = "bold";
            closeButton.style.padding = "5px";
            closeButton.style.zIndex = "1000";

            closeButton.addEventListener("click", async () => {
                // Track close event
                const payload = {
                    campaignId: '{{CAMPAIGN_ID}}',
                    buttonValue: '✕',
                    visitorId, 
                    visitId
                };
                
                await postData('increase-counter', payload);
                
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

    console.log('🔧 Floating Bar: Trigger type =', triggerData.triggerType);
    
    if (triggerData.triggerType === "Time On Page") {
        console.log('🔧 Floating Bar: Using TimeOnPage trigger');
        popUpData = `${popUpData}
        setTimeout(() => {
            console.log('🔧 Floating Bar: TimeOnPage trigger - calling showPopup()');
            showPopup();
        }, Number("${triggerData.timeOnPage}") * 1000);
        });`;
    }

    if (triggerData.triggerType === "scroll") {
        console.log('🔧 Floating Bar: Using Scroll trigger');
        popUpData = `${popUpData}
        window.addEventListener("scroll", () => {
            if (popUpShown) return;
            const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrollPercentage = (window.scrollY / scrollableHeight) * 100;

            if (!popUpShown && scrollPercentage >= ${triggerData.scrollPercentage}) {
                console.log('🔧 Floating Bar: Scroll trigger - calling showPopup()');
                showPopup();
            }
        });
        });`;
    }

    if (triggerData.triggerType === "Exit intent") {
        console.log('🔧 Floating Bar: Using ExitIntent trigger');
        popUpData = `${popUpData}
        document.addEventListener("mouseout", function (evt) {
                if (popUpShown) return;
                if (!popUpShown && evt.toElement == null && evt.relatedTarget == null) {
                    console.log('🔧 Floating Bar: ExitIntent trigger - calling showPopup()');
                    showPopup();
                }
            });
            })`;
    }

    if (triggerData.triggerType === "Date And Time") {
        console.log('🔧 Floating Bar: Using DateAndTime trigger');
        popUpData = `${popUpData}
        function checkTimeForPopup() {
            const startTime = new Date("${triggerData.startDate}").getTime();
            const endTime = new Date("${triggerData.endDate}").getTime();
    
            function showOrHidePopup() {
                const currentTime = new Date().getTime();
                
                if (currentTime >= startTime && currentTime <= endTime) {
                    if (!popUpShown) {
                        console.log('🔧 Floating Bar: DateAndTime trigger - calling showPopup()');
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
        });`;
    }

    if (!["Time On Page", "scroll", "Exit intent", "Date And Time"].includes(triggerData.triggerType)) {
        console.log('🔧 Floating Bar: Using default trigger (showPopup immediately)');
        popUpData = `${popUpData}
            console.log('🔧 Floating Bar: Default trigger - calling showPopup()');
            showPopup();
         }`;
    }
    

    return `
        ${domReady}
        ${filtersScript}
        ${commonData}
        ${popUpData}
    `;
};