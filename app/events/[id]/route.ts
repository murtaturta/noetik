import { catalog } from "../../db";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params,
    g = catalog().events.find((x) => x.id === id);
  if (!g) return new Response(null, { status: 404 });
  const esc = (s: string) =>
    s.replace(/[\r\n]/g, " ").replace(/[\\;,]/g, "\\$&");
  return new Response(
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Noetik//Events//EN",
      "BEGIN:VEVENT",
      "UID:" + esc(id) + "@noetik.invalid",
      "DTSTAMP:" +
        new Date().toISOString().replace(/[-:]/g, "").split(".")[0] +
        "Z",
      "DTSTART;VALUE=DATE:" + g.day.replaceAll("-", ""),
      "SUMMARY:" + esc(g.artist),
      "LOCATION:" + esc(g.venue),
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ].join("\r\n"),
    {
      headers: {
        "Content-Type": "text/calendar",
        "Content-Disposition": 'attachment; filename="concert.ics"',
      },
    },
  );
}
