"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { useCheckout } from "@/features/billing/hooks/use-checkout";
import { UPGRADE_EVENT } from "@/features/billing/lib/upgrade-modal";
import { useTRPC } from "@/trpc/client";

// Change the suffix to show the modal to everyone again
const STORAGE_KEY = "monovox-upgrade-seen-v1";

const features = [
  "Text to speech with voice and tuning controls",
  "Clone voices from your own audio",
  "Pay only for what you use",
];

export function IntroVideo() {
  const trpc = useTRPC();
  const { data } = useQuery(trpc.billing.getStatus.queryOptions());
  const { checkout, isPending } = useCheckout();
  const [unseen, setUnseen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [blocked, setBlocked] = useState(false);

  // Opened by a form after the server refused a request
  useEffect(() => {
    const show = () => setBlocked(true);
    window.addEventListener(UPGRADE_EVENT, show);
    return () => window.removeEventListener(UPGRADE_EVENT, show);
  }, []);

  useEffect(() => {
    // Deferred so state isn't set synchronously inside the effect
    const frame = requestAnimationFrame(() => {
      setReducedMotion(
        window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      );
      try {
        setUnseen(!localStorage.getItem(STORAGE_KEY));
      } catch {
        // Storage blocked: don't show it on every visit
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const close = () => {
    setUnseen(false);
    setBlocked(false);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {}
  };

  // Never pitch to subscribers, or before we know the status
  const open = blocked || (unseen && data?.hasActiveSubscription === false);

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="max-h-[90svh] gap-0 overflow-y-auto p-0 sm:max-w-4xl md:grid-cols-[2fr_3fr]">
        <div className="flex flex-col justify-center gap-5 p-6 md:p-8">
          <div className="space-y-2">
            <DialogTitle className="text-2xl tracking-tight">
              {blocked ? "Subscription required" : "Unlock MonoVox"}
            </DialogTitle>
            <DialogDescription>
              {blocked && "Nothing was generated. "}
              Generate speech starting at $0.30 per 1,000 characters.
            </DialogDescription>
          </div>
          <ul className="space-y-2 text-sm">
            {features.map((feature) => (
              <li key={feature} className="flex gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-[#2068d5]" />
                {feature}
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <Button onClick={checkout} disabled={isPending}>
              {isPending && <Spinner className="size-3" />}
              Upgrade
            </Button>
            <Button variant="ghost" onClick={close}>
              Not now
            </Button>
          </div>
        </div>
        <div className="flex items-center bg-black">
          <video
            src="/intro.mp4"
            autoPlay={!reducedMotion}
            controls={reducedMotion}
            loop
            muted
            playsInline
            className="aspect-video w-full"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
