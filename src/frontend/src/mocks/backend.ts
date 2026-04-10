import type { backendInterface } from "../backend";
import {
  ApprovalStatus,
  UserRole,
} from "../backend";

const mockPrincipal = {
  toText: () => "rdmx6-jaaaa-aaaaa-aaadq-cai",
} as any;

export const mockBackend: backendInterface = {
  _initializeAccessControl: async () => undefined,
  adminPasswordSet: async () => true,
  approveApplication: async () => undefined,
  approveSuggestion: async () => ({ __kind__: "ok" as const, ok: null }),
  assignCallerUserRole: async () => undefined,
  getAccessViolations: async () => [
    {
      principal: mockPrincipal,
      pagePath: "/admin",
      timestamp: BigInt(Date.now()) * BigInt(1_000_000),
      ipHint: "192.168.1.42",
    },
    {
      principal: { toText: () => "2vxsx-fae" } as any,
      pagePath: "/owner",
      timestamp: BigInt(Date.now() - 3600000) * BigInt(1_000_000),
      ipHint: "10.0.0.5",
    },
  ],
  getAllUsers: async () => [
    {
      principal: mockPrincipal,
      role: UserRole.superAdmin,
      profile: { name: "Bear Owner", inGameName: "BearAdmin" },
    },
    {
      principal: { toText: () => "abc123-def456" } as any,
      role: UserRole.admin,
      profile: { name: "Deputy Chief Rick", inGameName: "Deputy_Rick" },
    },
    {
      principal: { toText: () => "xyz789-uvw012" } as any,
      role: UserRole.moderator,
      profile: { name: "Officer Johnson", inGameName: "Officer_J" },
    },
    {
      principal: { toText: () => "recruit1-aaa" } as any,
      role: UserRole.recruit,
      profile: { name: "New Recruit", inGameName: "NewRecruit99" },
    },
  ],
  getAuditLog: async () => [
    {
      principal: mockPrincipal,
      action: "approveApplication",
      timestamp: BigInt(Date.now()) * BigInt(1_000_000),
      details: "Application #3 approved",
    },
    {
      principal: mockPrincipal,
      action: "setUserRole",
      timestamp: BigInt(Date.now() - 7200000) * BigInt(1_000_000),
      details: "Assigned role to abc123-def456",
    },
    {
      principal: { toText: () => "abc123-def456" } as any,
      action: "rejectApplication",
      timestamp: BigInt(Date.now() - 86400000) * BigInt(1_000_000),
      details: "Application #2 rejected",
    },
  ],
  getCallerDiscordId: async () => null,
  getCallerRole: async () => UserRole.superAdmin,
  getCallerUserProfile: async () => ({
    name: "Bear Owner",
    inGameName: "BearAdmin",
  }),
  getCallerUserRole: async () => "admin" as any,
  getDiscordConfig: async () => ({
    notificationWebhookUrl: "",
    alertWebhookUrl: "",
    serverId: "",
    botToken: "",
  }),
  getOwnApplicationStatus: async () => null,
  getPendingApplications: async () => [
    {
      id: BigInt(1),
      status: "pending" as any,
      inGameName: "SpeedyRacer99",
      reasonForJoining: "I love ER:LC and want to join the best RP server!",
      name: "Marcus Thompson",
      createdBy: mockPrincipal,
      roleplayExperience: "3 years on various RP servers, trained in fire and EMS roles.",
    },
    {
      id: BigInt(2),
      status: "pending" as any,
      inGameName: "LightningCop",
      reasonForJoining: "Bear Open World looks amazing and very professional.",
      name: "Sarah Chen",
      createdBy: { toText: () => "aaa111-bbb222" } as any,
      roleplayExperience: "1 year, mostly patrol and traffic control.",
    },
  ],
  getUserProfile: async () => null,
  getUserRole: async () => UserRole.recruit,
  isCallerAdmin: async () => true,
  isCallerApproved: async () => true,
  isMember: async () => true,
  linkDiscordAccount: async () => ({ __kind__: "ok" as const, ok: "Linked successfully" }),
  listApprovals: async () => [
    { status: ApprovalStatus.pending, principal: { toText: () => "recruit1-aaa" } as any },
  ],
  listSuggestions: async () => [
    {
      id: BigInt(1),
      status: "pending" as any,
      title: "Add K9 Unit Department",
      submitter: mockPrincipal,
      description: "It would be great to have a dedicated K9 unit with specialized vehicles and gear.",
      adminNote: "",
      timestamp: BigInt(Date.now()) * BigInt(1_000_000),
    },
    {
      id: BigInt(2),
      status: "approved" as any,
      title: "New Patrol Routes",
      submitter: { toText: () => "abc123-def456" } as any,
      description: "Suggest adding new patrol routes around the downtown area for better coverage.",
      adminNote: "Great idea, will be implemented in next update.",
      timestamp: BigInt(Date.now() - 86400000) * BigInt(1_000_000),
    },
    {
      id: BigInt(3),
      status: "rejected" as any,
      title: "Remove Speed Limits",
      submitter: { toText: () => "xyz789-uvw012" } as any,
      description: "Speed limits make the RP less fun.",
      adminNote: "Does not align with realistic RP goals.",
      timestamp: BigInt(Date.now() - 172800000) * BigInt(1_000_000),
    },
  ],
  logAccessViolation: async () => undefined,
  rejectApplication: async () => undefined,
  rejectSuggestion: async () => ({ __kind__: "ok" as const, ok: null }),
  requestApproval: async () => undefined,
  saveCallerUserProfile: async () => undefined,
  setAdminPassword: async () => ({ __kind__: "ok" as const, ok: null }),
  setApproval: async () => undefined,
  setDiscordConfig: async () => ({ __kind__: "ok" as const, ok: null }),
  setUserRole: async () => undefined,
  submitApplication: async () => undefined,
  submitSuggestion: async () => ({ __kind__: "ok" as const, ok: BigInt(4) }),
  verifyAdminPassword: async () => true,
  verifyDiscordLink: async () => ({ __kind__: "ok" as const, ok: null }),
};
