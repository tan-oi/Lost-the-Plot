import { WithViewer } from "./landing/parts/viewer";
import { AnyBook } from "./landing/sections/any-book";
import { Days } from "./landing/sections/days";
import { Ending } from "./landing/sections/ending";
import { How } from "./landing/sections/how";
import { Languages } from "./landing/sections/languages";
import { Opening } from "./landing/sections/opening";
import { Posters } from "./landing/sections/posters";
import { Recall } from "./landing/sections/recall";
import { TwoLooks } from "./landing/sections/two-looks";

export default function LandingPage() {
  return (
    <WithViewer>
      <main id="top" className="overflow-x-clip bg-white text-[17px]/normal">
        <Opening />
        <How />
        <Recall />
        <Days />
        <AnyBook />
        <Posters />
        <TwoLooks />
        <Languages />
        <Ending />
      </main>
    </WithViewer>
  );
}
