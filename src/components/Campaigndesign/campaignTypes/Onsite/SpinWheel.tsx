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

            // Create CSS style with updated dimensions
        const style = document.createElement('style');
        style.textContent = \`
          .spin-wheel-wrapper * {
            padding: 0;
            margin: 0;
            box-sizing: border-box;
            font-family: "Poppins", sans-serif;
          }
          .spin-wheel-wrapper {
            width: 50%;
            height: 50%;
            background-color: #42032C;
            position: fixed;
            transform: translate(-50%, -50%);
            top: 50%;
            left: 50%;
            padding: 3em;
            border-radius: 1em;
            box-shadow: 0 4em 5em rgba(27, 8, 53, 0.2);
            z-index: 9999;
            display: flex;
            flex-direction: column;
          }
          .spin-wheel-container {
            position: relative;
            width: 100%;
            flex-grow: 1;
            display: flex;
            justify-content: center;
            align-items: center;
          }
          #spin-wheel-canvas {
            max-width: 100%;
            max-height: 100%;
          }
          @keyframes rotate {
            100% {
              transform: rotate(360deg);
            }
          }
          #spin-wheel-btn {
            position: absolute;
            transform: translate(-50%, -50%);
            top: 50%;
            left: 50%;
            height: 26%;
            width: 26%;
            border-radius: 50%;
            cursor: pointer;
            border: 0;
            background: radial-gradient(#E6D2AA 50%, #F1EFDC 85%);
            color: #D36B00;
            text-transform: uppercase;
            font-size: 1.8em;
            letter-spacing: 0.1em;
            font-weight: 600;
          }
          .spin-wheel-arrow {
            position: absolute;
            width: 4em;
            top: 45%;
            right: -8%;
          }
          #spin-wheel-final-value {
            font-size: 1.5em;
            text-align: center;
            margin-top: 1.5em;
            color: #F1EFDC;
            font-weight: 500;
          }
          #spin-wheel-claim-btn {
            margin-top: 1.5em;
            padding: 0.8em 1.5em;
            border: none;
            border-radius: 0.5em;
            background-color: #C81912;
            color: #F1EFDC;
            font-size: 1.2em;
            font-weight: 600;
            cursor: pointer;
            transition: background-color 0.3s;
            display: none;
          }
          #spin-wheel-claim-btn:hover {
            background-color: #A00F0A;
          }
          #spin-wheel-claim-btn:disabled {
            background-color: #6e6e6e;
            cursor: not-allowed;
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
          .spin-wheel-close {
            position: absolute;
            top: 10px;
            right: 15px;
            color: #F1EFDC;
            font-size: 24px;
            cursor: pointer;
          }
          #spin-wheel-message {
            margin-top: 1em;
            text-align: center;
            color: #F1EFDC;
            font-size: 1em;
          }
          @media screen and (max-width: 768px) {
            .spin-wheel-wrapper {
              width: 70%;
              height: 70%;
              font-size: 12px;
            }
            .spin-wheel-arrow {
              right: -5%;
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

        container.appendChild(canvas);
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
              maintainAspectRatio: false,
              animation: { duration: 0 },
              plugins: {
                tooltip: false,
                legend: {
                  display: false,
                },
                datalabels: {
                  color: "#F1EFDC",
                  formatter: (_, context) => context.chart.data.labels[context.dataIndex],
                  font: { size: 24 },
                },
              },
            },
          });
      
          let currentPrizeValue = null;
      
          const valueGenerator = (angleValue) => {
            for (let i of rotationValues) {
              if (angleValue >= i.minDegree && angleValue <= i.maxDegree) {
                currentPrizeValue = i.value;
                finalValue.innerHTML = \`<p>Value: ${"i.value"}</p>\`;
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
          });
        }
          initializeWheel();


            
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