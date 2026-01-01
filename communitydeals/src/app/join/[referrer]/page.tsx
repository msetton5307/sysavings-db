'use client';

import { useEffect } from "react";
import { useParams } from "next/navigation";

export default function RedirectPage() {
  const { referrer } = useParams();

  useEffect(() => {
    if (referrer) {
      // Fire-and-forget POST request to log the referrer
      fetch("/api/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Auto",
          email: "auto@referral.com",
          phone: "N/A",
          emailOptIn: false,
          referrer: referrer,
        }),
      }).catch(() => {});

      // Redirect to WhatsApp
      const msg = encodeURIComponent(`Hi, I want to join from referrer: ${referrer}`);
      window.location.href = `https://wa.me/13475603152?text=${msg}`;
    }
  }, [referrer]);

  return (
    <div className="flex items-center justify-center h-screen text-xl font-medium">
      Redirecting to WhatsApp…
    </div>
  );
}