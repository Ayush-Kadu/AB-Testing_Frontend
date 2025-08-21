import { getFilterScript } from "./campaignFilters";
import { getTriggerCode } from "./triggers";

const baseURL = 'https://urlptapi.technians.in'

export const commonDetails = (user: any) => {
    return `
        const newClientId = "${user?._id}";
    `
}

export const DOMContentLoaded = `
    (function () {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", main);
        } else {
            main();
        }
        async function main() {
            console.log('Script Loaded - DOM Ready');
`


export const postVisitorData = () => {
    return `
         try {
                await fetch("${baseURL}/api/visitors/visitor-data", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload)
                });
            } catch (error) {
                console.error("Error:", error);
            };
    `;
};



export const generateWidgetScript = (elements: any, currentTemplate: any, user: any, mainColor: any) => {
    const safeJson = JSON.stringify(elements);
    const trigger = getTriggerCode(currentTemplate)


    const filterScript = getFilterScript(currentTemplate.filters);
    const hasFilterScript = filterScript && filterScript.trim() !== "";

    return `(function () {
        var userId = "${user?._id}"
        const elements = ${safeJson};

        ${hasFilterScript ? filterScript : ''}
        const popUpCookieName = '${currentTemplate._id}';
    
        const main = () => {
            if (getCookie(popUpCookieName)) {
                return;
            }
            
            // Execute filter script if it exists
            ${hasFilterScript ? `
            try {
                // Execute the filter evaluation
                const filterResult = evaluateFilters();
                if (!filterResult) {
                    console.log('❌ Filter evaluation failed - campaign will not be shown');
                    return; // Don't show campaign if filter check fails
                }
                console.log('✅ Filter evaluation passed - campaign will be shown');
            } catch (error) {
                console.log('❌ Filter check failed:', error);
                return; // Don't show campaign if filter check fails
            }
            ` : ''}
            
            let popUpShown = false;
            var showPopUp = () => {
                const container = document.createElement('div');
                container.id = 'custom-widget-container';
                container.setAttribute('data-popup', 'true');
                container.style.position = 'fixed';
                container.style.top = '50%';
                container.style.left = '50%';
                container.style.transform = 'translate(-50%, -50%)';
                container.style.zIndex = '9999';
                container.style.maxWidth = '400px';
                container.style.width = '90%';
                container.style.margin = '20px auto';
                container.style.padding = '20px';
                container.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
                container.style.borderRadius = '8px';
                container.style.fontFamily = 'Arial, sans-serif';
                container.style.backgroundColor = '${mainColor}';
    
                const applyStyles = (el, styles) => {
                    for (let key in styles) {
                        el.style[key] = styles[key];
                    }
                };
    
                // Create close button
                const closeButton = document.createElement('button');
                closeButton.textContent = '×';
                closeButton.style.position = 'absolute';
                closeButton.style.top = '10px';
                closeButton.style.right = '10px';
                closeButton.style.border = 'none';
                closeButton.style.background = 'transparent';
                closeButton.style.fontSize = '20px';
                closeButton.style.cursor = 'pointer';
                closeButton.style.color = '#333';
    
                closeButton.addEventListener('click', () => {
                    container.remove();
                    popUpShown = false;
                    setCookie(popUpCookieName, 'true', 365); // Cookie will expire in 365 days
                    popUpShown = false;
                });
    
                container.appendChild(closeButton);
    
                elements.forEach(item => {
                    let el;
                    switch (item.type) {
                        case 'heading':
                            el = document.createElement('h2');
                            el.textContent = item.content;
                            break;
                        case 'image':
                            el = document.createElement('img');
                            el.src = item.src;
                            el.alt = item.alt || '';
                            break;
                        case 'input':
                            el = document.createElement('input');
                            el.placeholder = item.placeholder || '';
                            break;
                        case 'button':
                            el = document.createElement('button');
                            el.textContent = item.content;
                            break;
                        case 'text':
                            el = document.createElement('p');
                            el.textContent = item.content;
                            break;
                        default:
                            return;
                    }
    
                    el.id = item.id;
                    applyStyles(el, item.style || {});
                    container.appendChild(el);
                });
    
                document.body.appendChild(container);
                popUpShown = true;
            }
    
            ${trigger}
        };
    
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', main);
        } else {
            main();
        }
    })();`;

}
export const generateMailScript = (template: any, user: any) => {
    const filterScript = getFilterScript(template.filters);
    const hasFilterScript = filterScript && filterScript.trim() !== "";

    return `(function () {
        console.log('📧 Email Campaign Script Loading - Campaign: ${template._id} (${template.filters?.length || 0} filters)');
        
        ${hasFilterScript ? filterScript : ''}

                const main = () => {
            console.log('🚀 Email Campaign Script Executing - Main function called!');
            
            function getCookie(name) {
                const nameEQ = name + '=';
                const ca = document.cookie.split(';');
                for (let i = 0; i < ca.length; i++) {
                    let c = ca[i];
                    while (c.charAt(0) === ' ') c = c.substring(1);
                    if (c.indexOf(nameEQ) === 0) return decodeURIComponent(c.substring(nameEQ.length));
                }
                return null;
            };

            const sendEmail = (emailAddress) => {
                // Check if Email has already been sent for this campaign in this session
                const emailSentKey = \`email_campaign_\${template._id}_\${getCookie('visitorId')}\`;
                if (sessionStorage.getItem(emailSentKey)) {
                    console.log('⚠️ Email already sent for this campaign in this session - preventing duplicate');
                    return;
                }
                
                console.log('📧 Email Campaign Script - Sending email to:', emailAddress.substring(0, 4) + '***' + emailAddress.substring(-4));
                
                fetch('https://urlptapi.technians.in/api/script/send-mail', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        email: emailAddress,
                        templateId: "${template._id}",
                        userId: "${user?._id}",
                        visitorId: getCookie('visitorId'),
                        visitId: getCookie('visitId')
                    }),
                })
                .then(response => {
                    console.log('📧 Email Campaign Script - Response status:', response.status);
                    return response.json();
                })
                .then(data => {
                    console.log('📧 Email Campaign Script - Success:', data);
                    
                    // Mark Email as sent for this campaign in this session
                    if (data.success) {
                        sessionStorage.setItem(emailSentKey, 'true');
                    }
                })
                .catch((error) => {
                    console.error('📧 Email Campaign Script - Fetch error:', error);
                });
            };

            const emailAddress = getCookie('email');
            console.log('📧 Email Address Check:', { 
                found: !!emailAddress, 
                value: emailAddress ? emailAddress.substring(0, 4) + '***' + emailAddress.substring(-4) : null, 
                cookieName: 'email' 
            });
            console.log('🍪 All Cookies:', document.cookie);

            if (emailAddress) {
                sendEmail(emailAddress);
            } else {
                console.log('⏳ No email address found immediately - setting up form submission listener...');
                
                const checkForEmailAndSendEmail = () => {
                    const email = getCookie('email');
                    if (email) {
                        console.log('📧 Email address found after form submission!');
                        sendEmail(email);
                        return true;
                    }
                    return false;
                };

                let attempts = 0;
                const maxAttempts = 15;
                const checkInterval = setInterval(() => {
                    attempts++;
                    console.log('⏳ Email Campaign Script - Checking for email address (attempt ' + attempts + '/' + maxAttempts + ')');
                    
                    if (checkForEmailAndSendEmail()) {
                        clearInterval(checkInterval);
                        console.log('✅ Email Campaign Script - Email sent successfully after periodic check');
                    } else if (attempts >= maxAttempts) {
                        clearInterval(checkInterval);
                        console.log('⏰ Email Campaign Script - Max attempts reached, stopping periodic check');
                    }
                }, 2000);

                // Listen for form submissions
                document.addEventListener('submit', (event) => {
                    console.log('📝 Email Campaign Script - Form submission detected');
                    setTimeout(() => {
                        if (checkForEmailAndSendEmail()) {
                            clearInterval(checkInterval);
                            console.log('✅ Email Campaign Script - Email sent successfully after form submission');
                        }
                    }, 1000);
                });
            }


        };

        // Execute immediately if DOM is ready, otherwise wait
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', main);
        } else {
            main();
        }
    })();`;
};





