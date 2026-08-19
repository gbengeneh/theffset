import { ContactForm } from "@/components/forms/contact-form";
import { Reveal } from "@/components/reveal";
import { PageSection } from "@/components/ui";
import { contactDetails } from "@/lib/site-data";

export default function ContactPage() {
  return (
    <PageSection className="section-space">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        <Reveal>
          <p className="eyebrow">Contact</p>
          <h1 className="display-font mt-2 text-3xl text-white sm:text-4xl">Let&apos;s talk cars.</h1>
          <p className="mt-4 max-w-md text-sm leading-7 text-[var(--muted)]">
            Have a question about a listing, financing, or want to arrange a viewing? Reach out and our
            team will get back to you.
          </p>
          <div className="mt-6 space-y-2 text-sm text-[var(--muted)]">
            <p>{contactDetails.phonePrimary}</p>
            <p>{contactDetails.phoneSecondary}</p>
            <p>{contactDetails.email}</p>
            <p>{contactDetails.address}</p>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <ContactForm />
        </Reveal>
      </div>
    </PageSection>
  );
}
