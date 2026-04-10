import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import UserApproval "mo:caffeineai-user-approval/approval";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import SuggestionTypes "types/suggestions";
import DiscordTypes "types/discord";
import AuditTypes "types/audit";
import AuditLib "lib/audit";
import MixinSuggestions "mixins/suggestions-api";
import MixinDiscord "mixins/discord-api";
import MixinAdminPassword "mixins/adminPassword-api";
import MixinAudit "mixins/audit-api";


actor {
  // ── Types ──────────────────────────────────────────────────────────────────

  type UserRole = {
    #directorship;
    #administration;
    #moderation;
    #Development;
    #recruit;
  };

  type ApplicationStatus = {
    #pending;
    #approved;
    #rejected;
  };

  type Application = {
    id : Nat;
    createdBy : Principal;
    name : Text;
    inGameName : Text;
    roleplayExperience : Text;
    reasonForJoining : Text;
    status : ApplicationStatus;
  };

  type UserProfile = {
    name : Text;
    inGameName : Text;
  };

  type UserInfo = {
    principal : Principal;
    profile : ?UserProfile;
    role : UserRole;
  };

  module Application {
    public func compare(app1 : Application, app2 : Application) : Order.Order {
      if (app1.id < app2.id) { #less } else if (app1.id > app2.id) { #greater } else { #equal };
    };
  };

  // ── State ──────────────────────────────────────────────────────────────────

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  let userApprovalState = UserApproval.initState(accessControlState);

  // Custom 5-level role map (principal → UserRole)
  let userRoles = Map.empty<Principal, UserRole>();

  let applications = Map.empty<Nat, Application>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  var nextId = 1;

  // ── New domain state ───────────────────────────────────────────────────────

  let suggestions = Map.empty<Nat, SuggestionTypes.Suggestion>();
  let nextSuggestionId = [var 1];

  let discordConfigStore = Map.empty<Text, DiscordTypes.DiscordConfig>();
  let discordLinks = Map.empty<Principal, DiscordTypes.DiscordLink>();
  let pendingVerificationCodes = Map.empty<Text, Principal>();

  let passwordStore = Map.empty<Text, Text>();

  let accessViolations = List.empty<AuditTypes.AccessViolation>();
  let auditLog = List.empty<AuditTypes.AuditEntry>();

  include MixinSuggestions(suggestions, nextSuggestionId, userRoles);
  include MixinDiscord(discordConfigStore, discordLinks, pendingVerificationCodes, userRoles);
  include MixinAdminPassword(passwordStore, userRoles);
  include MixinAudit(accessViolations, auditLog, userRoles);

  // ── Internal helpers ───────────────────────────────────────────────────────

  func getRoleInternal(user : Principal) : UserRole {
    switch (userRoles.get(user)) {
      case (?role) { role };
      case null {
        // Fall back: if the access-control library considers them admin, treat as superAdmin
        if (AccessControl.isAdmin(accessControlState, user)) { #superAdmin } else { #recruit };
      };
    };
  };

  func isAdminOrAbove(user : Principal) : Bool {
    let role = getRoleInternal(user);
    switch (role) {
      case (#superAdmin) { true };
      case (#admin) { true };
      case _ { false };
    };
  };

  func isMemberInternal(user : Principal) : Bool {
    let role = getRoleInternal(user);
    switch (role) {
      case (#superAdmin) { true };
      case (#admin) { true };
      case (#moderator) { true };
      case (#member) { true };
      case (#recruit) { false };
    };
  };

  func getApplicationInternal(applicationId : Nat) : Application {
    switch (applications.get(applicationId)) {
      case (null) { Runtime.trap("Application does not exist") };
      case (?application) { application };
    };
  };

  func filterByStatus(status : ApplicationStatus) : (Application) -> Bool {
    func(application) { application.status == status };
  };

  // ── Approval Management ────────────────────────────────────────────────────

  public query ({ caller }) func isCallerApproved() : async Bool {
    AccessControl.hasPermission(accessControlState, caller, #admin) or UserApproval.isApproved(userApprovalState, caller);
  };

  public shared ({ caller }) func requestApproval() : async () {
    UserApproval.requestApproval(userApprovalState, caller);
  };

  public shared ({ caller }) func setApproval(user : Principal, status : UserApproval.ApprovalStatus) : async () {
    if (not isAdminOrAbove(caller)) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    UserApproval.setApproval(userApprovalState, user, status);
  };

  public query ({ caller }) func listApprovals() : async [UserApproval.UserApprovalInfo] {
    if (not isAdminOrAbove(caller)) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    UserApproval.listApprovals(userApprovalState);
  };

  // ── User Profile Management ────────────────────────────────────────────────

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // ── Role Management ────────────────────────────────────────────────────────

  public query ({ caller }) func getCallerRole() : async UserRole {
    getRoleInternal(caller);
  };

  public query ({ caller }) func getUserRole(user : Principal) : async UserRole {
    if (not isAdminOrAbove(caller)) {
      Runtime.trap("Unauthorized: Only admins can view user roles");
    };
    getRoleInternal(user);
  };

  public shared ({ caller }) func setUserRole(user : Principal, role : UserRole) : async () {
    let callerRole = getRoleInternal(caller);
    // Only Super Admin and Admin can set roles
    switch (callerRole) {
      case (#superAdmin) {
        // Super Admin can assign any role
        userRoles.add(user, role);
        AuditLib.appendAuditEntry(auditLog, caller, "setUserRole", "Assigned role to " # user.toText(), Time.now());
      };
      case (#admin) {
        // Admin cannot promote to Super Admin or assign Admin to others
        switch (role) {
          case (#superAdmin) {
            Runtime.trap("Unauthorized: Admins cannot promote to Super Admin");
          };
          case (#admin) {
            Runtime.trap("Unauthorized: Admins cannot assign the Admin role");
          };
          case _ {
            userRoles.add(user, role);
            AuditLib.appendAuditEntry(auditLog, caller, "setUserRole", "Assigned role to " # user.toText(), Time.now());
          };
        };
      };
      case _ {
        Runtime.trap("Unauthorized: Only Super Admins and Admins can assign roles");
      };
    };
  };

  public query ({ caller }) func getAllUsers() : async [UserInfo] {
    if (not isAdminOrAbove(caller)) {
      Runtime.trap("Unauthorized: Only admins can view all users");
    };
    // Collect all principals who have an entry in roles, profiles, or approvals
    let seen = Map.empty<Principal, Bool>();
    for ((p, _) in userRoles.entries()) {
      seen.add(p, true);
    };
    for ((p, _) in userProfiles.entries()) {
      seen.add(p, true);
    };
    for (info in UserApproval.listApprovals(userApprovalState).values()) {
      seen.add(info.principal, true);
    };
    seen.keys().map(func(p : Principal) : UserInfo {
      {
        principal = p;
        profile = userProfiles.get(p);
        role = getRoleInternal(p);
      };
    }).toArray();
  };

  // ── Application Management ─────────────────────────────────────────────────

  public shared ({ caller }) func submitApplication(name : Text, inGameName : Text, roleplayExperience : Text, reasonForJoining : Text) : async () {
    if (isMemberInternal(caller)) { Runtime.trap("Members cannot submit new application") };
    let application : Application = {
      id = nextId;
      createdBy = caller;
      name;
      inGameName;
      roleplayExperience;
      reasonForJoining;
      status = #pending;
    };
    applications.add(nextId, application);
    // Set role to Recruit when they apply
    userRoles.add(caller, #recruit);
    nextId += 1;
  };

  public shared ({ caller }) func approveApplication(applicationId : Nat) : async () {
    if (not isAdminOrAbove(caller)) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };

    let application = getApplicationInternal(applicationId);
    if (application.status == #approved) { Runtime.trap("Application is already approved") };
    if (isMemberInternal(application.createdBy)) { Runtime.trap("Applicant is already member") };
    let updatedApplication : Application = {
      application with
      status = #approved;
    };
    applications.add(applicationId, updatedApplication);
    UserApproval.setApproval(userApprovalState, application.createdBy, #approved);
    // Promote to Member role
    userRoles.add(application.createdBy, #member);
    AuditLib.appendAuditEntry(auditLog, caller, "approveApplication", "Application #" # applicationId.toText() # " approved", Time.now());
  };

  public shared ({ caller }) func rejectApplication(applicationId : Nat) : async () {
    if (not isAdminOrAbove(caller)) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };

    let application = getApplicationInternal(applicationId);
    if (application.status == #rejected) { Runtime.trap("Application is already rejected") };
    let updatedApplication : Application = {
      application with
      status = #rejected;
    };
    applications.add(applicationId, updatedApplication);
    AuditLib.appendAuditEntry(auditLog, caller, "rejectApplication", "Application #" # applicationId.toText() # " rejected", Time.now());
  };

  public query ({ caller }) func getPendingApplications() : async [Application] {
    if (not (isAdminOrAbove(caller) or getRoleInternal(caller) == #moderator)) {
      Runtime.trap("Unauthorized: Only admins and moderators can view applications");
    };
    applications.values().toArray().filter(filterByStatus(#pending)).sort();
  };

  public query ({ caller }) func getOwnApplicationStatus() : async ?Application {
    applications.values().toArray().find(func(app) { app.createdBy == caller });
  };

  public query func isMember(user : Principal) : async Bool {
    isMemberInternal(user);
  };
};
