import { AppLink } from "../parts/app-link";
import { bigButton } from "../parts/looks";

export function Ending() {
  return (
    <section className="mt-[clamp(110px,14vw,210px)] overflow-hidden">
      <div className="-ml-[8%] w-[116%] rounded-t-[50%_clamp(150px,36vw,520px)] bg-ink px-[11%] pt-[clamp(120px,18vw,280px)] pb-11 text-center text-white">
        <h2 className="text-[clamp(46px,9.4vw,150px)] leading-[0.92] font-medium tracking-[-0.06em] text-balance">
          This year, finish the book.
        </h2>
        <AppLink className={`${bigButton} mt-10.5 mb-[clamp(80px,10vw,150px)] bg-white text-ink`}>
          Start with today’s pages
        </AppLink>
        <p className="text-[15px] text-[#a9a9a6]">
          Lost the Plot. Made for the Read More Books track of the Sarvam Year-End Hackathon.
        </p>
      </div>
    </section>
  );
}
