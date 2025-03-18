import { useSelector } from "react-redux";
import { RootState } from "../../../store/store";

export const PublishCode = async (
  user: any,
  pageTime: any,
  selectedOption: any,
  triggerType: any,
  onsiteAction: any,
  campaigndesignerName: any,
  scrollPercentage: any,
  imageURL: any,
  heading: any,
  popupContent: any,
  days: any,
  hours: any,
  minutes: any,
  seconds: any,
  startDate: any,
  endDate: any,
  region: any,
  trafficSource: any
) => {
  const newCampaignData = {
    clientId: user._id,
    pageTime,
    selectedOption,
    triggerType,
    onsiteAction,
    campaigndesignerName,
    scrollPercentage,
    days,
    hours,
    minutes,
    seconds,
    imageURL,
    heading,
    popupContent,
    startDate,
    endDate,
    region,
    trafficSource
  };
  let contentPopup = "";
  const userData = useSelector((state: RootState) => state.user.user);
  if (selectedOption === "Onsite Action") {
    if (onsiteAction === "Light Box Popup") {
      contentPopup = `
          let campaignName = "${campaigndesignerName}";
          let onsiteAction = "${onsiteAction}";
          let selectedOption = "${selectedOption}";
          let timeOnPage = "${pageTime}";
          let triggerType = "${triggerType}";
          let scrollAmountToShow = "${scrollPercentage}";
          let startDate = new Date("${startDate}");
          let endDate = new Date("${endDate}"); 
          function getCookie(name) {
            const value = "; " + document.cookie;
            const parts = value.split("; " + name + "=");
            return parts.length === 2 ? parts.pop().split(";").shift() : null;
        }
        
        const userIpCookie = getCookie('userCookie');
        var userIp, regionName, trafficSourceName;
        
        try {
            userIp = JSON.parse(userIpCookie);
            regionName = userIp.region_name;
            trafficSourceName = userIp.trafficSource;
        } catch (error) {
            console.error('Error parsing JSON:', error);
        }
        
        const regionType = regionName === "${region}";
        const trafficSourceType = trafficSourceName === "${trafficSource}";

        const newUserId = ${userData?._id}
        console.log('newUserId: ', newUserId);
        
        console.log('------>userInfo', regionName, trafficSourceName , regionType , trafficSourceType);
        console.log('---->you selected ', "${region}", "${trafficSource}");

          if (
            selectedOption === "Onsite Action" &&
            onsiteAction === "Light Box Popup" 
          ) {
            if (triggerType === "Time On Page") {
              const popup = document.createElement("div");
              const heading = document.createElement("h2");
              const Content = document.createElement("p");

              popup.style.position = "fixed";
              popup.style.overflow = "auto";
              popup.style.top = "50%";
              popup.style.left = "50%";
              popup.style.transform = "translate(-50%, -50%)";
              popup.style.width = "300px";
              popup.style.height = "200px";
              popup.style.border = "1px solid gray";
              popup.style.backgroundColor = "#fff";
              popup.style.backgroundSize = "cover";
              popup.style.padding ="20px";
              popup.style.textAlign ="center";

              // Content.style.padding ="10px";
              Content.style.fontStyle ="normal";
              Content.style.fontSize ="20px";
              Content.style.color="white"

              heading.style.padding ="10px";
              popup.style.backgroundImage = "url(${imageURL})";
              heading.textContent = "${heading}";
              Content.textContent = "${popupContent}";
  
              const closeButton = document.createElement("button");
              closeButton.innerHTML = "X";
              closeButton.style.position = "absolute";
              closeButton.style.top = "10px";
              closeButton.style.right = "10px";
              closeButton.style.cursor = "pointer";
    
              closeButton.addEventListener("click", () => {
                document.body.style.opacity = 1; // Restore opacity
                document.body.removeChild(popup);
              });
    
              popup.appendChild(heading);
              popup.appendChild(Content);
              popup.appendChild(closeButton);
              document.body.appendChild(popup);
              // document.body.style.opacity = 0.5;
              setTimeout(() => {
                closeButton.click();
              }, Number(timeOnPage) * 1000);
            }
          }
    
          if (triggerType === "Exit intent") {
            let popUpShown = false;
    
            const createPopup = () => {
              popup = document.createElement("div"); // Assign value to the popup variable
              const headingElement = document.createElement("h2");
              const contentElement = document.createElement("p");
    
              popup.style.position = "fixed";
              popup.style.overflow = "auto";
              popup.style.top = "50%";
              popup.style.left = "50%";
              popup.style.transform = "translate(-50%, -50%)";
              popup.style.width = "300px";
              popup.style.height = "200px";
              popup.style.border = "1px solid gray";
              popup.style.backgroundColor = "#fff";
              popup.style.backgroundSize = "cover";
              popup.style.padding ="20px";
              popup.style.textAlign ="center";

              // contentElement.style.padding ="10px";
              contentElement.style.fontStyle ="normal";
              contentElement.style.fontSize ="20px";
              contentElement.style.color="white"

              headingElement.style.padding ="10px";

              popup.style.backgroundImage = "url(${imageURL})";
              headingElement.textContent = "${heading}";
              contentElement.textContent = "${popupContent}";
  
              const closeButton = document.createElement("button");
              closeButton.innerHTML = "X";
              closeButton.style.position = "absolute";
              closeButton.style.top = "10px";
              closeButton.style.right = "10px";
              closeButton.style.cursor = "pointer";
    
              closeButton.addEventListener("click", () => {
                document.body.style.opacity = 1;
                document.body.removeChild(popup);
                popUpShown = false;
              });
    
              popup.appendChild(headingElement);
              popup.appendChild(contentElement);
              popup.appendChild(closeButton);
              document.body.appendChild(popup);
              // document.body.style.opacity = 0.5;
              popUpShown = true;
            };
            document.addEventListener("mouseout", function (evt) {
              if (evt.toElement == null && evt.relatedTarget == null) {
                createPopup(); // Call createPopup when mouse leaves the window
              }
            });
          }

          if (triggerType === "Date And Time") {

            const currentDate = new Date(); // Get the current date
            const currentSecond = currentDate.getSeconds(); // Get the current seconds                 
            console.log("startDate", startDate, "endDate", endDate, "currentDate", currentDate);
          
            if (
              selectedOption === "Onsite Action" &&
              onsiteAction === "Light Box Popup" &&
              currentDate >= startDate &&
              currentDate <= endDate
            ) {
              const popup = document.createElement("div");
              const heading = document.createElement("h2");
              const Content = document.createElement("p");
    
              popup.style.position = "fixed";
              popup.style.overflow = "auto";
              popup.style.top = "50%";
              popup.style.left = "50%";
              popup.style.transform = "translate(-50%, -50%)";
              popup.style.width = "300px";
              popup.style.height = "200px";
              popup.style.border = "1px solid gray";
              popup.style.backgroundColor = "#fff";
              popup.style.backgroundSize = "cover";
              popup.style.padding = "20px";
              popup.style.textAlign = "center";
              Content.style.fontStyle ="normal";
              Content.style.fontSize ="20px";
              Content.style.color="white"
              heading.style.padding = "10px";
    
              popup.style.backgroundImage ="url(${imageURL})";
              heading.textContent = "${heading}";
              Content.textContent ="${popupContent}";
    
              const closeButton = document.createElement("button");
              closeButton.innerHTML = "X";
              closeButton.style.position = "absolute";
              closeButton.style.top = "10px";
              closeButton.style.right = "10px";
              closeButton.style.cursor = "pointer";
    
              closeButton.addEventListener("click", () => {
                document.body.style.opacity = 1; // Restore opacity
                document.body.removeChild(popup);
              });
    
              popup.appendChild(heading);
              popup.appendChild(Content);
              popup.appendChild(closeButton);
              popup.appendChild(document.createElement("br")); // Line break for layout
              document.body.appendChild(popup);
            }
          }

          if (triggerType === "scroll") {
            let popUpShown = false;
      
            window.addEventListener("scroll", () => {
              const scrollableHeight =
                document.documentElement.scrollHeight - window.innerHeight;
              const scrollPercentage = (window.scrollY / scrollableHeight) * 100;
      
              if (!popUpShown && scrollPercentage >= scrollAmountToShow) {
                const popup = document.createElement("div");
                const heading = document.createElement("h2");
                const Content = document.createElement("p");
      
                popup.style.position = "fixed";
                popup.style.overflow = "auto";
                popup.style.top = "50%";
                popup.style.left = "50%";
                popup.style.transform = "translate(-50%, -50%)";
                popup.style.width = "300px";
                popup.style.height = "200px";
                popup.style.border = "1px solid gray";
                popup.style.backgroundColor = "#fff";
                popup.style.backgroundSize = "cover";
                popup.style.padding = "20px";
                popup.style.textAlign = "center";
                Content.style.fontStyle ="normal";
                Content.style.fontSize ="20px";
                Content.style.color="white"
                heading.style.padding = "10px";
      
                popup.style.backgroundImage ="url(${imageURL})";
                heading.textContent = "${heading}";
                Content.textContent ="${popupContent}";
      
                const closeButton = document.createElement("button");
                closeButton.innerHTML = "X";
                closeButton.style.position = "absolute";
                closeButton.style.top = "10px";
                closeButton.style.right = "10px";
                closeButton.style.cursor = "pointer";
      
                closeButton.addEventListener("click", () => {
                  document.body.style.opacity = 1; // Restore opacity
                  document.body.removeChild(popup);
                });
      
                popup.appendChild(heading);
                popup.appendChild(Content);
                popup.appendChild(closeButton);
      
                popup.appendChild(document.createElement("br")); // Line break for layout
      
                document.body.appendChild(popup);
                popUpShown = true;
              }
            });
          }
      `;
    } else if (onsiteAction === "Full Screen Welcome Mat") {
      // Script for Full Screen Welcome Mat
      contentPopup = `
            let campaignName = "${campaigndesignerName}";
            let onsiteAction = "${onsiteAction}";
            let selectedOption = "${selectedOption}";
            let timeOnPage = "${pageTime}";
            let scrollAmountToShow = "${scrollPercentage}";
            let triggerType = "${triggerType}";
            let startDate = new Date("${startDate}");
            let endDate = new Date("${endDate}"); 

            function getCookie(name) {
              const value = "; " + document.cookie;
              const parts = value.split("; " + name + "=");
              return parts.length === 2 ? parts.pop().split(";").shift() : null;
          }
          
          const userIpCookie = getCookie('userCookie');
          var userIp, regionName, trafficSourceName;
          
          try {
              userIp = JSON.parse(userIpCookie);
              regionName = userIp.region_name;
              trafficSourceName = userIp.trafficSource;
          } catch (error) {
              console.error('Error parsing JSON:', error);
          }
          
          const regionType = regionName === "${region}";
          const trafficSourceType = trafficSourceName === "${trafficSource}";

          const newUserId = ${userData?._id}
          console.log('newUserId: ', newUserId);
          
          console.log('------>userInfo', regionName, trafficSourceName);
          console.log('---->you selected ', "${region}", "${trafficSource}");

            if (
              selectedOption === "Onsite Action" && 
              onsiteAction === "Full Screen Welcome Mat" 
            ) {
              if (triggerType === "Time On Page"){
                const popup = document.createElement("div");
                const headingElement = document.createElement("h1");
                const contentElement = document.createElement("p");
                const emailInput = document.createElement("input");
                const subscribeButton = document.createElement("button");
                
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
                contentElement.style.fontSize = "20px";
                popup.style.backgroundImage = "url(${imageURL})";
                headingElement.textContent = "${heading}";
                contentElement.textContent = "${popupContent}";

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
      
                subscribeButton.addEventListener("click", () => {
                 const email = emailInput.value;
                 console.log("Subscribed email:", email);
                 // Close the popup and remove background lock
                 document.body.removeChild(popup);
                 document.body.removeChild(backgroundLock);
                });
      
                const closeButton = document.createElement("button");
                closeButton.innerHTML = "X";
                closeButton.style.position = "absolute";
                closeButton.style.top = "10px";
                closeButton.style.right = "10px";
                closeButton.style.cursor = "pointer";
      
                closeButton.addEventListener("click", () => {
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
                setTimeout(() => {
                        closeButton.click();
                    }, Number(timeOnPage) * 1000);
      
                // document.body.style.opacity = 0.5;
                // popUpShown = true;
              }           
            }
      
            if (triggerType === "Exit intent") {
              let popUpShown = false;
      
              const createPopup = () => {
                const popup = document.createElement("div");
                const headingElement = document.createElement("h1");
                const contentElement = document.createElement("p");
                const emailInput = document.createElement("input");
                const subscribeButton = document.createElement("button");
                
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
                contentElement.style.fontSize = "20px";
                popup.style.backgroundImage = "url(${imageURL})";
                headingElement.textContent = "${heading}";
                contentElement.textContent = "${popupContent}";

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


                subscribeButton.addEventListener("click", () => {
                 const email = emailInput.value;
                 console.log("Subscribed email:", email);
                 // Close the popup and remove background lock
                 document.body.removeChild(popup);
                 document.body.removeChild(backgroundLock);
                });
    
                const closeButton = document.createElement("button");
                closeButton.innerHTML = "X";
                closeButton.style.position = "absolute";
                closeButton.style.top = "10px";
                closeButton.style.right = "10px";
                closeButton.style.cursor = "pointer";
    
                closeButton.addEventListener("click", () => {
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
     
              };
              document.addEventListener("mouseout", function (evt) {
                if (evt.toElement == null && evt.relatedTarget == null) {
                  createPopup(); // Call createPopup when mouse leaves the window
                }
              });
            }

            if (triggerType === "Date And Time") {

              const currentDate = new Date(); // Get the current date
              const currentSecond = currentDate.getSeconds(); // Get the current seconds                 
              console.log("startDate", startDate, "endDate", endDate, "currentDate", currentDate);
            
              if (
                selectedOption === "Onsite Action" &&
                onsiteAction === "Full Screen Welcome Mat" &&
                currentDate >= startDate &&
                currentDate <= endDate
              ) {
                const popup = document.createElement("div");
                const headingElement = document.createElement("h1");
                const contentElement = document.createElement("p");
                const emailInput = document.createElement("input");
                const subscribeButton = document.createElement("button");
                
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
                contentElement.style.fontSize = "20px";
                  popup.style.backgroundImage = "url(${imageURL})";
                  headingElement.textContent = "${heading}";
                  contentElement.textContent = "${popupContent}";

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

                  subscribeButton.addEventListener("click", () => {
                   const email = emailInput.value;
                   console.log("Subscribed email:", email);
                   // Close the popup and remove background lock
                   document.body.removeChild(popup);
                   document.body.removeChild(backgroundLock);
                  });
      
                  const closeButton = document.createElement("button");
                  closeButton.innerHTML = "X";
                  closeButton.style.position = "absolute";
                  closeButton.style.top = "10px";
                  closeButton.style.right = "10px";
                  closeButton.style.cursor = "pointer";
      
                  closeButton.addEventListener("click", () => {
                    document.body.style.opacity = 1;
                    document.body.removeChild(popup);
                    document.body.removeChild(backgroundLock)
                  });
      
                  popup.appendChild(headingElement);
                  popup.appendChild(contentElement);
                  popup.appendChild(closeButton);
                  popup.appendChild(emailInput);
                  popup.appendChild(document.createElement("br")); // Line break for layout
                  popup.appendChild(subscribeButton);
                  document.body.appendChild(popup);
                }
              }

            if (triggerType === "scroll") {
              let popUpShown = false;
      
              window.addEventListener("scroll", () => {
                const scrollableHeight =
                  document.documentElement.scrollHeight - window.innerHeight;
                const scrollPercentage =
                  (window.scrollY / scrollableHeight) * 100;
  
                if (!popUpShown && scrollPercentage >= scrollAmountToShow) {
                  const popup = document.createElement("div");
                const headingElement = document.createElement("h1");
                const contentElement = document.createElement("p");
                const emailInput = document.createElement("input");
                const subscribeButton = document.createElement("button");
                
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
                contentElement.style.fontSize = "20px";
                  popup.style.backgroundImage = "url(${imageURL})";
                  headingElement.textContent = "${heading}";
                  contentElement.textContent = "${popupContent}";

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

                  subscribeButton.addEventListener("click", () => {
                   const email = emailInput.value;
                   console.log("Subscribed email:", email);
                   // Close the popup and remove background lock
                   document.body.removeChild(popup);
                   document.body.removeChild(backgroundLock);
                  });
      
                  const closeButton = document.createElement("button");
                  closeButton.innerHTML = "X";
                  closeButton.style.position = "absolute";
                  closeButton.style.top = "10px";
                  closeButton.style.right = "10px";
                  closeButton.style.cursor = "pointer";
      
                  closeButton.addEventListener("click", () => {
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
                  popUpShown = true;
                }
              });
            }
        `;
    } else if (onsiteAction === "Content Unlock") {
      contentPopup = `
            let campaignName = "${campaigndesignerName}";
            let onsiteAction = "${onsiteAction}";
            let selectedOption = "${selectedOption}";
            let timeOnPage = "${pageTime}";
            let scrollAmountToShow = "${scrollPercentage}";
            let triggerType = "${triggerType}";
            let startDate = new Date("${startDate}");
            let endDate = new Date("${endDate}"); 
            const regionType = "${region}"==="${region}"

            function getCookie(name) {
              const value = "; " + document.cookie;
              const parts = value.split("; " + name + "=");
              return parts.length === 2 ? parts.pop().split(";").shift() : null;
          }
          
          const userIpCookie = getCookie('userCookie');
          var userIp, regionName, trafficSourceName;
          
          try {
              userIp = JSON.parse(userIpCookie);
              regionName = userIp.region_name;
              trafficSourceName = userIp.trafficSource;
          } catch (error) {
              console.error('Error parsing JSON:', error);
          }
          
          const regionType = regionName === "${region}";
          const trafficSourceType = trafficSourceName === "${trafficSource}";


          const newUserId = ${userData?._id}
          console.log('newUserId: ', newUserId);
          
          console.log('------>userInfo', regionName, trafficSourceName);
          console.log('---->you selected ', "${region}", "${trafficSource}");



            if (
              selectedOption === "Onsite Action" &&
              onsiteAction === "Content Unlock" 
            ) {
              if (triggerType === "Time On Page") {
                // Create a div to cover the background content
                const backgroundLock = document.createElement("div");
                backgroundLock.style.position = "fixed";
                backgroundLock.style.top = "0";
                backgroundLock.style.left = "0";
                backgroundLock.style.width = "100%";
                backgroundLock.style.height = "100%";
                backgroundLock.style.backgroundColor = "rgba(0, 0, 0, 0.5)"; // semi-transparent black background
                backgroundLock.style.zIndex = "999"; // Place it above other content
                document.body.appendChild(backgroundLock);
      
                const popup = document.createElement("div");
                const heading = document.createElement("h2");
                const content = document.createElement("p");
                const nameInput = document.createElement("input");
      
                const emailInput = document.createElement("input");
                const subscribeButton = document.createElement("button");
      
                popup.style.position = "absolute";
                popup.style.top = "50%";
                popup.style.left = "50%";
                popup.style.transform = "translate(-50%, -50%)";
                popup.style.width = "40%";
                popup.style.height = "40%";
                popup.style.border = "1px solid gray";
                popup.style.backgroundColor = "#fff";
                popup.style.textAlign = "center"; // Center align content
                popup.style.zIndex = "1000"; // Place it above the background lock
                popup.style.overflow = "auto";
                heading.textContent = "${heading}";
                content.textContent = "${popupContent}";
                popup.style.backgroundImage = "url(${imageURL})";

        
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
        
                subscribeButton.addEventListener("click", () => {
                  const email = emailInput.value;
                  console.log("Subscribed email:", email);
                  // Close the popup and remove background lock
                  document.body.removeChild(popup);
                  document.body.removeChild(backgroundLock);
                });
        
                const closeButton = document.createElement("button");
                closeButton.innerHTML = "X";
                closeButton.style.position = "absolute";
                closeButton.style.top = "10px";
                closeButton.style.right = "10px";
                closeButton.style.cursor = "pointer";
        
                closeButton.addEventListener("click", () => {
                  document.body.removeChild(popup);
                  document.body.removeChild(backgroundLock); // Remove the background lock
                });
        
                popup.appendChild(heading);
                popup.appendChild(content);
                popup.appendChild(closeButton);
                popup.appendChild(nameInput);
                popup.appendChild(emailInput);
                popup.appendChild(document.createElement("br")); // Line break for layout
                popup.appendChild(subscribeButton);
                document.body.appendChild(popup);
                setTimeout(() => {
                  closeButton.click();
              }, Number(timeOnPage) * 1000);
              
              }
            }
            if (triggerType === "Date And Time") {

              const currentDate = new Date(); // Get the current date
              const currentSecond = currentDate.getSeconds(); // Get the current seconds                 
              console.log("startDate", startDate, "endDate", endDate, "currentDate", currentDate);
            
              if (
                selectedOption === "Onsite Action" &&
                onsiteAction === "Content Unlock" &&
                currentDate >= startDate &&
                currentDate <= endDate
              ) {
                const backgroundLock = document.createElement("div");
                backgroundLock.style.position = "fixed";
                backgroundLock.style.top = "0";
                backgroundLock.style.left = "0";
                backgroundLock.style.width = "100%";
                backgroundLock.style.height = "100%";
                backgroundLock.style.backgroundColor = "rgba(0, 0, 0, 0.5)"; // semi-transparent black background
                backgroundLock.style.zIndex = "999"; // Place it above other content
                document.body.appendChild(backgroundLock);
      
                const popup = document.createElement("div");
                const heading = document.createElement("h2");
                const content = document.createElement("p");
                const nameInput = document.createElement("input");
      
                const emailInput = document.createElement("input");
                const subscribeButton = document.createElement("button");
      
                popup.style.position = "absolute";
                popup.style.top = "50%";
                popup.style.left = "50%";
                popup.style.transform = "translate(-50%, -50%)";
                popup.style.width = "40%";
                popup.style.height = "40%";
                popup.style.border = "1px solid gray";
                popup.style.backgroundColor = "#fff";
                popup.style.textAlign = "center"; // Center align content
                popup.style.zIndex = "1000"; // Place it above the background lock
                popup.style.overflow = "auto";
                heading.textContent = "${heading}";
                content.textContent = "${popupContent}";
                popup.style.backgroundImage = "url(${imageURL})";

        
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
        
                subscribeButton.addEventListener("click", () => {
                  const email = emailInput.value;
                  console.log("Subscribed email:", email);
                  // Close the popup and remove background lock
                  document.body.removeChild(popup);
                  document.body.removeChild(backgroundLock);
                });
        
                const closeButton = document.createElement("button");
                closeButton.innerHTML = "X";
                closeButton.style.position = "absolute";
                closeButton.style.top = "10px";
                closeButton.style.right = "10px";
                closeButton.style.cursor = "pointer";
        
                closeButton.addEventListener("click", () => {
                  document.body.removeChild(popup);
                  document.body.removeChild(backgroundLock); // Remove the background lock
                });
        
                popup.appendChild(heading);
                popup.appendChild(content);
                popup.appendChild(closeButton);
                popup.appendChild(nameInput);
                popup.appendChild(emailInput);
                popup.appendChild(document.createElement("br")); // Line break for layout
                popup.appendChild(subscribeButton);
                document.body.appendChild(popup);

              }}
                  
                  
             if (triggerType === "scroll") {
              let popUpShown = false;
      
              window.addEventListener("scroll", () => {
                const scrollableHeight =
                  document.documentElement.scrollHeight - window.innerHeight;
                const scrollPercentage = (window.scrollY / scrollableHeight) * 100;
      
                if (!popUpShown && scrollPercentage >= scrollAmountToShow) {
                  // Create a div to cover the background content
                  const backgroundLock = document.createElement("div");
                  backgroundLock.style.position = "fixed";
                  backgroundLock.style.top = "0";
                  backgroundLock.style.left = "0";
                  backgroundLock.style.width = "100%";
                  backgroundLock.style.height = "100%";
                  backgroundLock.style.backgroundColor = "rgba(0, 0, 0, 0.5)"; // semi-transparent black background
                  backgroundLock.style.zIndex = "999"; // Place it above other content
                  document.body.appendChild(backgroundLock);
        
                  const popup = document.createElement("div");
                  const heading = document.createElement("h2");
                  const content = document.createElement("p");
                  const nameInput = document.createElement("input");
        
                  const emailInput = document.createElement("input");
                  const subscribeButton = document.createElement("button");
        
                  popup.style.position = "fixed";
                  popup.style.top = "50%";
                  popup.style.left = "50%";
                  popup.style.transform = "translate(-50%, -50%)";
                  popup.style.width = "40%";
                  popup.style.height = "40%";
                  popup.style.border = "1px solid gray";
                  popup.style.backgroundColor = "#fff";
                  popup.style.textAlign = "center"; // Center align content
                  popup.style.zIndex = "1000"; // Place it above the background lock
                  popup.style.overflow = "auto";
                  heading.textContent = "${heading}";
                  content.textContent = "${popupContent}";
                  popup.style.backgroundImage = "url(${imageURL})";

      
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
      
                  subscribeButton.addEventListener("click", () => {
                    const email = emailInput.value;
                    console.log("Subscribed email:", email);
                    // Close the popup and remove background lock
                    document.body.removeChild(popup);
                    document.body.removeChild(backgroundLock);
                  });
      
                  const closeButton = document.createElement("button");
                  closeButton.innerHTML = "X";
                  closeButton.style.position = "absolute";
                  closeButton.style.top = "10px";
                  closeButton.style.right = "10px";
                  closeButton.style.cursor = "pointer";
      
                  closeButton.addEventListener("click", () => {
                    document.body.removeChild(popup);
                    document.body.removeChild(backgroundLock); // Remove the background lock
                  });
      
                  popup.appendChild(heading);
                  popup.appendChild(content);
                  popup.appendChild(closeButton);
                  popup.appendChild(nameInput);
  
                  popup.appendChild(emailInput);
                  popup.appendChild(document.createElement("br")); // Line break for layout
                  popup.appendChild(subscribeButton);
                  document.body.appendChild(popup);
                  popUpShown = true;
          }
        });
      }
        `;
    } else if (onsiteAction === "Side Bar") {
      contentPopup = `
          let campaignName = "${campaigndesignerName}";
          let onsiteAction = "${onsiteAction}";
          let selectedOption = "${selectedOption}";
          let timeOnPage = "${pageTime}";
          let triggerType = "${triggerType}";
          let scrollAmountToShow = "${scrollPercentage}";
          let startDate = new Date("${startDate}");
            let endDate = new Date("${endDate}"); 

            function getCookie(name) {
              const value = "; " + document.cookie;
              const parts = value.split("; " + name + "=");
              return parts.length === 2 ? parts.pop().split(";").shift() : null;
          }
          
          const userIpCookie = getCookie('userCookie');
          var userIp, regionName, trafficSourceName;
          
          try {
              userIp = JSON.parse(userIpCookie);
              regionName = userIp.region_name;
              trafficSourceName = userIp.trafficSource;
          } catch (error) {
              console.error('Error parsing JSON:', error);
          }
          
          const regionType = regionName === "${region}";
          const trafficSourceType = trafficSourceName === "${trafficSource}";


          const newUserId = ${userData?._id}
          console.log('newUserId: ', newUserId);
          
          console.log('------>userInfo', regionName, trafficSourceName);
          console.log('---->you selected ', "${region}", "${trafficSource}");
                  
          if (
            selectedOption === "Onsite Action" &&
            onsiteAction === "Side Bar" 
          ) {
            if (triggerType === "Time On Page") {
              const popup = document.createElement("div");
              const heading = document.createElement("h2");
              const Content = document.createElement("p");
              const nameInput = document.createElement("input");
              const emailInput = document.createElement("input");
              const subscribeButton = document.createElement("button");

              popup.style.position = "fixed";
              popup.style.overflow = "auto";
              popup.style.top = "30%";
              popup.style.right = "0%";
              popup.style.width = "300px";
              popup.style.height = "50%";
              popup.style.border = "1px solid gray";
              popup.style.backgroundSize = "300px 645px",
              popup.style.backgroundColor = "#fff";
              popup.style.textAlign ="center"

              Content.style.fontSize ="18px";

              heading.style.padding ="10px";
              popup.style.backgroundImage = "url(${imageURL})";
              heading.textContent = "${heading}";
              Content.textContent = "${popupContent}";
  
              nameInput.type = "text";
              nameInput.placeholder = "Enter your name here...";
              nameInput.style.width = "70%";
              nameInput.style.padding = "14px";
              nameInput.style.outline = "none";
              nameInput.style.border = "none";
              nameInput.style.borderRadius = "5px";
              // nameInput.style.marginLeft="24px";
  
            emailInput.type = "email";
            emailInput.placeholder = "Enter your email here...";
            emailInput.style.margin = "8px 0px";
            emailInput.style.width = "70%";
            emailInput.style.padding = "14px";
            emailInput.style.outline = "none";
            emailInput.style.border = "none";
            emailInput.style.borderRadius = "5px";
  
            subscribeButton.textContent = "Subscribe";
            subscribeButton.style.padding = "8px 0px";
            subscribeButton.style.cursor = "pointer";
            subscribeButton.style.backgroundColor = "#007bff"; // Blue color for the button
            subscribeButton.style.color = "#fff";
            subscribeButton.style.border = "none";
            subscribeButton.style.borderRadius = "5px";
            subscribeButton.style.fontSize = "16px";
            // subscribeButton.style.margin = " 0px 26px";
            subscribeButton.style.width = "80%";
  
  
            subscribeButton.addEventListener("click", () => {
              const email = emailInput.value;
              console.log("Subscribed email:", email);
              // Close the popup and remove background lock
              document.body.removeChild(popup);
              document.body.removeChild(backgroundLock);
            });
  
    
                const closeButton = document.createElement("button");
                closeButton.innerHTML = "X";
                closeButton.style.position = "absolute";
                closeButton.style.top = "10px";
                closeButton.style.right = "10px";
                closeButton.style.cursor = "pointer";
      
                closeButton.addEventListener("click", () => {
                  document.body.style.opacity = 1; // Restore opacity
                  document.body.removeChild(popup);
                });
      
                popup.appendChild(heading);
                popup.appendChild(Content);
                popup.appendChild(closeButton);
                popup.appendChild(nameInput);
  
                popup.appendChild(emailInput);
                popup.appendChild(document.createElement("br")); // Line break for layout
  
                popup.appendChild(subscribeButton);
  
                document.body.appendChild(popup);
    
              setTimeout(() => {
                closeButton.click();
              }, Number(timeOnPage) * 1000);
            }
          }
          if (triggerType === "Date And Time") {

            const currentDate = new Date(); // Get the current date
            const currentSecond = currentDate.getSeconds(); // Get the current seconds                 
            console.log("startDate", startDate, "endDate", endDate, "currentDate", currentDate);
          
            if (
              selectedOption === "Onsite Action" &&
              onsiteAction === "Side Bar" &&
              currentDate >= startDate &&
              currentDate <= endDate
            ) {

              const popup = document.createElement("div");
              const heading = document.createElement("h2");
              const Content = document.createElement("p");
              const nameInput = document.createElement("input");
              const emailInput = document.createElement("input");
              const subscribeButton = document.createElement("button");

              popup.style.position = "fixed";
              popup.style.overflow = "auto";
              popup.style.top = "30%";
              popup.style.right = "0%";
              popup.style.width = "300px";
              popup.style.height = "50%";
              popup.style.border = "1px solid gray";
              popup.style.backgroundSize = "300px 645px",
              popup.style.backgroundColor = "#fff";
              popup.style.textAlign ="center"

              Content.style.fontSize ="18px";

              heading.style.padding ="10px";

              popup.style.backgroundImage = "url(${imageURL})";
              heading.textContent = "${heading}";
              Content.textContent = "${popupContent}";
  
              nameInput.type = "text";
              nameInput.placeholder = "Enter your name here...";
              nameInput.style.width = "70%";
              nameInput.style.padding = "14px";
              nameInput.style.outline = "none";
              nameInput.style.border = "none";
              nameInput.style.borderRadius = "5px";
              // nameInput.style.marginLeft="24px";
  
            emailInput.type = "email";
            emailInput.placeholder = "Enter your email here...";
            emailInput.style.margin = "8px 0px";
            emailInput.style.width = "70%";
            emailInput.style.padding = "14px";
            emailInput.style.outline = "none";
            emailInput.style.border = "none";
            emailInput.style.borderRadius = "5px";
  
            subscribeButton.textContent = "Subscribe";
            subscribeButton.style.padding = "8px 0px";
            subscribeButton.style.cursor = "pointer";
            subscribeButton.style.backgroundColor = "#007bff"; // Blue color for the button
            subscribeButton.style.color = "#fff";
            subscribeButton.style.border = "none";
            subscribeButton.style.borderRadius = "5px";
            subscribeButton.style.fontSize = "16px";
            // subscribeButton.style.margin = " 0px 26px";
            subscribeButton.style.width = "80%";
  
  
            subscribeButton.addEventListener("click", () => {
              const email = emailInput.value;
              console.log("Subscribed email:", email);
              // Close the popup and remove background lock
              document.body.removeChild(popup);
              document.body.removeChild(backgroundLock);
            });
  
    
                const closeButton = document.createElement("button");
                closeButton.innerHTML = "X";
                closeButton.style.position = "absolute";
                closeButton.style.top = "10px";
                closeButton.style.right = "10px";
                closeButton.style.cursor = "pointer";
      
                closeButton.addEventListener("click", () => {
                  document.body.style.opacity = 1; // Restore opacity
                  document.body.removeChild(popup);
                });
      
                popup.appendChild(heading);
                popup.appendChild(Content);
                popup.appendChild(closeButton);
                popup.appendChild(nameInput);
  
                popup.appendChild(emailInput);
                popup.appendChild(document.createElement("br")); // Line break for layout
  
                popup.appendChild(subscribeButton);
  
                document.body.appendChild(popup);



            }}

    
          if (triggerType === "Exit intent") {
            let popUpShown = false;
    
            const createPopup = () => {
              const popup = document.createElement("div");
              const heading = document.createElement("h2");
              const Content = document.createElement("p");
              const nameInput = document.createElement("input");
              const emailInput = document.createElement("input");
              const subscribeButton = document.createElement("button");

              popup.style.position = "fixed";
              popup.style.overflow = "auto";
              popup.style.top = "30%";
              popup.style.right = "0%";
              popup.style.width = "300px";
              popup.style.height = "50%";
              popup.style.border = "1px solid gray";
              popup.style.backgroundSize = "300px 645px",
              popup.style.backgroundColor = "#fff";
              popup.style.textAlign ="center"

              Content.style.fontSize ="18px";

              heading.style.padding ="10px";

              popup.style.backgroundImage = "url(${imageURL})";
              heading.textContent = "${heading}";
              Content.textContent = "${popupContent}";
  
              nameInput.type = "text";
              nameInput.placeholder = "Enter your name here...";
              nameInput.style.width = "70%";
              nameInput.style.padding = "14px";
              nameInput.style.outline = "none";
              nameInput.style.border = "none";
              nameInput.style.borderRadius = "5px";
              // nameInput.style.marginLeft="24px";
  
            emailInput.type = "email";
            emailInput.placeholder = "Enter your email here...";
            emailInput.style.margin = "8px 0px";
            emailInput.style.width = "70%";
            emailInput.style.padding = "14px";
            emailInput.style.outline = "none";
            emailInput.style.border = "none";
            emailInput.style.borderRadius = "5px";
  
            subscribeButton.textContent = "Subscribe";
            subscribeButton.style.padding = "8px 0px";
            subscribeButton.style.cursor = "pointer";
            subscribeButton.style.backgroundColor = "#007bff"; // Blue color for the button
            subscribeButton.style.color = "#fff";
            subscribeButton.style.border = "none";
            subscribeButton.style.borderRadius = "5px";
            subscribeButton.style.fontSize = "16px";
            // subscribeButton.style.margin = " 0px 26px";
            subscribeButton.style.width = "80%";
  
  
            subscribeButton.addEventListener("click", () => {
              const email = emailInput.value;
              console.log("Subscribed email:", email);
              // Close the popup and remove background lock
              document.body.removeChild(popup);
              document.body.removeChild(backgroundLock);
            });
  
    
                const closeButton = document.createElement("button");
                closeButton.innerHTML = "X";
                closeButton.style.position = "absolute";
                closeButton.style.top = "10px";
                closeButton.style.right = "10px";
                closeButton.style.cursor = "pointer";
      
                closeButton.addEventListener("click", () => {
                  document.body.style.opacity = 1; // Restore opacity
                  document.body.removeChild(popup);
                });
      
                popup.appendChild(heading);
                popup.appendChild(Content);
                popup.appendChild(closeButton);
                popup.appendChild(nameInput);
  
                popup.appendChild(emailInput);
                popup.appendChild(document.createElement("br")); // Line break for layout
  
                popup.appendChild(subscribeButton);
  
                document.body.appendChild(popup);
              popUpShown = true;
            };
            document.addEventListener("mouseout", function (evt) {
              if (evt.toElement == null && evt.relatedTarget == null) {
                createPopup(); // Call createPopup when mouse leaves the window
              }
            });
          }
          if (triggerType === "scroll") {
            let popUpShown = false;
    
            window.addEventListener("scroll", () => {
              const scrollableHeight =
                document.documentElement.scrollHeight - window.innerHeight;
              const scrollPercentage =
                (window.scrollY / scrollableHeight) * 100;

              if (!popUpShown && scrollPercentage >= scrollAmountToShow) {
                const popup = document.createElement("div");
              const heading = document.createElement("h2");
              const Content = document.createElement("p");
              const nameInput = document.createElement("input");
              const emailInput = document.createElement("input");
              const subscribeButton = document.createElement("button");

              popup.style.position = "fixed";              popup.style.overflow = "auto";
              popup.style.top = "30%";
              popup.style.right = "0%";
              popup.style.width = "300px";
              popup.style.height = "50%";
              popup.style.border = "1px solid gray";
              popup.style.backgroundSize = "300px 645px",
              popup.style.backgroundColor = "#fff";
              popup.style.textAlign ="center"

              Content.style.fontSize ="18px";

              heading.style.padding ="10px";

              popup.style.backgroundImage = "url(${imageURL})";
              heading.textContent = "${heading}";
              Content.textContent = "${popupContent}";
  
              nameInput.type = "text";
              nameInput.placeholder = "Enter your name here...";
              nameInput.style.width = "70%";
              nameInput.style.padding = "14px";
              nameInput.style.outline = "none";
              nameInput.style.border = "none";
              nameInput.style.borderRadius = "5px";
              // nameInput.style.marginLeft="24px";
  
            emailInput.type = "email";
            emailInput.placeholder = "Enter your email here...";
            emailInput.style.margin = "8px 0px";
            emailInput.style.width = "70%";
            emailInput.style.padding = "14px";
            emailInput.style.outline = "none";
            emailInput.style.border = "none";
            emailInput.style.borderRadius = "5px";
  
            subscribeButton.textContent = "Subscribe";
            subscribeButton.style.padding = "8px 0px";
            subscribeButton.style.cursor = "pointer";
            subscribeButton.style.backgroundColor = "#007bff"; // Blue color for the button
            subscribeButton.style.color = "#fff";
            subscribeButton.style.border = "none";
            subscribeButton.style.borderRadius = "5px";
            subscribeButton.style.fontSize = "16px";
            // subscribeButton.style.margin = " 0px 26px";
            subscribeButton.style.width = "80%";
  
  
            subscribeButton.addEventListener("click", () => {
              const email = emailInput.value;
              console.log("Subscribed email:", email);
              // Close the popup and remove background lock
              document.body.removeChild(popup);
              document.body.removeChild(backgroundLock);
            });
  
    
                const closeButton = document.createElement("button");
                closeButton.innerHTML = "X";
                closeButton.style.position = "absolute";
                closeButton.style.top = "10px";
                closeButton.style.right = "10px";
                closeButton.style.cursor = "pointer";
      
                closeButton.addEventListener("click", () => {
                  document.body.style.opacity = 1; // Restore opacity
                  document.body.removeChild(popup);
                });
      
                popup.appendChild(heading);
                popup.appendChild(Content);
                popup.appendChild(closeButton);
                popup.appendChild(nameInput);
  
                popup.appendChild(emailInput);
                popup.appendChild(document.createElement("br")); // Line break for layout
  
                popup.appendChild(subscribeButton);
  
                document.body.appendChild(popup);
                popUpShown = true;
              }
            });
          }
      `;
    } else if (onsiteAction === "Floating Bar") {
      contentPopup = `
         let campaignName = "${campaigndesignerName}";
         let onsiteAction = "${onsiteAction}";
         let selectedOption = "${selectedOption}";
         let timeOnPage = "${pageTime}";
         let triggerType = "${triggerType}";
         let scrollAmountToShow = "${scrollPercentage}";
         let startDate = new Date("${startDate}");
         let endDate = new Date("${endDate}"); 
                 
         function getCookie(name) {
          const value = "; " + document.cookie;
          const parts = value.split("; " + name + "=");
          return parts.length === 2 ? parts.pop().split(";").shift() : null;
      }
      
      const userIpCookie = getCookie('userCookie');
      var userIp, regionName, trafficSourceName;
      
      try {
          userIp = JSON.parse(userIpCookie);
          regionName = userIp.region_name;
          trafficSourceName = userIp.trafficSource;
      } catch (error) {
          console.error('Error parsing JSON:', error);
      }
      
      const regionType = regionName === "${region}";
      const trafficSourceType = trafficSourceName === "${trafficSource}";

      const newUserId = ${userData?._id}
      console.log('newUserId: ', newUserId);
      
      console.log('------>userInfo', regionName, trafficSourceName);
      console.log('---->you selected ', "${region}", "${trafficSource}");
         if (
           selectedOption === "Onsite Action" &&
           onsiteAction === "Floating Bar"  
         ) {
           if (triggerType === "Time On Page") {
            const popup = document.createElement("div");
            const heading = document.createElement("h2");
            const Content = document.createElement("p");
            const emailInput = document.createElement("input");
            const subscribeButton = document.createElement("button");
  
            popup.style.position = "fixed";
            popup.style.overflow = "auto";
            popup.style.top = "77%";
            popup.style.right = "0%";
            popup.style.width = "100%";
            popup.style.height = "23%";
            popup.style.border = "2px solid #000";
            popup.style.backgroundColor = "#fff";
            (popup.style.backgroundSize = "300px 645px"),
              (popup.style.border = "1px solid gray");
            popup.style.backgroundColor = "#fff";
            popup.style.display = "flex";
            popup.style.alignItems = "center";
  
            Content.style.padding = "10px";
            heading.style.padding = "10px";
             popup.style.backgroundImage = "url(${imageURL})";
             heading.textContent = "${heading}";
             heading.style.padding = "10px";
             heading.style.marginTop = "10px";
             heading.style.width = "45%";
             heading.style.fontSize = "28px";

             Content.textContent = "${popupContent}";
             Content.style.padding = "10px";
          Content.style.fontStyle = "normal";
          Content.style.fontSize = "24px";
          Content.style.color = "white";
          Content.style.width = "40%";

          emailInput.type = "email";
          emailInput.placeholder = "Enter your email here...";
          emailInput.style.margin = "8px 0";
          emailInput.style.width = "40%";
          emailInput.style.padding = "14px";
          emailInput.style.outline = "none";
          emailInput.style.border = "none";
          emailInput.style.borderRadius = "5px";

          subscribeButton.textContent = "Subscribe";
          subscribeButton.style.padding = "8px 20px";
          subscribeButton.style.padding = "10px";

          subscribeButton.style.cursor = "pointer";
          subscribeButton.style.backgroundColor = "#007bff"; // Blue color for the button
          subscribeButton.style.color = "#fff";
          subscribeButton.style.border = "none";
          subscribeButton.style.borderRadius = "5px";
          subscribeButton.style.fontSize = "16px";
          subscribeButton.style.margin = "0px 10px 0px 10px";

          subscribeButton.addEventListener("click", () => {
            const email = emailInput.value;
            console.log("Subscribed email:", email);
            // Close the popup and remove background lock
            document.body.removeChild(popup);
            document.body.removeChild(backgroundLock);
          });

 
             const closeButton = document.createElement("button");
             closeButton.innerHTML = "X";
             closeButton.style.position = "absolute";
             closeButton.style.top = "10px";
             closeButton.style.right = "10px";
             closeButton.style.cursor = "pointer";
   
             closeButton.addEventListener("click", () => {
               document.body.style.opacity = 1; // Restore opacity
               document.body.removeChild(popup);
             });
   
             popup.appendChild(heading);
             popup.appendChild(Content);
             popup.appendChild(closeButton);
             popup.appendChild(emailInput);
             popup.appendChild(document.createElement("br")); // Line break for layout
             popup.appendChild(subscribeButton);
             document.body.appendChild(popup);
   
             setTimeout(() => {
               closeButton.click();
             }, Number(timeOnPage) * 1000);
           }
         }

         if (triggerType === "Date And Time") {

          const currentDate = new Date(); // Get the current date
          const currentSecond = currentDate.getSeconds(); // Get the current seconds                 
          console.log("startDate", startDate, "endDate", endDate, "currentDate", currentDate);
        
          if (
            selectedOption === "Onsite Action" &&
            onsiteAction === "Floating Bar" &&
            currentDate >= startDate &&
            currentDate <= endDate
          ) {
         
            const popup = document.createElement("div");
                        const heading = document.createElement("h2");
                        const Content = document.createElement("p");
                        const emailInput = document.createElement("input");
                        const subscribeButton = document.createElement("button");
              
                        popup.style.position = "fixed";
                        popup.style.overflow = "auto";
                        popup.style.top = "77%";
                        popup.style.right = "0%";
                        popup.style.width = "100%";
                        popup.style.height = "23%";
                        popup.style.border = "2px solid #000";
                        popup.style.backgroundColor = "#fff";
                        (popup.style.backgroundSize = "300px 645px"),
                          (popup.style.border = "1px solid gray");
                        popup.style.backgroundColor = "#fff";
                        popup.style.display = "flex";
                        popup.style.alignItems = "center";
              
                        Content.style.padding = "10px";
                        heading.style.padding = "10px";
                         popup.style.backgroundImage = "url(${imageURL})";
                         heading.textContent = "${heading}";
                         heading.style.padding = "10px";
                         heading.style.marginTop = "10px";
                         heading.style.width = "45%";
                         heading.style.fontSize = "28px";
            
                         Content.textContent = "${popupContent}";
                         Content.style.padding = "10px";
                      Content.style.fontStyle = "normal";
                      Content.style.fontSize = "24px";
                      Content.style.color = "white";
                      Content.style.width = "40%";
            
                      emailInput.type = "email";
                      emailInput.placeholder = "Enter your email here...";
                      emailInput.style.margin = "8px 0";
                      emailInput.style.width = "40%";
                      emailInput.style.padding = "14px";
                      emailInput.style.outline = "none";
                      emailInput.style.border = "none";
                      emailInput.style.borderRadius = "5px";
            
                      subscribeButton.textContent = "Subscribe";
                      subscribeButton.style.padding = "8px 20px";
                      subscribeButton.style.padding = "10px";
            
                      subscribeButton.style.cursor = "pointer";
                      subscribeButton.style.backgroundColor = "#007bff"; // Blue color for the button
                      subscribeButton.style.color = "#fff";
                      subscribeButton.style.border = "none";
                      subscribeButton.style.borderRadius = "5px";
                      subscribeButton.style.fontSize = "16px";
                      subscribeButton.style.margin = "0px 10px 0px 10px";
            
                      subscribeButton.addEventListener("click", () => {
                        const email = emailInput.value;
                        console.log("Subscribed email:", email);
                        // Close the popup and remove background lock
                        document.body.removeChild(popup);
                        document.body.removeChild(backgroundLock);
                      });
            
             
                         const closeButton = document.createElement("button");
                         closeButton.innerHTML = "X";
                         closeButton.style.position = "absolute";
                         closeButton.style.top = "10px";
                         closeButton.style.right = "10px";
                         closeButton.style.cursor = "pointer";
               
                         closeButton.addEventListener("click", () => {
                           document.body.style.opacity = 1; // Restore opacity
                           document.body.removeChild(popup);
                         });
               
                         popup.appendChild(heading);
                         popup.appendChild(Content);
                         popup.appendChild(closeButton);
                         popup.appendChild(emailInput);
                         popup.appendChild(document.createElement("br")); // Line break for layout
                         popup.appendChild(subscribeButton);
                         document.body.appendChild(popup);
          
          }}
   
         if (triggerType === "Exit intent") {
           let popUpShown = false;
   
           const createPopup = () => {
            const popup = document.createElement("div");
            const heading = document.createElement("h2");
            const Content = document.createElement("p");
            const emailInput = document.createElement("input");
            const subscribeButton = document.createElement("button");
  
            popup.style.position = "fixed";
            popup.style.overflow = "auto";
            popup.style.top = "77%";
            popup.style.right = "0%";
            popup.style.width = "100%";
            popup.style.height = "23%";
            popup.style.border = "2px solid #000";
            popup.style.backgroundColor = "#fff";
            (popup.style.backgroundSize = "300px 645px"),
              (popup.style.border = "1px solid gray");
            popup.style.backgroundColor = "#fff";
            popup.style.display = "flex";
            popup.style.alignItems = "center";
  
            Content.style.padding = "10px";
            heading.style.padding = "10px";
             popup.style.backgroundImage = "url(${imageURL})";
             heading.textContent = "${heading}";
             heading.style.padding = "10px";
             heading.style.marginTop = "10px";
             heading.style.width = "45%";
             heading.style.fontSize = "28px";

             Content.textContent = "${popupContent}";
             Content.style.padding = "10px";
          Content.style.fontStyle = "normal";
          Content.style.fontSize = "24px";
          Content.style.color = "white";
          Content.style.width = "40%";

          emailInput.type = "email";
          emailInput.placeholder = "Enter your email here...";
          emailInput.style.margin = "8px 0";
          emailInput.style.width = "40%";
          emailInput.style.padding = "14px";
          emailInput.style.outline = "none";
          emailInput.style.border = "none";
          emailInput.style.borderRadius = "5px";

          subscribeButton.textContent = "Subscribe";
          subscribeButton.style.padding = "8px 20px";
          subscribeButton.style.padding = "10px";

          subscribeButton.style.cursor = "pointer";
          subscribeButton.style.backgroundColor = "#007bff"; // Blue color for the button
          subscribeButton.style.color = "#fff";
          subscribeButton.style.border = "none";
          subscribeButton.style.borderRadius = "5px";
          subscribeButton.style.fontSize = "16px";
          subscribeButton.style.margin = "0px 10px 0px 10px";

          subscribeButton.addEventListener("click", () => {
            const email = emailInput.value;
            console.log("Subscribed email:", email);
            // Close the popup and remove background lock
            document.body.removeChild(popup);
            document.body.removeChild(backgroundLock);
          });

 
             const closeButton = document.createElement("button");
             closeButton.innerHTML = "X";
             closeButton.style.position = "absolute";
             closeButton.style.top = "10px";
             closeButton.style.right = "10px";
             closeButton.style.cursor = "pointer";
   
             closeButton.addEventListener("click", () => {
               document.body.style.opacity = 1; // Restore opacity
               document.body.removeChild(popup);
             });
   
             popup.appendChild(heading);
             popup.appendChild(Content);
             popup.appendChild(closeButton);
             popup.appendChild(emailInput);
             popup.appendChild(document.createElement("br")); // Line break for layout
             popup.appendChild(subscribeButton);
             document.body.appendChild(popup);
             popUpShown = true;
           };
           document.addEventListener("mouseout", function (evt) {
             if (evt.toElement == null && evt.relatedTarget == null) {
               createPopup(); // Call createPopup when mouse leaves the window
             }
           });
         }
         if (triggerType === "scroll") {
           let popUpShown = false;
   
           window.addEventListener("scroll", () => {
             const scrollableHeight =
               document.documentElement.scrollHeight - window.innerHeight;
             const scrollPercentage =
               (window.scrollY / scrollableHeight) * 100;

             if (!popUpShown && scrollPercentage >= scrollAmountToShow) {
              const popup = document.createElement("div");
              const heading = document.createElement("h2");
              const Content = document.createElement("p");
              const emailInput = document.createElement("input");
              const subscribeButton = document.createElement("button");
    
              popup.style.position = "fixed";
              popup.style.overflow = "auto";
              popup.style.top = "77%";
              popup.style.right = "0%";
              popup.style.width = "100%";
              popup.style.height = "23%";
              popup.style.border = "2px solid #000";
              popup.style.backgroundColor = "#fff";
              (popup.style.backgroundSize = "300px 645px"),
                (popup.style.border = "1px solid gray");
              popup.style.backgroundColor = "#fff";
              popup.style.display = "flex";
              popup.style.alignItems = "center";
    
              Content.style.padding = "10px";
              heading.style.padding = "10px";
               popup.style.backgroundImage = "url(${imageURL})";
               heading.textContent = "${heading}";
               heading.style.padding = "10px";
               heading.style.marginTop = "10px";
               heading.style.width = "45%";
               heading.style.fontSize = "28px";
  
               Content.textContent = "${popupContent}";
               Content.style.padding = "10px";
            Content.style.fontStyle = "normal";
            Content.style.fontSize = "24px";
            Content.style.color = "white";
            Content.style.width = "40%";
  
            emailInput.type = "email";
            emailInput.placeholder = "Enter your email here...";
            emailInput.style.margin = "8px 0";
            emailInput.style.width = "40%";
            emailInput.style.padding = "14px";
            emailInput.style.outline = "none";
            emailInput.style.border = "none";
            emailInput.style.borderRadius = "5px";
  
            subscribeButton.textContent = "Subscribe";
            subscribeButton.style.padding = "8px 20px";
            subscribeButton.style.padding = "10px";
  
            subscribeButton.style.cursor = "pointer";
            subscribeButton.style.backgroundColor = "#007bff"; // Blue color for the button
            subscribeButton.style.color = "#fff";
            subscribeButton.style.border = "none";
            subscribeButton.style.borderRadius = "5px";
            subscribeButton.style.fontSize = "16px";
            subscribeButton.style.margin = "0px 10px 0px 10px";
  
            subscribeButton.addEventListener("click", () => {
              const email = emailInput.value;
              console.log("Subscribed email:", email);
              // Close the popup and remove background lock
              document.body.removeChild(popup);
              document.body.removeChild(backgroundLock);
            });
  
   
               const closeButton = document.createElement("button");
               closeButton.innerHTML = "X";
               closeButton.style.position = "absolute";
               closeButton.style.top = "10px";
               closeButton.style.right = "10px";
               closeButton.style.cursor = "pointer";
     
               closeButton.addEventListener("click", () => {
                 document.body.style.opacity = 1; // Restore opacity
                 document.body.removeChild(popup);
               });
     
               popup.appendChild(heading);
               popup.appendChild(Content);
               popup.appendChild(closeButton);
               popup.appendChild(emailInput);
               popup.appendChild(document.createElement("br")); // Line break for layout
               popup.appendChild(subscribeButton);
               document.body.appendChild(popup);
               popUpShown = true;
             }
           });
         }
     `;
    } else if (onsiteAction === "Inline Form") {
      contentPopup = `
       let campaignName = "${campaigndesignerName}";
       let onsiteAction = "${onsiteAction}";
       let selectedOption = "${selectedOption}";
       let timeOnPage = "${pageTime}";
       let triggerType = "${triggerType}";
       let scrollAmountToShow = "${scrollPercentage}";
       let startDate = new Date("${startDate}");
       let endDate = new Date("${endDate}"); 

       function getCookie(name) {
        const value = "; " + document.cookie;
        const parts = value.split("; " + name + "=");
        return parts.length === 2 ? parts.pop().split(";").shift() : null;
    }
    
    const userIpCookie = getCookie('userCookie');
    var userIp, regionName, trafficSourceName;
    
    try {
        userIp = JSON.parse(userIpCookie);
        regionName = userIp.region_name;
        trafficSourceName = userIp.trafficSource;
    } catch (error) {
        console.error('Error parsing JSON:', error);
    }
    
    const regionType = regionName === "${region}";
    const trafficSourceType = trafficSourceName === "${trafficSource}";

    const newUserId = ${userData?._id}
    console.log('newUserId: ', newUserId);
    
    console.log('------>userInfo', regionName, trafficSourceName);
    console.log('---->you selected ', "${region}", "${trafficSource}");
               
       if (
         selectedOption === "Onsite Action" &&
         onsiteAction === "Inline Form" 
       ) {
         if (triggerType === "Time On Page") {
          const popup = document.createElement("div");
            const headingContentDiv = document.createElement("div");
            const formDiv = document.createElement("div");
            const heading = document.createElement("h2");
            const Content = document.createElement("p");
            const nameInput = document.createElement("input");
            const emailInput = document.createElement("input");
            const subscribeButton = document.createElement("button");

            popup.style.position = "fixed";
            popup.style.overflow = "auto";
            popup.style.top = "26%";
            popup.style.right = "0%";
            popup.style.width = "100%";
            popup.style.height = "24%";
            popup.style.border = "2px solid #000";
            popup.style.backgroundColor = "#fff";
            (popup.style.backgroundSize = "300px 645px"),
              (popup.style.border = "1px solid gray");
            popup.style.backgroundColor = "#fff";
            popup.style.display = "flex";
            popup.style.alignItems = "center";

           popup.style.backgroundImage = "url(${imageURL})";
           heading.textContent = "${heading}";
           heading.style.paddingLeft = "24px";
          heading.style.marginTop = "10px";
          heading.style.width = "max-content";
          heading.style.fontSize = "28px";

           Content.textContent = "${popupContent}";
           Content.style.paddingLeft = "50px";
           Content.style.fontStyle = "normal";
           Content.style.fontSize = "24px";
           Content.style.color = "white";
           Content.style.width = "78%";


        nameInput.type = "text";
            nameInput.placeholder = "Enter your name here...";
            nameInput.style.width = "70%";
            nameInput.style.padding = "10px";
            nameInput.style.outline = "none";
            nameInput.style.border = "none";
            nameInput.style.borderRadius = "5px";

            emailInput.type = "email";
            emailInput.placeholder = "Enter your email here...";
            emailInput.style.margin = "8px 0";
            emailInput.style.width = "70%";
            emailInput.style.padding = "10px";
            emailInput.style.outline = "none";
            emailInput.style.border = "none";
            emailInput.style.borderRadius = "5px";

            subscribeButton.textContent = "Subscribe";
            subscribeButton.style.width = "72%";
            subscribeButton.style.padding = "10px";
            subscribeButton.style.cursor = "pointer";
            subscribeButton.style.backgroundColor = "#007bff";
                   subscribeButton.style.color = "#fff";
            subscribeButton.style.border = "none";
            subscribeButton.style.borderRadius = "5px";
            subscribeButton.style.fontSize = "16px";
            subscribeButton.style.margin = "0px 10px 0px 10px";

            subscribeButton.addEventListener("click", () => {
              const email = emailInput.value;
              console.log("Subscribed email:", email);
          
              document.body.removeChild(popup);
              document.body.removeChild(backgroundLock);
            });

            formDiv.style.display = "flex";
            formDiv.style.flexDirection = "column";
            formDiv.style.alignItems = "center";
            // formDiv.style.marginTop = "20px";
            formDiv.style.width = "70%";

            // headingContentDiv.style.width = "80%";
            headingContentDiv.appendChild(heading);
            headingContentDiv.appendChild(Content);

            formDiv.appendChild(nameInput);
            formDiv.appendChild(emailInput);
            formDiv.appendChild(subscribeButton);

            const closeButton = document.createElement("button");
            closeButton.innerHTML = "X";
            closeButton.style.position = "absolute";
            closeButton.style.top = "10px";
            closeButton.style.right = "10px";
            closeButton.style.cursor = "pointer";

            closeButton.addEventListener("click", () => {
              document.body.style.opacity = 1; // Restore opacity
              document.body.removeChild(popup);
            });

            popup.appendChild(closeButton);
            popup.appendChild(headingContentDiv);
            popup.appendChild(formDiv);
            document.body.appendChild(popup);
 
           setTimeout(() => {
             closeButton.click();
           }, Number(timeOnPage) * 1000);
         }
       }
 
       if (triggerType === "Date And Time") {

        const currentDate = new Date(); // Get the current date
        const currentSecond = currentDate.getSeconds(); // Get the current seconds                 
        console.log("startDate", startDate, "endDate", endDate, "currentDate", currentDate);
      
        if (
          selectedOption === "Onsite Action" &&
          onsiteAction === "Inline Form" &&
          currentDate >= startDate &&
          currentDate <= endDate
           ){
            const popup = document.createElement("div");
            const headingContentDiv = document.createElement("div");
            const formDiv = document.createElement("div");
            const heading = document.createElement("h2");
            const Content = document.createElement("p");
            const nameInput = document.createElement("input");
            const emailInput = document.createElement("input");
            const subscribeButton = document.createElement("button");

            popup.style.position = "fixed";
            popup.style.overflow = "auto";
            popup.style.top = "26%";
            popup.style.right = "0%";
            popup.style.width = "100%";
            popup.style.height = "24%";
            popup.style.border = "2px solid #000";
            popup.style.backgroundColor = "#fff";
            (popup.style.backgroundSize = "300px 645px"),
              (popup.style.border = "1px solid gray");
            popup.style.backgroundColor = "#fff";
            popup.style.display = "flex";
            popup.style.alignItems = "center";

             popup.style.backgroundImage = "url(${imageURL})";
             heading.textContent = "${heading}";
             heading.style.paddingLeft = "24px";
            heading.style.marginTop = "10px";
            heading.style.width = "max-content";
            heading.style.fontSize = "28px";

             Content.textContent = "${popupContent}";
             Content.style.paddingLeft = "50px";
             Content.style.fontStyle = "normal";
             Content.style.fontSize = "24px";
             Content.style.color = "white";
             Content.style.width = "78%";
 
             nameInput.type = "text";
             nameInput.placeholder = "Enter your name here...";
             nameInput.style.width = "70%";
             nameInput.style.padding = "10px";
             nameInput.style.outline = "none";
             nameInput.style.border = "none";
             nameInput.style.borderRadius = "5px";
 
             emailInput.type = "email";
             emailInput.placeholder = "Enter your email here...";
             emailInput.style.margin = "8px 0";
             emailInput.style.width = "70%";
             emailInput.style.padding = "10px";
             emailInput.style.outline = "none";
             emailInput.style.border = "none";
             emailInput.style.borderRadius = "5px";
 
             subscribeButton.textContent = "Subscribe";
             subscribeButton.style.width = "72%";
             subscribeButton.style.padding = "10px";
             subscribeButton.style.cursor = "pointer";
             subscribeButton.style.backgroundColor = "#007bff";
                    subscribeButton.style.color = "#fff";
             subscribeButton.style.border = "none";
             subscribeButton.style.borderRadius = "5px";
             subscribeButton.style.fontSize = "16px";
             subscribeButton.style.margin = "0px 10px 0px 10px";
 
             subscribeButton.addEventListener("click", () => {
               const email = emailInput.value;
               console.log("Subscribed email:", email);
           
               document.body.removeChild(popup);
               document.body.removeChild(backgroundLock);
             });
 
             formDiv.style.display = "flex";
             formDiv.style.flexDirection = "column";
             formDiv.style.alignItems = "center";
             // formDiv.style.marginTop = "20px";
             formDiv.style.width = "70%";
 
             // headingContentDiv.style.width = "80%";
             headingContentDiv.appendChild(heading);
             headingContentDiv.appendChild(Content);
 
             formDiv.appendChild(nameInput);
             formDiv.appendChild(emailInput);
             formDiv.appendChild(subscribeButton);
 
             const closeButton = document.createElement("button");
             closeButton.innerHTML = "X";
             closeButton.style.position = "absolute";
             closeButton.style.top = "10px";
             closeButton.style.right = "10px";
             closeButton.style.cursor = "pointer";
 
             closeButton.addEventListener("click", () => {
               document.body.style.opacity = 1; // Restore opacity
               document.body.removeChild(popup);
             });
 
             popup.appendChild(closeButton);
             popup.appendChild(headingContentDiv);
             popup.appendChild(formDiv);
             document.body.appendChild(popup);
           }

        }
       if (triggerType === "Exit intent") {
         let popUpShown = false;
 
         const createPopup = () => {
          const popup = document.createElement("div");
          const headingContentDiv = document.createElement("div");
          const formDiv = document.createElement("div");
          const heading = document.createElement("h2");
          const Content = document.createElement("p");
          const nameInput = document.createElement("input");
          const emailInput = document.createElement("input");
          const subscribeButton = document.createElement("button");

          popup.style.position = "fixed";
          popup.style.overflow = "auto";
          popup.style.top = "26%";
          popup.style.right = "0%";
          popup.style.width = "100%";
          popup.style.height = "24%";
          popup.style.border = "2px solid #000";
          popup.style.backgroundColor = "#fff";
          (popup.style.backgroundSize = "300px 645px"),
            (popup.style.border = "1px solid gray");
          popup.style.backgroundColor = "#fff";
          popup.style.display = "flex";
          popup.style.alignItems = "center";

           popup.style.backgroundImage = "url(${imageURL})";
           heading.textContent = "${heading}";
           heading.style.paddingLeft = "24px";
          heading.style.marginTop = "10px";
          heading.style.width = "max-content";
          heading.style.fontSize = "28px";

           Content.textContent = "${popupContent}";
           Content.style.paddingLeft = "50px";
           Content.style.fontStyle = "normal";
           Content.style.fontSize = "24px";
           Content.style.color = "white";
           Content.style.width = "78%";

           nameInput.type = "text";
           nameInput.placeholder = "Enter your name here...";
           nameInput.style.width = "70%";
           nameInput.style.padding = "10px";
           nameInput.style.outline = "none";
           nameInput.style.border = "none";
           nameInput.style.borderRadius = "5px";

           emailInput.type = "email";
           emailInput.placeholder = "Enter your email here...";
           emailInput.style.margin = "8px 0";
           emailInput.style.width = "70%";
           emailInput.style.padding = "10px";
           emailInput.style.outline = "none";
           emailInput.style.border = "none";
           emailInput.style.borderRadius = "5px";

           subscribeButton.textContent = "Subscribe";
           subscribeButton.style.width = "72%";
           subscribeButton.style.padding = "10px";
           subscribeButton.style.cursor = "pointer";
           subscribeButton.style.backgroundColor = "#007bff";
                  subscribeButton.style.color = "#fff";
           subscribeButton.style.border = "none";
           subscribeButton.style.borderRadius = "5px";
           subscribeButton.style.fontSize = "16px";
           subscribeButton.style.margin = "0px 10px 0px 10px";

           subscribeButton.addEventListener("click", () => {
             const email = emailInput.value;
             console.log("Subscribed email:", email);
         
             document.body.removeChild(popup);
             document.body.removeChild(backgroundLock);
           });

           formDiv.style.display = "flex";
           formDiv.style.flexDirection = "column";
           formDiv.style.alignItems = "center";
           // formDiv.style.marginTop = "20px";
           formDiv.style.width = "70%";

           // headingContentDiv.style.width = "80%";
           headingContentDiv.appendChild(heading);
           headingContentDiv.appendChild(Content);

           formDiv.appendChild(nameInput);
           formDiv.appendChild(emailInput);
           formDiv.appendChild(subscribeButton);

           const closeButton = document.createElement("button");
           closeButton.innerHTML = "X";
           closeButton.style.position = "absolute";
           closeButton.style.top = "10px";
           closeButton.style.right = "10px";
           closeButton.style.cursor = "pointer";

           closeButton.addEventListener("click", () => {
             document.body.style.opacity = 1; // Restore opacity
             document.body.removeChild(popup);
           });

           popup.appendChild(closeButton);
           popup.appendChild(headingContentDiv);
           popup.appendChild(formDiv);
           document.body.appendChild(popup);
           popUpShown = true;
         };
         document.addEventListener("mouseout", function (evt) {
           if (evt.toElement == null && evt.relatedTarget == null) {
             createPopup(); // Call createPopup when mouse leaves the window
           }
         });
       }
       if (triggerType === "scroll") {
         let popUpShown = false;
 
         window.addEventListener("scroll", () => {
           const scrollableHeight =
             document.documentElement.scrollHeight - window.innerHeight;
           const scrollPercentage =
             (window.scrollY / scrollableHeight) * 100;

           if (!popUpShown && scrollPercentage >= scrollAmountToShow) {
            const popup = document.createElement("div");
            const headingContentDiv = document.createElement("div");
            const formDiv = document.createElement("div");
            const heading = document.createElement("h2");
            const Content = document.createElement("p");
            const nameInput = document.createElement("input");
            const emailInput = document.createElement("input");
            const subscribeButton = document.createElement("button");

            popup.style.position = "fixed";
            popup.style.overflow = "auto";
            popup.style.top = "26%";
            popup.style.right = "0%";
            popup.style.width = "100%";
            popup.style.height = "24%";
            popup.style.border = "2px solid #000";
            popup.style.backgroundColor = "#fff";
            (popup.style.backgroundSize = "300px 645px"),
              (popup.style.border = "1px solid gray");
            popup.style.backgroundColor = "#fff";
            popup.style.display = "flex";
            popup.style.alignItems = "center";

             popup.style.backgroundImage = "url(${imageURL})";
             heading.textContent = "${heading}";
             heading.style.paddingLeft = "24px";
            heading.style.marginTop = "10px";
            heading.style.width = "max-content";
            heading.style.fontSize = "28px";

             Content.textContent = "${popupContent}";
             Content.style.paddingLeft = "50px";
             Content.style.fontStyle = "normal";
             Content.style.fontSize = "24px";
             Content.style.color = "white";
             Content.style.width = "78%";
 
             nameInput.type = "text";
             nameInput.placeholder = "Enter your name here...";
             nameInput.style.width = "70%";
             nameInput.style.padding = "10px";
             nameInput.style.outline = "none";
             nameInput.style.border = "none";
             nameInput.style.borderRadius = "5px";
 
             emailInput.type = "email";
             emailInput.placeholder = "Enter your email here...";
             emailInput.style.margin = "8px 0";
             emailInput.style.width = "70%";
             emailInput.style.padding = "10px";
             emailInput.style.outline = "none";
             emailInput.style.border = "none";
             emailInput.style.borderRadius = "5px";
 
             subscribeButton.textContent = "Subscribe";
             subscribeButton.style.width = "72%";
             subscribeButton.style.padding = "10px";
             subscribeButton.style.cursor = "pointer";
             subscribeButton.style.backgroundColor = "#007bff";
                    subscribeButton.style.color = "#fff";
             subscribeButton.style.border = "none";
             subscribeButton.style.borderRadius = "5px";
             subscribeButton.style.fontSize = "16px";
             subscribeButton.style.margin = "0px 10px 0px 10px";
 
             subscribeButton.addEventListener("click", () => {
               const email = emailInput.value;
               console.log("Subscribed email:", email);
           
               document.body.removeChild(popup);
               document.body.removeChild(backgroundLock);
             });
 
             formDiv.style.display = "flex";
             formDiv.style.flexDirection = "column";
             formDiv.style.alignItems = "center";
             // formDiv.style.marginTop = "20px";
             formDiv.style.width = "70%";
 
             // headingContentDiv.style.width = "80%";
             headingContentDiv.appendChild(heading);
             headingContentDiv.appendChild(Content);
 
             formDiv.appendChild(nameInput);
             formDiv.appendChild(emailInput);
             formDiv.appendChild(subscribeButton);
 
             const closeButton = document.createElement("button");
             closeButton.innerHTML = "X";
             closeButton.style.position = "absolute";
             closeButton.style.top = "10px";
             closeButton.style.right = "10px";
             closeButton.style.cursor = "pointer";
 
             closeButton.addEventListener("click", () => {
               document.body.style.opacity = 1; // Restore opacity
               document.body.removeChild(popup);
             });
 
             popup.appendChild(closeButton);
             popup.appendChild(headingContentDiv);
             popup.appendChild(formDiv);
             document.body.appendChild(popup);
             popUpShown = true;
           }
         });
       }
   `;
    } else if (onsiteAction === "Side In scroll Bar") {
      contentPopup = `
          let campaignName = "${campaigndesignerName}";
          let onsiteAction = "${onsiteAction}";
          let selectedOption = "${selectedOption}";
          let triggerType = "${triggerType}";
          let scrollAmountToShow = "${scrollPercentage}";
          let startDate = new Date("${startDate}");
          let endDate = new Date("${endDate}"); 

          function getCookie(name) {
            const value = "; " + document.cookie;
            const parts = value.split("; " + name + "=");
            return parts.length === 2 ? parts.pop().split(";").shift() : null;
        }
        
        const userIpCookie = getCookie('userCookie');
        var userIp, regionName, trafficSourceName;
        
        try {
            userIp = JSON.parse(userIpCookie);
            regionName = userIp.region_name;
            trafficSourceName = userIp.trafficSource;
        } catch (error) {
            console.error('Error parsing JSON:', error);
        }
        
        const regionType = regionName === "${region}";
        const trafficSourceType = trafficSourceName === "${trafficSource}";

        const newUserId = ${userData?._id}
        console.log('newUserId: ', newUserId);
        
        console.log('------>userInfo', regionName, trafficSourceName);
        console.log('---->you selected ', "${region}", "${trafficSource}");
                  
          if (
            selectedOption === "Onsite Action" &&
            onsiteAction === "Side In scroll Bar" 
          ) {
            if (triggerType === "scroll") {
              let popUpShown = false;
    
              window.addEventListener("scroll", () => {
                const scrollableHeight =
                  document.documentElement.scrollHeight - window.innerHeight;
                const scrollPercentage = (window.scrollY / scrollableHeight) * 100;
    
                if (!popUpShown && scrollPercentage >= scrollAmountToShow) {
                  const popup = document.createElement("div");
                  const heading = document.createElement("h2");
                  const Content = document.createElement("p");
                  const nameInput = document.createElement("input");
                  const emailInput = document.createElement("input");
                  const subscribeButton = document.createElement("button");
    
                  popup.style.position = "fixed";
                  popup.style.overflow = "auto";
                  popup.style.top = "56%";
                  popup.style.right = "10%";
                  popup.style.width = "35%";
                  popup.style.height = "50%";
                  popup.style.border = "1px solid gray";
                  // popup.style.backgroundSize = "300px 645px",
                  popup.style.backgroundColor = "#fff";
                  popup.style.textAlign = "center";
    
                  Content.style.fontSize = "18px";
    
                  heading.style.padding = "10px";
    
                  popup.style.backgroundImage = "url(${imageURL})";
                  heading.textContent = "${heading}";
                  Content.textContent = "${popupContent}";
    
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
    
                  subscribeButton.textContent = "Subscribe";
                  subscribeButton.style.padding = "8px 0px";
                  subscribeButton.style.cursor = "pointer";
                  subscribeButton.style.backgroundColor = "#007bff"; 
                  subscribeButton.style.color = "#fff";
                  subscribeButton.style.border = "none";
                  subscribeButton.style.borderRadius = "5px";
                  subscribeButton.style.fontSize = "16px";
                  subscribeButton.style.width = "76%";
    
                  subscribeButton.addEventListener("click", () => {
                    const email = emailInput.value;
                    console.log("Subscribed email:", email);
                    document.body.removeChild(popup);
                    document.body.removeChild(backgroundLock);
                  });
    
                  const closeButton = document.createElement("button");
                  closeButton.innerHTML = "X";
                  closeButton.style.position = "absolute";
                  closeButton.style.top = "10px";
                  closeButton.style.right = "10px";
                  closeButton.style.cursor = "pointer";
    
                  closeButton.addEventListener("click", () => {
                    document.body.style.opacity = 1; // Restore opacity
                    document.body.removeChild(popup);
                  });
    
                  popup.appendChild(heading);
                  popup.appendChild(Content);
                  popup.appendChild(closeButton);
                  popup.appendChild(nameInput);
    
                  popup.appendChild(emailInput);
                  popup.appendChild(document.createElement("br")); // Line break for layout
    
                  popup.appendChild(subscribeButton);
    
                  document.body.appendChild(popup);
                  popUpShown = true;
                }
              });
            }
          }
      `;
    } else if (onsiteAction === "CowntDown Timer") {
      contentPopup = `
      let campaignName = "${campaigndesignerName}";
      let onsiteAction = "${onsiteAction}";
      let selectedOption = "${selectedOption}";
      let timeOnPage = "${pageTime}";
      let triggerType = "${triggerType}";
      let scrollAmountToShow = "${scrollPercentage}";
      let day = "${days}";
      let hour = "${hours}";
      let minutes = "${minutes}"
      let second = "${seconds}";

      if (
        selectedOption === "Onsite Action" &&
        onsiteAction === "CowntDown Timer"
      ) {
        const popup = document.createElement("div");
        const headingElement = document.createElement("h1");
        const contentElement = document.createElement("p");
        const subscribeButton = document.createElement("button");
        const countdownContainer = document.createElement("div"); 
        countdownContainer.style.display = "flex";
            countdownContainer.style.backgroundColor="#f5f5f5"
            countdownContainer.style.borderRadius = "8px";
            countdownContainer.style.boxShadow="0 4px 6px rgba(0, 0, 0, 0.1)"
            countdownContainer.style.position ="relative";
            countdownContainer.style.justifyContent ="center";
            countdownContainer.style.alignItems="center";
            countdownContainer.style.left ="3%";
            countdownContainer.style.top ="0%";
            countdownContainer.style.width ="56%";
            countdownContainer.style.height="30%";
            countdownContainer.style.margin="20px";

        popup.style.position = "fixed";
        popup.style.top = "10%";
        popup.style.left = "60%";
        popup.style.width = "34vw"; // Set width to full viewport width
        popup.style.height = "40vh";
        popup.style.border = "1px solid gray";
        popup.style.backgroundColor = "#fff";
        popup.style.backgroundSize = "cover";
        popup.style.display = "flex";
        popup.style.justifyContent = "center";
        popup.style.alignItems = "center";
        popup.style.flexDirection = "column";
        contentElement.style.fontSize = "20px";
        contentElement.style.marginTop = "10px";


        popup.style.backgroundImage = "url(${imageURL})";
        headingElement.textContent = "${heading}";
        contentElement.textContent = "${popupContent}";

        const daysElement = document.createElement("div");
        daysElement.style.fontSize = "30px";
        daysElement.style.margin = "10px"; 
        daysElement.textContent = "0";

        const hoursElement = document.createElement("div");
        hoursElement.style.fontSize = "30px";
        hoursElement.style.margin = "10px";

        hoursElement.textContent = "0";

        const minutesElement = document.createElement("div");
        minutesElement.style.fontSize = "30px";
        minutesElement.style.margin = "10px";

        minutesElement.textContent = "0";

        const secondsElement = document.createElement("div");
        secondsElement.style.fontSize = "30px";
        secondsElement.style.margin = "10px";

        secondsElement.textContent = "0";

        const closeButton = document.createElement("button");
        closeButton.innerHTML = "X";
        closeButton.style.position = "absolute";
        closeButton.style.top = "10px";
        closeButton.style.right = "10px";
        closeButton.style.cursor = "pointer";

        subscribeButton.textContent = "ENJOY MY 40% OFF";
        subscribeButton.style.padding = "10px";
        subscribeButton.style.cursor = "pointer";
        subscribeButton.style.backgroundColor = "#007bff";
        subscribeButton.style.color = "#fff";
        subscribeButton.style.border = "none";
        subscribeButton.style.borderRadius = "5px";
        subscribeButton.style.fontSize = "16px";
        subscribeButton.style.width = "50%";
        subscribeButton.style.marginLeft = "30px";


        subscribeButton.addEventListener("click", () => {
          const email = emailInput.value;
          console.log("Subscribed email:", email);
          document.body.removeChild(popup);
          document.body.removeChild(backgroundLock);
        });

        closeButton.addEventListener("click", () => {
          document.body.style.opacity = 1;
          document.body.removeChild(popup);
          document.body.removeChild(backgroundLock);
          popUpShown = false;
          clearInterval(countdownInterval); // Clear countdown interval when closing
        });
        countdownContainer.appendChild(daysElement);
            countdownContainer.appendChild(hoursElement);
            countdownContainer.appendChild(minutesElement);
            countdownContainer.appendChild(secondsElement);
            
        popup.appendChild(headingElement);
        popup.appendChild(contentElement);
        popup.appendChild(countdownContainer);
      
        popup.appendChild(subscribeButton);
        popup.appendChild(closeButton);
        document.body.appendChild(popup);

        // Countdown Timer Logic 
       
        const countdownElement = document.createElement("div");
        countdownElement.style.fontSize = "24px";
        popup.appendChild(countdownElement);

        const countdownInterval = setInterval(() => {
          const days = Math.floor(minutes / 60 / 24);
          const hours = Math.floor(minutes / 60) % 24;
          const remainingMinutes = Math.floor(minutes % 60)

          daysElement.textContent = Number(day);
          hoursElement.textContent = Number(hour);
          minutesElement.textContent = Number(minutes);
          secondsElement.textContent = Number(second);
          if (second > 0) {
            second--;
          } else if (minutes > 0) {
            minutes--;
            second = 59;
          } else if (hour > 0) {
            hour--;
            minutes = 59;
          } else if (day > 0) {
            day--;
            hour = 23;
          } else {
            clearInterval(countdownInterval);
            document.body.style.opacity = 1;
            document.body.removeChild(popup);
            document.body.removeChild(backgroundLock);
            popUpShown = false;
          }
        }, 1000);
      }
   
      
      
      `;
    }
    else if (onsiteAction === "Spin and win Coupon wheel") {
      contentPopup = `
          let campaignName = "${campaigndesignerName}";
          let onsiteAction = "${onsiteAction}";
          let selectedOption = "${selectedOption}";
          let triggerType = "${triggerType}";
          let scrollAmountToShow = "${scrollPercentage}";
                  
          if (
            selectedOption === "Onsite Action" &&
            onsiteAction === "Spin and win Coupon wheel"
          ) {
            document.addEventListener("DOMContentLoaded", function () {
              // Create canvas element
              const canvas = document.createElement("canvas");
              canvas.id = "myCanvas";
              canvas.width = 300;
              canvas.height = 300;
              document.body.appendChild(canvas);
          
              const context = canvas.getContext("2d");
          
              const centerX = canvas.width / 2;
              const centerY = canvas.height / 2;
              const radius = 100;
          
              const industryLevels = [
                { level: "Beginner", offer: "10% off" },
                { level: "Intermediate", offer: "20% off" },
                { level: "Advanced", offer: "30% off" },
                { level: "Expert", offer: "40% off" },
                { level: "Master", offer: "50% off" },
                { level: "Guru", offer: "60% off" },
              ];
          
              // Create form element
              const form = document.createElement("form");
              form.id = "myForm";
              document.body.appendChild(form);
          
              // Create input elements
              const nameInput = document.createElement("input");
              nameInput.type = "text";
              nameInput.placeholder = "Enter your name";
              form.appendChild(nameInput);
          
              const emailInput = document.createElement("input");
              emailInput.type = "email";
              emailInput.placeholder = "Enter Your Email";
              form.appendChild(emailInput);
          
              const submitInput = document.createElement("input");
              submitInput.type = "submit";
              form.appendChild(submitInput);
          
              // Create div for stopped offer
              const stoppedOfferDiv = document.createElement("div");
              stoppedOfferDiv.id = "stoppedOffer";
              document.body.appendChild(stoppedOfferDiv);
          
              function drawFilledCircle() {
                
          
                  context.beginPath();
                  context.moveTo(centerX, centerY);
                  context.arc(centerX, centerY, radius, angleStart, angleEnd);
                  context.lineTo(centerX, centerY);
                  context.fill();
          
                  context.fillStyle = "#000";
                  context.font = "12px Arial";
                  context.textAlign = "center";
                  context.textBaseline = "middle";
                  const textAngle = angleStart + (angleEnd - angleStart) / 2;
                  const textX = centerX + Math.cos(textAngle) * (radius / 2);
                  const textY = centerY + Math.sin(textAngle) * (radius / 2);
                  context.fillText(level, textX, textY);
                }
              }
          
              function drawLines() {
                for (let i = 0; i < 6; i++) {
                  const angle = ((2 * Math.PI) / 6) * i;
                  const endX = centerX + Math.cos(angle) * radius;
                  const endY = centerY + Math.sin(angle) * radius;
          
                  context.beginPath();
                  context.moveTo(centerX, centerY);
                  context.lineTo(endX, endY);
                  context.stroke();
                }
              }
          
              function rotateCircle() {
                const rotationSpeed = 0.02;
                let rotationAngle = 0;
          
                function drawFrame() {
                  context.clearRect(0, 0, canvas.width, canvas.height);
                  drawFilledCircle();
                  rotationAngle += rotationSpeed;
                  context.translate(centerX, centerY);
                  context.rotate(rotationAngle);
                  context.translate(-centerX, -centerY);
                  drawLines();
          
                  if (rotationAngle >= 2 * Math.PI && rotationAngle <= 4 * Math.PI) {
                    clearInterval(rotateInterval);
          
                    const stoppedIndex = Math.floor(((rotationAngle % (2 * Math.PI)) / (2 * Math.PI)) * 6);
                    const stoppedOfferIndex = (stoppedIndex + 1) % 6;
          
                    rotationAngle = 0;
                  }
                }
          
                const rotateInterval = setInterval(drawFrame, 16);
              }
          
          
              drawFilledCircle();
              drawLines();
          
              form.addEventListener("submit", function (event) {
                event.preventDefault();
                rotateCircle();
              });
            });
              
            
          }
      `;
    }
  }

  popupContent = `$var clientId = ${userData?._id};
  console.log('Printing user id', clientId);
  ${popupContent}
  `
  const obj = {
    campaignData: newCampaignData,
    popupContent: contentPopup,
  };
  console.log("obj" , obj);

  await fetch(`https://urlptapi.technians.in/api/v2/campaign`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(obj),
  });
};

