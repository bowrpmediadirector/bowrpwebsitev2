import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Timestamp = bigint;
export type Result_2 = {
    __kind__: "ok";
    ok: string;
} | {
    __kind__: "err";
    err: string;
};
export interface Application {
    id: bigint;
    status: ApplicationStatus;
    inGameName: string;
    reasonForJoining: string;
    name: string;
    createdBy: Principal;
    roleplayExperience: string;
}
export interface Suggestion {
    id: bigint;
    status: SuggestionStatus;
    title: string;
    submitter: UserId;
    description: string;
    adminNote: string;
    timestamp: Timestamp;
}
export interface AuditEntry {
    principal: UserId;
    action: string;
    timestamp: Timestamp;
    details: string;
}
export type Result_1 = {
    __kind__: "ok";
    ok: bigint;
} | {
    __kind__: "err";
    err: string;
};
export interface UserInfo {
    principal: Principal;
    role: UserRole;
    profile?: UserProfile;
}
export type UserId = Principal;
export interface UserApprovalInfo {
    status: ApprovalStatus;
    principal: Principal;
}
export type Result = {
    __kind__: "ok";
    ok: null;
} | {
    __kind__: "err";
    err: string;
};
export interface AccessViolation {
    principal: UserId;
    pagePath: string;
    timestamp: Timestamp;
    ipHint: string;
}
export interface DiscordConfig {
    notificationWebhookUrl: string;
    alertWebhookUrl: string;
    serverId: string;
    botToken: string;
}
export interface UserProfile {
    inGameName: string;
    name: string;
}
export enum ApprovalStatus {
    pending = "pending",
    approved = "approved",
    rejected = "rejected"
}
export enum UserRole {
    member = "member",
    admin = "admin",
    moderator = "moderator",
    recruit = "recruit",
    superAdmin = "superAdmin"
}
export enum UserRole__1 {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    adminPasswordSet(): Promise<boolean>;
    approveApplication(applicationId: bigint): Promise<void>;
    approveSuggestion(id: bigint, note: string): Promise<Result>;
    assignCallerUserRole(user: Principal, role: UserRole__1): Promise<void>;
    getAccessViolations(): Promise<Array<AccessViolation>>;
    getAllUsers(): Promise<Array<UserInfo>>;
    getAuditLog(): Promise<Array<AuditEntry>>;
    getCallerDiscordId(): Promise<string | null>;
    getCallerRole(): Promise<UserRole>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole__1>;
    getDiscordConfig(): Promise<DiscordConfig | null>;
    getOwnApplicationStatus(): Promise<Application | null>;
    getPendingApplications(): Promise<Array<Application>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUserRole(user: Principal): Promise<UserRole>;
    isCallerAdmin(): Promise<boolean>;
    isCallerApproved(): Promise<boolean>;
    isMember(user: Principal): Promise<boolean>;
    linkDiscordAccount(discordUserId: string): Promise<Result_2>;
    listApprovals(): Promise<Array<UserApprovalInfo>>;
    listSuggestions(): Promise<Array<Suggestion>>;
    logAccessViolation(pagePath: string): Promise<void>;
    rejectApplication(applicationId: bigint): Promise<void>;
    rejectSuggestion(id: bigint, note: string): Promise<Result>;
    requestApproval(): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setAdminPassword(newPassword: string): Promise<Result>;
    setApproval(user: Principal, status: ApprovalStatus): Promise<void>;
    setDiscordConfig(config: DiscordConfig): Promise<Result>;
    setUserRole(user: Principal, role: UserRole): Promise<void>;
    submitApplication(name: string, inGameName: string, roleplayExperience: string, reasonForJoining: string): Promise<void>;
    submitSuggestion(title: string, description: string): Promise<Result_1>;
    verifyAdminPassword(password: string): Promise<boolean>;
    verifyDiscordLink(discordUserId: string): Promise<Result>;
}
