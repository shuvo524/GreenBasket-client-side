"use client";

import { motion } from "motion/react";

import ProfileForm from "@/components/profile-form";

export default function AdminProfilePage() {
  return (
    <motion.div initial={{ y: 20, scale: 0.995 }} animate={{ y: 0, scale: 1 }} transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }} className="min-w-0">
      <ProfileForm subtitle="Your GreenBasket admin account details." />
    </motion.div>
  );
}
