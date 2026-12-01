export type MailBox = "inbox" | "human_review" | "sent" | "spam" | "archive" | "trash";
export type MailDirection = "in" | "out";
export type InjectionRisk = "none" | "low" | "high";
export type AiActionType =
  | "auto_reply_from_kb"
  | "mark_human_review"
  | "draft_for_review"
  | "tag_and_route";

export interface MailAccount {
  address: string;
  displayName: string;
  purpose: string;
  colorHex: string;
  isActive: boolean;
  createdAt: string;
}

export interface SpamReason {
  code: string;
  weight: number;
  detail: string;
}

export interface MailMessage {
  id: string;
  threadKey: string;
  messageIdHeader: string;
  inReplyTo: string | null;
  referencesHeader: string | null;
  accountAddress: string;
  direction: MailDirection;
  box: MailBox;
  fromAddress: string;
  fromName: string;
  toAddresses: string;
  subject: string;
  bodyText: string;
  preview: string;
  sourceChannel: string;
  isRead: boolean;
  isStarred: boolean;
  tags: string[];
  spamScore: number;
  spamVerdict: string;
  spamReasons: SpamReason[];
  injectionRisk: InjectionRisk;
  injectionReasons: string[];
  aiSummary: string;
  aiTriageLabel: string;
  humanReviewReason: string;
  via: string;
  createdAt: string;
}

export interface MailDraft {
  id: string;
  accountAddress: string;
  replyToMessageId: string | null;
  toAddress: string;
  subject: string;
  bodyText: string;
  createdBy: string;
  updatedAt: string;
}

export interface KnowledgeEntry {
  id: string;
  category: string;
  title: string;
  content: string;
  isPublic: boolean;
  updatedAt: string;
}

export interface AiAssistantSettings {
  masterEnabled: boolean;
  autoReplyEnabled: boolean;
  autoSummarizeEnabled: boolean;
  showInlineSummaries: boolean;
  autoTriageEnabled: boolean;
  humanReviewFallback: boolean;
  dailyAutoReplyCap: number;
  customInstructions: string;
  updatedAt: string;
}

export interface AiRule {
  id: string;
  name: string;
  description: string;
  accountScope: string;
  actionType: AiActionType;
  conditionPrompt: string;
  replyInstructions: string;
  isEnabled: boolean;
  dailyCap: number;
  runsToday: number;
  runsDay: string;
  createdAt: string;
}

export interface AiChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  toolCalls: { name: string; summary: string }[];
  createdAt: string;
}

export interface AiAuditLog {
  id: string;
  eventType: string;
  actor: string;
  messageId: string | null;
  ruleId: string | null;
  detail: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface SpamFilterRule {
  id: string;
  kind: "allow" | "block";
  field: "from" | "domain" | "subject" | "body" | "any";
  pattern: string;
  isEnabled: boolean;
  hits: number;
  createdAt: string;
}
