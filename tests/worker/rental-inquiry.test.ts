import { env } from "cloudflare:workers";
import { expect, it } from "vitest";
import { call, freshIp, json } from "./helpers";

it("saves rental inquiries for staff review without confirming a booking", async () => {
  const response = await call("/api/public/forms/submit", {
    method: "POST",
    headers: { "cf-connecting-ip": freshIp() },
    body: {
      path: "event-rentals",
      formId: "rental-inquiry",
      turnstileToken: "pass",
      values: {
        name: "Fixture Organizer",
        email: "organizer@example.org",
        date: "Saturday, March 14",
        items: "4 round tables, 20 chairs",
        event: "A community meeting; pickup preferred.",
      },
    },
  });
  expect(response.status).toBe(200);
  expect((await json(response)).message).toContain("not booked");
  const record = await env.DB.prepare("SELECT data_json FROM form_submissions WHERE form_id = 'rental-inquiry' ORDER BY created_at DESC LIMIT 1").first<{
    data_json: string;
  }>();
  expect(JSON.parse(record!.data_json)).toContainEqual({ label: "Full name", value: "Fixture Organizer" });
});
