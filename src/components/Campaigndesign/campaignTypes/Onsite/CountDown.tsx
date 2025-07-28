import { getFilterScript } from "../../CampaignUtils/campaignFilters";
import { commonDetails, DOMContentLoaded } from "../../CampaignUtils/campaignUtils";

const baseURL = 'https://urlptapi.technians.in';


export const Countdown = (user: any, content: any, triggerData: any, filters: any) => {
    const commonData = commonDetails(user);
    const filtersScript = getFilterScript(filters.filters)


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
        
        console.log('🔧 Countdown Timer: Script initialized');
        console.log('🔧 Countdown Timer: visitorId =', visitorId);
        console.log('🔧 Countdown Timer: visitId =', visitId);
        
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
            console.log('🚀 Countdown Timer: showPopup() called');
            if (popUpShown) {
                console.log('⚠️ Countdown Timer: Popup already shown, returning');
                return; // Prevent multiple popups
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

            const defaults = {
                targetDate: new Date("${content.timerTime}"), // Default: 2 days from now
                headerText: "Limited Time Offer",
                description: "This special offer expires soon. Don't miss out!",
                buttonText: "Claim Now",
                buttonCallback: () => { console.log("Button clicked!"); },
                apiEndpoint: null,
            };

            const settings = { ...defaults};

            const fontLink = document.createElement('link');
            fontLink.href = 'https://fonts.googleapis.com/css2?family=Poppins:wght@500;600&display=swap';
            fontLink.rel = 'stylesheet';
            document.head.appendChild(fontLink);

            // Create CSS style
            const style = document.createElement('style');
            style.textContent = \`
            .countdown-wrapper * {
            padding: 0;
            margin: 0;
            box-sizing: border-box;
            font-family: "Poppins", sans-serif;
            }
            .countdown-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.5);
            z-index: 9998;
            }
            .countdown-wrapper {
            width: 90%;
            max-width: 500px;
            background-color: #42032C;
            position: fixed;
            transform: translate(-50%, -50%);
            top: 50%;
            left: 50%;
            padding: 2.5em;
            border-radius: 1em;
            box-shadow: 0 2em 3em rgba(27, 8, 53, 0.2);
            z-index: 9999;
            text-align: center;
            }
            .countdown-close {
            position: absolute;
            top: 10px;
            right: 15px;
            color: "";
            font-size: 24px;
            cursor: pointer;
            }
            .countdown-header {
            font-size: 1.8em;
            font-weight: 600;
            color: #F1EFDC;
            margin-bottom: 0.5em;
            }
            .countdown-description {
            font-size: 1em;
            color: #E6D2AA;
            margin-bottom: 1.5em;
            line-height: 1.5;
            }
            .countdown-timer {
            display: flex;
            justify-content: center;
            gap: 1em;
            margin-bottom: 2em;
            flex-wrap: wrap;
            }
            .countdown-block {
            display: flex;
            flex-direction: column;
            align-items: center;
            }
            .countdown-digit {
            font-size: 2.5em;
            font-weight: 600;
            color: #F1EFDC;
            background-color: rgba(0, 0, 0, 0.2);
            border-radius: 0.2em;
            padding: 0.2em 0.5em;
            min-width: 1.8em;
            text-align: center;
            }
            .countdown-label {
            font-size: 0.8em;
            color: #E6D2AA;
            margin-top: 0.5em;
            }
            .countdown-button {
            padding: 0.8em 2em;
            font-size: 1.2em;
            font-weight: 600;
            color: #F1EFDC;
            background-color: #C81912;
            border: none;
            border-radius: 0.5em;
            cursor: pointer;
            transition: background-color 0.3s;
            }
            .countdown-button:hover {
            background-color: #A00F0A;
            }
            .countdown-button:disabled {
            background-color: #6e6e6e;
            cursor: not-allowed;
            }
            .countdown-message {
            margin-top: 1em;
            color: #E6D2AA;
            font-size: 0.9em;
            }
            @media screen and (max-width: 768px) {
            .countdown-wrapper {
                padding: 2em;
            }
            .countdown-header {
                font-size: 1.5em;
            }
            .countdown-digit {
                font-size: 2em;
            }
            .countdown-timer {
                gap: 0.8em;
            }
            }
            @media screen and (max-width: 480px) {
            .countdown-timer {
                gap: 0.6em;
            }
            .countdown-digit {
                font-size: 1.5em;
                padding: 0.2em 0.4em;
                min-width: 1.6em;
            }
            .countdown-label {
                font-size: 0.7em;
            }
            }
            \`;
            document.head.appendChild(style);

            // Create HTML structure
            const overlay = document.createElement('div');
            overlay.className = 'countdown-overlay';
            document.body.appendChild(overlay);

            const wrapper = document.createElement('div');
            wrapper.className = 'countdown-wrapper';

            const closeBtn = document.createElement('div');
            closeBtn.className = 'countdown-close';
            closeBtn.textContent = '×';
            closeBtn.onclick = async () => {
                // Track close event
                console.log('📊 Countdown Timer: Tracking close button click');
                const payload = {
                    campaignId: '{{CAMPAIGN_ID}}',
                    buttonValue: '✕',
                    visitorId, 
                    visitId
                };
                
                await postData('increase-counter', payload);
                console.log('✅ Countdown Timer: Close button tracked successfully');
                document.body.removeChild(overlay);
                document.body.removeChild(wrapper);
            };


            const header = document.createElement('div');
            header.className = 'countdown-header';
            header.textContent = "${content.heading}";

            const description = document.createElement('div');
            description.className = 'countdown-description';
            description.textContent = "${content.heading}";

            const timerContainer = document.createElement('div');
            timerContainer.className = 'countdown-timer';

            // Create timer blocks (days, hours, minutes, seconds)
            const daysBlock = createTimerBlock('days');
            const hoursBlock = createTimerBlock('hours');
            const minutesBlock = createTimerBlock('minutes');
            const secondsBlock = createTimerBlock('seconds');

            timerContainer.appendChild(daysBlock);
            timerContainer.appendChild(hoursBlock);
            timerContainer.appendChild(minutesBlock);
            timerContainer.appendChild(secondsBlock);

            const button = document.createElement('button');
            button.className = 'countdown-button';
            button.textContent = settings.buttonText;


            const messageDiv = document.createElement('div');
            messageDiv.className = 'countdown-message';

            wrapper.appendChild(closeBtn);
            wrapper.appendChild(header);
            wrapper.appendChild(description);
            wrapper.appendChild(timerContainer);
            wrapper.appendChild(button);
            wrapper.appendChild(messageDiv);
            document.body.appendChild(wrapper);


            let countdownInterval;

            function createTimerBlock(type) {
                const block = document.createElement('div');
                block.className = 'countdown-block';

                const digit = document.createElement('div');
                digit.className = 'countdown-digit';
                digit.id = "countdown-" + type;

                const label = document.createElement('div');
                label.className = 'countdown-label';
                label.textContent = type.charAt(0).toUpperCase() + type.slice(1);

                block.appendChild(digit);
                block.appendChild(label);

                return block;
            }


            function getTimeRemaining() {
                const now = new Date();
                const totalSeconds = Math.max(0, Math.floor((settings.targetDate - now) / 1000));
                
                const days = Math.floor(totalSeconds / (24 * 3600));
                const hours = Math.floor((totalSeconds % (24 * 3600)) / 3600);
                const minutes = Math.floor((totalSeconds % 3600) / 60);
                const seconds = totalSeconds % 60;
                
                return {
                    total: totalSeconds,
                    days,
                    hours,
                    minutes,
                    seconds
                };
            }

            function updateTimerDisplay() {
                const timeLeft = getTimeRemaining();
                
                document.getElementById('countdown-days').textContent = timeLeft.days.toString().padStart(2, '0');
                document.getElementById('countdown-hours').textContent = timeLeft.hours.toString().padStart(2, '0');
                document.getElementById('countdown-minutes').textContent = timeLeft.minutes.toString().padStart(2, '0');
                document.getElementById('countdown-seconds').textContent = timeLeft.seconds.toString().padStart(2, '0');
                
                return timeLeft.total;
            }

            function startCountdown() {
            // Initial update
            let timeRemaining = updateTimerDisplay();
            
            if (timeRemaining <= 0) {
                messageDiv.textContent = "Offer expired!";
                button.disabled = true;
                return;
            }

            countdownInterval = setInterval(() => {
                    timeRemaining = updateTimerDisplay();

                    if (timeRemaining <= 0) {
                        clearInterval(countdownInterval);
                        messageDiv.textContent = "Offer expired!";
                        button.disabled = true;
                    }
                }, 1000);
            }
            button.addEventListener('click', async () => {
                // Track button click
                console.log('📊 Countdown Timer: Tracking main button click -', button.textContent);
                const payload = {
                    campaignId: '{{CAMPAIGN_ID}}',
                    buttonValue: button.textContent,
                    visitorId, 
                    visitId
                };
                
                await postData('increase-counter', payload);
                console.log('✅ Countdown Timer: Main button tracked successfully');
                
                if (typeof settings.buttonCallback === 'function') {
                    settings.buttonCallback();
                }

                if (settings.apiEndpoint) {
                    // Disable button during API call
                    button.disabled = true;
                    button.textContent = 'Processing...';
                    messageDiv.textContent = 'Please wait...';

                    // Make API call
                    fetch(settings.apiEndpoint, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            timeRemaining: getTimeRemaining().total,
                            timestamp: new Date().toISOString()
                        })
                    })
                        .then(response => {
                            if (!response.ok) {
                                throw new Error('Network response was not ok');
                            }
                            return response.json();
                        })
                        .then(data => {
                            messageDiv.textContent = 'Success!';
                            button.textContent = 'Claimed';
                        })
                        .catch(error => {
                            messageDiv.textContent = 'Error. Please try again.';
                            button.disabled = false;
                            button.textContent = settings.buttonText;
                        });
                }
            });
            startCountdown();

            return {
                reset: (newTargetDate) => {
                    clearInterval(countdownInterval);
                    if (newTargetDate) {
                        settings.targetDate = newTargetDate;
                    }
                    button.disabled = false;
                    button.textContent = settings.buttonText;
                    messageDiv.textContent = '';
                    startCountdown();
                },
                pause: () => {
                    clearInterval(countdownInterval);
                },
                resume: () => {
                    clearInterval(countdownInterval);
                    startCountdown();
                },
                getTimeRemaining: getTimeRemaining,
                close: () => {
                    clearInterval(countdownInterval);
                    document.body.removeChild(overlay);
                    document.body.removeChild(wrapper);
                },
                updateTargetDate: (newTargetDate) => {
                    settings.targetDate = newTargetDate;
                    updateTimerDisplay();
                }
            };        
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
        });
        `;
    } else if (triggerData.triggerType === "scroll") {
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
        });
        `;
    } else if (triggerData.triggerType === "Exit intent") {
        console.log('🔧 Countdown Timer: Using ExitIntent trigger');
        popUpData = `${popUpData}
        document.addEventListener("mouseout", function (evt) {
            if (popUpShown) return;
            if (!popUpShown && evt.toElement == null && evt.relatedTarget == null) {
                console.log('🔧 Countdown Timer: ExitIntent trigger - calling showPopup()');
                showPopup();
            }
        });
        });
        `;
    } else if (triggerData.triggerType === "Date And Time") {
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
        });
        `;
    } else {
        console.log('🔧 Countdown Timer: Using default trigger (showPopup immediately)');
        popUpData = `${popUpData}
            console.log('🔧 Countdown Timer: Default trigger - calling showPopup()');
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