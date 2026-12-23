import { useState, useSyncExternalStore } from "react";
import { PUBLIC_CONTACT_ENDPOINT as CONTACT_ENDPOINT } from "astro:env/client";
import { Field, FieldControl, FieldError, FieldGroup, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

type Status = "idle" | "sending" | "success" | "error" | "draft";
type FieldKey = "name" | "email" | "phone" | "subject" | "about";
type FieldErrors = Partial<Record<FieldKey, string>>;

const EMAIL = "info@vonfalk.nl";
const REQUEST_TIMEOUT_MS = 15_000;
const ENTRIES: { key: FieldKey; label: string; type?: string; autoComplete: string; placeholder: string; missing: string }[] = [
  { key: "name", label: "Name", autoComplete: "name", placeholder: "Name.", missing: "Enter your name." },
  { key: "email", label: "E-mail", type: "email", autoComplete: "email", placeholder: "E-mail.", missing: "Enter your e-mail address." },
  { key: "phone", label: "Phone", type: "tel", autoComplete: "tel", placeholder: "Phone.", missing: "Enter your phone number." },
  { key: "subject", label: "Subject", autoComplete: "off", placeholder: "Subject.", missing: "Enter a subject." },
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

const subscribeToNothing = () => () => {};

export default function ContactForm() {
  const hydrated = useSyncExternalStore(subscribeToNothing, () => true, () => false);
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
      const response = await fetch(CONTACT_ENDPOINT, {
        method: "POST",
        body: formData,
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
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
    // The form that held focus is gone, so move focus to the confirmation.
    return (
      <p ref={(message) => message?.focus()} tabIndex={-1} role="status" className="vf-form-message">
        Thank you. Your enquiry has been received and we will reply by e-mail.
      </p>
    );
  }

  const sending = status === "sending";

  return (
    // With an endpoint, the native post also works before hydration and keeps personal data out of the URL.
    <form
      className="vf-form"
      method="post"
      action={CONTACT_ENDPOINT}
      onSubmit={submit}
      onChange={handleChange}
      aria-label="Project enquiry"
      aria-busy={sending}
    >
      <FieldGroup className="flex w-full flex-col">
        {ENTRIES.map(({ key, label, type = "text", autoComplete, placeholder, missing }) => (
          <Field key={key} className="vf-form-field" invalid={errors[key] ? true : undefined}>
            <FieldLabel>{label}</FieldLabel>
            <Input
              id={"contact-" + key}
              name={key}
              type={type}
              placeholder={placeholder}
              autoComplete={autoComplete}
              required
              maxLength={256}
            />
            <FieldError match="valueMissing">{missing}</FieldError>
            {type === "email" && (
              <FieldError match="typeMismatch">Enter an address like name@example.com.</FieldError>
            )}
            {errors[key] && <FieldError match>{errors[key]}</FieldError>}
          </Field>
        ))}
        <Field className="vf-form-field" invalid={errors.about ? true : undefined}>
          <FieldLabel>About the project</FieldLabel>
          <FieldControl
            render={<Textarea />}
            id="contact-about"
            name="about"
            placeholder="About the project."
            required
            maxLength={5000}
          />
          <FieldError match="valueMissing">Tell us a little about the project.</FieldError>
          {errors.about && <FieldError match>{errors.about}</FieldError>}
        </Field>
        {status === "error" && (
          <p className="vf-form-message" role="alert">
            We could not send your enquiry. Your text is still here, so please try again or write to{" "}
            <a href={"mailto:" + EMAIL} className="underline">{EMAIL}</a>.
          </p>
        )}
        <p id="contact-note" className="vf-form-message">
          {CONTACT_ENDPOINT
            ? "All fields are required. We only use your details to answer this enquiry."
            : "All fields are required. This opens a draft in your e-mail app. Nothing is sent until you send it."}
        </p>
        <div role="status">
          {sending && <span className="sr-only">Sending your enquiry.</span>}
          {status === "draft" && (
            <p className="vf-form-message">
              Your e-mail app should now show the draft. If it did not open,{" "}
              <a href={draft} className="underline">open the draft again</a> or write to {EMAIL}.
            </p>
          )}
        </div>
        {/* An e-mail draft needs JavaScript. Until then a native submit would reload the page and lose the text. */}
        {/* aria-disabled keeps focus on the button while the request is in flight. */}
        <Button className="vf-submit" type="submit" disabled={!CONTACT_ENDPOINT && !hydrated} aria-disabled={sending} aria-describedby="contact-note">
          {sending ? "Sending…" : CONTACT_ENDPOINT ? "Submit" : "Prepare email"}
        </Button>
      </FieldGroup>
    </form>
  );
}
