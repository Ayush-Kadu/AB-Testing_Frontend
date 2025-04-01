import { commonDetails, postVisitorData } from "../campaignUtils"

export const sideBar = (user: any, imageURL: string, heading: string,  popupContent: string, )=>{
    const commonData = commonDetails(user)
    const domReady = `
    const userId = "${user?._id}";
    document.addEventListener('DOMContentLoaded', function(){`
    const popUpData = `
        function showPopup() {
            const popup = document.createElement("div");
            const heading = document.createElement("h2");
            const Content = document.createElement("p");
            const nameInput = document.createElement("input");
            const emailInput = document.createElement("input");
            const subscribeButton = document.createElement("button");

            popup.style.position = "fixed";
            popup.style.overflow = "auto";
            popup.style.top = "30%";
            popup.style.right = "5%";
            popup.style.zIndex = "9999";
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


        subscribeButton.addEventListener("click", async() => {
            const name = nameInput.value;
            const email = emailInput.value;

            if (!email) {
                alert("Please enter your email.");
                return;
            }

            console.log("Subscribed email:", email);
            const payload = { name, email, clientId: newClientId }

            // Call postVisitorData and execute returned JavaScript
            ${postVisitorData()};

            // Close the popup
            document.body.removeChild(popup);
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
        }`

        return `
            ${domReady}
            ${commonData}
            ${popUpData}
        `
}