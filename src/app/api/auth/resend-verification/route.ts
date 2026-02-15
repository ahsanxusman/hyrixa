import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateSecureToken, generateTokenExpiry } from "@/lib/tokens";
import { sendVerificationEmail } from "@/lib/email";
import { rateLimit, getRateLimitIdentifier } from "@/lib/rate-limit";
import { logAudit } from "@/lib/audit";

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const identifier = await getRateLimitIdentifier();
    const rateLimitResult = await rateLimit(
      `resend:${identifier}`,
      3,
      60 * 60 * 1000
    ); // 3 per hour

    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const { email } = await request.json();

    const user = await db.user.findUnique({
      where: { email },
      include: { profile: true },
    });

    if (!user) {
      // Don't reveal if user exists
      return NextResponse.json({
        message: "If an account exists, a verification email will be sent.",
      });
    }

    if (user.emailVerified) {
      return NextResponse.json(
        { error: "Email is already verified" },
        { status: 400 }
      );
    }

    // Invalidate old tokens
    await db.verificationToken.updateMany({
      where: {
        userId: user.id,
        type: "EMAIL_VERIFICATION",
        usedAt: null,
      },
      data: {
        status: "FAILED",
      },
    });

    // Generate new token
    const verificationToken = generateSecureToken();
    await db.verificationToken.create({
      data: {
        userId: user.id,
        token: verificationToken,
        type: "EMAIL_VERIFICATION",
        expiresAt: generateTokenExpiry(24),
      },
    });

    // Send email
    await sendVerificationEmail(
      user.email,
      verificationToken,
      user.profile?.fullName || "User"
    );

    // Log audit
    await logAudit("EMAIL_VERIFICATION_SENT", user.id);

    return NextResponse.json({
      message: "Verification email sent successfully",
    });
  } catch (error) {
    console.error("Resend verification error:", error);
    return NextResponse.json(
      { error: "Failed to send verification email" },
      { status: 500 }
    );
  }
}
