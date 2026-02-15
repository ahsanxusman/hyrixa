import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { registerSchema } from "@/lib/validations/auth";
import { generateSecureToken, generateTokenExpiry } from "@/lib/tokens";
import { sendVerificationEmail } from "@/lib/email";
import { rateLimit, getRateLimitIdentifier } from "@/lib/rate-limit";
import { logAudit } from "@/lib/audit";

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const identifier = await getRateLimitIdentifier();
    const rateLimitResult = await rateLimit(
      `register:${identifier}`,
      3,
      60 * 60 * 1000
    ); // 3 requests per hour

    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const validatedData = registerSchema.parse(body);

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email: validatedData.email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await hashPassword(validatedData.password);

    // Create user and profile in a transaction
    const user = await db.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email: validatedData.email,
          password: hashedPassword,
          role: validatedData.role,
          termsAccepted: validatedData.termsAccepted,
          termsAcceptedAt: new Date(),
        },
      });

      await tx.profile.create({
        data: {
          userId: newUser.id,
          fullName: validatedData.fullName,
          companyName:
            validatedData.role === "COMPANY" ? validatedData.companyName : null,
        },
      });

      return newUser;
    });

    // Generate verification token
    const verificationToken = generateSecureToken();
    await db.verificationToken.create({
      data: {
        userId: user.id,
        token: verificationToken,
        type: "EMAIL_VERIFICATION",
        expiresAt: generateTokenExpiry(24), // 24 hours
      },
    });

    // Send verification email
    await sendVerificationEmail(
      user.email,
      verificationToken,
      validatedData.fullName
    );

    // Log audit
    await logAudit("REGISTER", user.id, { role: user.role });
    await logAudit("EMAIL_VERIFICATION_SENT", user.id);

    return NextResponse.json({
      message:
        "Registration successful. Please check your email to verify your account.",
      userId: user.id,
    });
  } catch (error: any) {
    console.error("Registration error:", error);

    if (error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation failed", details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Registration failed. Please try again." },
      { status: 500 }
    );
  }
}
