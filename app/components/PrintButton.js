"use client";

export default function PrintButton() {
  return (
    <button
      className="btn btn-ghost"
      type="button"
      onClick={() => window.print()}
    >
      প্রিন্ট / PDF হিসেবে সেভ করুন
    </button>
  );
}
