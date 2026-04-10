import CommonTypes "common";

module {
  public type Suggestion = {
    id : Nat;
    title : Text;
    description : Text;
    submitter : CommonTypes.UserId;
    timestamp : CommonTypes.Timestamp;
    status : CommonTypes.SuggestionStatus;
    adminNote : Text;
  };
};
