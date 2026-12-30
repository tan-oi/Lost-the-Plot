// Classes that many sections of the landing page share.

export const page = "mx-auto max-w-400 px-[max(20px,3vw)]";
export const title =
  "text-[clamp(38px,6vw,88px)] leading-[0.98] font-medium tracking-[-0.05em] text-balance";
export const underTitle = "mt-[clamp(28px,4vw,56px)]";

const button =
  "inline-flex cursor-pointer items-center justify-center gap-2.5 font-medium whitespace-nowrap transition-transform active:scale-97 motion-reduce:transition-none";
export const bigButton = `${button} min-h-[54px] rounded-[27px] px-[26px]`;
export const smallButton = `${button} min-h-[46px] rounded-[27px] px-5 max-sm:px-3.5 max-sm:text-[15px] max-[389px]:px-2.75! max-[389px]:text-sm!`;
