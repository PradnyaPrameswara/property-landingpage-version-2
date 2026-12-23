import { useState } from "react";
import { PUBLIC_CONTACT_ENDPOINT as CONTACT_ENDPOINT } from "astro:env/client";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

type Status = "idle" | "sending" | "success" | "error" | "draft";
type FieldKey = "name" | "email" | "phone" | "subject" | "about";
type FieldErrors = Partial<Record<FieldKey, string>>;

const EMAIL = "info@vonfalk.nl";
const ENTRIES: { key: FieldKey; label: string; type?: string; autoComplete: string; placeholder: string }[] = [
  { key: "name", label: "01. Name.", autoComplete: "name", placeholder: "Name." },
  { key: "email", label: "02. E-mail.", type: "email", autoComplete: "email", placeholder: "E-mail." },
  { key: "phone", label: "03. Phone.", type: "tel", autoComplete: "tel", placeholder: "Phone." },
  { key: "subject", label: "04. Subject.", autoComplete: "off", placeholder: "Subject." },
];

function emailDraft(data: FormData): string {
  const value = (key: FieldKey) => String(data.get(key) ?? "");
  const subject = "Project enquiry: " + value("subject");
  const body = [
    "Name: " + value("name"),
    "Email: " + value("email"),
    "Phone: " + value("phone"),
    "",
    "About the project:",
    value("about"),
  ].join("\n");
  return "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
}

export default function ContactForm() {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [draft, setDraft] = useState("");

  // Fields stay uncontrolled so text typed before hydration is never reset.
  function handleChange(event: React.ChangeEvent<HTMLFormElement>) {
    const { name } = event.target;
    setStatus((old) => old === "error" || old === "draft" ? "idle" : old);
    setErrors((old) => ({ ...old, [name]: undefined }));
  }

  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const formData = new FormData(event.currentTarget);
    setErrors({});
    if (!CONTACT_ENDPOINT) {
      const href = emailDraft(formData);
      setDraft(href);
      setStatus("draft");
      // A static site has no submission backend. Let the visitor send the enquiry
      // from their own email client; never claim it was delivered automatically.
      window.location.assign(href);
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch(CONTACT_ENDPOINT, { method: "POST", body: formData });
      if (!response.ok) throw new Error("Contact submission failed");
      const data: { ok?: boolean; errors?: FieldErrors } =
        await response.json().catch(() => ({}));
      if (data.ok === false) {
        setErrors(data.errors ?? {});
        setStatus("error");
        return;
      }
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return <p role="status" className="vf-form-message">Thank you. Your enquiry has been received.</p>;
  }

  const disabled = status === "sending";

  return (
    // method="post" keeps personal data out of the URL if a visitor submits before hydration.
    <form className="vf-form" method="post" action={CONTACT_ENDPOINT} onSubmit={submit} onChange={handleChange} aria-label="Project enquiry">
      <FieldGroup>
        {ENTRIES.map(({ key, label, type, autoComplete, placeholder }) => (
          <Field key={key} className="vf-form-field" data-invalid={Boolean(errors[key]) || undefined}>
            <FieldLabel htmlFor={"contact-" + key}>{label}</FieldLabel>
            <Input
              id={"contact-" + key}
              name={key}
              type={type ?? "text"}
              placeholder={placeholder}
              autoComplete={autoComplete}
              required
              maxLength={256}
              aria-invalid={Boolean(errors[key])}
              aria-describedby={errors[key] ? "error-" + key : undefined}
            />
            <FieldError id={"error-" + key}>{errors[key]}</FieldError>
          </Field>
        ))}
        <Field className="vf-form-field" data-invalid={Boolean(errors.about) || undefined}>
          <FieldLabel htmlFor="contact-about">05. About the project.</FieldLabel>
          <Textarea
            id="contact-about"
            name="about"
            placeholder="About the project."
            required
            maxLength={5000}
            aria-invalid={Boolean(errors.about)}
            aria-describedby={errors.about ? "error-about" : undefined}
          />
          <FieldError id="error-about">{errors.about}</FieldError>
        </Field>
        {status === "error" && <p className="vf-form-message" role="alert">We could not send your enquiry. Please try again.</p>}
        {status === "draft" && (
          <p className="vf-form-message" role="status">
            Your email application should open with the enquiry filled in. Please send it from there.
            {" "}<a href={draft} className="underline">Open email draft again</a>.
          </p>
        )}
        {!CONTACT_ENDPOINT && <p id="contact-email-note" className="sr-only">Preparing an email opens your email application. No enquiry is sent until you send it yourself.</p>}
        <Button className="vf-submit" type="submit" disabled={disabled} aria-describedby={!CONTACT_ENDPOINT ? "contact-email-note" : undefined}>
          {disabled ? "Sending…" : CONTACT_ENDPOINT ? "Submit" : "Prepare email"}
        </Button>
      </FieldGroup>
    </form>
  );
}
