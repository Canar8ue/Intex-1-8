import crypto from "node:crypto";
import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";

let sesClient: SESv2Client | null = null;

function getSesClient(): SESv2Client {
  if (!sesClient) {
    sesClient = new SESv2Client({ region: process.env.AWS_REGION || "us-east-2" });
  }
  return sesClient;
}

export interface SendMailInput {
  fromAddress: string;
  toAddress: string;
  subject: string;
  bodyText: string;
  inReplyTo?: string | null;
  referencesHeader?: string | null;
  isAutoReply?: boolean;
}

export interface SendMailResult {
  messageIdHeader: string;
  delivered: boolean;
  mode: "ses_sent" | "stored_local" | "stored_sandbox";
  note: string;
}

export async function sendMailViaSes(input: SendMailInput): Promise<SendMailResult> {
  const domain = input.fromAddress.split("@")[1] || "solomonriseandcare.com";
  const generatedMsgId = `<${crypto.randomUUID()}@${domain}>`;
  const sesEnabled = process.env.SES_ENABLED === "true";

  if (!sesEnabled) {
    return {
      messageIdHeader: generatedMsgId,
      delivered: false,
      mode: "stored_local",
      note: "Saved to Sent mailbox (SES_ENABLED=false local mode)"
    };
  }

  try {
    const headers: { Name: string; Value: string }[] = [
      {
        Name: "List-Unsubscribe",
        Value: "<mailto:contact@solomonriseandcare.com?subject=Unsubscribe>"
      }
    ];
    if (input.inReplyTo) headers.push({ Name: "In-Reply-To", Value: input.inReplyTo });
    if (input.referencesHeader) headers.push({ Name: "References", Value: input.referencesHeader });
    if (input.isAutoReply) headers.push({ Name: "Auto-Submitted", Value: "auto-generated" });

    // Append U.S. CAN-SPAM physical contact & opt-out footer on outbound external messages
    const canSpamFooter =
      "\n\n---\nSolomon Rise & Care Association (CT 134 of 2026 · Ace Compound, Honiara, Solomon Islands)\nU.S. 501(c)(3) Funding Partner: Orchard Charities (EIN 87-1167341 · Utah, USA)\nTo opt out of future emails, reply \"Unsubscribe\" or email contact@solomonriseandcare.com.";
    const bodyWithFooter = input.bodyText.includes("CT 134 of 2026")
      ? input.bodyText
      : `${input.bodyText.trimEnd()}${canSpamFooter}`;

    const command = new SendEmailCommand({
      FromEmailAddress: `Solomon Rise & Care <${input.fromAddress}>`,
      Destination: { ToAddresses: [input.toAddress] },
      ReplyToAddresses: [input.fromAddress],
      Content: {
        Simple: {
          Subject: { Data: input.subject, Charset: "UTF-8" },
          Body: { Text: { Data: bodyWithFooter, Charset: "UTF-8" } },
          Headers: headers
        }
      }
    });

    const resp = await getSesClient().send(command);
    const sesId = resp.MessageId ? `<${resp.MessageId}@us-east-2.amazonses.com>` : generatedMsgId;
    return {
      messageIdHeader: sesId,
      delivered: true,
      mode: "ses_sent",
      note: "Delivered via Amazon SES (us-east-2)"
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "SES send unavailable";
    // In SES sandbox or unverified recipient state, store cleanly without crashing
    return {
      messageIdHeader: generatedMsgId,
      delivered: false,
      mode: "stored_sandbox",
      note: `Saved to Sent mailbox (${msg.slice(0, 120)})`
    };
  }
}
