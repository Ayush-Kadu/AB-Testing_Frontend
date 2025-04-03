export const TimeOnPage = (time: number)=>{
    return `
    setTimeout(() => {
            showPopup();
        }, Number("${time}") * 1000);
        });
    `
}

export const Scroll = (percentage: any)=>{
    return `
        window.addEventListener("scroll", () => {
                if (popUpShown) return;
                const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
                const scrollPercentage = (window.scrollY / scrollableHeight) * 100;

                if (!popUpShown && scrollPercentage >= ${percentage}) {
                    showPopup();
                }
            });
        });
    `
}

export const ExitIntent = ()=>{
    return `
        document.addEventListener("mouseout", function (evt) {
                if (popUpShown) return;
                if (!popUpShown && evt.toElement == null && evt.relatedTarget == null) {
                    showPopup();
                }
            });
        })
    `
}

export const DateAndTime = (start: any, end: any)=>{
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
                    console.log('popup: ', popup);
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
    `
}