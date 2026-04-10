import Map "mo:core/Map";
import CommonTypes "../types/common";

module {
  public type Result<T, E> = CommonTypes.Result<T, E>;

  let PASSWORD_KEY = "adminPassword";

  public func setAdminPassword(
    passwordStore : Map.Map<Text, Text>,
    newPassword : Text,
  ) : Result<(), Text> {
    if (newPassword.size() < 8) {
      return #err("Password must be at least 8 characters");
    };
    // Store plaintext — no SHA256 available without external lib
    passwordStore.add(PASSWORD_KEY, newPassword);
    #ok(());
  };

  public func verifyAdminPassword(
    passwordStore : Map.Map<Text, Text>,
    password : Text,
  ) : Bool {
    switch (passwordStore.get(PASSWORD_KEY)) {
      case (null) { false };
      case (?stored) { stored == password };
    };
  };

  public func adminPasswordSet(
    passwordStore : Map.Map<Text, Text>,
  ) : Bool {
    switch (passwordStore.get(PASSWORD_KEY)) {
      case (null) { false };
      case (?_) { true };
    };
  };
};
