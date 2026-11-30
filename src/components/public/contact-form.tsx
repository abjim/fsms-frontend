"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { contactSupportSchema } from "@/lib/validations";

type ContactFormValues = z.infer<typeof contactSupportSchema>;

function createTicketReference(): string {
  return `DESK-${Math.floor(100000 + Math.random() * 900000)}`;
}

export function ContactForm() {
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSupportSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      city: "Dhaka",
      message: "",
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    const ticketRef = createTicketReference();
    setSubmittedRef(ticketRef);
    toast.success(`Inquiry logged (${ticketRef}) for ${values.city} dispatch.`);
    reset();
  };

  if (submittedRef) {
    return (
      <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-6 space-y-3">
        <div className="flex items-center gap-2.5 text-[#15803D]">
          <CheckCircle2 className="h-5 w-5" />
          <h3 className="font-heading text-base font-semibold">
            Support Inquiry Received
          </h3>
        </div>
        <p className="text-sm text-[#166534]">
          Reference ID{" "}
          <span className="font-mono font-semibold">{submittedRef}</span> has
          been queued for the regional dispatch desk. For live service tracking,
          sign in to your customer portal.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setSubmittedRef(null)}
        >
          Send Another Inquiry
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="contact-name">Full Name</Label>
          <Input
            id="contact-name"
            placeholder="e.g. Farhan Ahmed"
            {...register("name")}
          />
          {errors.name ? (
            <p className="text-xs text-[#DC2626]">{errors.name.message}</p>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contact-email">Email Address</Label>
          <Input
            id="contact-email"
            type="email"
            placeholder="you@company.com"
            {...register("email")}
          />
          {errors.email ? (
            <p className="text-xs text-[#DC2626]">{errors.email.message}</p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="contact-subject">Subject</Label>
          <Input
            id="contact-subject"
            placeholder="Commercial maintenance inquiry"
            {...register("subject")}
          />
          {errors.subject ? (
            <p className="text-xs text-[#DC2626]">{errors.subject.message}</p>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contact-city">City / Zone</Label>
          <Input
            id="contact-city"
            placeholder="Dhaka"
            {...register("city")}
          />
          {errors.city ? (
            <p className="text-xs text-[#DC2626]">{errors.city.message}</p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea
          id="contact-message"
          rows={4}
          placeholder="Tell us about your facility, equipment issue, or dispatch request..."
          {...register("message")}
        />
        {errors.message ? (
          <p className="text-xs text-[#DC2626]">{errors.message.message}</p>
        ) : null}
      </div>

      <Button type="submit" disabled={isSubmitting}>
        <Send className="h-4 w-4" />
        {isSubmitting ? "Submitting..." : "Send to Dispatch Desk"}
      </Button>
    </form>
  );
}
