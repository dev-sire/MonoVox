"use client";

import { useStore } from "@tanstack/react-form";
import { useState } from "react";

import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Slider } from "@/components/ui/slider";
import { useTypedAppFormContext } from "@/hooks/use-app-form";

import { getBalancedValues, sliders } from "@/features/text-to-speech/data/sliders";
import { ttsFormOptions } from "@/features/text-to-speech/components/text-to-speech-form";
import { VoiceSelector } from "@/features/text-to-speech/components/voice-selector";

export function SettingsPanelSettings() {
  const form = useTypedAppFormContext(ttsFormOptions);
  const isSubmitting = useStore(form.store, (s) => s.isSubmitting);
  // Explains why other sliders just moved, shown under the one being dragged
  const [notice, setNotice] = useState<{ id: string; text: string } | null>(null);

  return (
    <>
      {/* Voice Style Dropdown Section */}
      <div className="border-b border-dashed p-4">
        <VoiceSelector />
      </div>

      {/* Voice Adjustments Section */}
      <div className="p-4 flex-1">
        <p className="mb-6 text-xs text-muted-foreground">
          Higher isn&apos;t better. Pushing several settings up can produce
          gibberish.
        </p>
        <FieldGroup className="gap-8">
          {sliders.map((slider) => (
            <form.Field key={slider.id} name={slider.id}>
              {(field) => (
                <Field>
                  <FieldLabel>{slider.label}</FieldLabel>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      {slider.leftLabel}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {slider.rightLabel}
                    </span>
                  </div>
                  <Slider
                    value={[field.state.value]}
                    onValueChange={([value]) => {
                      field.handleChange(value);

                      const adjusted = getBalancedValues(
                        { ...form.state.values, [slider.id]: value },
                        slider.id,
                      );
                      const lowered = sliders.filter(
                        (s) => adjusted[s.id] !== undefined,
                      );
                      // Keep the message while the same slider is still being dragged
                      if (lowered.length > 0) {
                        setNotice({
                          id: slider.id,
                          text: `Lowered ${lowered.map((s) => s.label).join(", ")} so speech stays clear with ${slider.label} this high.`,
                        });
                      } else if (notice?.id !== slider.id) {
                        setNotice(null);
                      }

                      for (const { id } of sliders) {
                        const next = adjusted[id];
                        if (next !== undefined) form.setFieldValue(id, next);
                      }
                    }}
                    min={slider.min}
                    max={slider.max}
                    step={slider.step}
                    disabled={isSubmitting}
                    className="**:data-[slot=slider-thumb]:size-3 **:data-[slot=slider-thumb]:bg-foreground **:data-[slot=slider-track]:h-1"
                  />
                  {notice?.id === slider.id && (
                    <p role="status" className="text-xs text-amber-600">
                      {notice.text}
                    </p>
                  )}
                </Field>
              )}
            </form.Field>
          ))}
        </FieldGroup>
      </div>
    </>
  );
};