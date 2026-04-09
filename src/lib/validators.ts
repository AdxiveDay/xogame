export function isValidEmail(email: string): boolean {
  const v = email.toLowerCase().trim();
  return v.length >= 5 && v.includes("@") && v.includes(".");
}

