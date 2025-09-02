import { getFilterScript } from "../../CampaignUtils/campaignFilters";
import { commonDetails, DOMContentLoaded, postVisitorData } from "../../CampaignUtils/campaignUtils";

const baseURL = 'https://urlptapi.technians.in';

export const ContentUnlock = (user: any, content: any, triggerData: any, filters: any) => {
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
            if (popUpShown || completelyClosed) {
                console.log('⚠️ Content Unlock: Popup already shown or completely closed, returning');
                return; // Prevent multiple popups
            }
            
            // Check if campaign is in teaser state
            if (localStorage.getItem('{{CAMPAIGN_ID}}_teaser') === 'true') {
                console.log('⚠️ Content Unlock: Campaign in teaser state, showing teaser');
                createMiniButton();
                return;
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

            // Create background lock
            const backgroundLock = document.createElement("div");
            backgroundLock.style.position = "fixed";
            backgroundLock.style.top = "0";
            backgroundLock.style.left = "0";
            backgroundLock.style.width = "100%";
            backgroundLock.style.height = "100%";
            backgroundLock.style.backgroundColor = "rgba(0, 0, 0, 0.5)";
            backgroundLock.style.zIndex = "9998";

            let popup = document.createElement("div");
            popup.setAttribute("data-popup", "true");
            const heading = document.createElement("h2");
            const Content = document.createElement("p");
            const nameInput = document.createElement("input");
            const emailInput = document.createElement("input");
            const subscribeButton = document.createElement("button");
    
            popup.style.position = "fixed";
            popup.style.overflow = "auto";
            popup.style.top = "50%";
            popup.style.left = "50%";
            popup.style.transform = "translate(-50%, -50%)";
            popup.style.zIndex = "9999";
            popup.style.width = "400px";
            popup.style.height = "auto";
            popup.style.border = "1px solid gray";
            popup.style.backgroundSize = "400px 645px";
            popup.style.backgroundColor = "#fff";
            popup.style.textAlign = "center";
            popup.style.padding = "20px";
            popup.style.borderRadius = "10px";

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
    
            subscribeButton.textContent = "Unlock Now!";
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

                console.log('📊 Content Unlock: Tracking unlock button click');
                // Track button click
                const trackingPayload = {
                    campaignId: '{{CAMPAIGN_ID}}',
                    buttonValue: subscribeButton.textContent,
                    visitorId, 
                    visitId
                };
                
                await postData('increase-counter', trackingPayload);
                console.log('✅ Content Unlock: Unlock button tracked successfully');

                // Store email in visitor data
                try {
                    console.log('📧 Content Unlock: Storing email submission -', email, name ? '(' + name + ')' : '');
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
                    console.log("✅ Content Unlock: Content unlocked for:", email);
                } catch (error) {
                    console.error("❌ Content Unlock: Error storing email submission:", error);
                }

                // Completely close the campaign (no teaser)
                completelyClosePopup();
            });

            const closeButton = document.createElement("button");
            closeButton.innerHTML = "X";
            closeButton.style.position = "absolute";
            closeButton.style.top = "10px";
            closeButton.style.right = "10px";
            closeButton.style.cursor = "pointer";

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
                document.body.removeChild(backgroundLock);
                } else {
                    // Completely close the popup
                    completelyClosePopup();
                }
            });
    
            popup.appendChild(heading);
            popup.appendChild(Content);
            popup.appendChild(closeButton);
            popup.appendChild(nameInput);
            popup.appendChild(emailInput);
            popup.appendChild(document.createElement("br"));
            popup.appendChild(subscribeButton);

            document.body.appendChild(backgroundLock);
            document.body.appendChild(popup);
        }

        function createMiniButton() {
            if (document.querySelector('.content-unlock-mini-btn')) return;
            
            const isMobile = window.innerWidth < 600;
            const miniBtnContainer = document.createElement('div');
            miniBtnContainer.className = 'content-unlock-mini-btn';
            miniBtnContainer.style.cssText = isMobile ? 
                'position: fixed; bottom: 0; left: 0; width: 100%; display: flex; justify-content: space-between; align-items: center; background-color: #6B21A8; color: #FFFFFF; box-shadow: 0 -2px 5px rgba(0,0,0,0.2); z-index: 99999998; padding: 0.75rem 1rem;' : 
                'position: fixed; bottom: 20px; left: 20px; display: flex; align-items: center; background-color: #6B21A8; color: #FFFFFF; border-radius: 0.5rem; overflow: hidden; box-shadow: 0 2px 5px rgba(0,0,0,0.2); z-index: 99999998; transition: all 0.3s ease;';

            // Check for other teasers and add count badge
            const allTeasers = document.querySelectorAll('[class*="-mini-btn"]');
            console.log('🔍 ContentUnlock: Found', allTeasers.length, 'existing teasers');
            
            if (allTeasers.length > 0) {
                console.log('🔍 ContentUnlock: Adding count badge and hover effects');
                const countBadge = document.createElement('div');
                countBadge.style.cssText = 'position: absolute; top: -8px; right: -8px; background: #FF6B6B; color: white; border-radius: 50%; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; z-index: 1;';
                countBadge.textContent = allTeasers.length + 1;
                miniBtnContainer.appendChild(countBadge);
                console.log('🔍 ContentUnlock: Added count badge with number:', allTeasers.length + 1);
                
                // Add hover effect to spread teasers
                const addHoverEffects = () => {
                    console.log('🔍 ContentUnlock: Hover ENTER - spreading teasers');
                    const teasers = document.querySelectorAll('[class*="-mini-btn"]');
                    console.log('🔍 ContentUnlock: Found', teasers.length, 'teasers to spread');
                    teasers.forEach((teaser, index) => {
                        if (isMobile) {
                            const transform = 'translateY(' + (-index * 60) + 'px)';
                            teaser.style.transform = transform;
                            console.log('🔍 ContentUnlock: Mobile teaser', index, 'transform:', transform);
                        } else {
                            const transform = 'translateX(' + (index * 20) + 'px) translateY(' + (-index * 10) + 'px)';
                            teaser.style.transform = transform;
                            console.log('🔍 ContentUnlock: Desktop teaser', index, 'transform:', transform);
                        }
                        teaser.style.zIndex = 99999999 - index;
                        console.log('🔍 ContentUnlock: Teaser', index, 'z-index:', 99999999 - index);
                    });
                };
                
                const removeHoverEffects = () => {
                    console.log('🔍 ContentUnlock: Hover LEAVE - resetting teasers');
                    const teasers = document.querySelectorAll('[class*="-mini-btn"]');
                    teasers.forEach((teaser, index) => {
                        teaser.style.transform = '';
                        teaser.style.zIndex = '99999998';
                        console.log('🔍 ContentUnlock: Reset teaser', index, 'transform and z-index');
                    });
                };
                
                // Add hover effects to this teaser
                miniBtnContainer.addEventListener('mouseenter', addHoverEffects);
                miniBtnContainer.addEventListener('mouseleave', removeHoverEffects);
                console.log('🔍 ContentUnlock: Added hover effects to new teaser');
                
                // Add hover effects to all existing teasers
                allTeasers.forEach((teaser, index) => {
                    teaser.addEventListener('mouseenter', addHoverEffects);
                    teaser.addEventListener('mouseleave', removeHoverEffects);
                    console.log('🔍 ContentUnlock: Added hover effects to existing teaser', index);
                });
            } else {
                console.log('🔍 ContentUnlock: No existing teasers found, skipping count badge and hover effects');
            }

            const miniBtn = document.createElement('button');
            miniBtn.textContent = 'Show Offer';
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
                // Clear teaser state when user clicks "Show Offer"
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
            const backgroundLock = document.querySelector('.background-lock');
            if (backgroundLock) backgroundLock.remove();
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
        });`;
    }

    if (triggerData.triggerType === "scroll") {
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
        });`;
    }

    if (triggerData.triggerType === "Exit intent") {
        console.log('🔧 Content Unlock: Using ExitIntent trigger');
        popUpData = `${popUpData}
        document.addEventListener("mouseout", function (evt) {
                if (popUpShown) return;
                if (!popUpShown && evt.toElement == null && evt.relatedTarget == null) {
                    console.log('🔧 Content Unlock: ExitIntent trigger - calling showPopup()');
                    showPopup();
                }
            });
            })`;
    }

    if (triggerData.triggerType === "Date And Time") {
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
        });`;
    }

    if (!["Time On Page", "scroll", "Exit intent", "Date And Time"].includes(triggerData.triggerType)) {
        console.log('🔧 Content Unlock: Using default trigger (showPopup immediately)');
        popUpData = `${popUpData}
            console.log('🔧 Content Unlock: Default trigger - calling showPopup()');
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