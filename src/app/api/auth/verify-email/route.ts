import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sendWelcomeEmail } from "@/lib/email";
import { logAudit } from "@/lib/audit";

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();

    if (!token) {
      return NextResponse.json(
        { error: "Verification token is required" },
        { status: 400 }
      );
    }

    const verificationToken = await db.verificationToken.findUnique({
      where: { token },
      include: { user: { include: { profile: true } } },
    });

    if (!verificationToken) {
      return NextResponse.json(
        { error: "Invalid verification token" },
        { status: 400 }
      );
    }

    if (verificationToken.usedAt) {
      return NextResponse.json(
        { error: "This verification token has already been used" },
        { status: 400 }
      );
    }

    if (new Date() > verificationToken.expiresAt) {
      return NextResponse.json(
        { error: "Verification token has expired" },
        { status: 400 }
      );
    }

    // Update user and token in transaction
    await db.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: verificationToken.userId },
        data: { emailVerified: new Date() },
      });

      await tx.verificationToken.update({
        where: { id: verificationToken.id },
        data: {
          usedAt: new Date(),
          status: "VERIFIED",
        },
      });
    });

    // Send welcome email
    if (verificationToken.user.profile) {
      await sendWelcomeEmail(
        verificationToken.user.email,
        verificationToken.user.profile.fullName,
        verificationToken.user.role
      );
    }

    // Log audit
    await logAudit("EMAIL_VERIFIED", verificationToken.userId);

    return NextResponse.json({
      message: "Email verified successfully",
    });
  } catch (error) {
    console.error("Email verification error:", error);
    return NextResponse.json(
      { error: "Email verification failed" },
      { status: 500 }
    );
  }
}
