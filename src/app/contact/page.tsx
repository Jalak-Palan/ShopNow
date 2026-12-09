"use client";

import { useState, type FormEvent } from "react";

export default function ContactPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, email, subject, message }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to send message.");
        return;
      }

      setFirstName("");
      setLastName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setSubmitted(true);
    } catch {
      setError("Network error while sending message.");
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="auth-page">
        <div className="auth-card" style={{ textAlign: "center" }}>
          <h1 style={{ marginBottom: "10px" }}>Message Sent</h1>
          <p style={{ color: "#555", marginBottom: "20px" }}>
            Thank you for reaching out. Your message has been saved and we will reply within 24 hours.
          </p>
          <button className="btn btn-primary" onClick={() => setSubmitted(false)}>
            Send Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header" style={{ marginBottom: "32px" }}>
        <h1>Contact Us</h1>
        <p>We are happy to help. Reach out any time.</p>
      </div>

      <div className="contact-layout">
        {/* Info */}
        <div>
          {[
            { title: "Address", desc: "Ecommerce" },
            { title: "Phone", desc: "+91 9274325274" },
            { title: "Email", desc: "support@shopnow.com" },
            { title: "Business Hours", desc: "Mon to Fri, 9am to 6pm" },
          ].map((item) => (
            <div key={item.title} className="contact-info-card">
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Form */}
        <div className="contact-form">
          <h2>Send a Message</h2>
          {error && <div className="auth-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-row" style={{ marginBottom: "16px" }}>
              <div className="form-group">
                <label htmlFor="contact-first-name">First Name</label>
                <input
                  id="contact-first-name"
                  type="text"
                  placeholder="John"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="contact-last-name">Last Name</label>
                <input
                  id="contact-last-name"
                  type="text"
                  placeholder="Doe"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="contact-email">Email</label>
              <input
                id="contact-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="contact-subject">Subject</label>
              <select
                id="contact-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              >
                <option value="">Select a subject</option>
                <option value="Order Issue">Order Issue</option>
                <option value="Return or Refund">Return or Refund</option>
                <option value="Shipping">Shipping</option>
                <option value="General">General</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                rows={5}
                placeholder="How can we help?"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
