import  { useState } from "react";
import "./WhatsAppMessageGenerator.css"; 
import toast from "react-hot-toast";

const WhatsAppMessageGenerator = () => {
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    // Create WhatsApp message object
    const whatsappMessage = {
      body: `Hi ${name}, ${message}`, // Construct message body
      to: phoneNumber, // Recipient phone number
    };

    try {
      const response = await fetch("https://urlpt-api.onrender.comE_BACKEND_URL}//send-whatsapp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(whatsappMessage),
      });

      if (response.ok) {
        // If the request is successful, show success toast and clear form fields
        setMessage("");
        setPhoneNumber("");
        setName("");
        toast.success("WhatsApp message sent successfully!");
      } else {
        // If there is an error, show error toast
        toast.error("Failed to send WhatsApp message");
      }
    } catch (error) {
      console.error("Error sending WhatsApp message:", error);
      toast.error("Failed to send WhatsApp message");
    }
  };

  return (
    <div className="container-sms">
      <h2>WhatsApp Message Generator</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <input
            type="tel"
            placeholder="Enter recipient's phone number"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <textarea
            placeholder="Type your message here..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          ></textarea>
        </div>
        <div className="form-group">
          <button type="submit">Send via WhatsApp</button>
        </div>
      </form>
    </div>
  );
};

export default WhatsAppMessageGenerator;