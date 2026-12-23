"use client";

import { Headphones, ThumbsUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import { openFeedbackForm } from "@/lib/feedback";

export function SupportButtons() {
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => openFeedbackForm("feedback")}>
        <ThumbsUp />
        <span className="sr-only lg:not-sr-only">Feedback</span>
      </Button>
      <Button variant="outline" size="sm" onClick={() => openFeedbackForm("support")}>
        <Headphones />
        <span className="sr-only lg:not-sr-only">Need help?</span>
      </Button>
    </>
  );
}
