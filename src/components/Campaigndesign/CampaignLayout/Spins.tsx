import  { useEffect, useState } from "react";

const DivideCircle = () => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [stoppedOffer, setStoppedOffer] = useState<any>(null);

  useEffect(() => {
    // Get the canvas element
    const canvas: any = document.getElementById("myCanvas");
    const context:any = canvas.getContext("2d");

    // Set the center and radius of the circle
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 100;

    // Define industry levels and corresponding offers
    const industryLevels = [
      { level: "Beginner", offer: "10% off" },
      { level: "Intermediate", offer: "20% off" },
      { level: "Advanced", offer: "30% off" },
      { level: "Expert", offer: "40% off" },
      { level: "Master", offer: "50% off" },
      { level: "Guru", offer: "60% off" },
    ];

    // Function to draw filled circle with industry levels
    const drawFilledCircle = () => {
      for (let i = 0; i < 6; i++) {
        const angleStart = ((2 * Math.PI) / 6) * i;
        const angleEnd = ((2 * Math.PI) / 6) * (i + 1);

        // Industry levels and corresponding offers
        const { level, offer } = industryLevels[i];

        // Filling patterns based on industry level
        context.fillStyle = `hsl(${i * 60}, 100%, 70%)`;

        context.beginPath();
        context.moveTo(centerX, centerY);
        context.arc(centerX, centerY, radius, angleStart, angleEnd);
        context.lineTo(centerX, centerY);
        context.fill();

        // Display industry level text
        context.fillStyle = "#000";
        context.font = "12px Arial";
        context.textAlign = "center";
        context.textBaseline = "middle";
        const textAngle = angleStart + (angleEnd - angleStart) / 2;
        const textX = centerX + Math.cos(textAngle) * (radius / 2);
        const textY = centerY + Math.sin(textAngle) * (radius / 2);
        context.fillText(level, textX, textY);

        // Store the offer corresponding to the stopped level
        if (i === 0) {
          setStoppedOffer(offer);
        }
      }
    };

    // Draw the lines for dividing the circle
    const drawLines = () => {
      for (let i = 0; i < 6; i++) {
        const angle = ((2 * Math.PI) / 6) * i;
        const endX = centerX + Math.cos(angle) * radius;
        const endY = centerY + Math.sin(angle) * radius;

        context.beginPath();
        context.moveTo(centerX, centerY);
        context.lineTo(endX, endY);
        context.stroke();
      }
    };

    // Initial drawings
    drawFilledCircle();
    drawLines();

    // Rotate the circle for a specific duration
    const rotateCircle = () => {
      setIsSpinning(true);
      const rotationSpeed = 0.02; // Adjust the rotation speed as needed
      let rotationAngle = 0;

      const rotateInterval = setInterval(() => {
        context.clearRect(0, 0, canvas.width, canvas.height);
        drawFilledCircle();
        rotationAngle += rotationSpeed;
        context.translate(centerX, centerY);
        context.rotate(rotationAngle);
        context.translate(-centerX, -centerY);
        drawLines();

        // Stop rotating after 3-4 seconds
        if (rotationAngle >= 2 * Math.PI && rotationAngle <= 4 * Math.PI) {
          clearInterval(rotateInterval);
          setIsSpinning(false);

          // Determine the stopped offer based on the final rotation angle
          const stoppedIndex = Math.floor(
            ((rotationAngle % (2 * Math.PI)) / (2 * Math.PI)) * 6
          );
          const stoppedOfferIndex = (stoppedIndex + 1) % 6; // Shift index by 1
          const stoppedOfferObject = industryLevels[stoppedOfferIndex];
          setStoppedOffer(stoppedOfferObject.offer);

          // Reset the rotation angle for the next rotation
          rotationAngle = 0;
        }
      }, 16); // 60 frames per second
    };

    // Attach the rotateCircle function to the form submit event
    const form:any = document.getElementById("myForm");
    form.addEventListener("submit", (event: any) => {
      event.preventDefault();
      rotateCircle();
    });

    // Cleanup: remove the event listener when the component unmounts
    return () => {
      form.removeEventListener("submit", rotateCircle);
    };
  }, []);

  return (
    <div>
      <canvas id="myCanvas" width="300" height="300"></canvas>
      <form id="myForm">
        <input type="text" placeholder="Enter your name" />
        <input type="email" placeholder="Enter Your Email" />
        <input type="submit" />
      </form>
      {stoppedOffer !== null && <p>Stopped offer: {stoppedOffer}</p>}
    </div>
  );
};

export default DivideCircle;
