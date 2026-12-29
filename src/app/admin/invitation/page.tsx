import { PageHeader } from "@/components/admin/AdminUI";
import Invitation from "@/components/invitation/Invitation";
import "@/components/invitation/invitation.css";
import FormLinkEditor from "@/components/invitation/FormLinkEditor";
import RsvpEditor from "@/components/invitation/RsvpEditor";
import VenueEditor from "@/components/invitation/VenueEditor";
import { getInvitationSettings } from "@/lib/invitationSettings";

const FONTS =
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@400;500;600&display=swap";

export default async function AdminInvitationPage() {
  const { venue, date, time, rsvp, formUrl } = await getInvitationSettings();
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="stylesheet" href={FONTS} precedence="default" />
      <PageHeader
        eyebrow="Website"
        title="Invitation"
        description="The private invitation: preview it, personalise the venue and Channel Partner, and save a copy."
      />
      <VenueEditor initialVenue={venue} />
      <RsvpEditor initialName={rsvp.name} initialPhone={rsvp.phone} />
      <FormLinkEditor initialFormUrl={formUrl} />
      <Invitation initialVenue={venue} eventDate={date} eventTime={time} extraRsvp={rsvp} formUrl={formUrl} />
    </>
  );
}
