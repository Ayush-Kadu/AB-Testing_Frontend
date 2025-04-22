import { getFilterScript } from "./campaignFilters";
import { getTriggerCode } from "./triggers";

const baseURL = import.meta.env.VITE_API_URL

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



export const generateWidgetScript = (elements: any, currentTemplate: any, user: any) => {
    const safeJson = JSON.stringify(elements);
    const trigger = getTriggerCode(currentTemplate)


    const filterScript = getFilterScript(currentTemplate.filters);
    const hasFilterScript = filterScript && filterScript.trim() !== "";

    return `(function () {
        var userId = "${user?._id}"
        const elements = ${safeJson};

        ${hasFilterScript ? filterScript : ''}
    
        const main = () => {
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
                container.style.backgroundColor = '${currentTemplate.mainColor}';
    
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