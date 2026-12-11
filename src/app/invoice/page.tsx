// src/app/invoice/page.tsx
import { isInvoiceSessionValid } from "@/lib/invoiceAuth";
import InvoiceLoginClient from "@/components/invoice/InvoiceLoginClient";
import InvoiceDeskClient from "@/components/invoice/InvoiceDeskClient";

export const dynamic = "force-dynamic";

export default async function TapecutSecretInvoicePage() {
  const authed = await isInvoiceSessionValid();

  if (!authed) {
    return <InvoiceLoginClient />;
  }

  return <InvoiceDeskClient />;
}