import Map "mo:core/Map";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import CommonTypes "../types/common";
import SuggestionTypes "../types/suggestions";
import SuggestionsLib "../lib/suggestions";

mixin (
  suggestions : Map.Map<Nat, SuggestionTypes.Suggestion>,
  nextSuggestionId : [var Nat],
  userRoles : Map.Map<Principal, CommonTypes.UserRole>,
) {

  func getSuggestionRole(user : Principal) : CommonTypes.UserRole {
    switch (userRoles.get(user)) {
      case (?r) { r };
      case (null) { #recruit };
    };
  };

  func isSuggestionAdmin(user : Principal) : Bool {
    switch (getSuggestionRole(user)) {
      case (#superAdmin) { true };
      case (#admin) { true };
      case (_) { false };
    };
  };

  func isLoggedIn(user : Principal) : Bool {
    not user.isAnonymous();
  };

  public shared ({ caller }) func submitSuggestion(title : Text, description : Text) : async CommonTypes.Result<Nat, Text> {
    if (not isLoggedIn(caller)) {
      return #err("Must be logged in to submit a suggestion");
    };
    if (title.size() == 0) { return #err("Title cannot be empty") };
    if (description.size() == 0) { return #err("Description cannot be empty") };
    let id = nextSuggestionId[0];
    let returned = SuggestionsLib.submitSuggestion(suggestions, id, caller, title, description, Time.now());
    nextSuggestionId[0] += 1;
    #ok(returned);
  };

  public query func listSuggestions() : async [SuggestionTypes.Suggestion] {
    SuggestionsLib.listSuggestions(suggestions);
  };

  public shared ({ caller }) func approveSuggestion(id : Nat, note : Text) : async CommonTypes.Result<(), Text> {
    if (not isSuggestionAdmin(caller)) {
      return #err("Unauthorized: Only admins can approve suggestions");
    };
    SuggestionsLib.approveSuggestion(suggestions, id, note);
  };

  public shared ({ caller }) func rejectSuggestion(id : Nat, note : Text) : async CommonTypes.Result<(), Text> {
    if (not isSuggestionAdmin(caller)) {
      return #err("Unauthorized: Only admins can reject suggestions");
    };
    SuggestionsLib.rejectSuggestion(suggestions, id, note);
  };
};
