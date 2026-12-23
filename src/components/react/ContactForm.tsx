import { useState, useSyncExternalStore } from "react";
import { PUBLIC_CONTACT_ENDPOINT as CONTACT_ENDPOINT } from "astro:env/client";
import { Field, FieldControl, FieldError, FieldGroup, FieldLabel } from "@ui-sdk/react/field";
import { cn } from "cn";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { studio } from "@/data/studio";
import { url } from "@/lib/url";

type Status = "idle" | "sending" | "error" | "draft";
type FieldKey = "name" | "email" | "phone" | "subject" | "about";
type FieldErrors = Partial<Record<FieldKey, string>>;

const CONFIRMATION = url("/contact/thank-you");
// A native post to another origin would take the visitor off this site, so that case waits for hydration too.
const NATIVE_POST = CONTACT_ENDPOINT?.startsWith("/") ? CONTACT_ENDPOINT : undefined;
// An ancestor with data-compact tightens the rows on small screens.
const ROW =
  "numbered-row relative flex min-h-[38px] flex-row flex-wrap items-center gap-x-4 gap-y-0 border-b border-[#222] before:min-w-[clamp(3rem,10vw,10rem)] before:text-sm/[1.4] focus-within:border-b-olive data-invalid:border-b-destructive max-sm:before:min-w-[1.2rem] max-sm:in-data-compact:min-h-[33px]";
const CONTROL =
  "flex-1 rounded-none border-0 px-0 text-sm leading-[1.4] text-ink placeholder:text-ink focus-visible:ring-0 aria-invalid:ring-0";
const ERROR = "basis-full pb-[.4rem] text-[.8125rem] text-destructive";
const MESSAGE = "my-[.8rem] text-sm/[1.4]";
const REQUEST_TIMEOUT_MS = 15_000;
const ENTRIES: {
  key: FieldKey;
  label: string;
  type?: string;
  autoComplete: string;
  placeholder: string;
  missing: string;
}[] = [
  {
    key: "name",
    label: "Name",
    autoComplete: "name",
    placeholder: "Name.",
    missing: "Enter your name.",
  },
  {
    key: "email",
    label: "E-mail",
    type: "email",
    autoComplete: "email",
    placeholder: "E-mail.",
    missing: "Enter your e-mail address.",
  },
  {
    key: "phone",
    label: "Phone",
    type: "tel",
    autoComplete: "tel",
    placeholder: "Phone.",
    missing: "Enter your phone number.",
  },
  {
    key: "subject",
    label: "Subject",
    autoComplete: "off",
    placeholder: "Subject.",
    missing: "Enter a subject.",
  },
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
  return (
    "mailto:" +
    studio.email +
    "?subject=" +
    encodeURIComponent(subject) +
    "&body=" +
    encodeURIComponent(body)
  );
}

const subscribeToNothing = () => () => {};

