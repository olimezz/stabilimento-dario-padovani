"use client";

import React from "react";
import { MotionConfig } from "framer-motion";
import { CookieConsentProvider } from "@/components/gdpr/CookieConsentProvider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <CookieConsentProvider>{children}</CookieConsentProvider>
    </MotionConfig>
  );
}
