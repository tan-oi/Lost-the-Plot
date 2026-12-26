import type { Metadata } from "next";
import { Recorder } from "./recorder";

export const metadata: Metadata = { title: "Talk about your book" };

export default function RecordPage() {
  return <Recorder />;
}
