import { getFilterScript } from "../../CampaignUtils/campaignFilters";
import { commonDetails, DOMContentLoaded, postVisitorData } from "../../CampaignUtils/campaignUtils";

const baseURL = 'https://urlptapi.technians.in';

export const ContentUnlock = (user: any, content: any, triggerData: any, filters: any) => {
    const filtersScript = getFilterScript(filters.filters)

    const commonData = commonDetails(user);
    const domReady = DOMContentLoaded

    let popUpData = `
        let popUpShown = false;
        let sessionShown = false;
        
        console.log('🔧 Content Unlock: Script initialized');
        console.log('🔧 Content Unlock: visitorId =', visitorId);
        console.log('🔧 Content Unlock: visitId =', visitId);
        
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
            console.log('🚀 Content Unlock: showPopup() called');
            if (popUpShown) {
                console.log('⚠️ Content Unlock: Popup already shown, returning');
                return; // Prevent multiple popups
            }
            console.log('✅ Content Unlock: Setting popUpShown = true');
            popUpShown = true; // Mark as shown
            
            // Track popup appearance only once per session
            if (!sessionShown) {
                console.log('📊 Content Unlock: Tracking appearance');
                postData('increase-appear', {
                    campaignId: '{{CAMPAIGN_ID}}',
                    visitorId, 
                    visitId
                });
                sessionShown = true;
                console.log('✅ Content Unlock: Appearance tracked successfully');
            }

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
                
                if (!email) {
                    alert("Please enter your email.");
                    return;
                }

                console.log('📊 Content Unlock: Tracking subscribe button click');
                // Track button click
                const trackingPayload = {
                    campaignId: '{{CAMPAIGN_ID}}',
                    buttonValue: subscribeButton.textContent,
                    visitorId, 
                    visitId
                };
                
                await postData('increase-counter', trackingPayload);
                console.log('✅ Content Unlock: Subscribe button tracked successfully');

                // Store email in visitor data
                try {
                    console.log('📧 Content Unlock: Storing email submission -', email, name ? '(' + name + ')' : '');
                    await fetch("https://urlptapi.technians.in/api/visitors/email-submission", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ 
                            email, 
                            name,
                            clientId: userId,
                            visitorId,
                            visitId,
                            campaignId: '{{CAMPAIGN_ID}}'
                        })
                    });
                    console.log("✅ Content Unlock: Content unlocked for:", email);
                } catch (error) {
                    console.error("❌ Content Unlock: Error storing email submission:", error);
                }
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

    console.log('🔧 Content Unlock: Trigger type =', triggerData.triggerType);
    
    if (triggerData.triggerType === "Time On Page") {
        console.log('🔧 Content Unlock: Using TimeOnPage trigger');
        popUpData = `${popUpData}
        setTimeout(() => {
            console.log('🔧 Content Unlock: TimeOnPage trigger - calling showPopup()');
            showPopup();
        }, Number("${triggerData.timeOnPage}") * 1000);
        });
        `;
    }else if (triggerData.triggerType === "scroll") {
        console.log('🔧 Content Unlock: Using Scroll trigger');
        popUpData = `${popUpData}
        window.addEventListener("scroll", () => {
            if (popUpShown) return;
            const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrollPercentage = (window.scrollY / scrollableHeight) * 100;

            if (!popUpShown && scrollPercentage >= ${triggerData.scrollPercentage}) {
                console.log('🔧 Content Unlock: Scroll trigger - calling showPopup()');
                showPopup();
            }
        });
        });
        `;
    }else if (triggerData.triggerType === "Exit intent") {
        console.log('🔧 Content Unlock: Using ExitIntent trigger');
        popUpData = `${popUpData}
        document.addEventListener("mouseout", function (evt) {
            if (popUpShown) return;
            if (!popUpShown && evt.toElement == null && evt.relatedTarget == null) {
                console.log('🔧 Content Unlock: ExitIntent trigger - calling showPopup()');
                showPopup();
            }
        });
        });
        `;
    }else if (triggerData.triggerType === "Date And Time") {
        console.log('🔧 Content Unlock: Using DateAndTime trigger');
        popUpData = `${popUpData}
        function checkTimeForPopup() {
            const startTime = new Date("${triggerData.startDate}").getTime();
            const endTime = new Date("${triggerData.endDate}").getTime();
    
            function showOrHidePopup() {
                const currentTime = new Date().getTime();
                
                if (currentTime >= startTime && currentTime <= endTime) {
                    if (!popUpShown) {
                        console.log('🔧 Content Unlock: DateAndTime trigger - calling showPopup()');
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
        console.log('🔧 Content Unlock: Using default trigger (showPopup immediately)');
        popUpData = `${popUpData}
            console.log('🔧 Content Unlock: Default trigger - calling showPopup()');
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