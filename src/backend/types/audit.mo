import CommonTypes "common";

module {
  public type AccessViolation = {
    timestamp : CommonTypes.Timestamp;
    principal : CommonTypes.UserId;
    pagePath : Text;
    ipHint : Text;
  };

  public type AuditEntry = {
    timestamp : CommonTypes.Timestamp;
    principal : CommonTypes.UserId;
    action : Text;
    details : Text;
  };
};
