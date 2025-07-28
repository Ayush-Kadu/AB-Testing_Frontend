import { getFilterScript } from "../../CampaignUtils/campaignFilters";
import { commonDetails, DOMContentLoaded, postVisitorData } from "../../CampaignUtils/campaignUtils";

const baseURL = 'https://urlptapi.technians.in';

export const FloatingBar = (user: any, content: any, triggerData: any, filters: any) => {
    const filtersScript = getFilterScript(filters.filters)
    
    const commonData = commonDetails(user);
    const domReady = DOMContentLoaded

    let popUpData = `
        let popUpShown = false;
        let sessionShown = false;
        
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
        
        console.log('🔧 Floating Bar: Script initialized');
        console.log('🔧 Floating Bar: visitorId =', visitorId);
        console.log('🔧 Floating Bar: visitId =', visitId);
        
        async function postData(endpoint, body) {
            try {
                console.log('📡 API Call:', endpoint, body);
                const response = await fetch('${baseURL}/api/campaign/' + endpoint, {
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

            subscribeButton.addEventListener("click", async() => {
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
                    console.log('📧 Floating Bar: Storing email submission -', email);
                    await fetch("${baseURL}/api/visitors/email-submission", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ 
                            email, 
                            clientId: userId,
                            visitorId,
                            visitId,
                            campaignId: '{{CAMPAIGN_ID}}'
                        })
                    });
                    console.log("✅ Floating Bar: Content unlocked for:", email);
                } catch (error) {
                    console.error("❌ Floating Bar: Error storing email submission:", error);
                }
                document.body.removeChild(popup);
            });

 
            const closeButton = document.createElement("button");
            closeButton.innerHTML = "X";
            closeButton.style.position = "absolute";
            closeButton.style.top = "10px";
            closeButton.style.right = "10px";
            closeButton.style.cursor = "pointer";

            closeButton.addEventListener("click", async () => {
                // Track close event
                console.log('📊 Floating Bar: Tracking close button click');
                const payload = {
                    campaignId: '{{CAMPAIGN_ID}}',
                    buttonValue: '✕',
                    visitorId, 
                    visitId
                };
                
                await postData('increase-counter', payload);
                console.log('✅ Floating Bar: Close button tracked successfully');
                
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

    console.log('🔧 Floating Bar: Trigger type =', triggerData.triggerType);
    
    if (triggerData.triggerType === "Time On Page") {
        console.log('🔧 Floating Bar: Using TimeOnPage trigger');
        popUpData = `${popUpData}
        setTimeout(() => {
            console.log('🔧 Floating Bar: TimeOnPage trigger - calling showPopup()');
            showPopup();
        }, Number("${triggerData.timeOnPage}") * 1000);
        });
        `;
    }else if (triggerData.triggerType === "scroll") {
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
        });
        `;
    }else if (triggerData.triggerType === "Exit intent") {
        console.log('🔧 Floating Bar: Using ExitIntent trigger');
        popUpData = `${popUpData}
        document.addEventListener("mouseout", function (evt) {
            if (popUpShown) return;
            if (!popUpShown && evt.toElement == null && evt.relatedTarget == null) {
                console.log('🔧 Floating Bar: ExitIntent trigger - calling showPopup()');
                showPopup();
            }
        });
        });
        `;
    }else if (triggerData.triggerType === "Date And Time") {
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
        });
        `;
    }else {
        console.log('🔧 Floating Bar: Using default trigger (showPopup immediately)');
        popUpData = `${popUpData}
            console.log('🔧 Floating Bar: Default trigger - calling showPopup()');
            showPopup()
         }
        })()`;
    }


    return `
        ${domReady}
        ${filtersScript}
        ${commonData}
        ${popUpData}
    `;
};