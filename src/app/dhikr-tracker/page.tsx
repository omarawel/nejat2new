"use client";

import React from "react";
import { DhikrTracker } from "@/components/dhikr/dhikr-tracker";

export default function DhikrTrackerPage() {
  return (
    <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10 max-w-6xl space-y-5 sm:space-y-6">
      <DhikrTracker />
    </div>
  );
}
