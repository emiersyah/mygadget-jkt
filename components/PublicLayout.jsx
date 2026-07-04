"use client";

import { useEffect, useState } from "react";
import { getWebsiteSettings } from "@/lib/websiteSettings";
import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";

export default function PublicLayout({ children }) {
  const [settings, setSettings] = useState(null);

  async function loadSettings() {
    const data = await getWebsiteSettings();
    setSettings(data);
  }

  useEffect(() => {
    loadSettings();
  }, []);

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <PublicNavbar settings={settings} />
      {children}
      <PublicFooter settings={settings} />
    </div>
  );
}