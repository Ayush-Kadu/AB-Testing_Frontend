import { getFilterScript } from "../../CampaignUtils/campaignFilters";
import { commonDetails, DOMContentLoaded, postVisitorData } from "../../CampaignUtils/campaignUtils";

const baseURL = 'http://localhost:5008';

export const WelcomeMat = (user: any, content: any, triggerData: any, filters: any) => {
    const commonData = commonDetails(user);
    const filtersScript = getFilterScript(filters.filters)

    const domReady = DOMContentLoaded

    let popUpData = `
        let popUpShown = false;
        let sessionShown = false;
        let completelyClosed = false;
        
        // Check if popup was permanently closed
        if (localStorage.getItem('{{CAMPAIGN_ID}}') === 'true') {
            completelyClosed = true;
        }
        
        console.log('🔧 Welcome Mat: Script initialized');
        console.log('🔧 Welcome Mat: visitorId =', visitorId);
        console.log('🔧 Welcome Mat: visitId =', visitId);
        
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
                const response = await fetch('http://localhost:5008/api/campaign/' + endpoint, {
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
            if (popUpShown || completelyClosed) {
                console.log('⚠️ Welcome Mat: Popup already shown or completely closed, returning');
                return; // Prevent multiple popups
            }
            
            // Check if campaign is in teaser state
            if (localStorage.getItem('{{CAMPAIGN_ID}}_teaser') === 'true') {
                console.log('⚠️ Welcome Mat: Campaign in teaser state, showing teaser');
                createMiniButton();
                return;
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

            let popup = document.createElement("div");
            popup.setAttribute("data-popup", "true");
            const heading = document.createElement("h2");
            const Content = document.createElement("p");
            const nameInput = document.createElement("input");
            const emailInput = document.createElement("input");
            const subscribeButton = document.createElement("button");
            
            popup.style.position = "fixed";
            popup.style.overflow = "auto";
            popup.style.top = "0";
            popup.style.left = "0";
            popup.style.zIndex = "999999";
            popup.style.width = "100vw";
            popup.style.height = "100vh";
            popup.style.border = "none";
            popup.style.backgroundSize = "cover";
            popup.style.backgroundPosition = "center";
            popup.style.backgroundImage = "url(${content.imageURL})";
            popup.style.backgroundColor = "#2b6cb0"; // Fallback bg color
            popup.style.display = "flex";
            popup.style.flexDirection = "column";
            popup.style.justifyContent = "center";
            popup.style.alignItems = "center";
            popup.style.boxSizing = "border-box";
            popup.style.padding = "40px";
            popup.style.color = "white";
            popup.style.fontFamily = "'Inter', 'Poppins', sans-serif";

            heading.style.fontSize = "2.5rem";
            heading.style.fontWeight = "800";
            heading.style.lineHeight = "1.2";
            heading.style.margin = "0 0 1rem 0";
            heading.style.textAlign = "center";
            heading.style.maxWidth = "600px";
            heading.style.textShadow = "0 2px 4px rgba(0,0,0,0.2)";
            heading.textContent = "${content.heading}";

            Content.style.fontSize = "1.2rem";
            Content.style.fontWeight = "400";
            Content.style.margin = "0 0 2rem 0";
            Content.style.textAlign = "center";
            Content.style.maxWidth = "500px";
            Content.style.lineHeight = "1.5";
            Content.style.color = "rgba(255,255,255,0.9)";
            Content.textContent = "${content.popupContent}";

            nameInput.type = "text";
            nameInput.placeholder = "Enter your name here...";
            nameInput.style.width = "100%";
            nameInput.style.padding = "12px 16px";
            nameInput.style.outline = "none";
            nameInput.style.border = "1px solid rgba(255, 255, 255, 0.3)";
            nameInput.style.borderRadius = "8px";
            nameInput.style.backgroundColor = "rgba(255, 255, 255, 0.95)";
            nameInput.style.color = "#2D3748";
            nameInput.style.fontSize = "1rem";
            nameInput.style.boxSizing = "border-box";

            emailInput.type = "email";
            emailInput.placeholder = "Enter your email here...";
            emailInput.style.width = "100%";
            emailInput.style.padding = "12px 16px";
            emailInput.style.outline = "none";
            emailInput.style.border = "1px solid rgba(255, 255, 255, 0.3)";
            emailInput.style.borderRadius = "8px";
            emailInput.style.backgroundColor = "rgba(255, 255, 255, 0.95)";
            emailInput.style.color = "#2D3748";
            emailInput.style.fontSize = "1rem";
            emailInput.style.boxSizing = "border-box";

            subscribeButton.textContent = "Subscribe";
            subscribeButton.style.width = "100%";
            subscribeButton.style.padding = "12px 24px";
            subscribeButton.style.cursor = "pointer";
            subscribeButton.style.backgroundColor = "#ED8936"; // Orange accent color
            subscribeButton.style.color = "white";
            subscribeButton.style.border = "none";
            subscribeButton.style.borderRadius = "8px";
            subscribeButton.style.fontSize = "1.05rem";
            subscribeButton.style.fontWeight = "700";
            subscribeButton.style.boxShadow = "0 4px 6px rgba(0,0,0,0.1)";
            subscribeButton.style.transition = "background-color 0.2s";
            subscribeButton.addEventListener("mouseover", () => subscribeButton.style.backgroundColor = "#DD6B20");
            subscribeButton.addEventListener("mouseout", () => subscribeButton.style.backgroundColor = "#ED8936");
    
            subscribeButton.addEventListener("click", async () => {
                const name = nameInput.value;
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
                    console.log('📧 Welcome Mat: Storing email submission -', email, name ? '(' + name + ')' : '');
                    await fetch("http://localhost:5008/api/visitors/email-submission", {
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
                    console.log("✅ Welcome Mat: Content unlocked for:", email);
                } catch (error) {
                    console.error("❌ Welcome Mat: Error storing email submission:", error);
                }

                // Completely close the campaign (no teaser)
                completelyClosePopup();
            });
    
            const closeButton = document.createElement("button");
            closeButton.innerHTML = "×";
            closeButton.style.position = "absolute";
            closeButton.style.top = "20px";
            closeButton.style.right = "20px";
            closeButton.style.cursor = "pointer";
            closeButton.style.backgroundColor = "rgba(255, 255, 255, 0.2)";
            closeButton.style.color = "white";
            closeButton.style.border = "none";
            closeButton.style.borderRadius = "50%";
            closeButton.style.width = "40px";
            closeButton.style.height = "40px";
            closeButton.style.fontSize = "22px";
            closeButton.style.fontWeight = "bold";
            closeButton.style.display = "flex";
            closeButton.style.alignItems = "center";
            closeButton.style.justifyContent = "center";
            closeButton.style.transition = "background-color 0.2s";
            closeButton.addEventListener("mouseover", () => closeButton.style.backgroundColor = "rgba(255, 255, 255, 0.3)");
            closeButton.addEventListener("mouseout", () => closeButton.style.backgroundColor = "rgba(255, 255, 255, 0.2)");
    
            closeButton.addEventListener("click", async () => {
                // Track close event
                const payload = {
                    campaignId: '{{CAMPAIGN_ID}}',
                    buttonValue: '✕',
                    visitorId, 
                    visitId
                };
                
                await postData('increase-counter', payload);
                
                // Check if teaser is enabled
                if ({{SHOW_TEASER}}) {
                    // Store teaser state in localStorage
                    localStorage.setItem('{{CAMPAIGN_ID}}_teaser', 'true');
                    // Create teaser instead of completely closing
                    popUpShown = false; // Reset so teaser can reopen
                    createMiniButton();
                    document.body.removeChild(popup);
                } else {
                    // Completely close the popup
                    completelyClosePopup();
                document.body.removeChild(popup);
                }
            });
    
            popup.appendChild(heading);
            popup.appendChild(Content);
            popup.appendChild(closeButton);

            const formContainer = document.createElement("div");
            formContainer.style.display = "flex";
            formContainer.style.flexDirection = "column";
            formContainer.style.alignItems = "center";
            formContainer.style.width = "100%";
            formContainer.style.maxWidth = "400px";
            formContainer.style.gap = "12px";
            
            formContainer.appendChild(nameInput);
            formContainer.appendChild(emailInput);
            formContainer.appendChild(subscribeButton);
            
            popup.appendChild(formContainer);
    
            document.body.appendChild(popup);
    
            document.body.appendChild(popup);
        }

        function createMiniButton() {
            if (document.querySelector('.welcome-mat-mini-btn')) return;
            
            const isMobile = window.innerWidth < 600;
            const miniBtnContainer = document.createElement('div');
            miniBtnContainer.className = 'welcome-mat-mini-btn';
            miniBtnContainer.style.cssText = isMobile ? 
                'position: fixed; bottom: 0; left: 0; width: 100%; display: flex; justify-content: space-between; align-items: center; background-color: #6B21A8; color: #FFFFFF; box-shadow: 0 -2px 5px rgba(0,0,0,0.2); z-index: 99999998; padding: 0.75rem 1rem;' : 
                'position: fixed; bottom: 20px; left: 20px; display: flex; align-items: center; background-color: #6B21A8; color: #FFFFFF; border-radius: 0.5rem; overflow: hidden; box-shadow: 0 2px 5px rgba(0,0,0,0.2); z-index: 99999998; transition: all 0.3s ease;';

            // Check for other teasers and add count badge
            const allTeasers = document.querySelectorAll('[class*="-mini-btn"]');
            console.log('🔍 WelcomeMat: Found', allTeasers.length, 'existing teasers');
            
            if (allTeasers.length > 0) {
                console.log('🔍 WelcomeMat: Adding count badge and hover effects');
                const countBadge = document.createElement('div');
                countBadge.style.cssText = 'position: absolute; top: -8px; right: -8px; background: #FF6B6B; color: white; border-radius: 50%; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; z-index: 1;';
                countBadge.textContent = allTeasers.length + 1;
                miniBtnContainer.appendChild(countBadge);
                console.log('🔍 WelcomeMat: Added count badge with number:', allTeasers.length + 1);
                
                // Add hover effect to spread teasers
                const addHoverEffects = () => {
                    console.log('🔍 WelcomeMat: Hover ENTER - spreading teasers');
                    const teasers = document.querySelectorAll('[class*="-mini-btn"]');
                    console.log('🔍 WelcomeMat: Found', teasers.length, 'teasers to spread');
                    teasers.forEach((teaser, index) => {
                        if (isMobile) {
                            const transform = 'translateY(' + (-index * 60) + 'px)';
                            teaser.style.transform = transform;
                            console.log('🔍 WelcomeMat: Mobile teaser', index, 'transform:', transform);
                        } else {
                            const transform = 'translateX(' + (index * 20) + 'px) translateY(' + (-index * 10) + 'px)';
                            teaser.style.transform = transform;
                            console.log('🔍 WelcomeMat: Desktop teaser', index, 'transform:', transform);
                        }
                        teaser.style.zIndex = 99999999 - index;
                        console.log('🔍 WelcomeMat: Teaser', index, 'z-index:', 99999999 - index);
                    });
                };
                
                const removeHoverEffects = () => {
                    console.log('🔍 WelcomeMat: Hover LEAVE - resetting teasers');
                    const teasers = document.querySelectorAll('[class*="-mini-btn"]');
                    teasers.forEach((teaser, index) => {
                        teaser.style.transform = '';
                        teaser.style.zIndex = '99999998';
                        console.log('🔍 WelcomeMat: Reset teaser', index, 'transform and z-index');
                    });
                };
                
                // Add hover effects to this teaser
                miniBtnContainer.addEventListener('mouseenter', addHoverEffects);
                miniBtnContainer.addEventListener('mouseleave', removeHoverEffects);
                console.log('🔍 WelcomeMat: Added hover effects to new teaser');
                
                // Add hover effects to all existing teasers
                allTeasers.forEach((teaser, index) => {
                    teaser.addEventListener('mouseenter', addHoverEffects);
                    teaser.addEventListener('mouseleave', removeHoverEffects);
                    console.log('🔍 WelcomeMat: Added hover effects to existing teaser', index);
                });
            } else {
                console.log('🔍 WelcomeMat: No existing teasers found, skipping count badge and hover effects');
            }

            const miniBtn = document.createElement('button');
            miniBtn.textContent = 'Still Interested?';
            miniBtn.style.cssText = isMobile ? 
                'font-size: 1rem; font-weight: 600; padding: 0.5rem 1rem; border: none; background: transparent; color: inherit; cursor: pointer; flex: 1; text-align: left;' : 
                'font-size: 1rem; font-weight: 600; padding: 0.5rem 1rem; border: none; background: transparent; color: inherit; cursor: pointer;';
            
            const divider = document.createElement('span');
            divider.style.cssText = isMobile ? 
                'display: none;' : 
                'width: 1px; height: 20px; background-color: rgba(255,255,255,0.3);';

            const permanentCloseBtn = document.createElement('button');
            permanentCloseBtn.innerHTML = '×';
            permanentCloseBtn.style.cssText = isMobile ? 
                'font-size: 1.5rem; font-weight: bold; padding: 0 0.75rem; border: none; background: transparent; color: inherit; cursor: pointer; display: flex; align-items: center;' : 
                'font-size: 1.5rem; font-weight: bold; padding: 0 0.75rem; height: 100%; border: none; background: transparent; color: inherit; cursor: pointer; display: flex; align-items: center;';
            permanentCloseBtn.title = 'Permanently close';
            
            miniBtn.onclick = () => {
                // Clear teaser state when user clicks "Still Interested?"
                localStorage.removeItem('{{CAMPAIGN_ID}}_teaser');
                showPopup();
                miniBtnContainer.remove();
            };
            
            permanentCloseBtn.onclick = async (e) => {
                e.stopPropagation();
                
                // Track permanent close event
                const payload = {
                    campaignId: '{{CAMPAIGN_ID}}',
                    buttonValue: '✕',
                    visitorId, 
                    visitId
                };
                
                await postData('increase-counter', payload);
                // Clear teaser state when permanently closing
                localStorage.removeItem('{{CAMPAIGN_ID}}_teaser');
                completelyClosePopup();
                miniBtnContainer.remove();
            };
            
            miniBtnContainer.appendChild(miniBtn);
            if (!isMobile) {
                miniBtnContainer.appendChild(divider);
            }
            miniBtnContainer.appendChild(permanentCloseBtn);
            document.body.appendChild(miniBtnContainer);
        }

        function completelyClosePopup() {
            completelyClosed = true;
            localStorage.setItem('{{CAMPAIGN_ID}}', 'true');
            const popup = document.querySelector('[data-popup="true"]');
            if (popup) popup.remove();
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
        });`;
    }

    if (triggerData.triggerType === "scroll") {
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
        });`;
    }

    if (triggerData.triggerType === "Exit intent") {
        console.log('🔧 Welcome Mat: Using ExitIntent trigger');
        popUpData = `${popUpData}
        document.addEventListener("mouseout", function (evt) {
                if (popUpShown) return;
                if (!popUpShown && evt.toElement == null && evt.relatedTarget == null) {
                    console.log('🔧 Welcome Mat: ExitIntent trigger - calling showPopup()');
                    showPopup();
                }
            });
            })`;
    }

    if (triggerData.triggerType === "Date And Time") {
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
        });`;
    }

    if (!["Time On Page", "scroll", "Exit intent", "Date And Time"].includes(triggerData.triggerType)) {
        console.log('🔧 Welcome Mat: Using default trigger (showPopup immediately)');
        popUpData = `${popUpData}
            console.log('🔧 Welcome Mat: Default trigger - calling showPopup()');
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