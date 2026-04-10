import { c as createLucideIcon, r as reactExports, j as jsxRuntimeExports, P as Primitive, a as cn, R as React, u as useInternetIdentity, b as useGetCallerDiscordId, d as useListSuggestions, m as motion, L as LoaderCircle, e as Link, B as Button, C as CircleCheck, f as useSubmitSuggestion, g as Label, I as Input, T as Textarea, h as useDiscordAuth, D as Dialog, i as DialogContent, k as DialogHeader, l as DialogTitle, A as AnimatePresence, n as CircleX, o as Badge, p as Clock, q as ue } from "./index-Dj8N8Cgw.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]];
const ChevronLeft = createLucideIcon("chevron-left", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z", key: "1lielz" }],
  ["path", { d: "M12 7v6", key: "lw1j43" }],
  ["path", { d: "M9 10h6", key: "9gxzsh" }]
];
const MessageSquarePlus = createLucideIcon("message-square-plus", __iconNode);
var NAME = "Separator";
var DEFAULT_ORIENTATION = "horizontal";
var ORIENTATIONS = ["horizontal", "vertical"];
var Separator$1 = reactExports.forwardRef((props, forwardedRef) => {
  const { decorative, orientation: orientationProp = DEFAULT_ORIENTATION, ...domProps } = props;
  const orientation = isValidOrientation(orientationProp) ? orientationProp : DEFAULT_ORIENTATION;
  const ariaOrientation = orientation === "vertical" ? orientation : void 0;
  const semanticProps = decorative ? { role: "none" } : { "aria-orientation": ariaOrientation, role: "separator" };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    Primitive.div,
    {
      "data-orientation": orientation,
      ...semanticProps,
      ...domProps,
      ref: forwardedRef
    }
  );
});
Separator$1.displayName = NAME;
function isValidOrientation(orientation) {
  return ORIENTATIONS.includes(orientation);
}
var Root = Separator$1;
function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  ...props
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    Root,
    {
      "data-slot": "separator",
      decorative,
      orientation,
      className: cn(
        "bg-border shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px",
        className
      ),
      ...props
    }
  );
}
function Skeleton({ className, ...props }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      "data-slot": "skeleton",
      className: cn("bg-accent animate-pulse rounded-md", className),
      ...props
    }
  );
}
var DefaultContext = {
  color: void 0,
  size: void 0,
  className: void 0,
  style: void 0,
  attr: void 0
};
var IconContext = React.createContext && /* @__PURE__ */ React.createContext(DefaultContext);
var _excluded = ["attr", "size", "title"];
function _objectWithoutProperties(e, t) {
  if (null == e) return {};
  var o, r, i = _objectWithoutPropertiesLoose(e, t);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    for (r = 0; r < n.length; r++) o = n[r], -1 === t.indexOf(o) && {}.propertyIsEnumerable.call(e, o) && (i[o] = e[o]);
  }
  return i;
}
function _objectWithoutPropertiesLoose(r, e) {
  if (null == r) return {};
  var t = {};
  for (var n in r) if ({}.hasOwnProperty.call(r, n)) {
    if (-1 !== e.indexOf(n)) continue;
    t[n] = r[n];
  }
  return t;
}
function _extends() {
  return _extends = Object.assign ? Object.assign.bind() : function(n) {
    for (var e = 1; e < arguments.length; e++) {
      var t = arguments[e];
      for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]);
    }
    return n;
  }, _extends.apply(null, arguments);
}
function ownKeys(e, r) {
  var t = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var o = Object.getOwnPropertySymbols(e);
    r && (o = o.filter(function(r2) {
      return Object.getOwnPropertyDescriptor(e, r2).enumerable;
    })), t.push.apply(t, o);
  }
  return t;
}
function _objectSpread(e) {
  for (var r = 1; r < arguments.length; r++) {
    var t = null != arguments[r] ? arguments[r] : {};
    r % 2 ? ownKeys(Object(t), true).forEach(function(r2) {
      _defineProperty(e, r2, t[r2]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function(r2) {
      Object.defineProperty(e, r2, Object.getOwnPropertyDescriptor(t, r2));
    });
  }
  return e;
}
function _defineProperty(e, r, t) {
  return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: true, configurable: true, writable: true }) : e[r] = t, e;
}
function _toPropertyKey(t) {
  var i = _toPrimitive(t, "string");
  return "symbol" == typeof i ? i : i + "";
}
function _toPrimitive(t, r) {
  if ("object" != typeof t || !t) return t;
  var e = t[Symbol.toPrimitive];
  if (void 0 !== e) {
    var i = e.call(t, r);
    if ("object" != typeof i) return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return ("string" === r ? String : Number)(t);
}
function Tree2Element(tree) {
  return tree && tree.map((node, i) => /* @__PURE__ */ React.createElement(node.tag, _objectSpread({
    key: i
  }, node.attr), Tree2Element(node.child)));
}
function GenIcon(data) {
  return (props) => /* @__PURE__ */ React.createElement(IconBase, _extends({
    attr: _objectSpread({}, data.attr)
  }, props), Tree2Element(data.child));
}
function IconBase(props) {
  var elem = (conf) => {
    var {
      attr,
      size,
      title
    } = props, svgProps = _objectWithoutProperties(props, _excluded);
    var computedSize = size || conf.size || "1em";
    var className;
    if (conf.className) className = conf.className;
    if (props.className) className = (className ? className + " " : "") + props.className;
    return /* @__PURE__ */ React.createElement("svg", _extends({
      stroke: "currentColor",
      fill: "currentColor",
      strokeWidth: "0"
    }, conf.attr, attr, svgProps, {
      className,
      style: _objectSpread(_objectSpread({
        color: props.color || conf.color
      }, conf.style), props.style),
      height: computedSize,
      width: computedSize,
      xmlns: "http://www.w3.org/2000/svg"
    }), title && /* @__PURE__ */ React.createElement("title", null, title), props.children);
  };
  return IconContext !== void 0 ? /* @__PURE__ */ React.createElement(IconContext.Consumer, null, (conf) => elem(conf)) : elem(DefaultContext);
}
function SiDiscord(props) {
  return GenIcon({ "attr": { "role": "img", "viewBox": "0 0 24 24" }, "child": [{ "tag": "path", "attr": { "d": "M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" }, "child": [] }] })(props);
}
function StatusBadge({ status }) {
  if (status === "approved")
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(Badge, { className: "bg-success/20 text-success border border-success/30 gap-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-3 h-3" }),
      " Approved"
    ] });
  if (status === "rejected")
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(Badge, { className: "bg-destructive/20 text-destructive border border-destructive/30 gap-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CircleX, { className: "w-3 h-3" }),
      " Rejected"
    ] });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(Badge, { className: "bg-warning/20 text-warning border border-warning/30 gap-1", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-3 h-3" }),
    " Pending"
  ] });
}
function DiscordLinkModal({
  open,
  onClose
}) {
  const auth = useDiscordAuth();
  const handleClose = () => {
    auth.reset();
    onClose();
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open, onOpenChange: (v) => !v && handleClose(), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    DialogContent,
    {
      className: "bg-card border-border max-w-md",
      "data-ocid": "discord.link_modal",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogTitle, { className: "font-display text-xl text-foreground flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(SiDiscord, { className: "w-5 h-5 text-info" }),
          "Link Discord Account"
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(AnimatePresence, { mode: "wait", children: [
          auth.state === "entering-id" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            motion.div,
            {
              initial: { opacity: 0, x: 20 },
              animate: { opacity: 1, x: 0 },
              exit: { opacity: 0, x: -20 },
              className: "space-y-4 py-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-info/10 border border-info/20 rounded-lg p-3 text-sm text-muted-foreground", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold text-foreground mb-1", children: "Step 1 of 2" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "Enter your Discord User ID. To find it: open Discord → Settings → Advanced → enable Developer Mode, then right-click your username and copy ID." })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Label,
                    {
                      htmlFor: "discord-id",
                      className: "text-sm text-muted-foreground",
                      children: "Discord User ID"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Input,
                    {
                      id: "discord-id",
                      "data-ocid": "discord.id_input",
                      value: auth.discordId,
                      onChange: (e) => auth.setDiscordId(e.target.value),
                      placeholder: "e.g. 123456789012345678",
                      className: "bg-input border-border font-mono",
                      onKeyDown: (e) => e.key === "Enter" && auth.submitDiscordId()
                    }
                  )
                ] }),
                auth.error && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-destructive", children: auth.error }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2 pt-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Button,
                    {
                      onClick: auth.submitDiscordId,
                      disabled: !auth.discordId.trim(),
                      "data-ocid": "discord.submit_id_button",
                      className: "flex-1 bg-info text-info-foreground hover:bg-info/80",
                      children: "Send Verification Code"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Button,
                    {
                      variant: "outline",
                      onClick: handleClose,
                      className: "border-border text-muted-foreground",
                      children: "Cancel"
                    }
                  )
                ] })
              ]
            },
            "enter-id"
          ),
          auth.state === "verifying" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            motion.div,
            {
              initial: { opacity: 0, x: 20 },
              animate: { opacity: 1, x: 0 },
              exit: { opacity: 0, x: -20 },
              className: "space-y-4 py-2",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-info/10 border border-info/20 rounded-lg p-3 text-sm text-muted-foreground", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold text-foreground mb-1", children: "Step 2 of 2" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
                    "Check your Discord DMs — our bot sent you a verification code. Paste it below to complete linking. You may also need to post it in the",
                    " ",
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-gold font-semibold", children: "#verify" }),
                    " ",
                    "channel."
                  ] })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Label,
                    {
                      htmlFor: "verify-code",
                      className: "text-sm text-muted-foreground",
                      children: "Verification Code"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Input,
                    {
                      id: "verify-code",
                      "data-ocid": "discord.verify_code_input",
                      value: auth.verificationCode,
                      onChange: (e) => auth.setVerificationCode(e.target.value),
                      placeholder: "Paste your verification code",
                      className: "bg-input border-border font-mono tracking-widest",
                      onKeyDown: (e) => e.key === "Enter" && auth.submitVerification()
                    }
                  )
                ] }),
                auth.error && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-destructive", children: auth.error }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2 pt-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Button,
                    {
                      onClick: auth.submitVerification,
                      disabled: !auth.verificationCode.trim(),
                      "data-ocid": "discord.submit_verification_button",
                      className: "flex-1 bg-info text-info-foreground hover:bg-info/80",
                      children: "Verify"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Button,
                    {
                      variant: "outline",
                      onClick: auth.reset,
                      className: "border-border text-muted-foreground",
                      children: "Back"
                    }
                  )
                ] })
              ]
            },
            "verify"
          ),
          auth.state === "verified" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            motion.div,
            {
              initial: { opacity: 0, scale: 0.95 },
              animate: { opacity: 1, scale: 1 },
              className: "space-y-4 py-4 text-center",
              "data-ocid": "discord.verified_state",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-14 h-14 rounded-full bg-success/20 border border-success/30 flex items-center justify-center mx-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-7 h-7 text-success" }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display text-lg font-bold text-foreground mb-1", children: "Discord Linked!" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Your Discord account has been connected. Your server roles will sync automatically." })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Button,
                  {
                    onClick: handleClose,
                    "data-ocid": "discord.done_button",
                    className: "bg-success/20 text-success border border-success/30 hover:bg-success/30 w-full",
                    children: "Done"
                  }
                )
              ]
            },
            "verified"
          ),
          auth.state === "error" && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            motion.div,
            {
              initial: { opacity: 0 },
              animate: { opacity: 1 },
              className: "space-y-4 py-2 text-center",
              "data-ocid": "discord.error_state",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-14 h-14 rounded-full bg-destructive/20 border border-destructive/30 flex items-center justify-center mx-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CircleX, { className: "w-7 h-7 text-destructive" }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display text-lg font-bold text-foreground mb-1", children: "Something went wrong" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: auth.error })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2 justify-center", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Button,
                    {
                      onClick: auth.reset,
                      "data-ocid": "discord.retry_button",
                      className: "bg-info text-info-foreground hover:bg-info/80",
                      children: "Try Again"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Button,
                    {
                      variant: "outline",
                      onClick: handleClose,
                      className: "border-border text-muted-foreground",
                      children: "Close"
                    }
                  )
                ] })
              ]
            },
            "error"
          )
        ] })
      ]
    }
  ) });
}
function SuggestionForm() {
  const [title, setTitle] = reactExports.useState("");
  const [description, setDescription] = reactExports.useState("");
  const submitSuggestion = useSubmitSuggestion();
  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimTitle = title.trim();
    const trimDesc = description.trim();
    if (!trimTitle || !trimDesc) return;
    try {
      await submitSuggestion.mutateAsync({
        title: trimTitle,
        description: trimDesc
      });
      ue.success("Suggestion submitted! We'll review it shortly.");
      setTitle("");
      setDescription("");
    } catch (_err) {
      ue.error("Failed to submit suggestion. Please try again.");
    }
  };
  const titleLeft = 100 - title.length;
  const descLeft = 500 - description.length;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "bg-card border border-gold/30 rounded-xl p-6",
      style: { boxShadow: "0 0 30px oklch(0.70 0.115 75 / 0.08)" },
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 mb-5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(MessageSquarePlus, { className: "w-5 h-5 text-gold" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display text-lg font-bold text-foreground", children: "New Suggestion" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "title", className: "text-sm text-muted-foreground", children: "Title" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "span",
                {
                  className: `text-xs ${titleLeft < 10 ? "text-destructive" : "text-muted-foreground"}`,
                  children: [
                    titleLeft,
                    " left"
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                id: "title",
                "data-ocid": "suggestion.title_input",
                value: title,
                onChange: (e) => setTitle(e.target.value.slice(0, 100)),
                required: true,
                placeholder: "Brief suggestion title...",
                className: "bg-input border-border"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Label,
                {
                  htmlFor: "description",
                  className: "text-sm text-muted-foreground",
                  children: "Description"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "span",
                {
                  className: `text-xs ${descLeft < 20 ? "text-destructive" : "text-muted-foreground"}`,
                  children: [
                    descLeft,
                    " left"
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Textarea,
              {
                id: "description",
                "data-ocid": "suggestion.description_input",
                value: description,
                onChange: (e) => setDescription(e.target.value.slice(0, 500)),
                required: true,
                rows: 4,
                placeholder: "Describe your suggestion in detail...",
                className: "bg-input border-border resize-none"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Button,
            {
              type: "submit",
              disabled: submitSuggestion.isPending || !title.trim() || !description.trim(),
              "data-ocid": "suggestion.submit_button",
              className: "w-full bg-primary text-primary-foreground hover:bg-primary/80 font-semibold",
              children: submitSuggestion.isPending ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-4 h-4 mr-2 animate-spin" }),
                " Submitting..."
              ] }) : "Submit Suggestion"
            }
          )
        ] })
      ]
    }
  );
}
function SuggestionCard({
  suggestion,
  index
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    motion.div,
    {
      initial: { opacity: 0, y: 20 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.4, delay: index * 0.06 },
      "data-ocid": `suggestion.item.${index + 1}`,
      className: "bg-card border border-border rounded-xl p-5 hover:border-gold/30 transition-colors group",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3 mb-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "font-display font-semibold text-foreground group-hover:text-gold transition-colors leading-tight line-clamp-2", children: suggestion.title }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(StatusBadge, { status: suggestion.status })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground leading-relaxed line-clamp-3", children: suggestion.description })
      ]
    }
  );
}
function SuggestionsSkeleton() {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: ["sk1", "sk2", "sk3", "sk4"].map((key) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border border-border rounded-xl p-5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3 mb-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-5 w-2/3 bg-muted" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-5 w-20 bg-muted rounded-full" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-4 w-full bg-muted mb-1.5" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-4 w-4/5 bg-muted" })
  ] }, key)) });
}
function SuggestionsPage() {
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const [discordModalOpen, setDiscordModalOpen] = reactExports.useState(false);
  const [filter, setFilter] = reactExports.useState("all");
  const loginInitiated = reactExports.useRef(false);
  const { data: discordId, isLoading: discordLoading } = useGetCallerDiscordId();
  const { data: rawSuggestions, isLoading: suggestionsLoading } = useListSuggestions();
  reactExports.useEffect(() => {
    if (!identity && !isLoggingIn && !loginInitiated.current) {
      loginInitiated.current = true;
      login();
    }
  }, [identity, isLoggingIn, login]);
  if (!identity) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "min-h-screen bg-background flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
      motion.div,
      {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        className: "text-center space-y-4",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "w-8 h-8 animate-spin text-gold mx-auto" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground", children: isLoggingIn ? "Connecting to Internet Identity..." : "Please log in to access suggestions." })
        ]
      }
    ) });
  }
  const suggestions = Array.isArray(rawSuggestions) ? rawSuggestions : [];
  const filtered = filter === "all" ? suggestions : suggestions.filter((s) => s.status === filter);
  const counts = {
    all: suggestions.length,
    pending: suggestions.filter((s) => s.status === "pending").length,
    approved: suggestions.filter((s) => s.status === "approved").length,
    rejected: suggestions.filter((s) => s.status === "rejected").length
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-background text-foreground", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "header",
      {
        className: "sticky top-0 z-40 border-b border-border",
        style: {
          background: "oklch(0.14 0.018 160 / 0.92)",
          backdropFilter: "blur(12px)"
        },
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              Link,
              {
                to: "/",
                className: "flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors shrink-0",
                "data-ocid": "nav.back_button",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "w-4 h-4" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm hidden sm:block", children: "Home" })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Separator,
              {
                orientation: "vertical",
                className: "h-5 bg-border shrink-0"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-7 h-7 rounded-full bg-moss flex items-center justify-center text-sm border border-gold/30 shrink-0", children: "🐻" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-bold text-foreground font-display truncate block", children: "Suggestions" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-gold font-display tracking-widest uppercase hidden sm:block", children: "Bear OWR" })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-2 shrink-0", children: discordLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-8 w-32 bg-muted rounded-lg" }) : discordId ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: "flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-info/10 border border-info/20 text-xs text-info",
              "data-ocid": "discord.linked_badge",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(SiDiscord, { className: "w-3.5 h-3.5 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono truncate max-w-[100px]", children: String(discordId) })
              ]
            }
          ) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
            Button,
            {
              size: "sm",
              onClick: () => setDiscordModalOpen(true),
              "data-ocid": "discord.sign_in_button",
              className: "bg-info/15 text-info border border-info/30 hover:bg-info/25 transition-colors gap-1.5 text-xs",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(SiDiscord, { className: "w-3.5 h-3.5" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden sm:inline", children: "Sign in with Discord" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sm:hidden", children: "Discord" })
              ]
            }
          ) })
        ] })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "max-w-7xl mx-auto px-4 sm:px-6 py-8", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        motion.div,
        {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.5 },
          className: "mb-8",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-gold text-xs font-semibold tracking-widest uppercase mb-2", children: "Community" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-3xl sm:text-4xl font-bold text-foreground mb-2", children: "Suggestions" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground", children: "Have ideas to improve Bear Open World Roleplay? Submit them here and let the community know." })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid lg:grid-cols-[1fr_360px] gap-8 items-start", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: "flex items-center gap-1.5 flex-wrap",
              "data-ocid": "suggestions.filter_tabs",
              children: [
                { key: "all", label: "All" },
                { key: "pending", label: "Pending" },
                { key: "approved", label: "Approved" },
                { key: "rejected", label: "Rejected" }
              ].map(({ key, label }) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setFilter(key),
                  "data-ocid": `suggestions.filter.${key}`,
                  className: `px-3 py-1.5 text-sm rounded-lg border transition-colors ${filter === key ? "bg-primary/20 text-primary border-primary/40 font-semibold" : "bg-card text-muted-foreground border-border hover:border-gold/30 hover:text-foreground"}`,
                  children: [
                    label,
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ml-1.5 text-xs opacity-60", children: counts[key] })
                  ]
                },
                key
              ))
            }
          ),
          suggestionsLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx(SuggestionsSkeleton, {}) : filtered.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
            motion.div,
            {
              initial: { opacity: 0 },
              animate: { opacity: 1 },
              className: "bg-card border border-dashed border-border rounded-xl p-12 text-center",
              "data-ocid": "suggestions.empty_state",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(MessageSquarePlus, { className: "w-10 h-10 text-muted-foreground mx-auto mb-4 opacity-40" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display text-lg font-semibold text-muted-foreground mb-2", children: filter === "all" ? "No suggestions yet" : `No ${filter} suggestions` }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: filter === "all" ? "Be the first to submit a suggestion using the form." : "Try switching to a different filter." })
              ]
            }
          ) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: filtered.map((s, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(SuggestionCard, { suggestion: s, index: i }, String(s.id))) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5 lg:sticky lg:top-24", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(SuggestionForm, {}),
          !discordLoading && !discordId && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            motion.div,
            {
              initial: { opacity: 0, y: 10 },
              animate: { opacity: 1, y: 0 },
              transition: { delay: 0.2 },
              className: "bg-card border border-info/20 rounded-xl p-5",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 mb-3", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(SiDiscord, { className: "w-4 h-4 text-info" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "font-display text-sm font-bold text-foreground", children: "Link Your Discord" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mb-4 leading-relaxed", children: "Connect your Discord account to sync your server roles and get notified when your suggestions are reviewed." }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  Button,
                  {
                    size: "sm",
                    onClick: () => setDiscordModalOpen(true),
                    "data-ocid": "discord.sidebar_link_button",
                    className: "w-full bg-info/15 text-info border border-info/30 hover:bg-info/25 transition-colors gap-1.5",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(SiDiscord, { className: "w-3.5 h-3.5" }),
                      "Sign in with Discord"
                    ]
                  }
                )
              ]
            }
          ),
          !discordLoading && discordId && /* @__PURE__ */ jsxRuntimeExports.jsxs(
            motion.div,
            {
              initial: { opacity: 0, y: 10 },
              animate: { opacity: 1, y: 0 },
              className: "bg-info/8 border border-info/20 rounded-xl p-5",
              "data-ocid": "discord.linked_info",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 mb-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-4 h-4 text-success" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "font-display text-sm font-bold text-success", children: "Discord Connected" })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mb-1", children: "Your Discord account is linked." }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs font-mono text-info truncate", children: [
                  "ID: ",
                  String(discordId)
                ] })
              ]
            }
          ),
          !suggestionsLoading && suggestions.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border border-border rounded-xl p-5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "font-display text-sm font-bold text-muted-foreground uppercase tracking-wide mb-3", children: "Overview" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 gap-3", children: [
              {
                label: "Pending",
                value: counts.pending,
                color: "text-warning"
              },
              {
                label: "Approved",
                value: counts.approved,
                color: "text-success"
              },
              {
                label: "Rejected",
                value: counts.rejected,
                color: "text-destructive"
              }
            ].map(({ label, value, color }) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "text-center bg-muted/30 rounded-lg py-3",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "div",
                    {
                      className: `font-display text-2xl font-bold ${color}`,
                      children: value
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-muted-foreground mt-0.5", children: label })
                ]
              },
              label
            )) })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "footer",
      {
        className: "border-t border-border py-8 px-4 sm:px-6 mt-16",
        style: { background: "oklch(0.14 0.01 100)" },
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-3xl", children: "🐻" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground text-center", children: [
            "© ",
            (/* @__PURE__ */ new Date()).getFullYear(),
            " Bear Open World Roleplay — Built with ❤️ using",
            " ",
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "a",
              {
                href: `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`,
                target: "_blank",
                rel: "noreferrer",
                className: "text-gold hover:underline",
                children: "caffeine.ai"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-4 text-xs text-muted-foreground", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/", className: "hover:text-foreground transition-colors", children: "Home" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Link,
              {
                to: "/admin",
                className: "hover:text-foreground transition-colors",
                children: "Admin"
              }
            )
          ] })
        ] })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      DiscordLinkModal,
      {
        open: discordModalOpen,
        onClose: () => setDiscordModalOpen(false)
      }
    )
  ] });
}
export {
  SuggestionsPage as default
};
