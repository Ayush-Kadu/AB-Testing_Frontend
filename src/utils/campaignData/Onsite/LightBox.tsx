import { commonDetails } from "../campaignUtils";

export const LightBox = (user: any, content: any, triggerData: any) => {
    const commonData = commonDetails(user);
    const domReady = `
    document.addEventListener('DOMContentLoaded', function() {`;
    
    let popUpData = `
        let popUpShown = false;
        
        // Helper function to convert hex to rgb
        function hexToRgb(hex) {
            hex = hex.replace('#', '');
            const r = parseInt(hex.substring(0, 2), 16);
            const g = parseInt(hex.substring(2, 4), 16);
            const b = parseInt(hex.substring(4, 6), 16);
            return \`\${r}, \${g}, \${b}\`;
        }
        
        function showPopup() {
            if (popUpShown) return; // Prevent multiple popups
            popUpShown = true; // Mark as shown
            
            // Add animation styles if they don't exist
            if (!document.getElementById('popup-animations')) {
                const style = document.createElement('style');
                style.id = 'popup-animations';
                style.textContent = \`
                    @keyframes fadeIn {
                        from { opacity: 0; transform: translate(0, -20px); }
                        to { opacity: 1; transform: translate(0, 0); }
                    }
                    @keyframes pulse {
                        0% { transform: scale(1); }
                        50% { transform: scale(1.05); }
                        100% { transform: scale(1); }
                    }
                \`;
                document.head.appendChild(style);
            }
            
            // Create overlay
            const overlay = document.createElement("div");
            overlay.setAttribute('data-popup', 'true');
            overlay.style.position = "fixed";
            overlay.style.top = "0";
            overlay.style.left = "0";
            overlay.style.width = "100%";
            overlay.style.height = "100%";
            overlay.style.backgroundColor = "rgba(0, 0, 0, 0.7)";
            overlay.style.zIndex = "999";
            overlay.style.display = "flex";
            overlay.style.justifyContent = "center";
            overlay.style.alignItems = "center";

            // Create popup container
            const popup = document.createElement("div");
            popup.style.position = "relative";
            popup.style.width = "${content.width || '380px'}";
            popup.style.maxHeight = "90vh";
            popup.style.overflow = "hidden";
            popup.style.borderRadius = "12px";
            popup.style.boxShadow = "0 10px 30px rgba(0, 0, 0, 0.3)";
            popup.style.backgroundColor = "#fff";
            popup.style.animation = "fadeIn 0.3s ease-out";
            
            // Theme colors
            const themeColors = ${content.theme === 'dark'} 
                ? { bg: '#222', text: '#fff', subtext: '#ccc' }
                : { bg: '#fff', text: '#333', subtext: '#777' };
            
            popup.style.backgroundColor = themeColors.bg;
            
            // Add image section if URL is provided
            if ("${content.imageURL}") {
                const imageSection = document.createElement("div");
                imageSection.style.height = "${content.imageHeight || '200px'}";
                imageSection.style.backgroundImage = "url(${content.imageURL})";
                imageSection.style.backgroundSize = "cover";
                imageSection.style.backgroundPosition = "center";
                imageSection.style.position = "relative";
                
                // Add image overlay for better text contrast
                const imageOverlay = document.createElement("div");
                imageOverlay.style.position = "absolute";
                imageOverlay.style.top = "0";
                imageOverlay.style.left = "0";
                imageOverlay.style.width = "100%";
                imageOverlay.style.height = "100%";
                imageOverlay.style.backgroundColor = "rgba(0, 0, 0, 0.3)";
                imageSection.appendChild(imageOverlay);
                
                popup.appendChild(imageSection);
            }
            
            // Create content container
            const contentSection = document.createElement("div");
            contentSection.style.padding = "25px";
            contentSection.style.textAlign = "center";
            contentSection.style.backgroundColor = themeColors.bg;
            
            // Add heading
            if ("${content.heading}") {
                const heading = document.createElement("h2");
                heading.innerHTML = "${content.heading}";
                heading.style.margin = "0 0 15px 0";
                heading.style.fontSize = "24px";
                heading.style.color = themeColors.text;
                heading.style.fontFamily = "'Segoe UI', Roboto, Arial, sans-serif";
                contentSection.appendChild(heading);
            }
            
            // Add content
            if ("${content.popupContent}") {
                const contentText = document.createElement("div");
                contentText.innerHTML = "${content.popupContent}";
                contentText.style.margin = "0 0 20px 0";
                contentText.style.lineHeight = "1.6";
                contentText.style.color = themeColors.text;
                contentText.style.fontSize = "${content.contentFontSize || '16px'}";
                contentText.style.fontFamily = "'Segoe UI', Roboto, Arial, sans-serif";
                contentSection.appendChild(contentText);
            }
            
            // Add CTA button if data provided
            if ("${content.buttonText}") {
                const primaryColor = "${content.primaryColor || '#e74c3c'}";
                const secondaryColor = "${content.secondaryColor || '#c0392b'}";
                
                const ctaButton = document.createElement("button");
                ctaButton.innerHTML = "${content.buttonText || "Claim Offer"}";
                ctaButton.style.padding = "12px 30px";
                ctaButton.style.fontSize = "16px";
                ctaButton.style.fontWeight = "bold";
                ctaButton.style.background = \`linear-gradient(135deg, \${primaryColor}, \${secondaryColor})\`;
                ctaButton.style.color = "white";
                ctaButton.style.border = "none";
                ctaButton.style.borderRadius = "50px";
                ctaButton.style.cursor = "pointer";
                ctaButton.style.transition = "all 0.3s ease";
                ctaButton.style.boxShadow = \`0 4px 12px rgba(\${hexToRgb(primaryColor)}, 0.3)\`;
                ctaButton.style.animation = "pulse 2s infinite";
                
                ctaButton.addEventListener("mouseover", () => {
                    ctaButton.style.background = \`linear-gradient(135deg, \${secondaryColor}, \${primaryColor})\`;
                    ctaButton.style.transform = "translateY(-2px)";
                    ctaButton.style.boxShadow = \`0 6px 15px rgba(\${hexToRgb(primaryColor)}, 0.4)\`;
                });
                
                ctaButton.addEventListener("mouseout", () => {
                    ctaButton.style.background = \`linear-gradient(135deg, \${primaryColor}, \${secondaryColor})\`;
                    ctaButton.style.transform = "translateY(0)";
                    ctaButton.style.boxShadow = \`0 4px 12px rgba(\${hexToRgb(primaryColor)}, 0.3)\`;
                });
                
                ctaButton.addEventListener("click", () => {
                    // Button click action
                    if ("${content.buttonURL}") {
                        window.location.href = "${content.buttonURL}";
                    }
                    document.body.removeChild(overlay);
                    
                    // Track event if needed
                    if (window.dataLayer) {
                        window.dataLayer.push({
                            'event': 'popupAction',
                            'actionType': 'buttonClick',
                            'popupId': "${content.id || 'lightbox'}"
                        });
                    }
                });
                
                contentSection.appendChild(ctaButton);
            }
            
            // Add small print if provided
            if ("${content.smallPrint}") {
                const smallPrint = document.createElement("p");
                smallPrint.innerHTML = "${content.smallPrint}";
                smallPrint.style.fontSize = "12px";
                smallPrint.style.color = themeColors.subtext;
                smallPrint.style.marginTop = "15px";
                contentSection.appendChild(smallPrint);
            }
            
            // Add close button
            const closeButton = document.createElement("button");
            closeButton.innerHTML = "×";
            closeButton.style.position = "absolute";
            closeButton.style.top = "10px";
            closeButton.style.right = "10px";
            closeButton.style.fontSize = "24px";
            closeButton.style.color = "${content.imageURL}" ? "white" : themeColors.text;
            closeButton.style.border = "none";
            closeButton.style.background = "transparent";
            closeButton.style.cursor = "pointer";
            closeButton.style.zIndex = "2";
            closeButton.style.width = "30px";
            closeButton.style.height = "30px";
            closeButton.style.display = "flex";
            closeButton.style.justifyContent = "center";
            closeButton.style.alignItems = "center";
            closeButton.style.padding = "0";
            
            closeButton.addEventListener("click", () => {
                document.body.removeChild(overlay);
                
                // Track close event if needed
                if (window.dataLayer) {
                    window.dataLayer.push({
                        'event': 'popupAction',
                        'actionType': 'close',
                        'popupId': "${content.id || 'lightbox'}"
                    });
                }
            });
            
            // Assemble the popup
            popup.appendChild(contentSection);
            popup.appendChild(closeButton);
            overlay.appendChild(popup);
            document.body.appendChild(overlay);
        }
    `;

    // Time On Page trigger
    if (triggerData.triggerType === "Time On Page") {
        popUpData = `${popUpData}
        setTimeout(() => {
            showPopup();
        }, Number("${triggerData.timeOnPage}") * 1000);
        });
        `;
    }

    // Scroll trigger
    if (triggerData.triggerType === "scroll") {
        popUpData = `${popUpData}
        window.addEventListener("scroll", () => {
            if (popUpShown) return;
            const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrollPercentage = (window.scrollY / scrollableHeight) * 100;

            if (!popUpShown && scrollPercentage >= ${triggerData.scrollPercentage}) {
                showPopup();
            }
        });
        });
        `;
    }

    // Exit intent trigger
    if (triggerData.triggerType === "Exit intent") {
        popUpData = `${popUpData}
        document.addEventListener("mouseout", function (evt) {
                if (popUpShown) return;
                if (!popUpShown && evt.toElement == null && evt.relatedTarget == null) {
                    showPopup();
                }
            });
            })
        `;
    }

    // Date And Time trigger
    if (triggerData.triggerType === "Date And Time") {
        popUpData = `${popUpData}
        function checkTimeForPopup() {
            const startTime = new Date("${triggerData.startDate}").getTime();
            const endTime = new Date("${triggerData.endDate}").getTime();
    
            function showOrHidePopup() {
                const currentTime = new Date().getTime();
                
                if (currentTime >= startTime && currentTime <= endTime) {
                    if (!popUpShown) {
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
    }

    return `
        ${domReady}
        ${commonData}
        ${popUpData}
    `;
};