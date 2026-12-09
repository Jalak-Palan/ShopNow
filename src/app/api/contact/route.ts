import { connectToDatabase } from "@/lib/db";
import Contact from "@/models/contact";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { firstName, lastName, email, subject, message } = body;

    if (
      typeof firstName !== "string" ||
      !firstName.trim() ||
      typeof lastName !== "string" ||
      !lastName.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof subject !== "string" ||
      !subject.trim() ||
      typeof message !== "string" ||
      !message.trim()
    ) {
      return Response.json(
        { error: "All contact fields are required" },
        { status: 400 }
      );
    }

    const { isFallback } = await connectToDatabase();
    if (isFallback) {
      return Response.json(
        { error: "Database unavailable" },
        { status: 503 }
      );
    }

    const saved = await Contact.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
    });

    return Response.json(
      {
        id: saved._id.toString(),
        message: "Contact message saved successfully",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/contact error:", error);
    return Response.json(
      { error: "Failed to submit contact message" },
      { status: 500 }
    );
  }
}