export const updateCampaign = async (
  id: any,
  user: any,
  pageTime: any,
  selectedOption: any,
  triggerType: any,
  onsiteAction: any,
  campaigndesignerName: any,
  scrollPercentage: any,
  imageURL: any,
  heading: any,
  popupContent: any,
  days: any,
  hours: any,
  minutes: any,
  seconds: any,
  startDate: any,
  endDate: any,
  region: any,
  trafficSource: any
) => {
    const userData = useSelector((state: RootState) => state.user.user);
  
  let updateCampaignData = {
    clientId: user._id,
    pageTime,
    selectedOption,
    triggerType,
    onsiteAction,
    campaigndesignerName,
    scrollPercentage,
    days,
    hours,
    minutes,
    seconds,
    imageURL,
    heading,
    popupContent,
    startDate,
    endDate,
    region,
    trafficSource
  };

  if (triggerType === "scroll") {
    updateCampaignData = {
      ...updateCampaignData,
      pageTime: null,
    };
  } else if (triggerType === "Time On Page") {
    updateCampaignData = {
      ...updateCampaignData,
      scrollPercentage: null,
    };
  } else if (triggerType === "Exit intent") {
    updateCampaignData = {
      ...updateCampaignData,
      scrollPercentage: null,
      pageTime: null,
    };
  }

  console.log("update id", updateCampaignData);
  let contentPopup = "";
  if (selectedOption === "Onsite Action") {
    if (onsiteAction === "Light Box Popup") {
      contentPopup = `
      let campaignName = "${campaigndesignerName}";
      let onsiteAction = "${onsiteAction}";
      let selectedOption = "${selectedOption}";
      let timeOnPage = "${pageTime}";
      let triggerType = "${triggerType}";
      let scrollAmountToShow = "${scrollPercentage}";
      let startDate = new Date("${startDate}");
      let endDate = new Date("${endDate}");

      function getCookie(name) {
        const value = "; " + document.cookie;
        const parts = value.split("; " + name + "=");
        return parts.length === 2 ? parts.pop().split(";").shift() : null;
    }
    
    const userIpCookie = getCookie('userCookie');
    var userIp, regionName, trafficSourceName;
    
    try {
        userIp = JSON.parse(userIpCookie);
        regionName = userIp.region_name;
        trafficSourceName = userIp.trafficSource;
    } catch (error) {
        console.error('Error parsing JSON:', error);
    }
    
    const regionType = regionName === "${region}";
    const trafficSourceType = trafficSourceName === "${trafficSource}";

    const newUserId = ${userData?._id}
    console.log('newUserId: ', newUserId);
    
    console.log('------>userInfo', regionName, trafficSourceName);
    console.log('---->you selected ', "${region}", "${trafficSource}");
              
      if (
        selectedOption === "Onsite Action" &&
        onsiteAction === "Light Box Popup" 
      ) {
        if (triggerType === "Time On Page") {
          const popup = document.createElement("div");
          const heading = document.createElement("h2");
          const Content = document.createElement("p");

          popup.style.position = "fixed";
          popup.style.overflow = "auto";
          popup.style.top = "50%";
          popup.style.left = "50%";
          popup.style.transform = "translate(-50%, -50%)";
          popup.style.width = "300px";
          popup.style.height = "200px";
          popup.style.border = "1px solid gray";
          popup.style.backgroundColor = "#fff";
          popup.style.backgroundSize = "cover";
          popup.style.padding ="20px";
          popup.style.textAlign ="center";

          // Content.style.padding ="10px";
          Content.style.fontStyle ="normal";
          Content.style.fontSize ="20px";
          Content.style.color="white"

          heading.style.padding ="10px";
          popup.style.backgroundImage = "url(${imageURL})";
          heading.textContent = "${heading}";
          Content.textContent = "${popupContent}";

          const closeButton = document.createElement("button");
          closeButton.innerHTML = "X";
          closeButton.style.position = "absolute";
          closeButton.style.top = "10px";
          closeButton.style.right = "10px";
          closeButton.style.cursor = "pointer";

          closeButton.addEventListener("click", () => {
            document.body.style.opacity = 1; // Restore opacity
            document.body.removeChild(popup);
          });

          popup.appendChild(heading);
          popup.appendChild(Content);
          popup.appendChild(closeButton);
          document.body.appendChild(popup);
          // document.body.style.opacity = 0.5;
          setTimeout(() => {
            closeButton.click();
          }, Number(timeOnPage) * 1000);
        }
      }

      if (triggerType === "Date And Time") {

        const currentDate = new Date(); // Get the current date
        const currentSecond = currentDate.getSeconds(); // Get the current seconds                 
        console.log("startDate", startDate, "endDate", endDate, "currentDate", currentDate);
      
        if (
          selectedOption === "Onsite Action" &&
          onsiteAction === "Light Box Popup" &&
          currentDate >= startDate &&
          currentDate <= endDate
        ) {
          const popup = document.createElement("div");
          const heading = document.createElement("h2");
          const Content = document.createElement("p");

          popup.style.position = "fixed";
          popup.style.overflow = "auto";
          popup.style.top = "50%";
          popup.style.left = "50%";
          popup.style.transform = "translate(-50%, -50%)";
          popup.style.width = "300px";
          popup.style.height = "200px";
          popup.style.border = "1px solid gray";
          popup.style.backgroundColor = "#fff";
          popup.style.backgroundSize = "cover";
          popup.style.padding = "20px";
          popup.style.textAlign = "center";
          Content.style.fontStyle ="normal";
          Content.style.fontSize ="20px";
          Content.style.color="white"
          heading.style.padding = "10px";

          popup.style.backgroundImage ="url(${imageURL})";
          heading.textContent = "${heading}";
          Content.textContent ="${popupContent}";

          const closeButton = document.createElement("button");
          closeButton.innerHTML = "X";
          closeButton.style.position = "absolute";
          closeButton.style.top = "10px";
          closeButton.style.right = "10px";
          closeButton.style.cursor = "pointer";

          closeButton.addEventListener("click", () => {
            document.body.style.opacity = 1; // Restore opacity
            document.body.removeChild(popup);
          });

          popup.appendChild(heading);
          popup.appendChild(Content);
          popup.appendChild(closeButton);
          popup.appendChild(document.createElement("br")); // Line break for layout
          document.body.appendChild(popup);
        }
      }

      if (triggerType === "Exit intent") {
        let popUpShown = false;

        const createPopup = () => {
          popup = document.createElement("div"); // Assign value to the popup variable
          const headingElement = document.createElement("h2");
          const contentElement = document.createElement("p");

          popup.style.position = "fixed";
          popup.style.overflow = "auto";
          popup.style.top = "50%";
          popup.style.left = "50%";
          popup.style.transform = "translate(-50%, -50%)";
          popup.style.width = "300px";
          popup.style.height = "200px";
          popup.style.border = "1px solid gray";
          popup.style.backgroundColor = "#fff";
          popup.style.backgroundSize = "cover";
          popup.style.padding ="20px";
          popup.style.textAlign ="center";

          // contentElement.style.padding ="10px";
          contentElement.style.fontStyle ="normal";
          contentElement.style.fontSize ="20px";
          contentElement.style.color="white"

          headingElement.style.padding ="10px";

          popup.style.backgroundImage = "url(${imageURL})";
          headingElement.textContent = "${heading}";
          contentElement.textContent = "${popupContent}";

          const closeButton = document.createElement("button");
          closeButton.innerHTML = "X";
          closeButton.style.position = "absolute";
          closeButton.style.top = "10px";
          closeButton.style.right = "10px";
          closeButton.style.cursor = "pointer";

          closeButton.addEventListener("click", () => {
            document.body.style.opacity = 1;
            document.body.removeChild(popup);
            popUpShown = false;
          });

          popup.appendChild(headingElement);
          popup.appendChild(contentElement);
          popup.appendChild(closeButton);
          document.body.appendChild(popup);
          // document.body.style.opacity = 0.5;
          popUpShown = true;
        };
        document.addEventListener("mouseout", function (evt) {
          if (evt.toElement == null && evt.relatedTarget == null) {
            createPopup(); // Call createPopup when mouse leaves the window
          }
        });
      }
      if (triggerType === "scroll") {
        let popUpShown = false;
  
        window.addEventListener("scroll", () => {
          const scrollableHeight =
            document.documentElement.scrollHeight - window.innerHeight;
          const scrollPercentage = (window.scrollY / scrollableHeight) * 100;
  
          if (!popUpShown && scrollPercentage >= scrollAmountToShow) {
            const popup = document.createElement("div");
            const heading = document.createElement("h2");
            const Content = document.createElement("p");
  
            popup.style.position = "fixed";
            popup.style.overflow = "auto";
            popup.style.top = "50%";
            popup.style.left = "50%";
            popup.style.transform = "translate(-50%, -50%)";
            popup.style.width = "300px";
            popup.style.height = "200px";
            popup.style.border = "1px solid gray";
            popup.style.backgroundColor = "#fff";
            popup.style.backgroundSize = "cover";
            popup.style.padding = "20px";
            popup.style.textAlign = "center";
            Content.style.fontSize = "18px";
            heading.style.padding = "10px";
  
            popup.style.backgroundImage ="url(${imageURL})";
            heading.textContent = "${heading}";
            Content.textContent ="${popupContent}";
  
            const closeButton = document.createElement("button");
            closeButton.innerHTML = "X";
            closeButton.style.position = "absolute";
            closeButton.style.top = "10px";
            closeButton.style.right = "10px";
            closeButton.style.cursor = "pointer";
  
            closeButton.addEventListener("click", () => {
              document.body.style.opacity = 1; // Restore opacity
              document.body.removeChild(popup);
            });
  
            popup.appendChild(heading);
            popup.appendChild(Content);
            popup.appendChild(closeButton);
  
            popup.appendChild(document.createElement("br")); // Line break for layout
  
            document.body.appendChild(popup);
            popUpShown = true;
          }
        });
      }
  `;
    } else if (onsiteAction === "Full Screen Welcome Mat") {
      // Script for Full Screen Welcome Mat
      contentPopup = `
            let campaignName = "${campaigndesignerName}";
            let onsiteAction = "${onsiteAction}";
            let selectedOption = "${selectedOption}";
            let timeOnPage = "${pageTime}";
            let scrollAmountToShow = "${scrollPercentage}";
            let triggerType = "${triggerType}";
            let startDate = new Date("${startDate}");
            let endDate = new Date("${endDate}");

            function getCookie(name) {
              const value = "; " + document.cookie;
              const parts = value.split("; " + name + "=");
              return parts.length === 2 ? parts.pop().split(";").shift() : null;
          }
          
          const userIpCookie = getCookie('userCookie');
          var userIp, regionName, trafficSourceName;
          
          try {
              userIp = JSON.parse(userIpCookie);
              regionName = userIp.region_name;
              trafficSourceName = userIp.trafficSource;
          } catch (error) {
              console.error('Error parsing JSON:', error);
          }
          
          const regionType = regionName === "${region}";
          const trafficSourceType = trafficSourceName === "${trafficSource}";

          const newUserId = ${userData?._id}
          console.log('newUserId: ', newUserId);
          
          console.log('------>userInfo', regionName, trafficSourceName);
          console.log('---->you selected ', "${region}", "${trafficSource}");

            if (
              selectedOption === "Onsite Action" &&
              onsiteAction === "Full Screen Welcome Mat"
            ) {
              if (triggerType === "Time On Page"){
                const popup = document.createElement("div");
                const headingElement = document.createElement("h1");
                const contentElement = document.createElement("p");
                const emailInput = document.createElement("input");
                const subscribeButton = document.createElement("button");
                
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
                contentElement.style.fontSize = "20px";
                popup.style.backgroundImage = "url(${imageURL})";
                headingElement.textContent = "${heading}";
                contentElement.textContent = "${popupContent}";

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
      
                subscribeButton.addEventListener("click", () => {
                 const email = emailInput.value;
                 console.log("Subscribed email:", email);
                 // Close the popup and remove background lock
                 document.body.removeChild(popup);
                 document.body.removeChild(backgroundLock);
                });
      
                const closeButton = document.createElement("button");
                closeButton.innerHTML = "X";
                closeButton.style.position = "absolute";
                closeButton.style.top = "10px";
                closeButton.style.right = "10px";
                closeButton.style.cursor = "pointer";
      
                closeButton.addEventListener("click", () => {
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
                setTimeout(() => {
                        closeButton.click();
                    }, Number(timeOnPage) * 1000);
      
                // document.body.style.opacity = 0.5;
                // popUpShown = true;
              }
            
            
            }

            if (triggerType === "Date And Time") {

              const currentDate = new Date(); // Get the current date
              const currentSecond = currentDate.getSeconds(); // Get the current seconds                 
              console.log("startDate", startDate, "endDate", endDate, "currentDate", currentDate);
            
              if (
                selectedOption === "Onsite Action" &&
                onsiteAction === "Full Screen Welcome Mat" &&
                currentDate >= startDate &&
                currentDate <= endDate
              ) {
                const popup = document.createElement("div");
                const headingElement = document.createElement("h1");
                const contentElement = document.createElement("p");
                const emailInput = document.createElement("input");
                const subscribeButton = document.createElement("button");
                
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
                contentElement.style.fontSize = "20px";
                  popup.style.backgroundImage = "url(${imageURL})";
                  headingElement.textContent = "${heading}";
                  contentElement.textContent = "${popupContent}";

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

                  subscribeButton.addEventListener("click", () => {
                   const email = emailInput.value;
                   console.log("Subscribed email:", email);
                   // Close the popup and remove background lock
                   document.body.removeChild(popup);
                   document.body.removeChild(backgroundLock);
                  });
      
                  const closeButton = document.createElement("button");
                  closeButton.innerHTML = "X";
                  closeButton.style.position = "absolute";
                  closeButton.style.top = "10px";
                  closeButton.style.right = "10px";
                  closeButton.style.cursor = "pointer";
      
                  closeButton.addEventListener("click", () => {
                    document.body.style.opacity = 1;
                    document.body.removeChild(popup);
                    document.body.removeChild(backgroundLock)
                  });
      
                  popup.appendChild(headingElement);
                  popup.appendChild(contentElement);
                  popup.appendChild(closeButton);
                  popup.appendChild(emailInput);
                  popup.appendChild(document.createElement("br")); // Line break for layout
                  popup.appendChild(subscribeButton);
                  document.body.appendChild(popup);
                }
              }
      
            if (triggerType === "Exit intent") {
              let popUpShown = false;
      
              const createPopup = () => {
                const popup = document.createElement("div");
                const headingElement = document.createElement("h1");
                const contentElement = document.createElement("p");
                const emailInput = document.createElement("input");
                const subscribeButton = document.createElement("button");
                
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
                contentElement.style.fontSize = "20px";
                popup.style.backgroundImage = "url(${imageURL})";
                headingElement.textContent = "${heading}";
                contentElement.textContent = "${popupContent}";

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


                subscribeButton.addEventListener("click", () => {
                 const email = emailInput.value;
                 console.log("Subscribed email:", email);
                 // Close the popup and remove background lock
                 document.body.removeChild(popup);
                 document.body.removeChild(backgroundLock);
                });
    
                const closeButton = document.createElement("button");
                closeButton.innerHTML = "X";
                closeButton.style.position = "absolute";
                closeButton.style.top = "10px";
                closeButton.style.right = "10px";
                closeButton.style.cursor = "pointer";
    
                closeButton.addEventListener("click", () => {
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
     
              };
              document.addEventListener("mouseout", function (evt) {
                if (evt.toElement == null && evt.relatedTarget == null) {
                  createPopup(); // Call createPopup when mouse leaves the window
                }
              });
            }
            if (triggerType === "scroll") {
              let popUpShown = false;
      
              window.addEventListener("scroll", () => {
                const scrollableHeight =
                  document.documentElement.scrollHeight - window.innerHeight;
                const scrollPercentage =
                  (window.scrollY / scrollableHeight) * 100;
  
                if (!popUpShown && scrollPercentage >= scrollAmountToShow) {
                  const popup = document.createElement("div");
                const headingElement = document.createElement("h1");
                const contentElement = document.createElement("p");
                const emailInput = document.createElement("input");
                const subscribeButton = document.createElement("button");
                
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
                contentElement.style.fontSize = "20px";
                  popup.style.backgroundImage = "url(${imageURL})";
                  headingElement.textContent = "${heading}";
                  contentElement.textContent = "${popupContent}";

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

                  subscribeButton.addEventListener("click", () => {
                   const email = emailInput.value;
                   console.log("Subscribed email:", email);
                   // Close the popup and remove background lock
                   document.body.removeChild(popup);
                   document.body.removeChild(backgroundLock);
                  });
      
                  const closeButton = document.createElement("button");
                  closeButton.innerHTML = "X";
                  closeButton.style.position = "absolute";
                  closeButton.style.top = "10px";
                  closeButton.style.right = "10px";
                  closeButton.style.cursor = "pointer";
      
                  closeButton.addEventListener("click", () => {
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
                  popUpShown = true;
                }
              });
            }
        `;
    } else if (onsiteAction === "Content Unlock") {
      contentPopup = `
            let campaignName = "${campaigndesignerName}";
            let onsiteAction = "${onsiteAction}";
            let selectedOption = "${selectedOption}";
            let timeOnPage = "${pageTime}";
            let scrollAmountToShow = "${scrollPercentage}";
            let triggerType = "${triggerType}";
            let startDate = new Date("${startDate}");
            let endDate = new Date("${endDate}");
            function getCookie(name) {
              const value = "; " + document.cookie;
              const parts = value.split("; " + name + "=");
              return parts.length === 2 ? parts.pop().split(";").shift() : null;
          }
          
          const userIpCookie = getCookie('userCookie');
          var userIp, regionName, trafficSourceName;
          
          try {
              userIp = JSON.parse(userIpCookie);
              regionName = userIp.region_name;
              trafficSourceName = userIp.trafficSource;
          } catch (error) {
              console.error('Error parsing JSON:', error);
          }
          
          const regionType = regionName === "${region}";
          const trafficSourceType = trafficSourceName === "${trafficSource}";


          const newUserId = ${userData?._id}
          console.log('newUserId: ', newUserId);
          
          console.log('------>userInfo', regionName, trafficSourceName);
          console.log('---->you selected ', "${region}", "${trafficSource}");


            if (
              selectedOption === "Onsite Action" &&
              onsiteAction === "Content Unlock"  
            ) {
              if (triggerType === "Time On Page") {
                // Create a div to cover the background content
                const backgroundLock = document.createElement("div");
                backgroundLock.style.position = "fixed";
                backgroundLock.style.top = "0";
                backgroundLock.style.left = "0";
                backgroundLock.style.width = "100%";
                backgroundLock.style.height = "100%";
                backgroundLock.style.backgroundColor = "rgba(0, 0, 0, 0.5)"; // semi-transparent black background
                backgroundLock.style.zIndex = "999"; // Place it above other content
                document.body.appendChild(backgroundLock);
      
                const popup = document.createElement("div");
                const heading = document.createElement("h2");
                const content = document.createElement("p");
                const nameInput = document.createElement("input");
      
                const emailInput = document.createElement("input");
                const subscribeButton = document.createElement("button");
      
                popup.style.position = "absolute";
                popup.style.top = "50%";
                popup.style.left = "50%";
                popup.style.transform = "translate(-50%, -50%)";
                popup.style.width = "40%";
                popup.style.height = "40%";
                popup.style.border = "1px solid gray";
                popup.style.backgroundColor = "#fff";
                popup.style.textAlign = "center"; // Center align content
                popup.style.zIndex = "1000"; // Place it above the background lock
                popup.style.overflow = "auto";
                heading.textContent = "${heading}";
                content.textContent = "${popupContent}";
                popup.style.backgroundImage = "url(${imageURL})";

        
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
        
                subscribeButton.addEventListener("click", () => {
                  const email = emailInput.value;
                  console.log("Subscribed email:", email);
                  // Close the popup and remove background lock
                  document.body.removeChild(popup);
                  document.body.removeChild(backgroundLock);
                });
        
                const closeButton = document.createElement("button");
                closeButton.innerHTML = "X";
                closeButton.style.position = "absolute";
                closeButton.style.top = "10px";
                closeButton.style.right = "10px";
                closeButton.style.cursor = "pointer";
        
                closeButton.addEventListener("click", () => {
                  document.body.removeChild(popup);
                  document.body.removeChild(backgroundLock); // Remove the background lock
                });
        
                popup.appendChild(heading);
                popup.appendChild(content);
                popup.appendChild(closeButton);
                popup.appendChild(nameInput);
                popup.appendChild(emailInput);
                popup.appendChild(document.createElement("br")); // Line break for layout
                popup.appendChild(subscribeButton);
                document.body.appendChild(popup);
                setTimeout(() => {
                  closeButton.click();
              }, Number(timeOnPage) * 1000);
              
              }
            }

            if (triggerType === "Date And Time") {

              const currentDate = new Date(); // Get the current date
              const currentSecond = currentDate.getSeconds(); // Get the current seconds                 
              console.log("startDate", startDate, "endDate", endDate, "currentDate", currentDate);
            
              if (
                selectedOption === "Onsite Action" &&
                onsiteAction === "Content Unlock" &&
                currentDate >= startDate &&
                currentDate <= endDate
              ) {
                const backgroundLock = document.createElement("div");
                backgroundLock.style.position = "fixed";
                backgroundLock.style.top = "0";
                backgroundLock.style.left = "0";
                backgroundLock.style.width = "100%";
                backgroundLock.style.height = "100%";
                backgroundLock.style.backgroundColor = "rgba(0, 0, 0, 0.5)"; // semi-transparent black background
                backgroundLock.style.zIndex = "999"; // Place it above other content
                document.body.appendChild(backgroundLock);
      
                const popup = document.createElement("div");
                const heading = document.createElement("h2");
                const content = document.createElement("p");
                const nameInput = document.createElement("input");
      
                const emailInput = document.createElement("input");
                const subscribeButton = document.createElement("button");
      
                popup.style.position = "absolute";
                popup.style.top = "50%";
                popup.style.left = "50%";
                popup.style.transform = "translate(-50%, -50%)";
                popup.style.width = "40%";
                popup.style.height = "40%";
                popup.style.border = "1px solid gray";
                popup.style.backgroundColor = "#fff";
                popup.style.textAlign = "center"; // Center align content
                popup.style.zIndex = "1000"; // Place it above the background lock
                popup.style.overflow = "auto";
                heading.textContent = "${heading}";
                content.textContent = "${popupContent}";
                popup.style.backgroundImage = "url(${imageURL})";

        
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
        
                subscribeButton.addEventListener("click", () => {
                  const email = emailInput.value;
                  console.log("Subscribed email:", email);
                  // Close the popup and remove background lock
                  document.body.removeChild(popup);
                  document.body.removeChild(backgroundLock);
                });
        
                const closeButton = document.createElement("button");
                closeButton.innerHTML = "X";
                closeButton.style.position = "absolute";
                closeButton.style.top = "10px";
                closeButton.style.right = "10px";
                closeButton.style.cursor = "pointer";
        
                closeButton.addEventListener("click", () => {
                  document.body.removeChild(popup);
                  document.body.removeChild(backgroundLock); // Remove the background lock
                });
        
                popup.appendChild(heading);
                popup.appendChild(content);
                popup.appendChild(closeButton);
                popup.appendChild(nameInput);
                popup.appendChild(emailInput);
                popup.appendChild(document.createElement("br")); // Line break for layout
                popup.appendChild(subscribeButton);
                document.body.appendChild(popup);

              }}
                  
             if (triggerType === "scroll") {
              let popUpShown = false;
      
              window.addEventListener("scroll", () => {
                const scrollableHeight =
                  document.documentElement.scrollHeight - window.innerHeight;
                const scrollPercentage = (window.scrollY / scrollableHeight) * 100;
      
                if (!popUpShown && scrollPercentage >= scrollAmountToShow) {
                  // Create a div to cover the background content
                  const backgroundLock = document.createElement("div");
                  backgroundLock.style.position = "fixed";
                  backgroundLock.style.top = "0";
                  backgroundLock.style.left = "0";
                  backgroundLock.style.width = "100%";
                  backgroundLock.style.height = "100%";
                  backgroundLock.style.backgroundColor = "rgba(0, 0, 0, 0.5)"; // semi-transparent black background
                  backgroundLock.style.zIndex = "999"; // Place it above other content
                  document.body.appendChild(backgroundLock);
        
                  const popup = document.createElement("div");
                  const heading = document.createElement("h2");
                  const content = document.createElement("p");
                  const nameInput = document.createElement("input");
        
                  const emailInput = document.createElement("input");
                  const subscribeButton = document.createElement("button");
        
                  popup.style.position = "fixed";
                  popup.style.top = "50%";
                  popup.style.left = "50%";
                  popup.style.transform = "translate(-50%, -50%)";
                  popup.style.width = "40%";
                  popup.style.height = "40%";
                  popup.style.border = "1px solid gray";
                  popup.style.backgroundColor = "#fff";
                  popup.style.textAlign = "center"; // Center align content
                  popup.style.zIndex = "1000"; // Place it above the background lock
                  popup.style.overflow = "auto";
                  heading.textContent = "${heading}";
                  content.textContent = "${popupContent}";
                  popup.style.backgroundImage = "url(${imageURL})";

      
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
      
                  subscribeButton.addEventListener("click", () => {
                    const email = emailInput.value;
                    console.log("Subscribed email:", email);
                    // Close the popup and remove background lock
                    document.body.removeChild(popup);
                    document.body.removeChild(backgroundLock);
                  });
      
                  const closeButton = document.createElement("button");
                  closeButton.innerHTML = "X";
                  closeButton.style.position = "absolute";
                  closeButton.style.top = "10px";
                  closeButton.style.right = "10px";
                  closeButton.style.cursor = "pointer";
      
                  closeButton.addEventListener("click", () => {
                    document.body.removeChild(popup);
                    document.body.removeChild(backgroundLock); // Remove the background lock
                  });
      
                  popup.appendChild(heading);
                  popup.appendChild(content);
                  popup.appendChild(closeButton);
                  popup.appendChild(nameInput);
  
                  popup.appendChild(emailInput);
                  popup.appendChild(document.createElement("br")); // Line break for layout
                  popup.appendChild(subscribeButton);
                  document.body.appendChild(popup);
                  popUpShown = true;
          }
        });
      }
        `;
    } else if (onsiteAction === "Side Bar") {
      contentPopup = `
          let campaignName = "${campaigndesignerName}";
          let onsiteAction = "${onsiteAction}";
          let selectedOption = "${selectedOption}";
          let timeOnPage = "${pageTime}";
          let triggerType = "${triggerType}";
          let scrollAmountToShow = "${scrollPercentage}";
          let startDate = new Date("${startDate}");
          let endDate = new Date("${endDate}");

          function getCookie(name) {
            const value = "; " + document.cookie;
            const parts = value.split("; " + name + "=");
            return parts.length === 2 ? parts.pop().split(";").shift() : null;
        }
        
        const userIpCookie = getCookie('userCookie');
        var userIp, regionName, trafficSourceName;
        
        try {
            userIp = JSON.parse(userIpCookie);
            regionName = userIp.region_name;
            trafficSourceName = userIp.trafficSource;
        } catch (error) {
            console.error('Error parsing JSON:', error);
        }
        
        const regionType = regionName === "${region}";
        const trafficSourceType = trafficSourceName === "${trafficSource}";


        const newUserId = ${userData?._id}
        console.log('newUserId: ', newUserId);
        
        console.log('------>userInfo', regionName, trafficSourceName);
        console.log('---->you selected ', "${region}", "${trafficSource}");
                  
          if (
            selectedOption === "Onsite Action" &&
            onsiteAction === "Side Bar"  
          ) {
            if (triggerType === "Time On Page") {
              const popup = document.createElement("div");
              const heading = document.createElement("h2");
              const Content = document.createElement("p");
              const nameInput = document.createElement("input");
              const emailInput = document.createElement("input");
              const subscribeButton = document.createElement("button");

              popup.style.position = "fixed";
              popup.style.overflow = "auto";
              popup.style.top = "30%";
              popup.style.right = "0%";
              popup.style.width = "300px";
              popup.style.height = "50%";
              popup.style.border = "1px solid gray";
              popup.style.backgroundSize = "300px 645px",
              popup.style.backgroundColor = "#fff";
              popup.style.textAlign ="center"

              Content.style.fontSize ="18px";

              heading.style.padding ="10px";
              popup.style.backgroundImage = "url(${imageURL})";
              heading.textContent = "${heading}";
              Content.textContent = "${popupContent}";
  
              nameInput.type = "text";
              nameInput.placeholder = "Enter your name here...";
              nameInput.style.width = "70%";
              nameInput.style.padding = "14px";
              nameInput.style.outline = "none";
              nameInput.style.border = "none";
              nameInput.style.borderRadius = "5px";
              // nameInput.style.marginLeft="24px";
  
            emailInput.type = "email";
            emailInput.placeholder = "Enter your email here...";
            emailInput.style.margin = "8px 0px";
            emailInput.style.width = "70%";
            emailInput.style.padding = "14px";
            emailInput.style.outline = "none";
            emailInput.style.border = "none";
            emailInput.style.borderRadius = "5px";
  
            subscribeButton.textContent = "Subscribe";
            subscribeButton.style.padding = "8px 0px";
            subscribeButton.style.cursor = "pointer";
            subscribeButton.style.backgroundColor = "#007bff"; // Blue color for the button
            subscribeButton.style.color = "#fff";
            subscribeButton.style.border = "none";
            subscribeButton.style.borderRadius = "5px";
            subscribeButton.style.fontSize = "16px";
            // subscribeButton.style.margin = " 0px 26px";
            subscribeButton.style.width = "80%";
  
  
            subscribeButton.addEventListener("click", () => {
              const email = emailInput.value;
              console.log("Subscribed email:", email);
              // Close the popup and remove background lock
              document.body.removeChild(popup);
              document.body.removeChild(backgroundLock);
            });
  
    
                const closeButton = document.createElement("button");
                closeButton.innerHTML = "X";
                closeButton.style.position = "absolute";
                closeButton.style.top = "10px";
                closeButton.style.right = "10px";
                closeButton.style.cursor = "pointer";
      
                closeButton.addEventListener("click", () => {
                  document.body.style.opacity = 1; // Restore opacity
                  document.body.removeChild(popup);
                });
      
                popup.appendChild(heading);
                popup.appendChild(Content);
                popup.appendChild(closeButton);
                popup.appendChild(nameInput);
  
                popup.appendChild(emailInput);
                popup.appendChild(document.createElement("br")); // Line break for layout
  
                popup.appendChild(subscribeButton);
  
                document.body.appendChild(popup);
    
              setTimeout(() => {
                closeButton.click();
              }, Number(timeOnPage) * 1000);
            }
          }
    
          if (triggerType === "Date And Time") {

            const currentDate = new Date(); // Get the current date
            const currentSecond = currentDate.getSeconds(); // Get the current seconds                 
            console.log("startDate", startDate, "endDate", endDate, "currentDate", currentDate);
          
            if (
              selectedOption === "Onsite Action" &&
              onsiteAction === "Side Bar" &&
              currentDate >= startDate &&
              currentDate <= endDate
            ) {

              const popup = document.createElement("div");
              const heading = document.createElement("h2");
              const Content = document.createElement("p");
              const nameInput = document.createElement("input");
              const emailInput = document.createElement("input");
              const subscribeButton = document.createElement("button");

              popup.style.position = "fixed";
              popup.style.overflow = "auto";
              popup.style.top = "30%";
              popup.style.right = "0%";
              popup.style.width = "300px";
              popup.style.height = "50%";
              popup.style.border = "1px solid gray";
              popup.style.backgroundSize = "300px 645px",
              popup.style.backgroundColor = "#fff";
              popup.style.textAlign ="center"

              Content.style.fontSize ="18px";

              heading.style.padding ="10px";

              popup.style.backgroundImage = "url(${imageURL})";
              heading.textContent = "${heading}";
              Content.textContent = "${popupContent}";
  
              nameInput.type = "text";
              nameInput.placeholder = "Enter your name here...";
              nameInput.style.width = "70%";
              nameInput.style.padding = "14px";
              nameInput.style.outline = "none";
              nameInput.style.border = "none";
              nameInput.style.borderRadius = "5px";
              // nameInput.style.marginLeft="24px";
  
            emailInput.type = "email";
            emailInput.placeholder = "Enter your email here...";
            emailInput.style.margin = "8px 0px";
            emailInput.style.width = "70%";
            emailInput.style.padding = "14px";
            emailInput.style.outline = "none";
            emailInput.style.border = "none";
            emailInput.style.borderRadius = "5px";
  
            subscribeButton.textContent = "Subscribe";
            subscribeButton.style.padding = "8px 0px";
            subscribeButton.style.cursor = "pointer";
            subscribeButton.style.backgroundColor = "#007bff"; // Blue color for the button
            subscribeButton.style.color = "#fff";
            subscribeButton.style.border = "none";
            subscribeButton.style.borderRadius = "5px";
            subscribeButton.style.fontSize = "16px";
            // subscribeButton.style.margin = " 0px 26px";
            subscribeButton.style.width = "80%";
  
  
            subscribeButton.addEventListener("click", () => {
              const email = emailInput.value;
              console.log("Subscribed email:", email);
              // Close the popup and remove background lock
              document.body.removeChild(popup);
              document.body.removeChild(backgroundLock);
            });
  
    
                const closeButton = document.createElement("button");
                closeButton.innerHTML = "X";
                closeButton.style.position = "absolute";
                closeButton.style.top = "10px";
                closeButton.style.right = "10px";
                closeButton.style.cursor = "pointer";
      
                closeButton.addEventListener("click", () => {
                  document.body.style.opacity = 1; // Restore opacity
                  document.body.removeChild(popup);
                });
      
                popup.appendChild(heading);
                popup.appendChild(Content);
                popup.appendChild(closeButton);
                popup.appendChild(nameInput);
  
                popup.appendChild(emailInput);
                popup.appendChild(document.createElement("br")); // Line break for layout
  
                popup.appendChild(subscribeButton);
  
                document.body.appendChild(popup);



            }}
          if (triggerType === "Exit intent") {
            let popUpShown = false;
    
            const createPopup = () => {
              const popup = document.createElement("div");
              const heading = document.createElement("h2");
              const Content = document.createElement("p");
              const nameInput = document.createElement("input");
              const emailInput = document.createElement("input");
              const subscribeButton = document.createElement("button");

              popup.style.position = "fixed";
              popup.style.overflow = "auto";
              popup.style.top = "30%";
              popup.style.right = "0%";
              popup.style.width = "300px";
              popup.style.height = "50%";
              popup.style.border = "1px solid gray";
              popup.style.backgroundSize = "300px 645px",
              popup.style.backgroundColor = "#fff";
              popup.style.textAlign ="center"

              Content.style.fontSize ="18px";

              heading.style.padding ="10px";

              popup.style.backgroundImage = "url(${imageURL})";
              heading.textContent = "${heading}";
              Content.textContent = "${popupContent}";
  
              nameInput.type = "text";
              nameInput.placeholder = "Enter your name here...";
              nameInput.style.width = "70%";
              nameInput.style.padding = "14px";
              nameInput.style.outline = "none";
              nameInput.style.border = "none";
              nameInput.style.borderRadius = "5px";
              // nameInput.style.marginLeft="24px";
  
            emailInput.type = "email";
            emailInput.placeholder = "Enter your email here...";
            emailInput.style.margin = "8px 0px";
            emailInput.style.width = "70%";
            emailInput.style.padding = "14px";
            emailInput.style.outline = "none";
            emailInput.style.border = "none";
            emailInput.style.borderRadius = "5px";
  
            subscribeButton.textContent = "Subscribe";
            subscribeButton.style.padding = "8px 0px";
            subscribeButton.style.cursor = "pointer";
            subscribeButton.style.backgroundColor = "#007bff"; // Blue color for the button
            subscribeButton.style.color = "#fff";
            subscribeButton.style.border = "none";
            subscribeButton.style.borderRadius = "5px";
            subscribeButton.style.fontSize = "16px";
            // subscribeButton.style.margin = " 0px 26px";
            subscribeButton.style.width = "80%";
  
  
            subscribeButton.addEventListener("click", () => {
              const email = emailInput.value;
              console.log("Subscribed email:", email);
              // Close the popup and remove background lock
              document.body.removeChild(popup);
              document.body.removeChild(backgroundLock);
            });
  
    
                const closeButton = document.createElement("button");
                closeButton.innerHTML = "X";
                closeButton.style.position = "absolute";
                closeButton.style.top = "10px";
                closeButton.style.right = "10px";
                closeButton.style.cursor = "pointer";
      
                closeButton.addEventListener("click", () => {
                  document.body.style.opacity = 1; // Restore opacity
                  document.body.removeChild(popup);
                });
      
                popup.appendChild(heading);
                popup.appendChild(Content);
                popup.appendChild(closeButton);
                popup.appendChild(nameInput);
  
                popup.appendChild(emailInput);
                popup.appendChild(document.createElement("br")); // Line break for layout
  
                popup.appendChild(subscribeButton);
  
                document.body.appendChild(popup);
              popUpShown = true;
            };
            document.addEventListener("mouseout", function (evt) {
              if (evt.toElement == null && evt.relatedTarget == null) {
                createPopup(); // Call createPopup when mouse leaves the window
              }
            });
          }
          if (triggerType === "scroll") {
            let popUpShown = false;
    
            window.addEventListener("scroll", () => {
              const scrollableHeight =
                document.documentElement.scrollHeight - window.innerHeight;
              const scrollPercentage =
                (window.scrollY / scrollableHeight) * 100;

              if (!popUpShown && scrollPercentage >= scrollAmountToShow) {
                const popup = document.createElement("div");
              const heading = document.createElement("h2");
              const Content = document.createElement("p");
              const nameInput = document.createElement("input");
              const emailInput = document.createElement("input");
              const subscribeButton = document.createElement("button");

              popup.style.position = "fixed";
              popup.style.overflow = "auto";
              popup.style.top = "30%";
              popup.style.right = "0%";
              popup.style.width = "300px";
              popup.style.height = "50%";
              popup.style.border = "1px solid gray";
              popup.style.backgroundSize = "300px 645px",
              popup.style.backgroundColor = "#fff";
              popup.style.textAlign ="center"

              Content.style.fontSize ="18px";

              heading.style.padding ="10px";

              popup.style.backgroundImage = "url(${imageURL})";
              heading.textContent = "${heading}";
              Content.textContent = "${popupContent}";
  
              nameInput.type = "text";
              nameInput.placeholder = "Enter your name here...";
              nameInput.style.width = "70%";
              nameInput.style.padding = "14px";
              nameInput.style.outline = "none";
              nameInput.style.border = "none";
              nameInput.style.borderRadius = "5px";
              // nameInput.style.marginLeft="24px";
  
            emailInput.type = "email";
            emailInput.placeholder = "Enter your email here...";
            emailInput.style.margin = "8px 0px";
            emailInput.style.width = "70%";
            emailInput.style.padding = "14px";
            emailInput.style.outline = "none";
            emailInput.style.border = "none";
            emailInput.style.borderRadius = "5px";
  
            subscribeButton.textContent = "Subscribe";
            subscribeButton.style.padding = "8px 0px";
            subscribeButton.style.cursor = "pointer";
            subscribeButton.style.backgroundColor = "#007bff"; // Blue color for the button
            subscribeButton.style.color = "#fff";
            subscribeButton.style.border = "none";
            subscribeButton.style.borderRadius = "5px";
            subscribeButton.style.fontSize = "16px";
            // subscribeButton.style.margin = " 0px 26px";
            subscribeButton.style.width = "80%";
  
  
            subscribeButton.addEventListener("click", () => {
              const email = emailInput.value;
              console.log("Subscribed email:", email);
              // Close the popup and remove background lock
              document.body.removeChild(popup);
              document.body.removeChild(backgroundLock);
            });
  
    
                const closeButton = document.createElement("button");
                closeButton.innerHTML = "X";
                closeButton.style.position = "absolute";
                closeButton.style.top = "10px";
                closeButton.style.right = "10px";
                closeButton.style.cursor = "pointer";
      
                closeButton.addEventListener("click", () => {
                  document.body.style.opacity = 1; // Restore opacity
                  document.body.removeChild(popup);
                });
      
                popup.appendChild(heading);
                popup.appendChild(Content);
                popup.appendChild(closeButton);
                popup.appendChild(nameInput);
  
                popup.appendChild(emailInput);
                popup.appendChild(document.createElement("br")); // Line break for layout
  
                popup.appendChild(subscribeButton);
  
                document.body.appendChild(popup);
                popUpShown = true;
              }
            });
          }
      `;
    } else if (onsiteAction === "Floating Bar") {
      contentPopup = `
         let campaignName = "${campaigndesignerName}";
         let onsiteAction = "${onsiteAction}";
         let selectedOption = "${selectedOption}";
         let timeOnPage = "${pageTime}";
         let triggerType = "${triggerType}";
         let scrollAmountToShow = "${scrollPercentage}";
         let startDate = new Date("${startDate}");
         let endDate = new Date("${endDate}"); 
                 

         function getCookie(name) {
          const value = "; " + document.cookie;
          const parts = value.split("; " + name + "=");
          return parts.length === 2 ? parts.pop().split(";").shift() : null;
      }
      
      const userIpCookie = getCookie('userCookie');
      var userIp, regionName, trafficSourceName;
      
      try {
          userIp = JSON.parse(userIpCookie);
          regionName = userIp.region_name;
          trafficSourceName = userIp.trafficSource;
      } catch (error) {
          console.error('Error parsing JSON:', error);
      }
      
      const regionType = regionName === "${region}";
      const trafficSourceType = trafficSourceName === "${trafficSource}";


      const newUserId = ${userData?._id}
      console.log('newUserId: ', newUserId);
      
      console.log('------>userInfo', regionName, trafficSourceName);
      console.log('---->you selected ', "${region}", "${trafficSource}");
         if (
           selectedOption === "Onsite Action" &&
           onsiteAction === "Floating Bar" 
         ) {
           if (triggerType === "Time On Page") {
            const popup = document.createElement("div");
            const heading = document.createElement("h2");
            const Content = document.createElement("p");
            const emailInput = document.createElement("input");
            const subscribeButton = document.createElement("button");
  
            popup.style.position = "fixed";
            popup.style.overflow = "auto";
            popup.style.top = "77%";
            popup.style.right = "0%";
            popup.style.width = "100%";
            popup.style.height = "23%";
            popup.style.border = "2px solid #000";
            popup.style.backgroundColor = "#fff";
            (popup.style.backgroundSize = "300px 645px"),
              (popup.style.border = "1px solid gray");
            popup.style.backgroundColor = "#fff";
            popup.style.display = "flex";
            popup.style.alignItems = "center";
  
            Content.style.padding = "10px";
            heading.style.padding = "10px";
             popup.style.backgroundImage = "url(${imageURL})";
             heading.textContent = "${heading}";
             heading.style.padding = "10px";
             heading.style.marginTop = "10px";
             heading.style.width = "45%";
             heading.style.fontSize = "28px";

             Content.textContent = "${popupContent}";
             Content.style.padding = "10px";
          Content.style.fontStyle = "normal";
          Content.style.fontSize = "24px";
          Content.style.color = "white";
          Content.style.width = "40%";

          emailInput.type = "email";
          emailInput.placeholder = "Enter your email here...";
          emailInput.style.margin = "8px 0";
          emailInput.style.width = "40%";
          emailInput.style.padding = "14px";
          emailInput.style.outline = "none";
          emailInput.style.border = "none";
          emailInput.style.borderRadius = "5px";

          subscribeButton.textContent = "Subscribe";
          subscribeButton.style.padding = "8px 20px";
          subscribeButton.style.padding = "10px";

          subscribeButton.style.cursor = "pointer";
          subscribeButton.style.backgroundColor = "#007bff"; // Blue color for the button
          subscribeButton.style.color = "#fff";
          subscribeButton.style.border = "none";
          subscribeButton.style.borderRadius = "5px";
          subscribeButton.style.fontSize = "16px";
          subscribeButton.style.margin = "0px 10px 0px 10px";

          subscribeButton.addEventListener("click", () => {
            const email = emailInput.value;
            console.log("Subscribed email:", email);
            // Close the popup and remove background lock
            document.body.removeChild(popup);
            document.body.removeChild(backgroundLock);
          });

 
             const closeButton = document.createElement("button");
             closeButton.innerHTML = "X";
             closeButton.style.position = "absolute";
             closeButton.style.top = "10px";
             closeButton.style.right = "10px";
             closeButton.style.cursor = "pointer";
   
             closeButton.addEventListener("click", () => {
               document.body.style.opacity = 1; // Restore opacity
               document.body.removeChild(popup);
             });
   
             popup.appendChild(heading);
             popup.appendChild(Content);
             popup.appendChild(closeButton);
             popup.appendChild(emailInput);
             popup.appendChild(document.createElement("br")); // Line break for layout
             popup.appendChild(subscribeButton);
             document.body.appendChild(popup);
   
             setTimeout(() => {
               closeButton.click();
             }, Number(timeOnPage) * 1000);
           }
         }
         if (triggerType === "Date And Time") {

          const currentDate = new Date(); // Get the current date
          const currentSecond = currentDate.getSeconds(); // Get the current seconds                 
          console.log("startDate", startDate, "endDate", endDate, "currentDate", currentDate);
        
          if (
            selectedOption === "Onsite Action" &&
            onsiteAction === "Floating Bar" &&
            currentDate >= startDate &&
            currentDate <= endDate
          ) {
         
            const popup = document.createElement("div");
                        const heading = document.createElement("h2");
                        const Content = document.createElement("p");
                        const emailInput = document.createElement("input");
                        const subscribeButton = document.createElement("button");
              
                        popup.style.position = "fixed";
                        popup.style.overflow = "auto";
                        popup.style.top = "77%";
                        popup.style.right = "0%";
                        popup.style.width = "100%";
                        popup.style.height = "23%";
                        popup.style.border = "2px solid #000";
                        popup.style.backgroundColor = "#fff";
                        (popup.style.backgroundSize = "300px 645px"),
                          (popup.style.border = "1px solid gray");
                        popup.style.backgroundColor = "#fff";
                        popup.style.display = "flex";
                        popup.style.alignItems = "center";
              
                        Content.style.padding = "10px";
                        heading.style.padding = "10px";
                         popup.style.backgroundImage = "url(${imageURL})";
                         heading.textContent = "${heading}";
                         heading.style.padding = "10px";
                         heading.style.marginTop = "10px";
                         heading.style.width = "45%";
                         heading.style.fontSize = "28px";
            
                         Content.textContent = "${popupContent}";
                         Content.style.padding = "10px";
                      Content.style.fontStyle = "normal";
                      Content.style.fontSize = "24px";
                      Content.style.color = "white";
                      Content.style.width = "40%";
            
                      emailInput.type = "email";
                      emailInput.placeholder = "Enter your email here...";
                      emailInput.style.margin = "8px 0";
                      emailInput.style.width = "40%";
                      emailInput.style.padding = "14px";
                      emailInput.style.outline = "none";
                      emailInput.style.border = "none";
                      emailInput.style.borderRadius = "5px";
            
                      subscribeButton.textContent = "Subscribe";
                      subscribeButton.style.padding = "8px 20px";
                      subscribeButton.style.padding = "10px";
            
                      subscribeButton.style.cursor = "pointer";
                      subscribeButton.style.backgroundColor = "#007bff"; // Blue color for the button
                      subscribeButton.style.color = "#fff";
                      subscribeButton.style.border = "none";
                      subscribeButton.style.borderRadius = "5px";
                      subscribeButton.style.fontSize = "16px";
                      subscribeButton.style.margin = "0px 10px 0px 10px";
            
                      subscribeButton.addEventListener("click", () => {
                        const email = emailInput.value;
                        console.log("Subscribed email:", email);
                        // Close the popup and remove background lock
                        document.body.removeChild(popup);
                        document.body.removeChild(backgroundLock);
                      });
            
             
                         const closeButton = document.createElement("button");
                         closeButton.innerHTML = "X";
                         closeButton.style.position = "absolute";
                         closeButton.style.top = "10px";
                         closeButton.style.right = "10px";
                         closeButton.style.cursor = "pointer";
               
                         closeButton.addEventListener("click", () => {
                           document.body.style.opacity = 1; // Restore opacity
                           document.body.removeChild(popup);
                         });
               
                         popup.appendChild(heading);
                         popup.appendChild(Content);
                         popup.appendChild(closeButton);
                         popup.appendChild(emailInput);
                         popup.appendChild(document.createElement("br")); // Line break for layout
                         popup.appendChild(subscribeButton);
                         document.body.appendChild(popup);
          
          }}
   
         if (triggerType === "Exit intent") {
           let popUpShown = false;
   
           const createPopup = () => {
            const popup = document.createElement("div");
            const heading = document.createElement("h2");
            const Content = document.createElement("p");
            const emailInput = document.createElement("input");
            const subscribeButton = document.createElement("button");
  
            popup.style.position = "fixed";
            popup.style.overflow = "auto";
            popup.style.top = "77%";
            popup.style.right = "0%";
            popup.style.width = "100%";
            popup.style.height = "23%";
            popup.style.border = "2px solid #000";
            popup.style.backgroundColor = "#fff";
            (popup.style.backgroundSize = "300px 645px"),
              (popup.style.border = "1px solid gray");
            popup.style.backgroundColor = "#fff";
            popup.style.display = "flex";
            popup.style.alignItems = "center";
  
            Content.style.padding = "10px";
            heading.style.padding = "10px";
             popup.style.backgroundImage = "url(${imageURL})";
             heading.textContent = "${heading}";
             heading.style.padding = "10px";
             heading.style.marginTop = "10px";
             heading.style.width = "45%";
             heading.style.fontSize = "28px";

             Content.textContent = "${popupContent}";
             Content.style.padding = "10px";
          Content.style.fontStyle = "normal";
          Content.style.fontSize = "24px";
          Content.style.color = "white";
          Content.style.width = "40%";

          emailInput.type = "email";
          emailInput.placeholder = "Enter your email here...";
          emailInput.style.margin = "8px 0";
          emailInput.style.width = "40%";
          emailInput.style.padding = "14px";
          emailInput.style.outline = "none";
          emailInput.style.border = "none";
          emailInput.style.borderRadius = "5px";

          subscribeButton.textContent = "Subscribe";
          subscribeButton.style.padding = "8px 20px";
          subscribeButton.style.padding = "10px";

          subscribeButton.style.cursor = "pointer";
          subscribeButton.style.backgroundColor = "#007bff"; // Blue color for the button
          subscribeButton.style.color = "#fff";
          subscribeButton.style.border = "none";
          subscribeButton.style.borderRadius = "5px";
          subscribeButton.style.fontSize = "16px";
          subscribeButton.style.margin = "0px 10px 0px 10px";

          subscribeButton.addEventListener("click", () => {
            const email = emailInput.value;
            console.log("Subscribed email:", email);
            // Close the popup and remove background lock
            document.body.removeChild(popup);
            document.body.removeChild(backgroundLock);
          });

 
             const closeButton = document.createElement("button");
             closeButton.innerHTML = "X";
             closeButton.style.position = "absolute";
             closeButton.style.top = "10px";
             closeButton.style.right = "10px";
             closeButton.style.cursor = "pointer";
   
             closeButton.addEventListener("click", () => {
               document.body.style.opacity = 1; // Restore opacity
               document.body.removeChild(popup);
             });
   
             popup.appendChild(heading);
             popup.appendChild(Content);
             popup.appendChild(closeButton);
             popup.appendChild(emailInput);
             popup.appendChild(document.createElement("br")); // Line break for layout
             popup.appendChild(subscribeButton);
             document.body.appendChild(popup);
             popUpShown = true;
           };
           document.addEventListener("mouseout", function (evt) {
             if (evt.toElement == null && evt.relatedTarget == null) {
               createPopup(); // Call createPopup when mouse leaves the window
             }
           });
         }
         if (triggerType === "scroll") {
           let popUpShown = false;
   
           window.addEventListener("scroll", () => {
             const scrollableHeight =
               document.documentElement.scrollHeight - window.innerHeight;
             const scrollPercentage =
               (window.scrollY / scrollableHeight) * 100;

             if (!popUpShown && scrollPercentage >= scrollAmountToShow) {
              const popup = document.createElement("div");
              const heading = document.createElement("h2");
              const Content = document.createElement("p");
              const emailInput = document.createElement("input");
              const subscribeButton = document.createElement("button");
    
              popup.style.position = "fixed";
              popup.style.overflow = "auto";
              popup.style.top = "77%";
              popup.style.right = "0%";
              popup.style.width = "100%";
              popup.style.height = "23%";
              popup.style.border = "2px solid #000";
              popup.style.backgroundColor = "#fff";
              (popup.style.backgroundSize = "300px 645px"),
                (popup.style.border = "1px solid gray");
              popup.style.backgroundColor = "#fff";
              popup.style.display = "flex";
              popup.style.alignItems = "center";
    
              Content.style.padding = "10px";
              heading.style.padding = "10px";
               popup.style.backgroundImage = "url(${imageURL})";
               heading.textContent = "${heading}";
               heading.style.padding = "10px";
               heading.style.marginTop = "10px";
               heading.style.width = "45%";
               heading.style.fontSize = "28px";
  
               Content.textContent = "${popupContent}";
               Content.style.padding = "10px";
            Content.style.fontStyle = "normal";
            Content.style.fontSize = "24px";
            Content.style.color = "white";
            Content.style.width = "40%";
  
            emailInput.type = "email";
            emailInput.placeholder = "Enter your email here...";
            emailInput.style.margin = "8px 0";
            emailInput.style.width = "40%";
            emailInput.style.padding = "14px";
            emailInput.style.outline = "none";
            emailInput.style.border = "none";
            emailInput.style.borderRadius = "5px";
  
            subscribeButton.textContent = "Subscribe";
            subscribeButton.style.padding = "8px 20px";
            subscribeButton.style.padding = "10px";
  
            subscribeButton.style.cursor = "pointer";
            subscribeButton.style.backgroundColor = "#007bff"; // Blue color for the button
            subscribeButton.style.color = "#fff";
            subscribeButton.style.border = "none";
            subscribeButton.style.borderRadius = "5px";
            subscribeButton.style.fontSize = "16px";
            subscribeButton.style.margin = "0px 10px 0px 10px";
  
            subscribeButton.addEventListener("click", () => {
              const email = emailInput.value;
              console.log("Subscribed email:", email);
              // Close the popup and remove background lock
              document.body.removeChild(popup);
              document.body.removeChild(backgroundLock);
            });
  
   
               const closeButton = document.createElement("button");
               closeButton.innerHTML = "X";
               closeButton.style.position = "absolute";
               closeButton.style.top = "10px";
               closeButton.style.right = "10px";
               closeButton.style.cursor = "pointer";
     
               closeButton.addEventListener("click", () => {
                 document.body.style.opacity = 1; // Restore opacity
                 document.body.removeChild(popup);
               });
     
               popup.appendChild(heading);
               popup.appendChild(Content);
               popup.appendChild(closeButton);
               popup.appendChild(emailInput);
               popup.appendChild(document.createElement("br")); // Line break for layout
               popup.appendChild(subscribeButton);
               document.body.appendChild(popup);
               popUpShown = true;
             }
           });
         }
     `;
    } else if (onsiteAction === "Inline Form") {
      contentPopup = `
       let campaignName = "${campaigndesignerName}";
       let onsiteAction = "${onsiteAction}";
       let selectedOption = "${selectedOption}";
       let timeOnPage = "${pageTime}";
       let triggerType = "${triggerType}";
       let scrollAmountToShow = "${scrollPercentage}";
       let startDate = new Date("${startDate}");
       let endDate = new Date("${endDate}"); 

       function getCookie(name) {
        const value = "; " + document.cookie;
        const parts = value.split("; " + name + "=");
        return parts.length === 2 ? parts.pop().split(";").shift() : null;
    }
    
    const userIpCookie = getCookie('userCookie');
    var userIp, regionName, trafficSourceName;
    
    try {
        userIp = JSON.parse(userIpCookie);
        regionName = userIp.region_name;
        trafficSourceName = userIp.trafficSource;
    } catch (error) {
        console.error('Error parsing JSON:', error);
    }
    
    const regionType = regionName === "${region}";
    const trafficSourceType = trafficSourceName === "${trafficSource}";


    const newUserId = ${userData?._id}
    console.log('newUserId: ', newUserId);
    
    console.log('------>userInfo', regionName, trafficSourceName);
    console.log('---->you selected ', "${region}", "${trafficSource}");
               
       if (
         selectedOption === "Onsite Action" &&
         onsiteAction === "Inline Form"
       ) {
         if (triggerType === "Time On Page") {
          const popup = document.createElement("div");
            const headingContentDiv = document.createElement("div");
            const formDiv = document.createElement("div");
            const heading = document.createElement("h2");
            const Content = document.createElement("p");
            const nameInput = document.createElement("input");
            const emailInput = document.createElement("input");
            const subscribeButton = document.createElement("button");

            popup.style.position = "fixed";
            popup.style.overflow = "auto";
            popup.style.top = "26%";
            popup.style.right = "0%";
            popup.style.width = "100%";
            popup.style.height = "24%";
            popup.style.border = "2px solid #000";
            popup.style.backgroundColor = "#fff";
            (popup.style.backgroundSize = "300px 645px"),
              (popup.style.border = "1px solid gray");
            popup.style.backgroundColor = "#fff";
            popup.style.display = "flex";
            popup.style.alignItems = "center";

           popup.style.backgroundImage = "url(${imageURL})";
           heading.textContent = "${heading}";
           heading.style.paddingLeft = "24px";
          heading.style.marginTop = "10px";
          heading.style.width = "max-content";
          heading.style.fontSize = "28px";

           Content.textContent = "${popupContent}";
           Content.style.paddingLeft = "50px";
           Content.style.fontStyle = "normal";
           Content.style.fontSize = "24px";
           Content.style.color = "white";
           Content.style.width = "78%";


        nameInput.type = "text";
            nameInput.placeholder = "Enter your name here...";
            nameInput.style.width = "70%";
            nameInput.style.padding = "10px";
            nameInput.style.outline = "none";
            nameInput.style.border = "none";
            nameInput.style.borderRadius = "5px";

            emailInput.type = "email";
            emailInput.placeholder = "Enter your email here...";
            emailInput.style.margin = "8px 0";
            emailInput.style.width = "70%";
            emailInput.style.padding = "10px";
            emailInput.style.outline = "none";
            emailInput.style.border = "none";
            emailInput.style.borderRadius = "5px";

            subscribeButton.textContent = "Subscribe";
            subscribeButton.style.width = "72%";
            subscribeButton.style.padding = "10px";
            subscribeButton.style.cursor = "pointer";
            subscribeButton.style.backgroundColor = "#007bff";
                   subscribeButton.style.color = "#fff";
            subscribeButton.style.border = "none";
            subscribeButton.style.borderRadius = "5px";
            subscribeButton.style.fontSize = "16px";
            subscribeButton.style.margin = "0px 10px 0px 10px";

            subscribeButton.addEventListener("click", () => {
              const email = emailInput.value;
              console.log("Subscribed email:", email);
          
              document.body.removeChild(popup);
              document.body.removeChild(backgroundLock);
            });

            formDiv.style.display = "flex";
            formDiv.style.flexDirection = "column";
            formDiv.style.alignItems = "center";
            // formDiv.style.marginTop = "20px";
            formDiv.style.width = "70%";

            // headingContentDiv.style.width = "80%";
            headingContentDiv.appendChild(heading);
            headingContentDiv.appendChild(Content);

            formDiv.appendChild(nameInput);
            formDiv.appendChild(emailInput);
            formDiv.appendChild(subscribeButton);

            const closeButton = document.createElement("button");
            closeButton.innerHTML = "X";
            closeButton.style.position = "absolute";
            closeButton.style.top = "10px";
            closeButton.style.right = "10px";
            closeButton.style.cursor = "pointer";

            closeButton.addEventListener("click", () => {
              document.body.style.opacity = 1; // Restore opacity
              document.body.removeChild(popup);
            });

            popup.appendChild(closeButton);
            popup.appendChild(headingContentDiv);
            popup.appendChild(formDiv);
            document.body.appendChild(popup);
 
           setTimeout(() => {
             closeButton.click();
           }, Number(timeOnPage) * 1000);
         }
       }
       if (triggerType === "Date And Time") {

        const currentDate = new Date(); // Get the current date
        const currentSecond = currentDate.getSeconds(); // Get the current seconds                 
        console.log("startDate", startDate, "endDate", endDate, "currentDate", currentDate);
      
        if (
          selectedOption === "Onsite Action" &&
          onsiteAction === "Inline Form" &&
          currentDate >= startDate &&
          currentDate <= endDate
           ){
            const popup = document.createElement("div");
            const headingContentDiv = document.createElement("div");
            const formDiv = document.createElement("div");
            const heading = document.createElement("h2");
            const Content = document.createElement("p");
            const nameInput = document.createElement("input");
            const emailInput = document.createElement("input");
            const subscribeButton = document.createElement("button");

            popup.style.position = "fixed";
            popup.style.overflow = "auto";
            popup.style.top = "26%";
            popup.style.right = "0%";
            popup.style.width = "100%";
            popup.style.height = "24%";
            popup.style.border = "2px solid #000";
            popup.style.backgroundColor = "#fff";
            (popup.style.backgroundSize = "300px 645px"),
              (popup.style.border = "1px solid gray");
            popup.style.backgroundColor = "#fff";
            popup.style.display = "flex";
            popup.style.alignItems = "center";

             popup.style.backgroundImage = "url(${imageURL})";
             heading.textContent = "${heading}";
             heading.style.paddingLeft = "24px";
            heading.style.marginTop = "10px";
            heading.style.width = "max-content";
            heading.style.fontSize = "28px";

             Content.textContent = "${popupContent}";
             Content.style.paddingLeft = "50px";
             Content.style.fontStyle = "normal";
             Content.style.fontSize = "24px";
             Content.style.color = "white";
             Content.style.width = "78%";
 
             nameInput.type = "text";
             nameInput.placeholder = "Enter your name here...";
             nameInput.style.width = "70%";
             nameInput.style.padding = "10px";
             nameInput.style.outline = "none";
             nameInput.style.border = "none";
             nameInput.style.borderRadius = "5px";
 
             emailInput.type = "email";
             emailInput.placeholder = "Enter your email here...";
             emailInput.style.margin = "8px 0";
             emailInput.style.width = "70%";
             emailInput.style.padding = "10px";
             emailInput.style.outline = "none";
             emailInput.style.border = "none";
             emailInput.style.borderRadius = "5px";
 
             subscribeButton.textContent = "Subscribe";
             subscribeButton.style.width = "72%";
             subscribeButton.style.padding = "10px";
             subscribeButton.style.cursor = "pointer";
             subscribeButton.style.backgroundColor = "#007bff";
                    subscribeButton.style.color = "#fff";
             subscribeButton.style.border = "none";
             subscribeButton.style.borderRadius = "5px";
             subscribeButton.style.fontSize = "16px";
             subscribeButton.style.margin = "0px 10px 0px 10px";
 
             subscribeButton.addEventListener("click", () => {
               const email = emailInput.value;
               console.log("Subscribed email:", email);
           
               document.body.removeChild(popup);
               document.body.removeChild(backgroundLock);
             });
 
             formDiv.style.display = "flex";
             formDiv.style.flexDirection = "column";
             formDiv.style.alignItems = "center";
             // formDiv.style.marginTop = "20px";
             formDiv.style.width = "70%";
 
             // headingContentDiv.style.width = "80%";
             headingContentDiv.appendChild(heading);
             headingContentDiv.appendChild(Content);
 
             formDiv.appendChild(nameInput);
             formDiv.appendChild(emailInput);
             formDiv.appendChild(subscribeButton);
 
             const closeButton = document.createElement("button");
             closeButton.innerHTML = "X";
             closeButton.style.position = "absolute";
             closeButton.style.top = "10px";
             closeButton.style.right = "10px";
             closeButton.style.cursor = "pointer";
 
             closeButton.addEventListener("click", () => {
               document.body.style.opacity = 1; // Restore opacity
               document.body.removeChild(popup);
             });
 
             popup.appendChild(closeButton);
             popup.appendChild(headingContentDiv);
             popup.appendChild(formDiv);
             document.body.appendChild(popup);
           }

        }
 
       if (triggerType === "Exit intent") {
         let popUpShown = false;
 
         const createPopup = () => {
          const popup = document.createElement("div");
          const headingContentDiv = document.createElement("div");
          const formDiv = document.createElement("div");
          const heading = document.createElement("h2");
          const Content = document.createElement("p");
          const nameInput = document.createElement("input");
          const emailInput = document.createElement("input");
          const subscribeButton = document.createElement("button");

          popup.style.position = "fixed";
          popup.style.overflow = "auto";
          popup.style.top = "26%";
          popup.style.right = "0%";
          popup.style.width = "100%";
          popup.style.height = "24%";
          popup.style.border = "2px solid #000";
          popup.style.backgroundColor = "#fff";
          (popup.style.backgroundSize = "300px 645px"),
            (popup.style.border = "1px solid gray");
          popup.style.backgroundColor = "#fff";
          popup.style.display = "flex";
          popup.style.alignItems = "center";

           popup.style.backgroundImage = "url(${imageURL})";
           heading.textContent = "${heading}";
           heading.style.paddingLeft = "24px";
          heading.style.marginTop = "10px";
          heading.style.width = "max-content";
          heading.style.fontSize = "28px";

           Content.textContent = "${popupContent}";
           Content.style.paddingLeft = "50px";
           Content.style.fontStyle = "normal";
           Content.style.fontSize = "24px";
           Content.style.color = "white";
           Content.style.width = "78%";

           nameInput.type = "text";
           nameInput.placeholder = "Enter your name here...";
           nameInput.style.width = "70%";
           nameInput.style.padding = "10px";
           nameInput.style.outline = "none";
           nameInput.style.border = "none";
           nameInput.style.borderRadius = "5px";

           emailInput.type = "email";
           emailInput.placeholder = "Enter your email here...";
           emailInput.style.margin = "8px 0";
           emailInput.style.width = "70%";
           emailInput.style.padding = "10px";
           emailInput.style.outline = "none";
           emailInput.style.border = "none";
           emailInput.style.borderRadius = "5px";

           subscribeButton.textContent = "Subscribe";
           subscribeButton.style.width = "72%";
           subscribeButton.style.padding = "10px";
           subscribeButton.style.cursor = "pointer";
           subscribeButton.style.backgroundColor = "#007bff";
                  subscribeButton.style.color = "#fff";
           subscribeButton.style.border = "none";
           subscribeButton.style.borderRadius = "5px";
           subscribeButton.style.fontSize = "16px";
           subscribeButton.style.margin = "0px 10px 0px 10px";

           subscribeButton.addEventListener("click", () => {
             const email = emailInput.value;
             console.log("Subscribed email:", email);
         
             document.body.removeChild(popup);
             document.body.removeChild(backgroundLock);
           });

           formDiv.style.display = "flex";
           formDiv.style.flexDirection = "column";
           formDiv.style.alignItems = "center";
           // formDiv.style.marginTop = "20px";
           formDiv.style.width = "70%";

           // headingContentDiv.style.width = "80%";
           headingContentDiv.appendChild(heading);
           headingContentDiv.appendChild(Content);

           formDiv.appendChild(nameInput);
           formDiv.appendChild(emailInput);
           formDiv.appendChild(subscribeButton);

           const closeButton = document.createElement("button");
           closeButton.innerHTML = "X";
           closeButton.style.position = "absolute";
           closeButton.style.top = "10px";
           closeButton.style.right = "10px";
           closeButton.style.cursor = "pointer";

           closeButton.addEventListener("click", () => {
             document.body.style.opacity = 1; // Restore opacity
             document.body.removeChild(popup);
           });

           popup.appendChild(closeButton);
           popup.appendChild(headingContentDiv);
           popup.appendChild(formDiv);
           document.body.appendChild(popup);
           popUpShown = true;
         };
         document.addEventListener("mouseout", function (evt) {
           if (evt.toElement == null && evt.relatedTarget == null) {
             createPopup(); // Call createPopup when mouse leaves the window
           }
         });
       }
       if (triggerType === "scroll") {
         let popUpShown = false;
 
         window.addEventListener("scroll", () => {
           const scrollableHeight =
             document.documentElement.scrollHeight - window.innerHeight;
           const scrollPercentage =
             (window.scrollY / scrollableHeight) * 100;

           if (!popUpShown && scrollPercentage >= scrollAmountToShow) {
            const popup = document.createElement("div");
            const headingContentDiv = document.createElement("div");
            const formDiv = document.createElement("div");
            const heading = document.createElement("h2");
            const Content = document.createElement("p");
            const nameInput = document.createElement("input");
            const emailInput = document.createElement("input");
            const subscribeButton = document.createElement("button");

            popup.style.position = "fixed";
            popup.style.overflow = "auto";
            popup.style.top = "26%";
            popup.style.right = "0%";
            popup.style.width = "100%";
            popup.style.height = "24%";
            popup.style.border = "2px solid #000";
            popup.style.backgroundColor = "#fff";
            (popup.style.backgroundSize = "300px 645px"),
              (popup.style.border = "1px solid gray");
            popup.style.backgroundColor = "#fff";
            popup.style.display = "flex";
            popup.style.alignItems = "center";

             popup.style.backgroundImage = "url(${imageURL})";
             heading.textContent = "${heading}";
             heading.style.paddingLeft = "24px";
            heading.style.marginTop = "10px";
            heading.style.width = "max-content";
            heading.style.fontSize = "28px";

             Content.textContent = "${popupContent}";
             Content.style.paddingLeft = "50px";
             Content.style.fontStyle = "normal";
             Content.style.fontSize = "24px";
             Content.style.color = "white";
             Content.style.width = "78%";
 
             nameInput.type = "text";
             nameInput.placeholder = "Enter your name here...";
             nameInput.style.width = "70%";
             nameInput.style.padding = "10px";
             nameInput.style.outline = "none";
             nameInput.style.border = "none";
             nameInput.style.borderRadius = "5px";
 
             emailInput.type = "email";
             emailInput.placeholder = "Enter your email here...";
             emailInput.style.margin = "8px 0";
             emailInput.style.width = "70%";
             emailInput.style.padding = "10px";
             emailInput.style.outline = "none";
             emailInput.style.border = "none";
             emailInput.style.borderRadius = "5px";
 
             subscribeButton.textContent = "Subscribe";
             subscribeButton.style.width = "72%";
             subscribeButton.style.padding = "10px";
             subscribeButton.style.cursor = "pointer";
             subscribeButton.style.backgroundColor = "#007bff";
                    subscribeButton.style.color = "#fff";
             subscribeButton.style.border = "none";
             subscribeButton.style.borderRadius = "5px";
             subscribeButton.style.fontSize = "16px";
             subscribeButton.style.margin = "0px 10px 0px 10px";
 
             subscribeButton.addEventListener("click", () => {
               const email = emailInput.value;
               console.log("Subscribed email:", email);
           
               document.body.removeChild(popup);
               document.body.removeChild(backgroundLock);
             });
 
             formDiv.style.display = "flex";
             formDiv.style.flexDirection = "column";
             formDiv.style.alignItems = "center";
             // formDiv.style.marginTop = "20px";
             formDiv.style.width = "70%";
 
             // headingContentDiv.style.width = "80%";
             headingContentDiv.appendChild(heading);
             headingContentDiv.appendChild(Content);
 
             formDiv.appendChild(nameInput);
             formDiv.appendChild(emailInput);
             formDiv.appendChild(subscribeButton);
 
             const closeButton = document.createElement("button");
             closeButton.innerHTML = "X";
             closeButton.style.position = "absolute";
             closeButton.style.top = "10px";
             closeButton.style.right = "10px";
             closeButton.style.cursor = "pointer";
 
             closeButton.addEventListener("click", () => {
               document.body.style.opacity = 1; // Restore opacity
               document.body.removeChild(popup);
             });
 
             popup.appendChild(closeButton);
             popup.appendChild(headingContentDiv);
             popup.appendChild(formDiv);
             document.body.appendChild(popup);
             popUpShown = true;
           }
         });
       }
   `;
    } else if (onsiteAction === "Side In scroll Bar") {
      contentPopup = `
          let campaignName = "${campaigndesignerName}";
          let onsiteAction = "${onsiteAction}";
          let selectedOption = "${selectedOption}";
          let triggerType = "${triggerType}";
          let scrollAmountToShow = "${scrollPercentage}";
          let startDate = new Date("${startDate}");
          let endDate = new Date("${endDate}"); 

          function getCookie(name) {
            const value = "; " + document.cookie;
            const parts = value.split("; " + name + "=");
            return parts.length === 2 ? parts.pop().split(";").shift() : null;
        }
        
        const userIpCookie = getCookie('userCookie');
        var userIp, regionName, trafficSourceName;
        
        try {
            userIp = JSON.parse(userIpCookie);
            regionName = userIp.region_name;
            trafficSourceName = userIp.trafficSource;
        } catch (error) {
            console.error('Error parsing JSON:', error);
        }
        
        const regionType = regionName === "${region}";
        const trafficSourceType = trafficSourceName === "${trafficSource}";


        const newUserId = ${userData?._id}
        console.log('newUserId: ', newUserId);
        
        console.log('------>userInfo', regionName, trafficSourceName);
        console.log('---->you selected ', "${region}", "${trafficSource}");
                  
          if (
            selectedOption === "Onsite Action" &&
            onsiteAction === "Side In scroll Bar"
          ) {
            if (triggerType === "scroll") {
              let popUpShown = false;
    
              window.addEventListener("scroll", () => {
                const scrollableHeight =
                  document.documentElement.scrollHeight - window.innerHeight;
                const scrollPercentage = (window.scrollY / scrollableHeight) * 100;
    
                if (!popUpShown && scrollPercentage >= scrollAmountToShow) {
                  const popup = document.createElement("div");
                  const heading = document.createElement("h2");
                  const Content = document.createElement("p");
                  const nameInput = document.createElement("input");
                  const emailInput = document.createElement("input");
                  const subscribeButton = document.createElement("button");
    
                  popup.style.position = "fixed";
                  popup.style.overflow = "auto";
                  popup.style.top = "56%";
                  popup.style.right = "10%";
                  popup.style.width = "35%";
                  popup.style.height = "50%";
                  popup.style.border = "1px solid gray";
                  // popup.style.backgroundSize = "300px 645px",
                  popup.style.backgroundColor = "#fff";
                  popup.style.textAlign = "center";
    
                  Content.style.fontSize = "18px";
    
                  heading.style.padding = "10px";
    
                  popup.style.backgroundImage = "url(${imageURL})";
                  heading.textContent = "${heading}";
                  Content.textContent = "${popupContent}";
    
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
    
                  subscribeButton.textContent = "Subscribe";
                  subscribeButton.style.padding = "8px 0px";
                  subscribeButton.style.cursor = "pointer";
                  subscribeButton.style.backgroundColor = "#007bff"; 
                  subscribeButton.style.color = "#fff";
                  subscribeButton.style.border = "none";
                  subscribeButton.style.borderRadius = "5px";
                  subscribeButton.style.fontSize = "16px";
                  subscribeButton.style.width = "76%";
    
                  subscribeButton.addEventListener("click", () => {
                    const email = emailInput.value;
                    console.log("Subscribed email:", email);
                    document.body.removeChild(popup);
                    document.body.removeChild(backgroundLock);
                  });
    
                  const closeButton = document.createElement("button");
                  closeButton.innerHTML = "X";
                  closeButton.style.position = "absolute";
                  closeButton.style.top = "10px";
                  closeButton.style.right = "10px";
                  closeButton.style.cursor = "pointer";
    
                  closeButton.addEventListener("click", () => {
                    document.body.style.opacity = 1; // Restore opacity
                    document.body.removeChild(popup);
                  });
    
                  popup.appendChild(heading);
                  popup.appendChild(Content);
                  popup.appendChild(closeButton);
                  popup.appendChild(nameInput);
    
                  popup.appendChild(emailInput);
                  popup.appendChild(document.createElement("br")); // Line break for layout
    
                  popup.appendChild(subscribeButton);
    
                  document.body.appendChild(popup);
                  popUpShown = true;
                }
              });
            }
          }
      `;
    } else if (onsiteAction === "CowntDown Timer") {
      contentPopup = `
      let campaignName = "${campaigndesignerName}";
      let onsiteAction = "${onsiteAction}";
      let selectedOption = "${selectedOption}";
      let timeOnPage = "${pageTime}";
      let triggerType = "${triggerType}";
      let scrollAmountToShow = "${scrollPercentage}";
      let day = "${days}";
      let hour = "${hours}";
      let minutes = "${minutes}"
      let second = "${seconds}";

      if (
        selectedOption === "Onsite Action" &&
        onsiteAction === "CowntDown Timer"
      ) {
        const popup = document.createElement("div");
        const headingElement = document.createElement("h1");
        const contentElement = document.createElement("p");
        const subscribeButton = document.createElement("button");
        const countdownContainer = document.createElement("div"); 
        countdownContainer.style.display = "flex";
            countdownContainer.style.backgroundColor="#f5f5f5"
            countdownContainer.style.borderRadius = "8px";
            countdownContainer.style.boxShadow="0 4px 6px rgba(0, 0, 0, 0.1)"
            countdownContainer.style.position ="relative";
            countdownContainer.style.justifyContent ="center";
            countdownContainer.style.alignItems="center";
            countdownContainer.style.left ="3%";
            countdownContainer.style.top ="0%";
            countdownContainer.style.width ="56%";
            countdownContainer.style.height="30%";
            countdownContainer.style.margin="20px";

        popup.style.position = "fixed";
        popup.style.top = "10%";
        popup.style.left = "60%";
        popup.style.width = "34vw"; // Set width to full viewport width
        popup.style.height = "40vh";
        popup.style.border = "1px solid gray";
        popup.style.backgroundColor = "#fff";
        popup.style.backgroundSize = "cover";
        popup.style.display = "flex";
        popup.style.justifyContent = "center";
        popup.style.alignItems = "center";
        popup.style.flexDirection = "column";
        contentElement.style.fontSize = "20px";
        contentElement.style.marginTop = "10px";


        popup.style.backgroundImage = "url(${imageURL})";
        headingElement.textContent = "${heading}";
        contentElement.textContent = "${popupContent}";

        const daysElement = document.createElement("div");
        daysElement.style.fontSize = "30px";
        daysElement.style.margin = "10px"; 
        daysElement.textContent = "0";

        const hoursElement = document.createElement("div");
        hoursElement.style.fontSize = "30px";
        hoursElement.style.margin = "10px";

        hoursElement.textContent = "0";

        const minutesElement = document.createElement("div");
        minutesElement.style.fontSize = "30px";
        minutesElement.style.margin = "10px";

        minutesElement.textContent = "0";

        const secondsElement = document.createElement("div");
        secondsElement.style.fontSize = "30px";
        secondsElement.style.margin = "10px";

        secondsElement.textContent = "0";

        const closeButton = document.createElement("button");
        closeButton.innerHTML = "X";
        closeButton.style.position = "absolute";
        closeButton.style.top = "10px";
        closeButton.style.right = "10px";
        closeButton.style.cursor = "pointer";

        subscribeButton.textContent = "ENJOY MY 40% OFF";
        subscribeButton.style.padding = "10px";
        subscribeButton.style.cursor = "pointer";
        subscribeButton.style.backgroundColor = "#007bff";
        subscribeButton.style.color = "#fff";
        subscribeButton.style.border = "none";
        subscribeButton.style.borderRadius = "5px";
        subscribeButton.style.fontSize = "16px";
        subscribeButton.style.width = "50%";
        subscribeButton.style.marginLeft = "30px";


        subscribeButton.addEventListener("click", () => {
          const email = emailInput.value;
          console.log("Subscribed email:", email);
          document.body.removeChild(popup);
          document.body.removeChild(backgroundLock);
        });

        closeButton.addEventListener("click", () => {
          document.body.style.opacity = 1;
          document.body.removeChild(popup);
          document.body.removeChild(backgroundLock);
          popUpShown = false;
          clearInterval(countdownInterval); // Clear countdown interval when closing
        });
        countdownContainer.appendChild(daysElement);
            countdownContainer.appendChild(hoursElement);
            countdownContainer.appendChild(minutesElement);
            countdownContainer.appendChild(secondsElement);
            
        popup.appendChild(headingElement);
        popup.appendChild(contentElement);
        popup.appendChild(countdownContainer);
      
        popup.appendChild(subscribeButton);
        popup.appendChild(closeButton);
        document.body.appendChild(popup);

        // Countdown Timer Logic 
       
        const countdownElement = document.createElement("div");
        countdownElement.style.fontSize = "24px";
        popup.appendChild(countdownElement);

        const countdownInterval = setInterval(() => {
          const days = Math.floor(minutes / 60 / 24);
          const hours = Math.floor(minutes / 60) % 24;
          const remainingMinutes = Math.floor(minutes % 60)

          daysElement.textContent = Number(day);
          hoursElement.textContent = Number(hour);
          minutesElement.textContent = Number(minutes);
          secondsElement.textContent = Number(second);
          if (second > 0) {
            second--;
          } else if (minutes > 0) {
            minutes--;
            second = 59;
          } else if (hour > 0) {
            hour--;
            minutes = 59;
          } else if (day > 0) {
            day--;
            hour = 23;
          } else {
            clearInterval(countdownInterval);
            document.body.style.opacity = 1;
            document.body.removeChild(popup);
            document.body.removeChild(backgroundLock);
            popUpShown = false;
          }
        }, 1000);
      }
   
      
      
      `;
    }
  }
  const obj = {
    campaignData: updateCampaignData,
    popupContent: contentPopup,
  };

  // Data calling for edit
  const updateUrl = `https://urlptapi.technians.in/api/v2/campaign/update/${id}`;
  await fetch(updateUrl, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(obj),
  });
};
