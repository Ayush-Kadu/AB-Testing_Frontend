import { useImperativeHandle, forwardRef, useState, useEffect } from 'react';
import EditorPanel from '../../EditorPanel';
import { getTrigger } from '../../../CampaignUtils/triggers';

type CountdownTimerProps = {
    currentTemplate: any; // Replace `any` with the proper type
};

const CountdownTimer = forwardRef<any, CountdownTimerProps>(({ currentTemplate }, timerRef) => {
    const [selectedElement, setSelectedElement] = useState<any>(null);
    const [content, setContent] = useState<any>({
        heading: "Limited Time Offer",
        subheading: "This special offer expires soon. Don’t miss out!",
        buttonText: "Claim Now"
    });

    const [styles, setStyles] = useState<any>({
        heading: {
            color: "#FFFFFF",
            fontSize: "text-3xl",
            fontFamily: "font-bold"
        },
        subheading: {
            color: "#FFFFFF",
            fontSize: "text-lg",
            fontFamily: "font-normal"
        },
        buttonText: {
            color: "#FFFFFF",
            fontSize: "text-lg",
            fontFamily: "font-semibold"
        }
    });

    // Calculate initial seconds based on updatedAt and timerTime
    const getInitialSeconds = () => {
        if (!currentTemplate?.updatedAt || !currentTemplate?.timerTime) {
            return 600; // Fallback to 600 seconds (10 minutes) if invalid
        }

        const updatedAt = new Date(currentTemplate.updatedAt).getTime();
        const timerTimeInSeconds = currentTemplate.timerTime * 3600; // Convert hours to seconds
        const endTime = updatedAt + timerTimeInSeconds * 1000; // End time in milliseconds
        const currentTime = Date.now();
        const secondsLeft = Math.floor((endTime - currentTime) / 1000); // Remaining seconds

        return secondsLeft > 0 ? secondsLeft : 0; // Return 0 if timer has expired
    };

    const [timeLeft, setTimeLeft] = useState<number>(getInitialSeconds());

    const fontSizeOptions: any = [
        { label: "Extra Small", value: "text-xs" },
        { label: "Small", value: "text-sm" },
        { label: "Base", value: "text-base" },
        { label: "Large", value: "text-lg" },
        { label: "Extra Large", value: "text-xl" },
        { label: "2XL", value: "text-2xl" },
        { label: "3XL", value: "text-3xl" },
        { label: "4XL", value: "text-4xl" }
    ];

    const fontFamilyOptions: any = [
        { label: "Normal", value: "font-normal" },
        { label: "Medium", value: "font-medium" },
        { label: "Semi Bold", value: "font-semibold" },
        { label: "Bold", value: "font-bold" },
        { label: "Extra Bold", value: "font-extrabold" }
    ];

    // Update content, styles, and timeLeft when currentTemplate changes
    useEffect(() => {
        if (currentTemplate?.hasContent) {
            if (currentTemplate.content) {
                console.log('currentTemplate: ', currentTemplate);
                setContent(currentTemplate.content);
            }
            if (currentTemplate.styles) {
                setStyles(currentTemplate.styles);
            }
        }
        // Update timeLeft based on updatedAt and timerTime
        setTimeLeft(getInitialSeconds());
    }, [currentTemplate]);

    // Timer countdown logic
    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    // Format time as DD:HH:MM:SS
    const formatTime = (seconds: number) => {
        const days = Math.floor(seconds / (3600 * 24));
        const hours = Math.floor((seconds % (3600 * 24)) / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        return {
            days: days.toString().padStart(2, '0'),
            hours: hours.toString().padStart(2, '0'),
            minutes: minutes.toString().padStart(2, '0'),
            seconds: secs.toString().padStart(2, '0')
        };
    };

    const { days, hours, minutes, seconds } = formatTime(timeLeft);

    useImperativeHandle(timerRef, () => ({
        getData: () => ({ content, styles, popUpContent: getScript() })
    }));

    const handleSelect = (element: any) => (e: React.MouseEvent) => {
        e.stopPropagation();
        setSelectedElement(element);
    };

    const handleContentChange = (element: any, value: any) => {
        setContent((prev: any) => ({
            ...prev,
            [element]: value
        }));
    };

    const handleStyleChange = (element: any, styleType: any, value: any) => {
        setStyles((prev: any) => ({
            ...prev,
            [element]: {
                ...prev[element],
                [styleType]: value
            }
        }));
    };

    const getScript = () => {
        const trigger = getTrigger(currentTemplate);

        const scriptData = `
        (function () {
            var popUpShown = false;
            var sessionShown = false;
            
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
            
            console.log('🔧 Countdown Timer (Template Builder): Script initialized');
            console.log('🔧 Countdown Timer (Template Builder): visitorId =', visitorId);
            console.log('🔧 Countdown Timer (Template Builder): visitId =', visitId);
            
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
            
            function main() {
                console.log('🚀 Countdown Timer (Template Builder): main() called');
                
                // Check if popup was permanently closed
                if (localStorage.getItem('{{CAMPAIGN_ID}}') === 'true') {
                    console.log('⚠️ Countdown Timer (Template Builder): Popup permanently closed, returning');
                    return;
                }
                
                // Check if campaign is in teaser state
                if (localStorage.getItem('{{CAMPAIGN_ID}}_teaser') === 'true') {
                    console.log('⚠️ Countdown Timer (Template Builder): Campaign in teaser state, showing teaser');
                    createMiniButton();
                    return;
                }
                
                if (popUpShown) {
                    console.log('⚠️ Countdown Timer (Template Builder): Popup already shown, returning');
                    return;
                }
                console.log('✅ Countdown Timer (Template Builder): Setting popUpShown = true');
                popUpShown = true;
                
                // Track popup appearance only once per session
                if (!sessionShown) {
                    console.log('📊 Countdown Timer (Template Builder): Tracking appearance');
                    postData('increase-appear', {
                        campaignId: '{{CAMPAIGN_ID}}',
                        visitorId, 
                        visitId
                    });
                    sessionShown = true;
                    console.log('✅ Countdown Timer (Template Builder): Appearance tracked successfully');
                }
                
                document.body.style.overflow = 'hidden';
                const overlay = document.createElement('div');
                overlay.setAttribute('data-countdown-timer', 'true');
                overlay.style.position = 'fixed';
                overlay.style.top = '0';
                overlay.style.left = '0';
                overlay.style.width = '100vw';
                overlay.style.height = '100vh';
                overlay.style.background = 'rgba(0, 0, 0, 0.5)';
                overlay.style.display = 'flex';
                overlay.style.alignItems = 'center';
                overlay.style.justifyContent = 'center';
                overlay.style.zIndex = '99999999';

                // Create content container
                const container = document.createElement('div');
                container.style.backgroundColor = '#2A1A36';
                container.style.borderRadius = '1rem';
                container.style.padding = '2rem';
                container.style.width = '90%';
                container.style.maxWidth = '400px';
                container.style.textAlign = 'center';
                container.style.position = 'absolute';
                container.style.top = '50%';
                container.style.left = '50%';
                container.style.transform = 'translate(-50%, -50%)';

                // Close Button
                const closeBtn = document.createElement('div');
                closeBtn.innerHTML = '×';
                closeBtn.style.position = 'absolute';
                closeBtn.style.top = '1rem';
                closeBtn.style.right = '1rem';
                closeBtn.style.fontSize = '1.5rem';
                closeBtn.style.cursor = 'pointer';
                closeBtn.style.color = '#FFFFFF';

                // Add click tracking to close button
                closeBtn.addEventListener('click', async () => {
                    console.log('📊 Countdown Timer (Template Builder): Tracking close button click');
                    const trackingPayload = {
                        campaignId: '{{CAMPAIGN_ID}}',
                        buttonValue: '✕',
                        visitorId, 
                        visitId
                    };
                    
                    await postData('increase-counter', trackingPayload);
                    console.log('✅ Countdown Timer (Template Builder): Close button tracked successfully');
                    
                    // Check if teaser is enabled
                    if ({{SHOW_TEASER}}) {
                        // Store teaser state in localStorage
                        localStorage.setItem('{{CAMPAIGN_ID}}_teaser', 'true');
                        // Create teaser instead of completely closing
                        popUpShown = false; // Reset so teaser can reopen
                        createMiniButton();
                    document.body.style.overflow = '';
                    overlay.remove();
                    } else {
                        // Completely close the popup
                        completelyClosePopup();
                    }
                });

                // Headline text
                const headline = document.createElement('div');
                headline.style.whiteSpace = 'pre-wrap';
                headline.style.fontSize = '1.875rem';
                headline.style.fontWeight = 'bold';
                headline.style.marginBottom = '1rem';
                headline.style.color = '${styles.heading.color}';
                headline.innerHTML = '${content.heading}';

                // Subtext
                const subtext = document.createElement('div');
                subtext.style.fontSize = '1rem';
                subtext.style.fontWeight = 'normal';
                subtext.style.marginBottom = '1.5rem';
                subtext.style.color = '${styles.subheading.color}';
                subtext.textContent = '${content.subheading}';

                // Timer Container
                const timerContainer = document.createElement('div');
                timerContainer.style.display = 'flex';
                timerContainer.style.justifyContent = 'center';
                timerContainer.style.gap = '0.5rem';
                timerContainer.style.marginBottom = '2rem';

                // Timer Boxes
                const timeUnits = ['days', 'hours', 'minutes', 'seconds'];
                const timeLabels = ['Days', 'Hours', 'Minutes', 'Seconds'];

                // Calculate initial timeLeft based on updatedAt and timerTime
                const updatedAt = new Date('${currentTemplate.updatedAt}').getTime();
                const timerTimeInSeconds = ${currentTemplate.timerTime} * 3600; // Convert hours to seconds
                const endTime = updatedAt + timerTimeInSeconds * 1000; // End time in milliseconds
                let timeLeft = Math.floor((endTime - Date.now()) / 1000); // Remaining seconds
                if (isNaN(timeLeft) || timeLeft < 0) timeLeft = 0; // Handle invalid or expired timer

                const timerElements = timeUnits.map((unit, index) => {
                    const box = document.createElement('div');
                    box.style.backgroundColor = '#1F1327';
                    box.style.borderRadius = '0.5rem';
                    box.style.padding = '0.5rem';
                    box.style.minWidth = '60px';

                    const value = document.createElement('div');
                    value.style.fontSize = '1.5rem';
                    value.style.fontWeight = 'bold';
                    value.style.color = '#FFFFFF';

                    const label = document.createElement('div');
                    label.style.fontSize = '0.75rem';
                    label.style.color = '#FFFFFF';
                    label.textContent = timeLabels[index];

                    box.appendChild(value);
                    box.appendChild(label);
                    return { box, value };
                });

                function updateTimer() {
                    const time = formatTime(timeLeft);
                    timerElements[0].value.textContent = time.days;
                    timerElements[1].value.textContent = time.hours;
                    timerElements[2].value.textContent = time.minutes;
                    timerElements[3].value.textContent = time.seconds;
                }

                function formatTime(seconds) {
                    const days = Math.floor(seconds / (3600 * 24));
                    const hours = Math.floor((seconds % (3600 * 24)) / 3600);
                    const minutes = Math.floor((seconds % 3600) / 60);
                    const secs = seconds % 60;
                    return {
                        days: days.toString().padStart(2, '0'),
                        hours: hours.toString().padStart(2, '0'),
                        minutes: minutes.toString().padStart(2, '0'),
                        seconds: secs.toString().padStart(2, '0')
                    };
                }

                updateTimer();
                const timerInterval = setInterval(() => {
                    timeLeft = timeLeft > 0 ? timeLeft - 1 : 0;
                    updateTimer();
                    if (timeLeft === 0) clearInterval(timerInterval);
                }, 1000);

                timerElements.forEach(({ box }) => timerContainer.appendChild(box));

                // CTA Button
                const ctaBtn = document.createElement('button');
                ctaBtn.textContent = '${content.buttonText}';
                ctaBtn.style.backgroundColor = '#FF5733';
                ctaBtn.style.color = '${styles.buttonText.color}';
                ctaBtn.style.fontSize = '1.125rem';
                ctaBtn.style.fontWeight = '600';
                ctaBtn.style.padding = '0.75rem 2rem';
                ctaBtn.style.borderRadius = '0.5rem';
                ctaBtn.style.border = 'none';
                ctaBtn.style.cursor = 'pointer';
                ctaBtn.style.transition = 'background-color 0.2s';
                ctaBtn.onmouseover = () => { 
                    ctaBtn.style.backgroundColor = '#E04E2D';
                };
                ctaBtn.onmouseout = () => { 
                    ctaBtn.style.backgroundColor = '#FF5733';
                };
                // Add click tracking to CTA button
                ctaBtn.addEventListener('click', async () => {
                    console.log('📊 Countdown Timer (Template Builder): Tracking CTA button click');
                    const trackingPayload = {
                        campaignId: '{{CAMPAIGN_ID}}',
                        buttonValue: ctaBtn.textContent,
                        visitorId, 
                        visitId
                    };
                    
                    await postData('increase-counter', trackingPayload);
                    console.log('✅ Countdown Timer (Template Builder): CTA button tracked successfully');
                    
                    // Completely close the campaign (no teaser)
                    completelyClosePopup();
                });

                // Assemble countdown timer
                container.appendChild(closeBtn);
                container.appendChild(headline);
                container.appendChild(subtext);
                container.appendChild(timerContainer);
                container.appendChild(ctaBtn);
                overlay.appendChild(container);
                document.body.appendChild(overlay);
            }

            function createMiniButton() {
                if (document.querySelector('.countdown-mini-btn')) return;
                
                const isMobile = window.innerWidth < 600;
                const miniBtnContainer = document.createElement('div');
                miniBtnContainer.className = 'countdown-mini-btn';
                miniBtnContainer.style.cssText = isMobile ? 
                    'position: fixed; bottom: 0; left: 0; width: 100%; display: flex; justify-content: space-between; align-items: center; background-color: #6B21A8; color: #FFFFFF; box-shadow: 0 -2px 5px rgba(0,0,0,0.2); z-index: 99999998; padding: 0.75rem 1rem;' : 
                    'position: fixed; bottom: 20px; left: 20px; display: flex; align-items: center; background-color: #6B21A8; color: #FFFFFF; border-radius: 0.5rem; overflow: hidden; box-shadow: 0 2px 5px rgba(0,0,0,0.2); z-index: 99999998; transition: all 0.3s ease;';

                // Check for other teasers and add count badge - with better debugging and timing
                console.log('🔍 CountDownTimer: Checking for existing teasers...');
                
                // Add a small delay to ensure DOM is updated
                setTimeout(() => {
                    // Use a more specific selector to find only teaser containers
                                            const allTeasers = document.querySelectorAll('.urlpt-teaser-container, .dynamic-template-mini-btn, .content-unlock-mini-btn');
                    console.log('🔍 CountDownTimer: Found', allTeasers.length, 'existing teaser containers');
                    
                    // Log details of found elements
                    allTeasers.forEach((teaser, index) => {
                        console.log('🔍 CountDownTimer: Teaser', index, 'style:', teaser.style.cssText.substring(0, 100));
                    });
                    
                    if (allTeasers.length > 0) {
                        console.log('🔍 CountDownTimer: Adding count badge and hover effects');
                        
                        // Check if a count badge already exists
                        let existingCountBadge = document.querySelector('.teaser-count-badge');
                        if (!existingCountBadge) {
                            // Create count badge only if one doesn't exist
                            const countBadge = document.createElement('div');
                            countBadge.className = 'teaser-count-badge';
                            countBadge.style.cssText = 'position: absolute; top: -8px; right: -8px; background: #FF6B6B; color: white; border-radius: 50%; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; z-index: 99999999; box-shadow: 0 2px 4px rgba(0,0,0,0.3);';
                            countBadge.textContent = allTeasers.length + 1;
                            miniBtnContainer.appendChild(countBadge);
                            console.log('🔍 CountDownTimer: Created new count badge with number:', allTeasers.length + 1);
                        } else {
                            // Update existing count badge
                            existingCountBadge.textContent = allTeasers.length + 1;
                            console.log('🔍 CountDownTimer: Updated existing count badge to:', allTeasers.length + 1);
                        }
                        
                        // Add hover effect to spread teasers
                                                    const addHoverEffects = () => {
                                console.log('🔍 CountDownTimer: Hover ENTER - spreading teasers');
                                const teasers = document.querySelectorAll('.urlpt-teaser-container, .dynamic-template-mini-btn, .content-unlock-mini-btn');
                            console.log('🔍 CountDownTimer: Found', teasers.length, 'teasers to spread');
                            teasers.forEach((teaser, index) => {
                                if (isMobile) {
                                    const transform = 'translateY(' + (-index * 60) + 'px)';
                                    teaser.style.transform = transform;
                                    console.log('🔍 CountDownTimer: Mobile teaser', index, 'transform:', transform);
                                } else {
                                    const transform = 'translateX(' + (index * 30) + 'px) translateY(' + (-index * 15) + 'px)';
                                    teaser.style.transform = transform;
                                    console.log('🔍 CountDownTimer: Desktop teaser', index, 'transform:', transform);
                                }
                                // Ensure all teasers are visible by giving them high z-index values
                                teaser.style.zIndex = 99999999 + index;
                                console.log('🔍 CountDownTimer: Teaser', index, 'z-index:', 99999999 + index);
                            });
                        };
                        
                                                    const removeHoverEffects = () => {
                                console.log('🔍 CountDownTimer: Hover LEAVE - resetting teasers');
                                const teasers = document.querySelectorAll('.urlpt-teaser-container, .dynamic-template-mini-btn, .content-unlock-mini-btn');
                            teasers.forEach((teaser, index) => {
                                teaser.style.transform = '';
                                teaser.style.zIndex = '99999998';
                                console.log('🔍 CountDownTimer: Reset teaser', index, 'transform and z-index');
                            });
                        };
                        
                        // Add hover effects to this teaser
                        miniBtnContainer.addEventListener('mouseenter', addHoverEffects);
                        miniBtnContainer.addEventListener('mouseleave', removeHoverEffects);
                        console.log('🔍 CountDownTimer: Added hover effects to new teaser');
                        
                        // Add hover effects to all existing teasers
                        allTeasers.forEach((teaser, index) => {
                            teaser.addEventListener('mouseenter', addHoverEffects);
                            teaser.addEventListener('mouseleave', removeHoverEffects);
                            console.log('🔍 CountDownTimer: Added hover effects to existing teaser', index);
                        });
                    } else {
                        console.log('🔍 CountDownTimer: No existing teasers found, skipping count badge and hover effects');
                    }
                }, 100); // 100ms delay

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
                    main();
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
                localStorage.setItem('{{CAMPAIGN_ID}}', 'true');
                const overlay = document.querySelector('[data-countdown-timer="true"]');
                if (overlay) overlay.remove();
                document.body.style.overflow = '';
                popUpShown = false;
            }

            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', function () {
                    ${trigger}
                });
            } else {
                ${trigger}
            }
        })();
    `;
        return scriptData;
    };

    return (
        <div className="flex flex-col md:flex-row w-full min-h-screen bg-gray-100">
            {/* Preview Area */}
            <div className="w-full md:w-1/2 p-4 flex items-center justify-center bg-gray-200">
                <div className="relative bg-[#2A1A36] rounded-lg shadow-lg p-8 w-full max-w-sm text-center">
                    <div
                        className="absolute top-4 right-4 text-white text-2xl cursor-pointer"
                        style={{ pointerEvents: 'auto', position: 'relative', zIndex: 10 }}
                    >
                        ×
                    </div>

                    <div
                        className={`w-full ${styles.heading.fontSize} ${styles.heading.fontFamily} mb-4 leading-tight whitespace-pre-wrap cursor-pointer ${selectedElement === 'heading' ? 'ring-2 ring-white' : ''}`}
                        style={{ color: styles.heading.color, pointerEvents: 'auto', position: 'relative', zIndex: 10 }}
                        onClick={handleSelect('heading')}
                    >
                        {content.heading}
                    </div>

                    <div
                        className={`w-full ${styles.subheading.fontSize} ${styles.subheading.fontFamily} mb-6 cursor-pointer ${selectedElement === 'subheading' ? 'ring-2 ring-white' : ''}`}
                        style={{ color: styles.subheading.color, pointerEvents: 'auto', position: 'relative', zIndex: 10 }}
                        onClick={handleSelect('subheading')}
                    >
                        {content.subheading}
                    </div>

                    <div className="flex justify-center gap-2 mb-8">
                        <div className="bg-[#1F1327] rounded-lg p-2 min-w-[60px]">
                            <div className="text-white text-2xl font-bold">{days}</div>
                            <div className="text-white text-xs">Days</div>
                        </div>
                        <div className="bg-[#1F1327] rounded-lg p-2 min-w-[60px]">
                            <div className="text-white text-2xl font-bold">{hours}</div>
                            <div className="text-white text-xs">Hours</div>
                        </div>
                        <div className="bg-[#1F1327] rounded-lg p-2 min-w-[60px]">
                            <div className="text-white text-2xl font-bold">{minutes}</div>
                            <div className="text-white text-xs">Minutes</div>
                        </div>
                        <div className="bg-[#1F1327] rounded-lg p-2 min-w-[60px]">
                            <div className="text-white text-2xl font-bold">{seconds}</div>
                            <div className="text-white text-xs">Seconds</div>
                        </div>
                    </div>

                    <button
                        className={`w-full bg-[#FF5733] ${styles.buttonText.fontSize} ${styles.buttonText.fontFamily} py-3 px-6 rounded-lg hover:bg-[#E04E2D] transition cursor-pointer ${selectedElement === 'buttonText' ? 'ring-2 ring-white' : ''}`}
                        style={{ color: styles.buttonText.color, pointerEvents: 'auto', position: 'relative', zIndex: 10 }}
                        onClick={handleSelect('buttonText')}
                    >
                        {content.buttonText}
                    </button>
                </div>
            </div>

            {/* Editor Area */}
            <div className="w-full md:w-1/2 p-4 bg-white overflow-y-auto">
                <EditorPanel
                    selectedElement={selectedElement}
                    content={content}
                    styles={styles}
                    fontSizeOptions={fontSizeOptions}
                    fontFamilyOptions={fontFamilyOptions}
                    onContentChange={handleContentChange}
                    onStyleChange={handleStyleChange}
                />
            </div>
        </div>
    );
});

export default CountdownTimer;