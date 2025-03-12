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

  const handleSubmit = (e: any) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);

    (window as any).Email.send({
      Host: "smtp.elasticemail.com",
      Username: "dagar11011101@gmail.com",
      Password: "BD975C9FD1C0A7B42390E13B227497650713",
      To: formData.to,
      From: formData.from,
      Subject: formData.subject,
      Body: formData.emailbody,
    })
      .then((message: any) => {
        setLoading(false);
        setFormData({ from: "", to: "", subject: "", emailbody: "" });

        setSuccessMessage("Your message has been sent!");
        toast.success("Your email has been sent!");

        console.log(message);
      })
      .catch((error: any) => {
        setLoading(false);
        setErrorMessage("An error has occurred");
        console.error(error);
        toast.error("Error");
      });
  };

  const handleSaveEmail = (e: any) => {
    e.preventDefault();
    if (!validateForm()) return;

    const existingEmailData = JSON.parse(localStorage.getItem("EmailData") as any) || [];

    // Create email object for the current user and push it to the array
    const EmailStatus = {
      formData,
    };

    existingEmailData.push(EmailStatus);

    // Store updated email data in localStorage
    localStorage.setItem("EmailData", JSON.stringify(existingEmailData));
    setFormData({ from: "", to: "", subject: "", emailbody: "" });

    toast.success("EmailData Save Successfully!");
  };

  return (
    <div className="email-app-container layout-container">
      <main className="email-main-content layout-content">
        <div className="email-form-container content-container">
          <h1 style={{ margin: "10px" }}>Email Generate</h1>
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
                style={{ backgroundColor: "#3baddc" }}
                type="submit"
                className="email-button"
                onClick={handleSubmit}
                disabled={loading}
              >
                Send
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
