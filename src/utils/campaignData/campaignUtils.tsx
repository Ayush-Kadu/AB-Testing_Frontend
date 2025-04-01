const baseURL = import.meta.env.VITE_API_URL
console.log('baseURL: ', baseURL);

export const commonDetails = (user: any) => {
    return `
        const newClientId = "${user?._id}";
        function getCookie(name) {
            const value = "; " + document.cookie;
            const parts = value.split("; " + name + "=");
            return parts.length === 2 ? parts.pop().split(";").shift() : null;
        }

        const userIpCookie = getCookie('userCookie');
        var userIp, regionName, trafficSourceName;

        try {
            const decodedData = decodeURIComponent(userIpCookie);
            let value = decodedData === "null" ? null : decodedData;
            if (value) {
                userIp = JSON.parse(decodedData);
                regionName = userIp.region_name;
                trafficSourceName = userIp.trafficSource;
            }
        } catch (error) {
            console.error('Error parsing JSON:', error);
        }
    `
}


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
