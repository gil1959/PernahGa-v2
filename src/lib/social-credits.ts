export type ImageQualityTier = "STANDARD" | "HD_POSTER";
export type CaptionLengthTier = "SHORT" | "MEDIUM" | "LONG";
export type ScheduleMode = "DAILY" | "WEEKLY";

export function calculatePostCreditCost(params: {
  photoCount: number;
  imageQuality: ImageQualityTier;
  captionLength: CaptionLengthTier;
}): {
  photoCredits: number;
  captionCredits: number;
  creditsPerPost: number;
} {
  const safePhotos = Math.min(10, Math.max(1, Math.round(params.photoCount || 1)));
  const perPhoto = params.imageQuality === "HD_POSTER" ? 2 : 1;
  const photoCredits = safePhotos * perPhoto;
  const captionCredits =
    params.captionLength === "LONG" ? 2 : params.captionLength === "MEDIUM" ? 1 : 0;

  return {
    photoCredits,
    captionCredits,
    creditsPerPost: photoCredits + captionCredits,
  };
}

export function calculateScheduleRunway(params: {
  availableCredits: number;
  creditsPerPost: number;
  scheduleMode: ScheduleMode;
  postsPerDay: number;
  intervalDays: number;
  weeklyDaysCount: number;
}): {
  totalPostsPossible: number;
  estimatedDays: number;
  estimatedWeeks: number;
  creditsPerActiveDay: number;
  remainingCreditsAfterRun: number;
} {
  const credits = Math.max(0, Math.floor(params.availableCredits || 0));
  const cost = Math.max(1, Math.floor(params.creditsPerPost || 1));
  const totalPostsPossible = Math.floor(credits / cost);
  const remainingCreditsAfterRun = credits - totalPostsPossible * cost;

  if (params.scheduleMode === "WEEKLY") {
    const daysPerWeek = Math.min(7, Math.max(1, Math.round(params.weeklyDaysCount || 1)));
    const postsPerActiveDay = Math.min(4, Math.max(1, Math.round(params.postsPerDay || 1)));
    const postsPerWeek = daysPerWeek * postsPerActiveDay;
    const estimatedWeeks = totalPostsPossible === 0 ? 0 : Math.floor((totalPostsPossible / postsPerWeek) * 10) / 10;
    const estimatedDays = Math.floor(estimatedWeeks * 7);
    return {
      totalPostsPossible,
      estimatedDays,
      estimatedWeeks,
      creditsPerActiveDay: postsPerActiveDay * cost,
      remainingCreditsAfterRun,
    };
  }

  const postsPerDay = Math.min(4, Math.max(1, Math.round(params.postsPerDay || 1)));
  const intervalDays = Math.min(30, Math.max(1, Math.round(params.intervalDays || 1)));
  const activeDaysPossible = Math.floor(totalPostsPossible / postsPerDay);
  const estimatedDays =
    activeDaysPossible === 0
      ? 0
      : (activeDaysPossible - 1) * intervalDays + 1;
  const estimatedWeeks = Math.floor((estimatedDays / 7) * 10) / 10;

  return {
    totalPostsPossible,
    estimatedDays,
    estimatedWeeks,
    creditsPerActiveDay: postsPerDay * cost,
    remainingCreditsAfterRun,
  };
}
