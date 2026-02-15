import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateSecureToken, generateTokenExpiry } from "@/lib/tokens";
import { sendPasswordResetEmail } from "@/lib/email";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import { rateLimit, getRateLimitIdentifier } from "@/lib/rate-limit";
import { logAudit } from "@/lib/audit";

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const identifier = await getRateLimitIdentifier();
    const rateLimitResult = await rateLimit(
      `forgot:${identifier}`,
      3,
      60 * 60 * 1000
    );

    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const validatedData = forgotPasswordSchema.parse(body);

    const user = await db.user.findUnique({
      where: { email: validatedData.email },
      include: { profile: true },
    });

    // Always return success to prevent user enumeration
    if (!user) {
      return NextResponse.json({
        message: "If an account exists, a password reset email will be sent.",
      });
    }

    // Invalidate old reset tokens
    await db.passwordResetToken.updateMany({
      where: {
        userId: user.id,
        usedAt: null,
      },
      data: {
        usedAt: new Date(), // Mark as used
      },
    });

    // Generate new token
    const resetToken = generateSecureToken();
    await db.passwordResetToken.create({
      data: {
        userId: user.id,
        token: resetToken,
        expiresAt: generateTokenExpiry(1), // 1 hour
      },
    });

    // Send email
    await sendPasswordResetEmail(
      user.email,
      resetToken,
      user.profile?.fullName || "User"
    );

    // Log audit
    await logAudit("PASSWORD_RESET_REQUESTED", user.id);

    return NextResponse.json({
      message: "If an account exists, a password reset email will be sent.",
    });
  } catch (error: any) {
    console.error("Forgot password error:", error);

    if (error.name === "ZodError") {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to process request" },
      { status: 500 }
    );
  }
}
