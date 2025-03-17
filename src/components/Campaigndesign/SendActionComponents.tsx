import React from "react";
import EmailAction from "./SendAction/EmailActions";
import SmsAction from "./SendAction/SmsAction";
import WhatsAppMessageGenerator from "./SendAction/WhatsAppMessageGenerators";

const SendActionComponents = ({ showCloseBtn, selectedOption, sendAction }) => {
  return (
    <div>
      {selectedOption === "Send Action" &&
        sendAction === "email" &&
        showCloseBtn && <EmailAction />}
      {selectedOption === "Send Action" &&
        sendAction === "sms" &&
        showCloseBtn && <SmsAction />}

      {selectedOption === "Send Action" &&
        sendAction === "whatsapp" &&
        showCloseBtn && <WhatsAppMessageGenerator />}
    </div>
  );
};

export default SendActionComponents;