export const generateSMSScript = (template: any, user: any) => {
    const filterScript = getFilterScript(template.filters);
    const hasFilterScript = filterScript && filterScript.trim() !== "";

    return `(function () {
        console.log('📱 SMS Campaign Script Loaded - Campaign ID: ${template._id}');
        console.log('👤 User ID: ${user?._id}');
        console.log('🔍 Campaign Details:', {
            name: '${template.name}',
            category: '${template.category}',
            subCategory: '${template.subCategory}',
            isActive: ${template.isActive}
        });
        
        ${hasFilterScript ? filterScript : ''}
    
        const main = () => {
            console.log('🚀 SMS Campaign Script Executing - Main function called!');
            console.log('🚀 SMS Campaign Script Executing...');
            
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
            
            // Function to send SMS
            const sendSMS = (mobileNum) => {
                // Check if SMS has already been sent for this campaign in this session
                const smsSentKey = \`sms_campaign_\${template._id}_\${getCookie('visitorId')}\`;
                if (sessionStorage.getItem(smsSentKey)) {
                    console.log('⚠️ SMS already sent for this campaign in this session - preventing duplicate');
                    return;
                }
                
                console.log('✅ Phone number found! Preparing to send SMS...');
                console.log('📤 Sending SMS Request:', {
                    to: mobileNum.substring(0, 4) + '***' + mobileNum.substring(-4),
                    templateId: '${template._id}',
                    userId: '${user?._id}',
                    campaignName: '${template.name}'
                });
                
                fetch('https://urlptapi.technians.in/api/script/send-sms', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ 
                        contact: mobileNum, 
                        templateId: "${template._id}", 
                        userId: "${user?._id}",
                        visitorId: getCookie('visitorId'),
                        visitId: getCookie('visitId')
                    }),
                })
                .then(response => {
                    console.log('📡 SMS API Response Status:', response.status);
                    return response.json();
                })
                .then(data => {
                    console.log('✅ SMS Sent Successfully:', {
                        success: data.success,
                        message: data.message,
                        campaignId: '${template._id}',
                        timestamp: new Date().toISOString()
                    });
                    
                    // Mark SMS as sent for this campaign in this session
                    if (data.success) {
                        sessionStorage.setItem(smsSentKey, 'true');
                    }
                })
                .catch((error) => {
                    console.error('❌ SMS Send Failed:', {
                        error: error.message,
                        campaignId: '${template._id}',
                        timestamp: new Date().toISOString()
                    });
                });
            };
            
            // Check for phone number in cookies immediately
            const mobileNum = getCookie('phone');
            console.log('📞 Phone Number Check:', {
                found: !!mobileNum,
                value: mobileNum ? mobileNum.substring(0, 4) + '***' + mobileNum.substring(-4) : null,
                cookieName: 'phone'
            });
            
            // Check all cookies for debugging
            console.log('🍪 All Cookies:', document.cookie);
            
            if (mobileNum) {
                // Phone number found immediately - send SMS
                sendSMS(mobileNum);
            } else {
                console.log('⏳ No phone number found immediately - setting up form submission listener...');
                
                // Listen for form submissions to catch when phone number gets saved
                const checkForPhoneAndSendSMS = () => {
                    const phoneInCookie = getCookie('phone');
                    if (phoneInCookie) {
                        console.log('🎉 Phone number detected after form submission!');
                        sendSMS(phoneInCookie);
                        return true; // Stop checking
                    }
                    return false; // Continue checking
                };
                
                // Check every 2 seconds for 30 seconds (15 attempts)
                let attempts = 0;
                const maxAttempts = 15;
                const checkInterval = setInterval(() => {
                    attempts++;
                    console.log(\`🔍 Checking for phone number (attempt \${attempts}/\${maxAttempts})...\`);
                    
                    if (checkForPhoneAndSendSMS()) {
                        console.log('✅ Phone number found and SMS sent!');
                        clearInterval(checkInterval);
                    } else if (attempts >= maxAttempts) {
                        console.log('⏰ Timeout: No phone number found after 30 seconds');
                        clearInterval(checkInterval);
                    }
                }, 2000);
                
                // Also listen for form submission events
                document.addEventListener('submit', (event) => {
                    console.log('📝 Form submission detected - checking for phone number...');
                    setTimeout(() => {
                        if (checkForPhoneAndSendSMS()) {
                            clearInterval(checkInterval);
                        }
                    }, 1000); // Wait 1 second after form submission
                });
            }
        };
    
        if (document.readyState === 'loading') {
            console.log('⏳ DOM Loading - Waiting for DOMContentLoaded...');
            document.addEventListener('DOMContentLoaded', main);
        } else {
            console.log('⚡ DOM Ready - Executing immediately...');
            main();
        }
    })();`;

}