import { getFilterScript } from "../../CampaignUtils/campaignFilters";
import { commonDetails, DOMContentLoaded, postVisitorData } from "../../CampaignUtils/campaignUtils";

const baseURL = 'https://urlptapi.technians.in';

export const CountDown = (user: any, content: any, triggerData: any, filters: any) => {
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
        
        console.log('🔧 Countdown Timer: Script initialized');
        console.log('🔧 Countdown Timer: visitorId =', visitorId);
        console.log('🔧 Countdown Timer: visitId =', visitId);
        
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
            console.log('🚀 Countdown Timer: showPopup() called');
            if (popUpShown || completelyClosed) {
                console.log('⚠️ Countdown Timer: Popup already shown or completely closed, returning');
                return; // Prevent multiple popups
            }
            
            // Check if campaign is in teaser state
            if (localStorage.getItem('{{CAMPAIGN_ID}}_teaser') === 'true') {
                console.log('⚠️ Countdown Timer: Campaign in teaser state, showing teaser');
                createMiniButton();
                return;
            }
            
            console.log('✅ Countdown Timer: Setting popUpShown = true');
            popUpShown = true; // Mark as shown
            
            // Track popup appearance only once per session
            if (!sessionShown) {
                console.log('📊 Countdown Timer: Tracking appearance');
                postData('increase-appear', {
                    campaignId: '{{CAMPAIGN_ID}}',
                    visitorId, 
                    visitId
                });
                sessionShown = true;
                console.log('✅ Countdown Timer: Appearance tracked successfully');
            }

            let popup = document.createElement("div");
            popup.setAttribute("data-popup", "true");
            const heading = document.createElement("h2");
            const Content = document.createElement("p");
            const countdownContainer = document.createElement("div");
            const claimButton = document.createElement("button");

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

            // Create countdown timer
            countdownContainer.style.display = "flex";
            countdownContainer.style.justifyContent = "center";
            countdownContainer.style.gap = "10px";
            countdownContainer.style.margin = "20px 0";

            const timeUnits = ['days', 'hours', 'minutes', 'seconds'];
            const timeLabels = ['Days', 'Hours', 'Minutes', 'Seconds'];

            // Calculate initial timeLeft based on updatedAt and timerTime
            const updatedAt = new Date('${content.updatedAt || new Date()}').getTime();
            const timerTimeInSeconds = ${content.timerTime || 24} * 3600; // Convert hours to seconds
            const endTime = updatedAt + timerTimeInSeconds * 1000; // End time in milliseconds
            let timeLeft = Math.floor((endTime - Date.now()) / 1000); // Remaining seconds
            if (isNaN(timeLeft) || timeLeft < 0) timeLeft = 0; // Handle invalid or expired timer

            const timerElements = timeUnits.map((unit, index) => {
                const box = document.createElement('div');
                box.style.backgroundColor = '#f0f0f0';
                box.style.borderRadius = '5px';
                box.style.padding = '10px';
                box.style.minWidth = '60px';

                const value = document.createElement('div');
                value.style.fontSize = '1.5rem';
                value.style.fontWeight = 'bold';
                value.style.color = '#333';

                const label = document.createElement('div');
                label.style.fontSize = '0.75rem';
                label.style.color = '#666';
                label.textContent = timeLabels[index];

                box.appendChild(value);
                box.appendChild(label);
                countdownContainer.appendChild(box);

                return { box, value };
            });

            // Update countdown every second
            const updateCountdown = () => {
                timeLeft = Math.floor((endTime - Date.now()) / 1000);
                if (timeLeft < 0) timeLeft = 0;

                const days = Math.floor(timeLeft / (3600 * 24));
                const hours = Math.floor((timeLeft % (3600 * 24)) / 3600);
                const minutes = Math.floor((timeLeft % 3600) / 60);
                const seconds = timeLeft % 60;

                timerElements[0].value.textContent = days.toString().padStart(2, '0');
                timerElements[1].value.textContent = hours.toString().padStart(2, '0');
                timerElements[2].value.textContent = minutes.toString().padStart(2, '0');
                timerElements[3].value.textContent = seconds.toString().padStart(2, '0');

                if (timeLeft <= 0) {
                    clearInterval(countdownInterval);
                }
            };

            updateCountdown();
            const countdownInterval = setInterval(updateCountdown, 1000);

            claimButton.textContent = "Claim Now!";
            claimButton.style.padding = "12px 24px";
            claimButton.style.cursor = "pointer";
            claimButton.style.backgroundColor = "#007bff";
            claimButton.style.color = "#fff";
            claimButton.style.border = "none";
            claimButton.style.borderRadius = "5px";
            claimButton.style.fontSize = "16px";
            claimButton.style.width = "80%";
            claimButton.style.marginTop = "20px";

            claimButton.addEventListener("click", async () => {
                console.log('📊 Countdown Timer: Tracking claim button click');
                // Track button click
                const trackingPayload = {
                    campaignId: '{{CAMPAIGN_ID}}',
                    buttonValue: claimButton.textContent,
                    visitorId, 
                    visitId
                };
                
                await postData('increase-counter', trackingPayload);
                console.log('✅ Countdown Timer: Claim button tracked successfully');

                // Completely close the campaign (no teaser)
                clearInterval(countdownInterval);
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
                    clearInterval(countdownInterval);
                    popUpShown = false; // Reset so teaser can reopen
                    createMiniButton();
                    document.body.removeChild(popup);
                } else {
                    // Completely close the popup
                    clearInterval(countdownInterval);
                    completelyClosePopup();
                    document.body.removeChild(popup);
                }
            });

            popup.appendChild(heading);
            popup.appendChild(Content);
            popup.appendChild(closeButton);
            popup.appendChild(countdownContainer);
            popup.appendChild(claimButton);

            document.body.appendChild(popup);
        }

        function createMiniButton() {
            if (document.querySelector('.countdown-mini-btn')) return;
            
            const isMobile = window.innerWidth < 600;
            const miniBtnContainer = document.createElement('div');
            miniBtnContainer.className = 'countdown-mini-btn';
            miniBtnContainer.style.cssText = isMobile ? 
                'position: fixed; bottom: 0; left: 0; width: 100%; display: flex; justify-content: space-between; align-items: center; background-color: #6B21A8; color: #FFFFFF; box-shadow: 0 -2px 5px rgba(0,0,0,0.2); z-index: 99999998; padding: 0.75rem 1rem;' : 
                'position: fixed; bottom: 20px; left: 20px; display: flex; align-items: center; background-color: #6B21A8; color: #FFFFFF; border-radius: 0.5rem; overflow: hidden; box-shadow: 0 2px 5px rgba(0,0,0,0.2); z-index: 99999998; transition: all 0.3s ease;';

            // Check for other teasers and add count badge
            const allTeasers = document.querySelectorAll('[class*="-mini-btn"]');
            console.log('🔍 CountDown: Found', allTeasers.length, 'existing teasers');
            
            if (allTeasers.length > 0) {
                console.log('🔍 CountDown: Adding count badge and hover effects');
                const countBadge = document.createElement('div');
                countBadge.style.cssText = 'position: absolute; top: -8px; right: -8px; background: #FF6B6B; color: white; border-radius: 50%; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; z-index: 1;';
                countBadge.textContent = allTeasers.length + 1;
                miniBtnContainer.appendChild(countBadge);
                console.log('🔍 CountDown: Added count badge with number:', allTeasers.length + 1);
                
                // Add hover effect to spread teasers
                const addHoverEffects = () => {
                    console.log('🔍 CountDown: Hover ENTER - spreading teasers');
                    const teasers = document.querySelectorAll('[class*="-mini-btn"]');
                    console.log('🔍 CountDown: Found', teasers.length, 'teasers to spread');
                    teasers.forEach((teaser, index) => {
                        if (isMobile) {
                            const transform = 'translateY(' + (-index * 60) + 'px)';
                            teaser.style.transform = transform;
                            console.log('🔍 CountDown: Mobile teaser', index, 'transform:', transform);
                        } else {
                            const transform = 'translateX(' + (index * 20) + 'px) translateY(' + (-index * 10) + 'px)';
                            teaser.style.transform = transform;
                            console.log('🔍 CountDown: Desktop teaser', index, 'transform:', transform);
                        }
                        teaser.style.zIndex = 99999999 - index;
                        console.log('🔍 CountDown: Teaser', index, 'z-index:', 99999999 - index);
                    });
                };
                
                const removeHoverEffects = () => {
                    console.log('🔍 CountDown: Hover LEAVE - resetting teasers');
                    const teasers = document.querySelectorAll('[class*="-mini-btn"]');
                    teasers.forEach((teaser, index) => {
                        teaser.style.transform = '';
                        teaser.style.zIndex = '99999998';
                        console.log('🔍 CountDown: Reset teaser', index, 'transform and z-index');
                    });
                };
                
                // Add hover effects to this teaser
                miniBtnContainer.addEventListener('mouseenter', addHoverEffects);
                miniBtnContainer.addEventListener('mouseleave', removeHoverEffects);
                console.log('🔍 CountDown: Added hover effects to new teaser');
                
                // Add hover effects to all existing teasers
                allTeasers.forEach((teaser, index) => {
                    teaser.addEventListener('mouseenter', addHoverEffects);
                    teaser.addEventListener('mouseleave', removeHoverEffects);
                    console.log('🔍 CountDown: Added hover effects to existing teaser', index);
                });
            } else {
                console.log('🔍 CountDown: No existing teasers found, skipping count badge and hover effects');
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

    console.log('🔧 Countdown Timer: Trigger type =', triggerData.triggerType);
    
    if (triggerData.triggerType === "Time On Page") {
        console.log('🔧 Countdown Timer: Using TimeOnPage trigger');
        popUpData = `${popUpData}
        setTimeout(() => {
            console.log('🔧 Countdown Timer: TimeOnPage trigger - calling showPopup()');
            showPopup();
        }, Number("${triggerData.timeOnPage}") * 1000);
        });`;
    }

    if (triggerData.triggerType === "scroll") {
        console.log('🔧 Countdown Timer: Using Scroll trigger');
        popUpData = `${popUpData}
        window.addEventListener("scroll", () => {
            if (popUpShown) return;
            const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrollPercentage = (window.scrollY / scrollableHeight) * 100;

            if (!popUpShown && scrollPercentage >= ${triggerData.scrollPercentage}) {
                console.log('🔧 Countdown Timer: Scroll trigger - calling showPopup()');
                showPopup();
            }
        });
        });`;
    }

    if (triggerData.triggerType === "Exit intent") {
        console.log('🔧 Countdown Timer: Using ExitIntent trigger');
        popUpData = `${popUpData}
        document.addEventListener("mouseout", function (evt) {
                if (popUpShown) return;
                if (!popUpShown && evt.toElement == null && evt.relatedTarget == null) {
                    console.log('🔧 Countdown Timer: ExitIntent trigger - calling showPopup()');
                    showPopup();
                }
            });
            })`;
    }

    if (triggerData.triggerType === "Date And Time") {
        console.log('🔧 Countdown Timer: Using DateAndTime trigger');
        popUpData = `${popUpData}
        function checkTimeForPopup() {
            const startTime = new Date("${triggerData.startDate}").getTime();
            const endTime = new Date("${triggerData.endDate}").getTime();
    
            function showOrHidePopup() {
                const currentTime = new Date().getTime();
                
                if (currentTime >= startTime && currentTime <= endTime) {
                    if (!popUpShown) {
                        console.log('🔧 Countdown Timer: DateAndTime trigger - calling showPopup()');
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
        console.log('🔧 Countdown Timer: Using default trigger (showPopup immediately)');
        popUpData = `${popUpData}
            console.log('🔧 Countdown Timer: Default trigger - calling showPopup()');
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