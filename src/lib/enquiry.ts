export type Intent = "rent" | "buy";

type Contact = { name: string; phone: string; email: string };

export type FieldErrors = Partial<Record<"name" | "phone" | "email", string>>;

export const budgetLabel = (intent: Intent) => (intent === "rent" ? "Annual rent (AED)" : "Purchase budget (AED)");

/** Checked again, with the same rules, in public/contact.php. */
export function validateContact({ name, phone, email }: Contact): FieldErrors {
  const errors: FieldErrors = {};
  if (!name.trim()) errors.name = "Enter your name.";
  else if (name.trim().length > 100) errors.name = "Use 100 characters or fewer.";

  const hasPhone = phone.trim() !== "";
  const hasEmail = email.trim() !== "";
  if (!hasPhone && !hasEmail) errors.phone = "Enter a phone number or an email address so an agent can reply.";
  if (hasPhone) {
    const digits = phone.replace(/\D/g, "");
    if (!/^\+?[\d\s().-]+$/.test(phone.trim()) || digits.length < 7 || digits.length > 15)
      errors.phone = "Enter a valid phone number, such as +971 50 123 4567.";
  }
  if (hasEmail && (email.trim().length > 254 || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;.]{2,}$/.test(email.trim())))
    errors.email = "Enter a valid email address, such as name@example.com.";
  return errors;
}

