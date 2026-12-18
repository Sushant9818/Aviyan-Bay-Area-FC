import { prisma } from "./db";
import { DataError } from "./tournament";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type RegistrationInput = { fullName: string; email: string; phone: string; dateOfBirth: Date };

export async function registerForEvent(tournamentId: string, input: RegistrationInput) {
  const name = input.fullName.trim();
  const email = input.email.trim().toLowerCase();
  const phone = input.phone.trim();
  if (name.length < 2) throw new DataError("Enter your full name.");
  if (!EMAIL.test(email)) throw new DataError("Enter a valid email address (for example, name@gmail.com).");
  if (phone.replace(/\D/g, "").length < 10) throw new DataError("Enter a phone number with area code.");
  const ageYears = (Date.now() - input.dateOfBirth.getTime()) / (365.25 * 24 * 3600_000);
  if (Number.isNaN(ageYears) || ageYears < 5 || ageYears > 110) throw new DataError("Enter a valid date of birth.");

  const event = await prisma.tournament.findUnique({ where: { id: tournamentId } });
  if (!event) throw new DataError("Event not found.");
  if (new Date() > event.regCloseAt) throw new DataError("Registration is closed.");

  const existing = await prisma.registration.findUnique({ where: { tournamentId_email: { tournamentId, email } } });
  if (existing) throw new DataError("This email is already registered for this event.");

  return prisma.registration.create({
    data: { tournamentId, fullName: name, email, phone, dateOfBirth: input.dateOfBirth },
  });
}

export async function listRegistrations(tournamentId: string) {
  return prisma.registration.findMany({ where: { tournamentId }, orderBy: { createdAt: "asc" } });
}

export async function removeRegistration(id: string) {
  await prisma.registration.delete({ where: { id } });
}
