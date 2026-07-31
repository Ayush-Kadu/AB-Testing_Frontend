import { getFilterScript } from "./campaignFilters";
import { getTriggerCode } from "./triggers";

const baseURL = 'https://urlpt-api.onrender.comE_BACKEND_URL}/'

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
    const trigger = getTriggerCode(template);

    return `(function () {
        console.log('📧 Email Campaign Script Loaded - Campaign ID: ${template._id}');
        console.log('👤 User ID: ${user?._id}');
        console.log('🔍 Campaign Details:', {
            name: '${template.name || template.campaignName || template.campaigndesignerName || "Untitled Campaign"}',
            category: '${template.category}',
            subCategory: '${template.subCategory}',
            isActive: ${template.isActive !== undefined ? template.isActive : (template.status === 'Active' || template.status === 'active')}
        });

        const main = () => {
            ${hasFilterScript ? filterScript : ''}

            console.log('🚀 Email Campaign Script Executing - Main function called!');
            console.log('🚀 Email Campaign Script Executing...');
            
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
            
            // Function to send email
            const sendEmail = (emailAddress) => {
                console.log('✅ Email address found! Preparing to send email...');
                console.log('📤 Sending Email Request:', {
                    to: emailAddress.substring(0, 3) + '***' + emailAddress.substring(emailAddress.indexOf('@')),
                    templateId: '${template._id}',
                    userId: '${user?._id}',
                    campaignName: '${template.name || template.campaignName || template.campaigndesignerName || "Untitled Campaign"}'
                });
                
                fetch('https://urlpt-api.onrender.comE_BACKEND_URL}/api/script/send-email-campaign', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ 
                        email: emailAddress, 
                        templateId: "${template._id}", 
                        userId: "${user?._id}",
                        visitorId: window.visitorId || getCookie('visitorId'),
                        visitId: window.visitId || getCookie('visitId')
                    }),
                })
                .then(response => {
                    console.log('📡 Email API Response Status:', response.status);
                    return response.json();
                })
                .then(data => {
                    console.log('✅ Email Sent Successfully:', {
                        success: data.success,
                        message: data.message,
                        campaignId: '${template._id}',
                        timestamp: new Date().toISOString()
                    });
                })
                .catch((error) => {
                    console.error('❌ Email Send Failed:', {
                        error: error.message,
                        campaignId: '${template._id}',
                        timestamp: new Date().toISOString()
                    });
                });
            };
            
            let popUpShown = false;
            const showPopUp = () => {
                console.log('🎯 Trigger fired! Running email campaign action...');
                
                // Check for email address in cookies immediately
                const emailAddress = getCookie('email');
                console.log('📧 Email Address Check:', {
                    found: !!emailAddress,
                    value: emailAddress ? emailAddress.substring(0, 3) + '***' + emailAddress.substring(emailAddress.indexOf('@')) : null,
                    cookieName: 'email'
                });
                
                // Check all cookies for debugging
                console.log('🍪 All Cookies:', document.cookie);
                
                if (emailAddress && ${template.triggerType ? 'true' : 'false'}) {
                    // Email address found immediately - send email
                    sendEmail(emailAddress);
                } else {
                    console.log('⏳ No email address found immediately - setting up form submission listener...');
                    
                    // Listen for form submissions to catch when email address gets saved
                    const checkForEmailAndSendEmail = () => {
                        const emailInCookie = getCookie('email');
                        if (emailInCookie) {
                            console.log('🎉 Email address detected after form submission!');
                            sendEmail(emailInCookie);
                            return true; // Stop checking
                        }
                        return false; // Continue checking
                    };
                    
                    // Check every 2 seconds for 30 seconds (15 attempts)
                    let attempts = 0;
                    const maxAttempts = 15;
                    const checkInterval = setInterval(() => {
                        attempts++;
                        console.log('🔍 Checking for email address (attempt ' + attempts + '/' + maxAttempts + ')...');
                        
                        if (checkForEmailAndSendEmail()) {
                            console.log('✅ Email address found and email sent!');
                            clearInterval(checkInterval);
                        } else if (attempts >= maxAttempts) {
                            console.log('⏰ Timeout: No email address found after 30 seconds');
                            clearInterval(checkInterval);
                        }
                    }, 2000);
                    
                    // Also listen for form submission events
                    document.addEventListener('submit', (event) => {
                        console.log('📝 Form submission detected - checking for email address...');
                        setTimeout(() => {
                            if (checkForEmailAndSendEmail()) {
                                clearInterval(checkInterval);
                            }
                        }, 1000); // Wait 1 second after form submission
                    });
                }
            };

            // Trigger initialization
            ${trigger}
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

export const generateSMSScript = (template: any, user: any) => {
    const filterScript = getFilterScript(template.filters);
    const hasFilterScript = filterScript && filterScript.trim() !== "";
    const trigger = getTriggerCode(template);

    return `(function () {
        console.log('📱 SMS Campaign Script Loaded - Campaign ID: ${template._id}');
        console.log('👤 User ID: ${user?._id}');
        console.log('🔍 Campaign Details:', {
            name: '${template.name || template.campaignName || template.campaigndesignerName || "Untitled Campaign"}',
            category: '${template.category}',
            subCategory: '${template.subCategory}',
            isActive: ${template.isActive !== undefined ? template.isActive : (template.status === 'Active' || template.status === 'active')}
        });
    
        const main = () => {
            ${hasFilterScript ? filterScript : ''}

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
                console.log('✅ Phone number found! Preparing to send SMS...');
                console.log('📤 Sending SMS Request:', {
                    to: mobileNum.substring(0, 4) + '***' + mobileNum.substring(-4),
                    templateId: '${template._id}',
                    userId: '${user?._id}',
                    campaignName: '${template.name || template.campaignName || template.campaigndesignerName || "Untitled Campaign"}'
                });
                
                fetch('https://urlpt-api.onrender.comE_BACKEND_URL}/api/script/send-sms', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ 
                        contact: mobileNum, 
                        templateId: "${template._id}", 
                        userId: "${user?._id}",
                        visitorId: window.visitorId || getCookie('visitorId'),
                        visitId: window.visitId || getCookie('visitId')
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
                })
                .catch((error) => {
                    console.error('❌ SMS Send Failed:', {
                        error: error.message,
                        campaignId: '${template._id}',
                        timestamp: new Date().toISOString()
                    });
                });
            };
            
            let popUpShown = false;
            const showPopUp = () => {
                console.log('🎯 Trigger fired! Running SMS campaign action...');
                
                // Check for phone number in cookies immediately
                const mobileNum = getCookie('phone');
                console.log('📞 Phone Number Check:', {
                    found: !!mobileNum,
                    value: mobileNum ? mobileNum.substring(0, 4) + '***' + mobileNum.substring(-4) : null,
                    cookieName: 'phone'
                });
                
                // Check all cookies for debugging
                console.log('🍪 All Cookies:', document.cookie);
                
                if (mobileNum && ${template.triggerType ? 'true' : 'false'}) {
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
                        console.log('🔍 Checking for phone number (attempt ' + attempts + '/' + maxAttempts + ')...');
                        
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

            // Trigger initialization
            ${trigger}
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

