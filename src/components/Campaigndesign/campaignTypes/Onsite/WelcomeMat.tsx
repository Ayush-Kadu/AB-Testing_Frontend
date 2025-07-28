import { getFilterScript } from "../../CampaignUtils/campaignFilters";
import { commonDetails, DOMContentLoaded, postVisitorData } from "../../CampaignUtils/campaignUtils";

const baseURL = 'https://urlptapi.technians.in';

export const WelcomeMat = (user: any, content: any, triggerData: any, filters: any) => {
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
        
        console.log('🔧 Welcome Mat: Script initialized');
        console.log('🔧 Welcome Mat: visitorId =', visitorId);
        console.log('🔧 Welcome Mat: visitId =', visitId);
        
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
            console.log('🚀 Welcome Mat: showPopup() called');
            if (popUpShown) {
                console.log('⚠️ Welcome Mat: Popup already shown, returning');
                return; // Prevent multiple popups
            }
            console.log('✅ Welcome Mat: Setting popUpShown = true');
            popUpShown = true; // Mark as shown
            
            // Track popup appearance only once per session
            if (!sessionShown) {
                console.log('📊 Welcome Mat: Tracking appearance');
                postData('increase-appear', {
                    campaignId: '{{CAMPAIGN_ID}}',
                    visitorId, 
                    visitId
                });
                sessionShown = true;
                console.log('✅ Welcome Mat: Appearance tracked successfully');
            }

            const popup = document.createElement("div");
            popup.setAttribute('data-popup', 'true');
            const headingElement = document.createElement("h1");
            const contentElement = document.createElement("p");
            const emailInput = document.createElement("input");
            const subscribeButton = document.createElement("button");

            // here we add the code for console 
            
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
                
                if (!email) {
                    alert("Please enter your email.");
                    return;
                }

                console.log('📊 Welcome Mat: Tracking subscribe button click');
                // Track button click
                const trackingPayload = {
                    campaignId: '{{CAMPAIGN_ID}}',
                    buttonValue: subscribeButton.textContent,
                    visitorId, 
                    visitId
                };
                
                await postData('increase-counter', trackingPayload);
                console.log('✅ Welcome Mat: Subscribe button tracked successfully');

                // Store email in visitor data
                try {
                    console.log('📧 Welcome Mat: Storing email submission -', email);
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
                    console.log("✅ Welcome Mat: Content unlocked for:", email);
                } catch (error) {
                    console.error("❌ Welcome Mat: Error storing email submission:", error);
                };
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
                console.log('📊 Welcome Mat: Tracking close button click');
                const payload = {
                    campaignId: '{{CAMPAIGN_ID}}',
                    buttonValue: '✕',
                    visitorId, 
                    visitId
                };
                
                await postData('increase-counter', payload);
                console.log('✅ Welcome Mat: Close button tracked successfully');
                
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

    console.log('🔧 Welcome Mat: Trigger type =', triggerData.triggerType);
    
    if (triggerData.triggerType === "Time On Page") {
        console.log('🔧 Welcome Mat: Using TimeOnPage trigger');
        popUpData = `${popUpData}
        setTimeout(() => {
            console.log('🔧 Welcome Mat: TimeOnPage trigger - calling showPopup()');
            showPopup();
        }, Number("${triggerData.timeOnPage}") * 1000);
        });
        `;
    }else if (triggerData.triggerType === "scroll") {
        console.log('🔧 Welcome Mat: Using Scroll trigger');
        popUpData = `${popUpData}
        window.addEventListener("scroll", () => {
            if (popUpShown) return;
            const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrollPercentage = (window.scrollY / scrollableHeight) * 100;

            if (!popUpShown && scrollPercentage >= ${triggerData.scrollPercentage}) {
                console.log('🔧 Welcome Mat: Scroll trigger - calling showPopup()');
                showPopup();
            }
        });
        });
        `;
    }else if (triggerData.triggerType === "Exit intent") {
        console.log('🔧 Welcome Mat: Using ExitIntent trigger');
        popUpData = `${popUpData}
        document.addEventListener("mouseout", function (evt) {
            if (popUpShown) return;
            if (!popUpShown && evt.toElement == null && evt.relatedTarget == null) {
                console.log('🔧 Welcome Mat: ExitIntent trigger - calling showPopup()');
                showPopup();
            }
        });
        });
        `;
    }else if (triggerData.triggerType === "Date And Time") {
        console.log('🔧 Welcome Mat: Using DateAndTime trigger');
        popUpData = `${popUpData}
        function checkTimeForPopup() {
            const startTime = new Date("${triggerData.startDate}").getTime();
            const endTime = new Date("${triggerData.endDate}").getTime();
    
            function showOrHidePopup() {
                const currentTime = new Date().getTime();
                
                if (currentTime >= startTime && currentTime <= endTime) {
                    if (!popUpShown) {
                        console.log('🔧 Welcome Mat: DateAndTime trigger - calling showPopup()');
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
        console.log('🔧 Welcome Mat: Using default trigger (showPopup immediately)');
        popUpData = `${popUpData}
            console.log('🔧 Welcome Mat: Default trigger - calling showPopup()');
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