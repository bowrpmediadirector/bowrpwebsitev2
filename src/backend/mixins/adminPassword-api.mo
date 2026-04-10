import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import CommonTypes "../types/common";
import AdminPasswordLib "../lib/adminPassword";

mixin (
  passwordStore : Map.Map<Text, Text>,
  userRoles : Map.Map<Principal, CommonTypes.UserRole>,
) {

  func getPasswordRole(user : Principal) : CommonTypes.UserRole {
    switch (userRoles.get(user)) {
      case (?r) { r };
      case (null) { #recruit };
    };
  };

  func isSuperAdmin(user : Principal) : Bool {
    getPasswordRole(user) == #superAdmin;
  };

  public shared ({ caller }) func setAdminPassword(newPassword : Text) : async CommonTypes.Result<(), Text> {
    if (not isSuperAdmin(caller)) {
      return #err("Unauthorized: Only Super Admins can change the admin password");
    };
    AdminPasswordLib.setAdminPassword(passwordStore, newPassword);
  };

  public query func verifyAdminPassword(password : Text) : async Bool {
    AdminPasswordLib.verifyAdminPassword(passwordStore, password);
  };

  public query func adminPasswordSet() : async Bool {
    AdminPasswordLib.adminPasswordSet(passwordStore);
  };
};
