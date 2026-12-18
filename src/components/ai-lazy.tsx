"use client";
import dynamic from "next/dynamic";
// AI widget is below-the-fold/interaction-only: keep it out of first paint JS.
const AiAssistant = dynamic(() => import("./ai-assistant"), { ssr: false });
export default function AiLazy() { return <AiAssistant />; }
