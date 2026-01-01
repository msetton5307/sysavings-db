'use client';

import Header from "@/components/header";
import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";

function JoinForm() {
  const { referrer } = useParams();
  const router = useRouter();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    emailOptIn: false,
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const res = await fetch('/api/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, referrer }),
    });

    if (res.ok) {
      // Redirect to WhatsApp
      const encodedMsg = encodeURIComponent(`Hi, I want to join from referrer: ${referrer}`);
      window.location.href = `https://wa.me/13475603152?text=${encodedMsg}`;
    } else {
      alert("Failed to submit. Please try again.");
    }

    setLoading(false);
  };

  return (
    <div className="h-[100vh]">
      <Header search={false} />
      <div className="px-[10vw] py-[10vh]">
        <form
          onSubmit={handleSubmit}
          className="grid gap-y-4 max-w-xl bg-white border-[2px] border-neutral-400 rounded-[20px] px-[5%] py-[5%] mx-auto"
        >
          <h1 className="text-2xl font-semibold mb-2">Join SySavings</h1>
          <input name="name" placeholder="Name" required className="border p-2 rounded" onChange={handleChange} />
          <input name="email" type="email" placeholder="Email" required className="border p-2 rounded" onChange={handleChange} />
          <input name="phone" type="tel" placeholder="Phone Number" required className="border p-2 rounded" onChange={handleChange} />
          <label className="flex items-center gap-2">
            <input name="emailOptIn" type="checkbox" onChange={handleChange} />
            Subscribe to daily deal emails
          </label>
          <button
            type="submit"
            disabled={loading}
            className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-full py-2 px-6 text-lg"
          >
            {loading ? 'Submitting...' : 'Join via WhatsApp'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default JoinForm;