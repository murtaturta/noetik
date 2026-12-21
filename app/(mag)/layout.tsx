import { db, counting } from "../db";
import { Header, Footer } from "../site";
import { homeDescription, metadataFor, origin, publisher } from "../seo";
import "./read.css";

export function generateMetadata() {
  return {
    ...metadataFor(
      "/",
      "NOETIK — Alternative Music & Culture",
      homeDescription,
    ),
    verification: {
      google: process.env.NOETIK_GOOGLE_VERIFICATION || undefined,
    },
  };
}
export default function Magazine({ children }: { children: React.ReactNode }) {
  const d = db();
  let enabled = false;
  try {
    enabled = counting(d);
  } finally {
    d.close();
  }
  return (
    <>
      {origin && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              ...publisher,
            }).replaceAll("<", "\\u003c"),
          }}
        />
      )}
      <Header />
      {children}
      <Footer enabled={enabled} />
    </>
  );
}
