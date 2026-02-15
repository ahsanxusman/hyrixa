import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100 py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl">Terms and Conditions</CardTitle>
            <p className="text-muted-foreground">Last updated: December 2024</p>
          </CardHeader>
          <CardContent className="prose prose-sm max-w-none">
            <h2>1. Acceptance of Terms</h2>
            <p>
              By accessing and using AI Job Portal, you accept and agree to be
              bound by the terms and provision of this agreement.
            </p>

            <h2>2. Use License</h2>
            <p>
              Permission is granted to temporarily use AI Job Portal for
              personal, non-commercial transitory viewing only. This is the
              grant of a license, not a transfer of title.
            </p>

            <h2>3. User Account</h2>
            <p>
              You are responsible for maintaining the confidentiality of your
              account and password. You agree to accept responsibility for all
              activities that occur under your account.
            </p>

            <h2>4. User Content</h2>
            <p>
              You retain all rights to any content you submit, post or display
              on or through the service. By posting content, you grant us a
              license to use, modify, and display that content.
            </p>

            <h2>5. Privacy</h2>
            <p>
              Your use of AI Job Portal is also governed by our Privacy Policy.
              Please review our Privacy Policy, which also governs the site and
              informs users of our data collection practices.
            </p>

            <h2>6. Prohibited Uses</h2>
            <p>You may not use AI Job Portal:</p>
            <ul>
              <li>In any way that violates any applicable law or regulation</li>
              <li>
                To transmit any unsolicited or unauthorized advertising or
                promotional material
              </li>
              <li>
                To impersonate or attempt to impersonate the Company, another
                user, or any other person
              </li>
              <li>To engage in any automated use of the system</li>
            </ul>

            <h2>7. Limitation of Liability</h2>
            <p>
              AI Job Portal shall not be liable for any indirect, incidental,
              special, consequential or punitive damages resulting from your use
              or inability to use the service.
            </p>

            <h2>8. Changes to Terms</h2>
            <p>
              We reserve the right to modify these terms at any time. We will
              notify users of any changes by posting the new Terms and
              Conditions on this page.
            </p>

            <h2>9. Contact Information</h2>
            <p>
              If you have any questions about these Terms, please contact us at
              support@aijobportal.com
            </p>

            <div className="mt-8 pt-8 border-t">
              <Link
                href="/auth/signup"
                className="text-primary hover:underline"
              >
                ← Back to Sign Up
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
