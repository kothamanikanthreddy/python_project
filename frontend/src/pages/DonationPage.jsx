// frontend/src/pages/DonationPage.jsx
import React, { useEffect, useState } from "react";

const PAYPAL_CLIENT_ID =
  "AZphPxkN6BCh05FnwxoLEBfWxLMKarvlbcv6VDMsBDp14TFNIiqWS_G_7zrxUFwtft2NOLKyGJ8yt49P"; // your sandbox ID

export default function DonationPage() {
  const [sdkLoaded, setSdkLoaded] = useState(false);
  const [error, setError] = useState("");

  // Load PayPal SDK dynamically
  useEffect(() => {
    // If already loaded, just mark as loaded
    if (window.paypal) {
      setSdkLoaded(true);
      return;
    }

    // Check if script already exists
    let script = document.querySelector("script[data-paypal-sdk]");
    if (!script) {
      script = document.createElement("script");
      script.src = `https://www.paypal.com/sdk/js?client-id=${PAYPAL_CLIENT_ID}&currency=USD`;
      script.type = "text/javascript";
      script.async = true;
      script.dataset.paypalSdk = "true";

      script.onload = () => {
        console.log("PayPal SDK loaded");
        setSdkLoaded(true);
      };

      script.onerror = () => {
        console.error("Failed to load PayPal SDK");
        setError("Failed to load PayPal. Please try again later.");
      };

      document.body.appendChild(script);
    } else {
      // Script exists but might not be ready yet
      script.addEventListener("load", () => {
        setSdkLoaded(true);
      });
    }
  }, []);

  // Render PayPal buttons once sdkLoaded is true
  useEffect(() => {
    if (!sdkLoaded || !window.paypal) return;

    try {
      window.paypal
        .Buttons({
          style: {
            layout: "vertical",
            color: "gold",
            shape: "pill",
            label: "donate",
          },

          createOrder: (data, actions) => {
            return actions.order.create({
              purchase_units: [
                {
                  amount: {
                    value: "5", // fixed $5 for now
                  },
                  description: "Donation to SmartQuiz",
                },
              ],
            });
          },

          onApprove: async (data, actions) => {
            const details = await actions.order.capture();
            const name = details?.payer?.name?.given_name || "friend";
            alert(`Thank you, ${name}! Your donation was successful 🙏`);
          },

          onError: (err) => {
            console.error("PayPal error:", err);
            setError("Something went wrong with PayPal. Please try again.");
          },
        })
        .render("#paypal-donate-button");
    } catch (e) {
      console.error("Error rendering PayPal buttons:", e);
      setError("Could not initialize PayPal. Please try again later.");
    }
  }, [sdkLoaded]);

  return (
    <div className="container">
      <div className="card">
        <h1 style={{ marginTop: 0 }}>Support SmartQuiz 💗</h1>
        <p style={{ marginBottom: 12 }}>
          If this app helps you, you can support it with a small donation.
        </p>

        <div id="paypal-donate-button" style={{ marginTop: 12 }} />

        {!sdkLoaded && !error && (
          <p style={{ marginTop: 12, fontSize: 13, color: "#6b7280" }}>
            Loading PayPal...
          </p>
        )}

        {error && (
          <p style={{ marginTop: 12, fontSize: 13, color: "red" }}>{error}</p>
        )}

        <p
          style={{
            marginTop: 20,
            fontSize: 12,
            color: "#9ca3af",
            textAlign: "center",
          }}
        >
          Thank you for supporting the development and hosting of SmartQuiz 🙏
        </p>
      </div>
    </div>
  );
}


