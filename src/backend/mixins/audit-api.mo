import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import CommonTypes "../types/common";
import AuditTypes "../types/audit";
import AuditLib "../lib/audit";

mixin (
  accessViolations : List.List<AuditTypes.AccessViolation>,
  auditLog : List.List<AuditTypes.AuditEntry>,
  userRoles : Map.Map<Principal, CommonTypes.UserRole>,
) {

  func getAuditRole(user : Principal) : CommonTypes.UserRole {
    switch (userRoles.get(user)) {
      case (?r) { r };
      case (null) { #recruit };
    };
  };

  func isAuditSuperAdmin(user : Principal) : Bool {
    getAuditRole(user) == #superAdmin;
  };

  // Any caller can log their own access violation attempt
  public shared ({ caller }) func logAccessViolation(pagePath : Text) : async () {
    AuditLib.logAccessViolation(accessViolations, caller, pagePath, "", Time.now());
  };

  public query ({ caller }) func getAccessViolations() : async [AuditTypes.AccessViolation] {
    if (not isAuditSuperAdmin(caller)) {
      Runtime.trap("Unauthorized: Only Super Admins can view access violations");
    };
    AuditLib.getAccessViolations(accessViolations);
  };

  public query ({ caller }) func getAuditLog() : async [AuditTypes.AuditEntry] {
    if (not isAuditSuperAdmin(caller)) {
      Runtime.trap("Unauthorized: Only Super Admins can view the audit log");
    };
    AuditLib.getAuditLog(auditLog);
  };
};