export default function ContactForm() {
  const hydrated = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [draft, setDraft] = useState("");

  // Fields stay uncontrolled so text typed before hydration is never reset.
  function handleChange(event: React.ChangeEvent<HTMLFormElement>) {
    const { name } = event.target;
    setStatus((old) => (old === "error" || old === "draft" ? "idle" : old));
    setErrors((old) => ({ ...old, [name]: undefined }));
  }

  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const form = event.currentTarget;
    const formData = new FormData(form);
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
      const data: { ok?: boolean; errors?: FieldErrors } = await response.json().catch(() => ({}));
      if (data.ok === false) {
        setErrors(data.errors ?? {});
        setStatus("error");
        return;
      }
      // Reset first: the browser can restore this page as it was when the visitor goes back.
      form.reset();
      setStatus("idle");
      window.location.assign(CONFIRMATION);
    } catch {
      setStatus("error");
    }
  }

  const sending = status === "sending";

  return (
    // The native post works before hydration, and keeps personal data out of the URL.
    <form
      className="vf-form [counter-reset:form-row]"
      method="post"
      action={NATIVE_POST}
      onSubmit={submit}
      onChange={handleChange}
      aria-label="Project enquiry"
      aria-busy={sending}
    >
      <FieldGroup className="flex w-full flex-col">
        {ENTRIES.map(({ key, label, type = "text", autoComplete, placeholder, missing }) => (
          <Field key={key} className={ROW} invalid={errors[key] ? true : undefined}>
            <FieldLabel className="sr-only">{label}</FieldLabel>
            <Input
              className={cn(
                CONTROL,
                "h-auto min-h-[37px] max-sm:in-data-compact:min-h-8 max-sm:in-data-compact:py-[.1rem]",
              )}
              id={"contact-" + key}
              name={key}
              type={type}
              placeholder={placeholder}
              autoComplete={autoComplete}
              required
              maxLength={256}
            />
            <FieldError className={ERROR} match="valueMissing">
              {missing}
            </FieldError>
            {type === "email" && (
              <FieldError className={ERROR} match="typeMismatch">
                Enter an address like name@example.com.
              </FieldError>
            )}
            {errors[key] && (
              <FieldError className={ERROR} match>
                {errors[key]}
              </FieldError>
            )}
          </Field>
        ))}
        <Field className={ROW} invalid={errors.about ? true : undefined}>
          <FieldLabel className="sr-only">About the project</FieldLabel>
          <FieldControl
            render={
              <Textarea
                className={cn(
                  CONTROL,
                  "min-h-[76px] resize-y pt-[.6rem] pb-1 max-sm:in-data-compact:min-h-[58px]",
                )}
              />
            }
            id="contact-about"
            name="about"
            placeholder="About the project."
            required
            maxLength={5000}
          />
          <FieldError className={ERROR} match="valueMissing">
            Tell us a little about the project.
          </FieldError>
          {errors.about && (
            <FieldError className={ERROR} match>
              {errors.about}
            </FieldError>
          )}
        </Field>
        {status === "error" && (
          <p className={MESSAGE} role="alert">
            We could not send your enquiry. Your text is still here, so please try again or write to{" "}
            <a href={"mailto:" + studio.email} className="underline">
              {studio.email}
            </a>
            .
          </p>
        )}
        <p id="contact-note" className={MESSAGE}>
          {CONTACT_ENDPOINT
            ? "All fields are required. We only use your details to answer this enquiry."
            : "All fields are required. This opens a draft in your e-mail app. Nothing is sent until you send it."}{" "}
          <a href={url("/privacy")} className="focus-mark text-link">
            Privacy
          </a>
        </p>
        <div role="status">
          {sending && <span className="sr-only">Sending your enquiry.</span>}
          {status === "draft" && (
            <p className={MESSAGE}>
              Your e-mail app should now show the draft. If it did not open,{" "}
              <a href={draft} className="underline">
                open the draft again
              </a>{" "}
              or write to {studio.email}.{" "}
              <a href={CONFIRMATION} className="underline">
                What happens next?
              </a>
            </p>
          )}
        </div>
        {/* Without a native post, submitting before hydration would reload the page and lose the text. */}
        {/* aria-disabled keeps focus on the button while the request is in flight. */}
        <Button
          variant="ghost"
          className="vf-submit mt-5 ml-auto h-auto min-h-[42px] gap-3 self-end focus-mark rounded-none border-0 px-0 py-1 leading-[1.4] text-ink after:text-[.9rem] after:text-olive after:content-['●'] hover:bg-transparent hover:text-ink aria-disabled:cursor-wait aria-disabled:opacity-50 max-sm:min-h-10 max-sm:in-data-compact:mt-3 max-sm:in-data-compact:min-h-[34px]"
          type="submit"
          disabled={!NATIVE_POST && !hydrated}
          aria-disabled={sending}
          aria-describedby="contact-note"
        >
          {sending ? "Sending…" : CONTACT_ENDPOINT ? "Submit" : "Prepare email"}
        </Button>
      </FieldGroup>
    </form>
  );
}
