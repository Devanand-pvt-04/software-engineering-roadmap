import type { Metadata } from "next";
import { InterviewIndex } from "@/components/interview-index";

export const metadata: Metadata = { title: "Interview prep" };

export default function Page() {
  return <InterviewIndex />;
}
