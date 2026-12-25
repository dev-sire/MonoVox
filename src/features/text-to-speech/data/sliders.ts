interface Slider {
  id: "temperature" | "topP" | "topK" | "repetitionPenalty";
  label: string;
  leftLabel: string;
  rightLabel: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
};

export const sliders: Slider[] = [
  {
    id: "temperature",
    label: "Creativity",
    leftLabel: "Consistent",
    rightLabel: "Expressive",
    min: 0,
    max: 2,
    step: 0.1,
    defaultValue: 0.8,
  },
    {
    id: "topP",
    label: "Voice Variety",
    leftLabel: "Stable",
    rightLabel: "Dynamic",
    min: 0,
    max: 1,
    step: 0.05,
    defaultValue: 0.95,
  },
  {
    id: "topK",
    label: "Expression Range",
    leftLabel: "Subtle",
    rightLabel: "Dramatic",
    min: 1,
    max: 10000,
    step: 100,
    defaultValue: 1000,
  },
  {
    id: "repetitionPenalty",
    label: "Natural Flow",
    leftLabel: "Rhythmic",
    rightLabel: "Varied",
    min: 1,
    max: 2,
    step: 0.1,
    defaultValue: 1.2,
  },
];

// How far above their defaults all sliders may go combined.
// 1 = one slider's full boost, so 1.5 leaves room for one at max plus some more.
const BOOST_BUDGET = 1.5;

const boost = (slider: Slider, value: number) =>
  Math.max(0, (value - slider.defaultValue) / (slider.max - slider.defaultValue));

// Keeps the slider being moved as is, and pulls the other boosted ones down to fit the budget
export function getBalancedValues(
  values: Record<Slider["id"], number>,
  changedId: Slider["id"],
) {
  const changed = sliders.find((s) => s.id === changedId)!;
  const others = sliders.filter((s) => s.id !== changedId);

  const available = BOOST_BUDGET - boost(changed, values[changedId]);
  const used = others.reduce((sum, s) => sum + boost(s, values[s.id]), 0);
  const adjusted: Partial<Record<Slider["id"], number>> = {};

  if (used <= available) return adjusted;

  for (const s of others) {
    if (boost(s, values[s.id]) === 0) continue;

    const next =
      s.defaultValue + (values[s.id] - s.defaultValue) * (available / used);
    // Round down so the total never exceeds the budget
    const precision = s.step < 1 ? 100 : 1;
    adjusted[s.id] = Math.floor(next * precision + 1e-6) / precision;
  }

  return adjusted;
}
