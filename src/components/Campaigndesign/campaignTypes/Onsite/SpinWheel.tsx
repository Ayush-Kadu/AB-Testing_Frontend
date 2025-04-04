import { commonDetails } from "../../CampaignUtils/campaignUtils";
import { DateAndTime, ExitIntent, Scroll, TimeOnPage } from "../../CampaignUtils/triggers";


export const SpinWheel = (user: any, triggerData: any) => {
    const commonData = commonDetails(user);
    const domReady = `
    document.addEventListener('DOMContentLoaded', function() {`;

    let popUpData = `
        let popUpShown = false;
        function showPopup() {
            if (popUpShown) return; // Prevent multiple popups
            popUpShown = true; // Mark as shown

            const fontLink = document.createElement('link');
            fontLink.href = 'https://fonts.googleapis.com/css2?family=Poppins:wght@500;600&display=swap';
            fontLink.rel = 'stylesheet';
            document.head.appendChild(fontLink);

            // Create Chart.js script
            const chartScript = document.createElement('script');
            chartScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/3.9.1/chart.min.js';
            document.body.appendChild(chartScript);

            // Create Chart.js DataLabels plugin script
            const dataLabelsScript = document.createElement('script');
            dataLabelsScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/chartjs-plugin-datalabels/2.1.0/chartjs-plugin-datalabels.min.js';
            document.body.appendChild(dataLabelsScript);

            // Create CSS style with improved responsive design
            const style = document.createElement('style');
            style.textContent = \`
                .spin-wheel-wrapper * {
                    padding: 0;
                    margin: 0;
                    box-sizing: border-box;
                    font-family: "Poppins", sans-serif;
                }
            
                .spin-wheel-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background-color: rgba(0, 0, 0, 0.5);
                    z-index: 9998;
                }
            
                .spin-wheel-wrapper {
                    position: fixed;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    background-color: #42032C;
                    border-radius: 16px;
                    box-shadow: 0 20px 25px rgba(27, 8, 53, 0.2);
                    z-index: 9999;
                    display: flex;
                    flex-direction: column;
                    width: 90%;
                    max-width: 500px;
                    aspect-ratio: 1 / 1.15;
                    padding: 20px;
                }
            
                .spin-wheel-close {
                    position: absolute;
                    top: 10px;
                    right: 15px;
                    color: #F1EFDC;
                    font-size: 24px;
                    cursor: pointer;
                    z-index: 10;
                }
            
                .spin-wheel-container {
                    position: relative;
                    width: 100%;
                    height: 0;
                    padding-bottom: 100%;
                    margin-bottom: 10px;
                }
            
                #spin-wheel-canvas-container {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                }
            
                #spin-wheel-canvas {
                    width: 100%;
                    height: 100%;
                    max-width: 100%;
                    max-height: 100%;
                }
            
                .spin-wheel-arrow {
                    position: absolute;
                    width: 12%;
                    top: 50%;
                    right: -6%;
                    transform: translateY(-50%);
                    z-index: 5;
                }
            
                #spin-wheel-btn {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 26%;
                    height: 26%;
                    border-radius: 50%;
                    cursor: pointer;
                    border: 0;
                    background: radial-gradient(#E6D2AA 50%, #F1EFDC 85%);
                    color: #D36B00;
                    text-transform: uppercase;
                    font-weight: 600;
                    z-index: 5;
                }       
            
                #spin-wheel-final-value {
                    font-size: clamp(16px, 4vw, 24px);
                    text-align: center;
                    color: #F1EFDC;
                    font-weight: 500;
                    margin-top: 10px;
                }
            
                #spin-wheel-claim-btn {
                    margin: 15px auto 0;
                    padding: 10px 20px;
                    border: none;
                    border-radius: 8px;
                    background-color: #C81912;
                    color: #F1EFDC;
                    font-size: clamp(14px, 3vw, 20px);
                    font-weight: 600;
                    cursor: pointer;
                    transition: background-color 0.3s;
                    display: none;
                    width: fit-content;
                }
            
                #spin-wheel-claim-btn:hover {
                    background-color: #A00F0A;
                }
                
                #spin-wheel-claim-btn:disabled {
                    background-color: #6e6e6e;
                    cursor: not-allowed;
                }
            
                #spin-wheel-message {
                    margin-top: 10px;
                    text-align: center;
                    color: #F1EFDC;
                    font-size: clamp(12px, 2.5vw, 16px);
                }
            
                /* Font size adjustments for different screen sizes */
                @media screen and (min-width: 768px) {
                    #spin-wheel-btn {
                        font-size: 20px;
                    }
                }
                
                @media screen and (max-width: 767px) {
                    #spin-wheel-btn {
                        font-size: 16px;
                    }
                    .spin-wheel-wrapper {
                        aspect-ratio: 1 / 1.2;
                    }
                }
                
                @media screen and (max-width: 480px) {
                    #spin-wheel-btn {
                        font-size: 14px;
                    }
                    .spin-wheel-wrapper {
                        width: 95%;
                        padding: 15px;
                        aspect-ratio: 1 / 1.3;
                    }
                }
            \`;
            document.head.appendChild(style);

            const overlay = document.createElement('div');
            overlay.className = 'spin-wheel-overlay';
            document.body.appendChild(overlay);
        
            const wrapper = document.createElement('div');
            wrapper.className = 'spin-wheel-wrapper';

            const closeBtn = document.createElement('div');
            closeBtn.className = 'spin-wheel-close';
            closeBtn.textContent = '×';
            closeBtn.onclick = () => {
                document.body.removeChild(overlay);
                document.body.removeChild(wrapper);
            };

            const container = document.createElement('div');
            container.className = 'spin-wheel-container';
            
            const canvasContainer = document.createElement('div');
            canvasContainer.id = 'spin-wheel-canvas-container';
            
            const canvas = document.createElement('canvas');
            canvas.id = 'spin-wheel-canvas';
            
            const spinBtn = document.createElement('button');
            spinBtn.id = 'spin-wheel-btn';
            spinBtn.textContent = 'Spin';
            
            const arrow = document.createElement('img');
            arrow.className = 'spin-wheel-arrow';
            arrow.src = 'https://urlpt-assets.s3.ap-south-1.amazonaws.com/logo/spinner-arrow-.svg';
            arrow.alt = 'spinner-arrow';

            const finalValue = document.createElement('div');
            finalValue.id = 'spin-wheel-final-value';
            
            const valueText = document.createElement('p');
            valueText.textContent = 'Spin the Wheel Now';
            finalValue.appendChild(valueText);
            
            const claimBtn = document.createElement('button');
            claimBtn.id = 'spin-wheel-claim-btn';
            claimBtn.textContent = 'Claim Prize';
            
            const messageDiv = document.createElement('div');
            messageDiv.id = 'spin-wheel-message';

            canvasContainer.appendChild(canvas);
            container.appendChild(canvasContainer);
            container.appendChild(spinBtn);
            container.appendChild(arrow);
            wrapper.appendChild(closeBtn);
            wrapper.appendChild(container);
            wrapper.appendChild(finalValue);
            wrapper.appendChild(claimBtn);
            wrapper.appendChild(messageDiv);
            document.body.appendChild(wrapper);

            function initializeWheel() {
                if (typeof Chart === 'undefined' || typeof ChartDataLabels === 'undefined') {
                    setTimeout(initializeWheel, 100);
                    return;
                }
            
                const rotationValues = [
                    { minDegree: 0, maxDegree: 30, value: 2 },
                    { minDegree: 31, maxDegree: 90, value: 1 },
                    { minDegree: 91, maxDegree: 150, value: 6 },
                    { minDegree: 151, maxDegree: 210, value: 5 },
                    { minDegree: 211, maxDegree: 270, value: 4 },
                    { minDegree: 271, maxDegree: 330, value: 3 },
                    { minDegree: 331, maxDegree: 360, value: 2 },
                ];
            
                const data = [16, 16, 16, 16, 16, 16];
                const pieColors = [
                    "#42240C",
                    "#C81912",
                    "#42240C",
                    "#C81912",
                    "#42240C",
                    "#C81912",
                ];
        
                let myChart = new Chart(canvas, {
                    plugins: [ChartDataLabels],
                    type: "pie",
                    data: {
                        labels: ["$1", 2, 3, 4, 5, 6],
                        datasets: [
                            {
                                backgroundColor: pieColors,
                                data: data,
                            },
                        ],
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: true,
                        animation: { duration: 0 },
                        plugins: {
                            tooltip: false,
                            legend: {
                                display: false,
                            },
                            datalabels: {
                                color: "#F1EFDC",
                                formatter: (_, context) => context.chart.data.labels[context.dataIndex],
                                font: { 
                                    size: function(context) {
                                        const width = context.chart.width;
                                        return Math.max(Math.round(width / 20), 12);
                                    }
                                },
                            },
                        },
                    },
                });
            
                let currentPrizeValue = null;
        
                const valueGenerator = (angleValue) => {
                    for (let i of rotationValues) {
                        if (angleValue >= i.minDegree && angleValue <= i.maxDegree) {
                            currentPrizeValue = i.value;
                            finalValue.innerHTML = '<p>Value: ' + i.value + '</p>';
                            spinBtn.disabled = false;
                            
                            // Show claim button
                            claimBtn.style.display = 'block';
                            break;
                        }
                    }
                };
        
                let count = 0;
                let resultValue = 101;
            
                spinBtn.addEventListener("click", () => {
                    // Hide claim button when spinning
                    claimBtn.style.display = 'none';
                    messageDiv.textContent = '';
                
                spinBtn.disabled = true;
                finalValue.innerHTML = \`<p>Good Luck!</p>\`;
                let randomDegree = Math.floor(Math.random() * (355 - 0 + 1) + 0);
                let rotationInterval = window.setInterval(() => {
                    myChart.options.rotation = myChart.options.rotation + resultValue;
                    myChart.update();
                    if (myChart.options.rotation >= 360) {
                        count += 1;
                        resultValue -= 5;
                        myChart.options.rotation = 0;
                    } else if (count > 15 && myChart.options.rotation == randomDegree) {
                        valueGenerator(randomDegree);
                        clearInterval(rotationInterval);
                        count = 0;
                        resultValue = 101;
                    }
                }, 10);
            });
            
            // Add claim button functionality
            claimBtn.addEventListener("click", () => {
                console.log('currentPrizeValue: ', currentPrizeValue);
                if (currentPrizeValue === null) {
                    return;
                }
                // Add your claim logic here
            });

            // Handle window resize to keep everything responsive
            window.addEventListener('resize', function() {
                myChart.resize();
            });
        }
        
        initializeWheel();
        }
            
        }
    `;

    if (triggerData.triggerType === "Time On Page") {
        popUpData = `${popUpData}
    ${TimeOnPage(triggerData.timeOnPage)}
    `;
    }else if (triggerData.triggerType === "scroll") {
        popUpData = `${popUpData}
        ${Scroll(triggerData.scrollPercentage)}`;
    }else if (triggerData.triggerType === "Exit intent") {
        popUpData = `${popUpData}
        ${ExitIntent()}`;
    }else if (triggerData.triggerType === "Date And Time") {
        popUpData = `${popUpData}
        ${DateAndTime(triggerData.startDate, triggerData.endDate)}`;
    }else {
        popUpData = `${popUpData}
            showPopup()
        })`;
    }


    return `
        ${domReady}
        ${commonData}
        ${popUpData}
    `;
};