import List "mo:core/List";
import Principal "mo:core/Principal";
import AuditTypes "../types/audit";

module {
  public type AccessViolation = AuditTypes.AccessViolation;
  public type AuditEntry = AuditTypes.AuditEntry;

  public func logAccessViolation(
    violations : List.List<AccessViolation>,
    caller : Principal,
    pagePath : Text,
    ipHint : Text,
    timestamp : Int,
  ) : () {
    let entry : AccessViolation = {
      timestamp = timestamp;
      principal = caller;
      pagePath = pagePath;
      ipHint = ipHint;
    };
    violations.add(entry);
  };

  public func getAccessViolations(
    violations : List.List<AccessViolation>,
  ) : [AccessViolation] {
    violations.toArray();
  };

  public func appendAuditEntry(
    auditLog : List.List<AuditEntry>,
    caller : Principal,
    action : Text,
    details : Text,
    timestamp : Int,
  ) : () {
    let entry : AuditEntry = {
      timestamp = timestamp;
      principal = caller;
      action = action;
      details = details;
    };
    auditLog.add(entry);
  };

  public func getAuditLog(
    auditLog : List.List<AuditEntry>,
  ) : [AuditEntry] {
    auditLog.toArray();
  };
};
