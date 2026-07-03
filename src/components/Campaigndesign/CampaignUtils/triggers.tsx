export const TimeOnPage = (time: number) => {
    return `
    setTimeout(() => {
            showPopup();
        }, Number("${time}") * 1000);
    }
    })();
    `
}

export const Scroll = (percentage: any) => {
    return `
        window.addEventListener("scroll", () => {
                if (popUpShown) return;
                const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
                const scrollPercentage = (window.scrollY / scrollableHeight) * 100;

                if (!popUpShown && scrollPercentage >= ${percentage}) {
                    popUpShown = true;
                    showPopup();
                }
            });
        }
        })();
    `
}

export const ExitIntent = () => {
    return `
        document.addEventListener("mouseout", function (evt) {
                if (popUpShown) return;
                if (!popUpShown && evt.toElement == null && evt.relatedTarget == null) {
                    showPopup();
                }
            });
        }
        })()
    `
}

export const DateAndTime = (start: any, end: any) => {
    return `
        function checkTimeForPopup() {
            const startTime = new Date("${start}").getTime();
            const endTime = new Date("${end}").getTime();
    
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

}
        })();
    `
}


export const getTriggerCode = (triggerData: any) => {
    if (triggerData?.triggerType === "Time On Page") {
        return `setTimeout(() => {
            showPopUp()
        }, Number('${triggerData.timeOnPage}') * 1000);`

    }
    if (triggerData.triggerType === "Exit intent") {
        return `        
            document.addEventListener("mouseout", function (evt) {
                if (popUpShown) return;
                if (evt.toElement == null && evt.relatedTarget == null) {
                    popUpShown = true;
                    showPopUp();
                }
            });
        `;
    }
    if (triggerData.triggerType === "scroll") {
        return `
            window.addEventListener("scroll", () => {
                if (popUpShown) return;
                const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
                const scrollPercentage = (window.scrollY / scrollableHeight) * 100;

                if (!popUpShown && scrollPercentage >= ${triggerData.scroll}) {
                    popUpShown = true;
                    showPopUp();
                }
            });
        `;
    }
    if (triggerData.triggerType === "Date And Time") {
        return `
            function checkTimeForPopup() {
                const startTime = new Date("${triggerData?.startTime}").getTime();
                const endTime = new Date("${triggerData?.endTime}").getTime();
        
                function showOrHidePopup() {
                    const currentTime = new Date().getTime();
                    
                    if (currentTime >= startTime && currentTime <= endTime) {
                        if (!popUpShown) {
                            popUpShown = true;
                            showPopUp();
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
        `;
    }


    return `
        if (popUpShown) return;
        showPopUp()`
}

export const getTrigger = (campaign: any)=>{
    if(campaign && campaign?.triggerType){
        if(campaign?.triggerType === 'Time On Page'){
            return `
            setTimeout(() => {
                if (popUpShown) return;
                main()
            }, Number("${campaign?.timeOnPage}") * 1000);
            `
        }
        if(campaign?.triggerType === "Exit intent"){
            return `
            document.addEventListener("mouseout", function (evt) {
                if (popUpShown) return;
                if (evt.toElement == null && evt.relatedTarget == null) {
                    main();
                }
            });

            `
        }
        if(campaign?.triggerType === "scroll"){
            return `
            window.addEventListener("scroll", () => {
                if (popUpShown) return;
                const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
                const scrollPercentage = (window.scrollY / scrollableHeight) * 100;

                if (!popUpShown && scrollPercentage >= ${campaign.scroll}) {
                    popUpShown = true;
                    main();
                }
            });

            `
        }
        if(campaign?.triggerType === "Date And Time"){
            return `
            function checkTimeForPopup() {
                const startTime = new Date("${campaign?.startTime}").getTime();
                const endTime = new Date("${campaign?.endTime}").getTime();

                function showOrHidePopup() {
                    const currentTime = new Date().getTime();
                    
                    if (currentTime >= startTime && currentTime <= endTime) {
                        if (!popUpShown) {
                            popUpShown = true;
                            main();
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

            `
        }



    }
    return `main()`
}