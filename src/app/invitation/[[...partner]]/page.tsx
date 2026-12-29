import type { Metadata } from "next";

import Invitation from "@/components/invitation/Invitation";
import "@/components/invitation/invitation.css";
import {
  formatEventDate,
  getInvitationSettings,
  isInvitationExpired,
  partnerNameFromSlug,
} from "@/lib/invitationSettings";

const TITLE = "3S VANAHA | Private Invitation";
const FONTS =
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@400;500;600&display=swap";

export async function generateMetadata(): Promise<Metadata> {
  const { date, time } = await getInvitationSettings();
  const event = formatEventDate(date);
  const description = `By special invitation: the Elite Investor Meet for 3S VANAHA Resort, Mini Mahabaleshwar. ${event.weekday}, ${event.label}, ${time}, Kolhapur.`;
  return {
    title: { absolute: TITLE },
    description,
    openGraph: { title: TITLE, description, type: "website" },
    twitter: { card: "summary_large_image", title: TITLE, description },
  };
}

export default async function InvitationPage({
  params,
}: {
  params: Promise<{ partner?: string[] }>;
}) {
  const { partner } = await params;
  const partnerName = partner?.[0] ? partnerNameFromSlug(partner[0]) : "";
  const { venue, date, time, rsvp, formUrl } = await getInvitationSettings();
  const fonts = (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="stylesheet" href={FONTS} precedence="default" />
    </>
  );

  if (isInvitationExpired(date)) {
    return (
      <>
        {fonts}
        <div className="inv-root">
          <main className="inv-main">
            <div className="inv-stage">
              <div className="inv-scene">
                <p className="inv-eyebrow">3S Landkraft LLP · Mumbai</p>
                <h1 className="inv-title">No invitations right now</h1>
                <p className="inv-text">
                  This private invitation has ended. Thank you for your interest in 3S VANAHA Resort.
                </p>
                <a className="inv-link" href="https://3slandkraftllp.co.in" target="_blank" rel="noopener">
                  3slandkraftllp.co.in
                </a>
              </div>
            </div>
          </main>
        </div>
      </>
    );
  }

  return (
    <>
      {fonts}
      <Invitation
        initialVenue={venue}
        showPersonalise={false}
        invitedBy={partnerName || "3S Landkraft LLP"}
        eventDate={date}
        eventTime={time}
        extraRsvp={rsvp}
        formUrl={formUrl}
      />
    </>
  );
}
