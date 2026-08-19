"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { TextAreaField, TextField } from "@/components/forms/fields";
import { PageSection, Panel } from "@/components/ui";
import { formatNaira, type Car } from "@/lib/admin-types";
import { getCar } from "@/lib/public-api";
import { initializePayment } from "@/lib/payment";
import { PublicApiError, submitPublicForm } from "@/lib/public-form";
import { bankTransferDetails } from "@/lib/site-data";

type ReserveResponse = {
  reference_code: string;
  sale?: { id: number; total: string };
};

type ReserveCarPageProps = {
  params: Promise<{ id: string }>;
};

export default function ReserveCarPage({ params }: ReserveCarPageProps) {
  const { id } = use(params);

  const [car, setCar] = useState<Car | null>(null);
  const [loadingCar, setLoadingCar] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reservation, setReservation] = useState<ReserveResponse | null>(null);
  const [customerEmail, setCustomerEmail] = useState("");
  const [payingNow, setPayingNow] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  useEffect(() => {
    void Promise.resolve().then(async () => {
      setCar(await getCar(id));
      setLoadingCar(false);
    });
  }, [id]);

  if (loadingCar) {
    return (
      <PageSection className="section-space">
        <Panel className="mx-auto max-w-lg p-6 text-center text-sm text-[var(--muted)]">Loading…</Panel>
      </PageSection>
    );
  }

  if (!car) {
    return (
      <PageSection className="section-space">
        <Panel className="mx-auto max-w-lg space-y-3 p-6 text-center">
          <h1 className="display-font text-2xl text-white">Car not found.</h1>
          <Link href="/inventory" className="auto-button auto-button-primary px-5 py-3 text-sm">
            Back to Inventory
          </Link>
        </Panel>
      </PageSection>
    );
  }

  if (reservation) {
    return (
      <PageSection className="section-space">
        <Panel className="mx-auto max-w-lg space-y-4 p-6 text-center">
          <p className="eyebrow">Reservation Received</p>
          <h1 className="display-font text-2xl text-white">Thank you — your car is on hold.</h1>
          <p className="text-sm leading-6 text-[var(--muted)]">
            Reference <span className="text-white">{reservation.reference_code}</span>. Pay{" "}
            {reservation.sale ? formatNaira(reservation.sale.total) : "the deposit"} to{" "}
            <span className="text-white">{bankTransferDetails.bankName}</span>,{" "}
            <span className="text-white">{bankTransferDetails.accountNumber}</span> (
            {bankTransferDetails.accountName}), using your reference as the transfer narration. Our team
            will confirm your reservation once payment is verified.
          </p>

          {reservation.sale ? (
            <div className="space-y-2">
              <button
                type="button"
                className="auto-button auto-button-primary w-full justify-center"
                disabled={payingNow}
                onClick={async () => {
                  setPayError(null);
                  setPayingNow(true);
                  try {
                    const { authorization_url } = await initializePayment(reservation.sale!.id, customerEmail);
                    window.location.href = authorization_url;
                  } catch (payingError) {
                    setPayError(payingError instanceof PublicApiError ? payingError.message : "Could not start payment.");
                    setPayingNow(false);
                  }
                }}
              >
                {payingNow ? "Redirecting..." : "Pay Deposit Now with Card"}
              </button>
              {payError ? <p className="text-sm text-[rgb(220,145,145)]">{payError}</p> : null}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link href="/inventory" className="auto-button auto-button-secondary px-5 py-3 text-sm">
              Continue Browsing
            </Link>
            <Link href="/" className="auto-button auto-button-primary px-5 py-3 text-sm">
              Back Home
            </Link>
          </div>
        </Panel>
      </PageSection>
    );
  }

  return (
    <PageSection className="section-space">
      <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
        <Panel className="h-fit space-y-3" compact>
          <p className="eyebrow">Reserving</p>
          <h2 className="display-font text-xl text-white">
            {car.year} {car.make} {car.model}
          </h2>
          <div className="flex items-center justify-between border-t border-white/8 pt-3 text-sm">
            <span className="text-[var(--muted)]">Price</span>
            <span className="text-white">{formatNaira(car.price)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-[var(--muted)]">Deposit Due Now</span>
            <span className="display-font text-lg text-[var(--accent-soft)]">{formatNaira(car.deposit_amount)}</span>
          </div>
        </Panel>

        <Panel compact>
          <p className="eyebrow">Your Details</p>
          <form
            className="mt-2.5 space-y-2.5"
            onSubmit={async (event) => {
              event.preventDefault();
              setError(null);
              setSubmitting(true);

              const form = event.currentTarget;
              const formData = new FormData(form);
              const submittedEmail = String(formData.get("email") ?? "");

              try {
                const response = await submitPublicForm<ReserveResponse>(`/cars/${car.id}/reserve`, {
                  name: formData.get("fullName"),
                  phone: formData.get("phone"),
                  email: submittedEmail,
                  notes: formData.get("notes") || null,
                });

                setCustomerEmail(submittedEmail);
                setReservation(response);
              } catch (submissionError) {
                setError(
                  submissionError instanceof PublicApiError ? submissionError.message : "Reservation failed."
                );
              } finally {
                setSubmitting(false);
              }
            }}
          >
            <div className="grid gap-2.5 sm:grid-cols-2">
              <TextField className="rounded-xl py-2.5" label="Full Name" name="fullName" placeholder="Your full name" autoComplete="name" minLength={3} required />
              <TextField className="rounded-xl py-2.5" label="Phone Number" name="phone" type="tel" placeholder="0800 000 0000" autoComplete="tel" minLength={7} required />
            </div>
            <TextField className="rounded-xl py-2.5" label="Email Address" name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
            <TextAreaField
              label="Notes"
              name="notes"
              className="min-h-20 rounded-xl py-2.5"
              placeholder="Anything our sales team should know — preferred viewing time, financing questions, etc."
              maxLength={500}
            />

            <div className="flex flex-wrap items-center gap-4 pt-0.5">
              <button type="submit" className="auto-button auto-button-primary" disabled={submitting}>
                {submitting ? "Submitting..." : "Reserve This Car"}
              </button>
              {error ? <p className="text-sm text-[rgb(220,145,145)]">{error}</p> : null}
            </div>
          </form>
        </Panel>
      </div>
    </PageSection>
  );
}
