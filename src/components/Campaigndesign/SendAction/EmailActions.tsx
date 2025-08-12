import { useState } from "react";
import "./EmailAction.css"; 
import toast from "react-hot-toast";

const EmailAction = () => {
  const [formData, setFormData] = useState<any>({
    from: "sk259454@gmail.com",
    to: "",
    subject: "",
    emailbody: "",
  });
  const [successMessage, setSuccessMessage] = useState<any>("");
  const [loading, setLoading] = useState<any>(false);
  const [errorMessage, setErrorMessage] = useState<any>("");
  const [testMode, setTestMode] = useState<boolean>(false);

  const handleInputChange = (e: any) => {
    const { id, value } = e.target;
    setFormData({ ...formData, [id]: value });
    setSuccessMessage("");
    setErrorMessage("");
  };

  const validateForm = (): boolean => {
    const { from, to, subject, emailbody } = formData;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!from || !to || !subject || !emailbody) {
      toast.error("All fields are required!");
      return false;
    }

    if (!emailRegex.test(from) || !emailRegex.test(to)) {
      toast.error("Invalid email format!");
      return false;
    }

    return true;
  };

  const loadTestData = () => {
    setFormData({
      from: "test@example.com",
      to: "recipient@example.com",
      subject: "Test Email - " + new Date().toISOString(),
      emailbody: "This is a test email sent at " + new Date().toLocaleString() + "\n\nThis email was sent in test mode and will not actually be delivered.",
    });
    toast.success("Test data loaded!");
  };

  const sendTestEmail = async () => {
    if (!validateForm()) return;

    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      // Simulate email sending delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      console.log("🧪 TEST MODE: Email would be sent with data:", formData);
      console.log("📧 From:", formData.from);
      console.log("📧 To:", formData.to);
      console.log("📧 Subject:", formData.subject);
      console.log("📧 Body:", formData.emailbody);
      
      setLoading(false);
      setSuccessMessage("Test email simulation completed! Check console for details.");
      toast.success("Test email simulation completed!");
      
    } catch (error) {
      setLoading(false);
      setErrorMessage("Test simulation failed");
      console.error("Test error:", error);
      toast.error("Test simulation failed");
    }
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      if (testMode) {
        await sendTestEmail();
        return;
      }

      const response = await (window as any).Email.send({
        Host: "smtp.elasticemail.com",
        Username: "dagar11011101@gmail.com",
        Password: "BD975C9FD1C0A7B42390E13B227497650713",
        To: formData.to,
        From: formData.from,
        Subject: formData.subject,
        Body: formData.emailbody,
      });

      setLoading(false);
      setFormData({ from: "sk259454@gmail.com", to: "", subject: "", emailbody: "" });
      setSuccessMessage("Your message has been sent!");
      toast.success("Your email has been sent!");
      console.log("Email sent successfully:", response);
      
    } catch (error) {
      setLoading(false);
      setErrorMessage("An error has occurred while sending email");
      console.error("Email error:", error);
      toast.error("Failed to send email");
    }
  };

  const handleSaveEmail = (e: any) => {
    e.preventDefault();
    if (!validateForm()) return;

    const existingEmailData = JSON.parse(localStorage.getItem("EmailData") as any) || [];

    // Create email object for the current user and push it to the array
    const EmailStatus = {
      formData,
      timestamp: new Date().toISOString(),
      testMode: testMode
    };

    existingEmailData.push(EmailStatus);

    // Store updated email data in localStorage
    localStorage.setItem("EmailData", JSON.stringify(existingEmailData));
    setFormData({ from: "sk259454@gmail.com", to: "", subject: "", emailbody: "" });

    toast.success("Email data saved successfully!");
  };

  return (
    <div className="email-app-container layout-container">
      <main className="email-main-content layout-content">
        <div className="email-form-container content-container">
          <h1 style={{ margin: "10px" }}>Email Generate</h1>
          
          {/* Test Mode Controls */}
          <div style={{ margin: "10px 0", padding: "10px", backgroundColor: "#f5f5f5", borderRadius: "5px" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
              <input
                type="checkbox"
                checked={testMode}
                onChange={(e) => setTestMode(e.target.checked)}
                style={{ width: "16px", height: "16px" }}
              />
              <strong>Test Mode</strong>
              <span style={{ fontSize: "12px", color: "#666" }}>
                (Prevents actual emails from being sent)
              </span>
            </label>
            
            {testMode && (
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={loadTestData}
                  style={{
                    backgroundColor: "#28a745",
                    color: "white",
                    border: "none",
                    padding: "8px 16px",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontSize: "12px"
                  }}
                >
                  Load Test Data
                </button>
                <button
                  type="button"
                  onClick={sendTestEmail}
                  style={{
                    backgroundColor: "#ffc107",
                    color: "black",
                    border: "none",
                    padding: "8px 16px",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontSize: "12px"
                  }}
                >
                  Send Test Email
                </button>
              </div>
            )}
          </div>

          <form className="send-email-form" autoComplete="off">
            <div className="email-input-field">
              <input
                type="email"
                id="from"
                className="email-textfield"
                value={formData.from}
                onChange={handleInputChange}
                placeholder="From"
                required
              />
            </div>
            <div className="email-input-field">
              <input
                type="email"
                id="to"
                className="email-textfield"
                value={formData.to}
                onChange={handleInputChange}
                placeholder="To"
                required
              />
            </div>
            <div className="email-input-field">
              <input
                type="text"
                id="subject"
                className="email-textfield"
                value={formData.subject}
                onChange={handleInputChange}
                placeholder="Subject"
                required
              />
            </div>
            <div className="email-input-field">
              <textarea
                id="emailbody"
                className="email-textarea"
                value={formData.emailbody}
                onChange={handleInputChange}
                placeholder="Email body"
                required
              />
            </div>
            <div>
              <button
                style={{ backgroundColor: testMode ? "#6c757d" : "#3baddc" }}
                type="submit"
                className="email-button"
                onClick={handleSubmit}
                disabled={loading}
              >
                {testMode ? "Simulate Send" : "Send"}
              </button>
              <button
                style={{ backgroundColor: "#3baddc" }}
                type="submit"
                className="email-button"
                onClick={handleSaveEmail}
                disabled={loading}
              >
                Save
              </button>
              {loading && <div className="loading-spinner"></div>}
              <span className="success-message">{successMessage}</span>
              <span className="error-message">{errorMessage}</span>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default EmailAction;
