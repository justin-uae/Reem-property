export type Intent = "rent" | "buy";
export type Category = "residential" | "commercial";

type Contact = { name: string; phone: string; email: string; message?: string };

export type FieldErrors = Partial<Record<"name" | "phone" | "email" | "message", string>>;

export const MESSAGE_MAX = 1000;

export const budgetLabel = (intent: Intent) => (intent === "rent" ? "Annual rent (AED)" : "Purchase budget (AED)");
export const unitLabel = (category: Category) => (category === "residential" ? "Bedrooms" : "Property type");

/**
 * The number as sent: "+971 50 123 4567". A number typed with its own + code keeps it;
 * otherwise the chosen country code goes in front and a leading trunk 0 is dropped.
 */
export function fullPhone(dial: string, national: string) {
  const typed = national.trim();
  if (!typed) return "";
  if (typed.startsWith("+")) return typed;
  return `+${dial} ${typed.replace(/^0+/, "")}`;
}

/** Checked again, with the same rules, in public/contact.php. */
export function validateContact({ name, phone, email, message = "" }: Contact): FieldErrors {
  const errors: FieldErrors = {};
  if (!name.trim()) errors.name = "Enter your name.";
  else if (name.trim().length > 100) errors.name = "Use 100 characters or fewer.";

  const hasPhone = phone.trim() !== "";
  const hasEmail = email.trim() !== "";
  if (!hasPhone && !hasEmail) errors.phone = "Enter a phone number or an email address so an agent can reply.";
  if (hasPhone) {
    const digits = phone.replace(/\D/g, "");
    if (!/^\+?[\d\s().-]+$/.test(phone.trim()) || digits.length < 7 || digits.length > 15)
      errors.phone = "Enter a valid phone number, such as 50 123 4567.";
  }
  if (hasEmail && (email.trim().length > 254 || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;.]{2,}$/.test(email.trim())))
    errors.email = "Enter a valid email address, such as name@example.com.";
  if (message.trim().length > MESSAGE_MAX) errors.message = `Use ${MESSAGE_MAX} characters or fewer.`;
  return errors;
}
