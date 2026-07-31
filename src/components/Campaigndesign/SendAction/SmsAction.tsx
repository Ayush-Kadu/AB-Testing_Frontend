import  { useState } from "react";
import "./sms.css";
import toast from "react-hot-toast";

const SmsAction = () => {
  const [message, setMessage] = useState("");
  const [recipient, setRecipient] = useState("");

  const saveMessage = async () => {
    if (!recipient || !message) {
      toast.error("Recipient's Phone Number and Message are required.");
      return;
    }

    try {
      const response = await fetch("https://urlpt-api.onrender.comE_BACKEND_URL}/send-message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ body: message, to: recipient }),
      });

      if (response.ok) {
        toast.success("Message sent successfully!");
        setMessage("");
        setRecipient("");
      } else {
        throw new Error("Failed to send message");
      }
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message");
    }
  };

  return (
    <div className="container-send-sms">
      <h2>Send SMS</h2>
      <div className="form-container">
        <input
          className="sms-input-field"
          type="text"
          placeholder="Recipient's Phone Number"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          required
        />
        <textarea
          className="sms-input-field"
          placeholder="Type your message here..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        ></textarea>
     
        <button className="send-button" onClick={saveMessage}>
          Save SMS
        </button>
      </div>
    </div>
  );
};

export default SmsAction;