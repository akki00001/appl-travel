import React, { useState } from "react";
import "./FormPopup.scss";

interface FormPopupProps {
  onClose?: () => void;
}

const FormPopup: React.FC<FormPopupProps> = ({ onClose }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phoneCode: "+91",
    phone: "",
    travelDate: "",
    travellerCount: "",
    message: "",
    vacationWith: "",
    travelDateFixed: "",
    bookingTimeframe: "",
    flightTicketsBooked: "",
  });

  const closePopup = () => {
    setIsOpen(false);
    if (onClose) {
      onClose();
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const nextStep = () => {
    setStep((prev) => Math.min(prev + 1, 6));
  };

  const prevStep = () => {
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 5) {
      nextStep();
      return;
    }
    try {
      const endpoint =
        process.env.NODE_ENV === "production"
          ? "/send-booking.php"
          : "/send-booking";

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const contentType = response.headers.get("content-type");
      let result;

      if (contentType && contentType.includes("application/json")) {
        result = await response.json();
      } else {
        const textResult = await response.text();
        throw new Error(
          `Server returned non-JSON response: ${textResult.substring(0, 200)}...`
        );
      }

      if (response.ok && (result.success || result.message)) {
        setStep(6); // Show thank you screen
      } else {
        const errorMsg = result.error || result.message || "Please try again later.";
        alert(`Failed to submit form: ${errorMsg}`);
        console.error("Server response:", result);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      alert(`An error occurred while submitting the form: ${errorMessage}`);
      console.error("Form submission error:", error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="form-popup" onClick={closePopup}>
      <div className="popup-content" onClick={(e) => e.stopPropagation()}>
        <button className="close-button" onClick={closePopup}>
          ×
        </button>
        {step === 6 ? (
          <div className="thank-you-screen">
            <div className="checkmark-circle">
              <div className="background"></div>
              <svg
                className="checkmark"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 52 52"
              >
                <circle
                  className="checkmark-circle"
                  cx="26"
                  cy="26"
                  r="25"
                  fill="none"
                />
                <path
                  className="checkmark-check"
                  fill="none"
                  d="M14 27l7 7 16-16"
                />
              </svg>
            </div>
            <h2>Thank you {formData.fullName || "guest"}!</h2>
            <p>Our destination expert will reach out to you shortly!</p>
          </div>
        ) : (
          <>
            <h2>Connect with an Expert</h2>
            <form onSubmit={handleSubmit}>
              {step === 1 && (
                <>
                  <input
                    type="text"
                    name="fullName"
                    placeholder="Full Name*"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                  />
                  <input
                    type="email"
                    name="email"
                    placeholder="Email*"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                  <div className="phone-group">
                    <select
                      name="phoneCode"
                      value={formData.phoneCode}
                      onChange={handleChange}
                    >
                      <option value="+91">+91</option>
                      <option value="+1">+1</option>
                      <option value="+44">+44</option>
                    </select>
                    <input
                      type="tel"
                      name="phone"
                      placeholder="Your Phone*"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <input
                    type="date"
                    name="travelDate"
                    placeholder="Travel Date*"
                    value={formData.travelDate}
                    onChange={handleChange}
                    required
                  />
                  <input
                    type="number"
                    name="travellerCount"
                    placeholder="Traveller Count*"
                    value={formData.travellerCount}
                    onChange={handleChange}
                    min="1"
                    required
                  />
                  <textarea
                    name="message"
                    placeholder="Message..."
                    value={formData.message}
                    onChange={handleChange}
                  />
                </>
              )}

              {step === 2 && (
                <>
                  <p>Who are you planning this vacation with?</p>
                  <div className="radio-group vacation-with-group">
                    {[
                      { label: "Solo", img: "/images/solo.png" },
                      { label: "Spouse", img: "/images/spouse.png" },
                      { label: "Family", img: "/images/family.png" },
                      { label: "Friends", img: "/images/friends.png" },
                    ].map(({ label, img }) => (
                      <label key={label} className="radio-option vacation-with-option">
                        <input
                          type="radio"
                          name="vacationWith"
                          value={label}
                          checked={formData.vacationWith === label}
                          onChange={handleChange}
                          required
                        />
                        <img src={img} alt={label} className="vacation-with-img" />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <p>Is your travel date fixed?</p>
                  <div className="radio-group">
                      {[  
                        "Date Fixed",  
                        "My travel dates are flexible up to 15 days",  
                        "I’m just exploring as of now",  
                      ].map((option) => (  
                        <label key={option} className="radio-option">  
                          <input  
                            type="radio"  
                            name="travelDateFixed"  
                            value={option}  
                            checked={formData.travelDateFixed === option}  
                            onChange={handleChange}  
                            required  
                          />  
                          <span>{option}</span>  
                        </label>  
                      ))}  
                  </div>
                </>
              )}

              {step === 4 && (
                <>
                  <p>How soon would you like to book this trip?</p>
                  <div className="radio-group">
                      {[  
                        "Within 48 Hours",  
                        "Within 3 to 4 days",  
                        "Within a week",  
                        "Within a month",  
                        "Just Researching",  
                      ].map((option) => (  
                        <label key={option} className="radio-option">  
                          <input  
                            type="radio"  
                            name="bookingTimeframe"  
                            value={option}  
                            checked={formData.bookingTimeframe === option}  
                            onChange={handleChange}  
                            required  
                          />  
                          <span>{option}</span>  
                        </label>  
                      ))}  
                  </div>
                </>
              )}

              {step === 5 && (
                <>
                  <p>Have you booked your flight tickets?</p>
                  <div className="radio-group">
                      {[  
                        "My flight tickets are booked.",  
                        "I also need help in booking flight tickets.",  
                        "No, I will book flight tickets on my own.",  
                      ].map((option) => (  
                        <label key={option} className="radio-option">  
                          <input  
                            type="radio"  
                            name="flightTicketsBooked"  
                            value={option}  
                            checked={formData.flightTicketsBooked === option}  
                            onChange={handleChange}  
                            required  
                          />  
                          <span>{option}</span>  
                        </label>  
                      ))}  
                  </div>
                </>
              )}

              <div className="form-navigation">
                {step > 1 && (
                  <button type="button" className="back-arrow" onClick={prevStep} aria-label="Go back">
                    ←
                  </button>
                )}
                <button type="submit" className="submit-button">
                  {step === 5 ? "Submit" : "Next"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default FormPopup;
