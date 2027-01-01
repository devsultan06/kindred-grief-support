import { HandHeart, Sunrise, Waves, type LucideIcon } from "lucide-react";

/** Placeholder support contacts. Replace with verified local services before any real deployment. */
export const EMERGENCY_GUIDANCE = {
  emergencyLine: "[Local emergency number]",
  crisisLine: "[National crisis helpline]",
  textLine: "[Crisis text service]",
};

export const SUPPORT_RESOURCES: { title: string; body: string; icon: LucideIcon }[] = [
  { title: "Understanding grief", body: "Grief rarely follows neat stages. It can come in waves, fade, and return around anniversaries. All of this is normal.", icon: Waves },
  { title: "Small daily anchors", body: "Regular meals, short walks and a consistent bedtime can offer a little steadiness on difficult days.", icon: Sunrise },
  { title: "Letting others help", body: "Accepting help with errands or meals isn't a burden on others. It's often a way they can show love.", icon: HandHeart },
];
