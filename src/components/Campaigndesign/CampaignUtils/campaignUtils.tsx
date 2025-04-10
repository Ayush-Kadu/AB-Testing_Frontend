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
