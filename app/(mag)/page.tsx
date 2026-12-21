import { catalog, db, placement } from "../db";
import { arrange } from "../placement";
import Home from "../home";
export const dynamic = "force-dynamic";
export default function Page() {
  const { list, events } = catalog();
  const d = db();
  try {
    // The browser only needs card text and thumbnails, never entire articles.
    const cards = list.map((s) => ({
      ...s,
      rich: "",
      heading: "",
      body: [],
      text: "",
      photos: s.photos.length ? [{ image: "", alt: "", credit: "" }] : [],
    }));
    return <Home slots={arrange(cards, placement(d), events)} />;
  } finally {
    d.close();
  }
}
