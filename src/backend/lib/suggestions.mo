import Map "mo:core/Map";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import CommonTypes "../types/common";
import SuggestionTypes "../types/suggestions";

module {
  public type Suggestion = SuggestionTypes.Suggestion;
  public type SuggestionStatus = CommonTypes.SuggestionStatus;
  public type Result<T, E> = CommonTypes.Result<T, E>;

  public func submitSuggestion(
    suggestions : Map.Map<Nat, Suggestion>,
    nextId : Nat,
    caller : Principal,
    title : Text,
    description : Text,
    timestamp : Int,
  ) : Nat {
    let suggestion : Suggestion = {
      id = nextId;
      title = title;
      description = description;
      submitter = caller;
      timestamp = timestamp;
      status = #pending;
      adminNote = "";
    };
    suggestions.add(nextId, suggestion);
    nextId;
  };

  public func listSuggestions(
    suggestions : Map.Map<Nat, Suggestion>,
  ) : [Suggestion] {
    suggestions.values().toArray();
  };

  public func approveSuggestion(
    suggestions : Map.Map<Nat, Suggestion>,
    id : Nat,
    note : Text,
  ) : Result<(), Text> {
    switch (suggestions.get(id)) {
      case (null) { #err("Suggestion not found") };
      case (?s) {
        if (s.status == #approved) { return #err("Already approved") };
        suggestions.add(id, { s with status = #approved; adminNote = note });
        #ok(());
      };
    };
  };

  public func rejectSuggestion(
    suggestions : Map.Map<Nat, Suggestion>,
    id : Nat,
    note : Text,
  ) : Result<(), Text> {
    switch (suggestions.get(id)) {
      case (null) { #err("Suggestion not found") };
      case (?s) {
        if (s.status == #rejected) { return #err("Already rejected") };
        suggestions.add(id, { s with status = #rejected; adminNote = note });
        #ok(());
      };
    };
  };
};
