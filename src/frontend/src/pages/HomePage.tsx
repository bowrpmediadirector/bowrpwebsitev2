import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, Clock, Loader2, Menu, X, XCircle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useOwnApplicationStatus,
  useSubmitApplication,
} from "../hooks/useQueries";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About ER:LC", href: "#about" },
  { label: "Rules & Ranks", href: "#lore" },
  { label: "Community", href: "#community" },
  { label: "Apply Now", href: "#apply" },
  { label: "Gallery", href: "#gallery" },
];

const FEATURE_CARDS = [
  {
    icon: "🚔",
    title: "Police Patrol",
    desc: "Join the Liberty County PD and enforce the law. From traffic stops to high-speed pursuits, protect and serve the city.",
  },
  {
    icon: "🚒",
    title: "Fire & EMS Response",
    desc: "Rush to emergencies as a firefighter or paramedic. Battle blazes, treat patients, and coordinate with dispatch in real time.",
  },
  {
    icon: "🚗",
    title: "Civilian Roleplay",
    desc: "Live life as a Liberty County civilian — drive, shop, cause trouble, or just vibe in one of Roblox's most immersive RP servers.",
  },
];

const BENEFITS = [
  "Realistic emergency response roleplay on ER:LC",
  "Multiple departments: Police, Fire, EMS, Civilian",
  "Active staff and structured rank system",
  "Regular patrols, callouts, and server-wide events",
];

function StatusBadge({ status }: { status: string }) {
  if (status === "approved")
    return (
      <Badge className="bg-moss text-foreground gap-1">
        <CheckCircle2 className="w-3 h-3" /> Approved
      </Badge>
    );
  if (status === "rejected")
    return (
      <Badge variant="destructive" className="gap-1">
        <XCircle className="w-3 h-3" /> Rejected
      </Badge>
    );
  return (
    <Badge className="bg-muted text-muted-foreground gap-1">
      <Clock className="w-3 h-3" /> Pending Review
    </Badge>
  );
}

export default function HomePage() {
  const { login, identity, isLoggingIn, isLoginError, loginError } =
    useInternetIdentity();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const applyRef = useRef<HTMLDivElement>(null);

  // Surface login errors as toasts
  const prevLoginError = useRef<Error | undefined>(undefined);
  if (isLoginError && loginError && loginError !== prevLoginError.current) {
    prevLoginError.current = loginError;
    toast.error(`Login failed: ${loginError.message}`);
  }

  const { data: appStatus, isLoading: statusLoading } =
    useOwnApplicationStatus();
  const submitApplication = useSubmitApplication();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    inGameName: "",
    experience: "",
    reason: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identity) {
      toast.error("Please login first to submit an application.");
      return;
    }
    try {
      await submitApplication.mutateAsync({
        name: `${form.firstName} ${form.lastName}`.trim(),
        inGameName: form.inGameName,
        experience: form.experience,
        reason: form.reason,
      });
      toast.success("Application submitted! We'll review it shortly.");
      setForm({
        firstName: "",
        lastName: "",
        inGameName: "",
        experience: "",
        reason: "",
      });
    } catch (_err) {
      toast.error("Failed to submit application. Please try again.");
    }
  };

  const scrollToApply = () => {
    applyRef.current?.scrollIntoView({ behavior: "smooth" });
    setMobileOpen(false);
  };

  const handleStatusCheck = () => {
    if (!identity) {
      login();
    } else {
      setStatusOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* NAV */}
      <header
        className="fixed top-0 left-0 right-0 z-50 border-b border-border"
        style={{
          background: "oklch(0.14 0.018 160 / 0.88)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-moss flex items-center justify-center text-xl border border-gold/30">
              🐻
            </div>
            <div className="leading-tight">
              <div className="text-sm font-bold text-foreground font-display tracking-wide">
                Bear Open
              </div>
              <div className="text-xs text-gold font-display tracking-widest uppercase">
                World Roleplay
              </div>
            </div>
          </div>

          <nav
            className="hidden lg:flex items-center gap-1"
            data-ocid="nav.panel"
          >
            {NAV_LINKS.map((l) => (
              <a
                key={l.label}
                href={l.href}
                data-ocid="nav.link"
                className="px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted"
              >
                {l.label}
              </a>
            ))}
            <Link
              to="/admin"
              data-ocid="nav.link"
              className="ml-2 px-3 py-1.5 text-sm font-semibold text-gold border border-gold/40 rounded-md hover:bg-gold/10 transition-colors"
            >
              Admin Panel
            </Link>
          </nav>

          <button
            type="button"
            className="lg:hidden p-2 text-muted-foreground hover:text-foreground"
            onClick={() => setMobileOpen((v) => !v)}
            data-ocid="nav.toggle"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden overflow-hidden border-t border-border bg-card"
            >
              <div className="px-4 py-4 flex flex-col gap-1">
                {NAV_LINKS.map((l) => (
                  <a
                    key={l.label}
                    href={l.href}
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted"
                  >
                    {l.label}
                  </a>
                ))}
                <Link
                  to="/admin"
                  className="mt-2 px-3 py-2 text-sm font-semibold text-gold border border-gold/40 rounded-md hover:bg-gold/10 transition-colors"
                >
                  Admin Panel
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* HERO */}
      <section
        id="home"
        className="relative min-h-screen flex items-center pt-16 overflow-hidden"
      >
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage:
              "url('/assets/generated/er-lc-background.dim_1920x1080.jpg')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            >
              <p className="text-gold text-sm font-semibold tracking-widest uppercase mb-4">
                Bear Open World Roleplay — ER:LC
              </p>
              <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-foreground leading-tight mb-6">
                Respond. Protect.
                <span className="block text-gold">Serve Liberty County.</span>
              </h1>
              <p className="text-muted-foreground text-lg mb-8 max-w-xl leading-relaxed">
                Bear OWR is an Emergency Response: Liberty County Roblox
                roleplay group. Join as police, fire, EMS or civilian and help
                build one of Roblox's best RP communities.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button
                  size="lg"
                  onClick={scrollToApply}
                  data-ocid="hero.primary_button"
                  className="bg-moss hover:bg-moss/80 text-foreground font-semibold px-8 border border-moss/50"
                >
                  Apply to Join
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  data-ocid="hero.secondary_button"
                  className="border-border text-foreground hover:bg-muted px-8"
                  asChild
                >
                  <a href="#lore">View Rules</a>
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ABOUT ER:LC */}
      <section id="about" className="py-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-14"
          >
            <p className="text-gold text-xs font-semibold tracking-widest uppercase mb-3">
              Discover
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-foreground">
              The Realm Awaits
            </h2>
            <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
              Three departments shape life in Liberty County — police, fire &
              EMS, and civilian.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-3 gap-6">
            {FEATURE_CARDS.map((card, i) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                data-ocid={`realm.item.${i + 1}`}
                className="bg-card border border-border rounded-xl p-8 hover:border-gold/40 transition-colors group"
              >
                <div className="text-4xl mb-5">{card.icon}</div>
                <h3 className="font-display text-xl font-bold text-foreground mb-3 group-hover:text-gold transition-colors">
                  {card.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {card.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* RULES & RANKS */}
      <section id="lore" className="py-20 px-4 sm:px-6 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <p className="text-gold text-xs font-semibold tracking-widest uppercase mb-3">
                ER:LC
              </p>
              <h2 className="font-display text-4xl font-bold text-foreground mb-5">
                Liberty County Roleplay Rules
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Bear Open World Roleplay operates in Emergency Response: Liberty
                County on Roblox. We are a serious, immersive roleplay group
                with active departments for police, fire, and EMS. Our server
                runs structured patrols, callouts, and community events
                regularly.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Whether you're a seasoned ER:LC veteran or brand new to the
                game, we welcome players of all experience levels who are
                serious about quality roleplay.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-card border border-border rounded-xl p-8"
            >
              <h3 className="font-display text-xl font-bold text-gold mb-5">
                Server Rules
              </h3>
              <ul className="space-y-3 text-sm text-muted-foreground">
                {[
                  "Respect all members and staff at all times",
                  "Stay in character during active RP sessions",
                  "No RDM, VDM, or trolling of any kind",
                  "Follow department-specific protocols",
                  "Report rule violations to staff, not in public chat",
                  "Have fun and represent Bear OWR with pride",
                ].map((rule) => (
                  <li key={rule} className="flex items-start gap-2">
                    <span className="text-gold mt-0.5">▸</span>
                    {rule}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* JOIN BEAR OWR */}
      <section
        id="apply"
        className="py-24 px-4 sm:px-6 border-t border-border"
        ref={applyRef}
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <p className="text-gold text-xs font-semibold tracking-widest uppercase mb-3">
                Join Bear OWR
              </p>
              <h2 className="font-display text-4xl font-bold text-foreground mb-6">
                Join Bear Open World Roleplay
              </h2>
              <ul className="space-y-4 mb-8">
                {BENEFITS.map((b) => (
                  <li key={b} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-gold mt-0.5 shrink-0" />
                    <span className="text-muted-foreground">{b}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-3">
                <Button
                  onClick={scrollToApply}
                  data-ocid="join.primary_button"
                  className="bg-moss hover:bg-moss/80 text-foreground border border-moss/50"
                >
                  New Member Registration
                </Button>
                <Button
                  variant="outline"
                  data-ocid="join.secondary_button"
                  onClick={handleStatusCheck}
                  className="border-border text-foreground hover:bg-muted"
                >
                  Check Application Status
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div
                className="bg-card border border-gold/30 rounded-xl p-8"
                style={{ boxShadow: "0 0 30px oklch(0.70 0.115 75 / 0.12)" }}
              >
                <h3 className="font-display text-2xl font-bold text-foreground mb-6">
                  Application Form
                </h3>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="firstName"
                        className="text-sm text-muted-foreground"
                      >
                        First Name
                      </Label>
                      <Input
                        id="firstName"
                        data-ocid="apply.input"
                        value={form.firstName}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, firstName: e.target.value }))
                        }
                        required
                        placeholder="Your first name"
                        className="bg-input border-border"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="lastName"
                        className="text-sm text-muted-foreground"
                      >
                        Last Name
                      </Label>
                      <Input
                        id="lastName"
                        data-ocid="apply.input"
                        value={form.lastName}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, lastName: e.target.value }))
                        }
                        required
                        placeholder="Your last name"
                        className="bg-input border-border"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="inGameName"
                      className="text-sm text-muted-foreground"
                    >
                      Roblox Username
                    </Label>
                    <Input
                      id="inGameName"
                      data-ocid="apply.input"
                      value={form.inGameName}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, inGameName: e.target.value }))
                      }
                      required
                      placeholder="Your Roblox username"
                      className="bg-input border-border"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="experience"
                      className="text-sm text-muted-foreground"
                    >
                      ER:LC Experience
                    </Label>
                    <Textarea
                      id="experience"
                      data-ocid="apply.textarea"
                      value={form.experience}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, experience: e.target.value }))
                      }
                      required
                      rows={3}
                      placeholder="Describe your ER:LC roleplay background..."
                      className="bg-input border-border resize-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="reason"
                      className="text-sm text-muted-foreground"
                    >
                      Reason for Joining
                    </Label>
                    <Textarea
                      id="reason"
                      data-ocid="apply.textarea"
                      value={form.reason}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, reason: e.target.value }))
                      }
                      required
                      rows={3}
                      placeholder="Why do you want to join Bear OWR?"
                      className="bg-input border-border resize-none"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={submitApplication.isPending}
                    data-ocid="apply.submit_button"
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/80 font-semibold"
                  >
                    {submitApplication.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />{" "}
                        Submitting...
                      </>
                    ) : (
                      "Submit Application"
                    )}
                  </Button>
                  {!identity && (
                    <p className="text-xs text-muted-foreground text-center">
                      You need to{" "}
                      <button
                        type="button"
                        onClick={login}
                        className="text-gold hover:underline"
                      >
                        login
                      </button>{" "}
                      to submit an application.
                    </p>
                  )}
                </form>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section
        id="gallery"
        className="py-20 px-4 sm:px-6 border-t border-border"
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-gold text-xs font-semibold tracking-widest uppercase mb-3">
              Gallery
            </p>
            <h2 className="font-display text-4xl font-bold text-foreground">
              Realm Visions
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              {
                bg: "from-moss/40 to-background",
                label: "Liberty County PD Patrol",
              },
              {
                bg: "from-gold/20 to-background",
                label: "Fire Station Callout",
              },
              {
                bg: "from-moss/30 to-background/80",
                label: "EMS Scene Response",
              },
              { bg: "from-gold/15 to-moss/30", label: "Highway Chase Pursuit" },
              {
                bg: "from-background to-moss/40",
                label: "Civilian Downtown Scene",
              },
              {
                bg: "from-gold/20 to-moss/20",
                label: "Dispatch Command Center",
              },
            ].map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                data-ocid={`gallery.item.${i + 1}`}
                className={`aspect-video rounded-xl bg-gradient-to-br ${item.bg} border border-border flex items-end p-4 overflow-hidden hover:border-gold/40 transition-colors`}
              >
                <span className="text-sm font-semibold text-foreground/80">
                  {item.label}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* COMMUNITY / ADMIN ACCESS */}
      <section
        id="community"
        className="py-24 px-4 sm:px-6 border-t border-border text-center"
      >
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="text-5xl mb-5">🛡️</div>
            <h2 className="font-display text-4xl font-bold text-foreground mb-4">
              Admin Access
            </h2>
            <p className="text-muted-foreground mb-8">
              Staff members and department heads can access the Admin Panel to
              manage applications and member approvals.
            </p>
            <Link to="/admin" data-ocid="admin.open_modal_button">
              <Button
                size="lg"
                className="bg-primary text-primary-foreground hover:bg-primary/80 font-semibold px-10"
                data-ocid="admin.primary_button"
              >
                Admin Login
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        className="border-t border-border py-10 px-4 sm:px-6"
        style={{ background: "oklch(0.14 0.01 100)" }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
              <a
                href="#home"
                className="hover:text-foreground transition-colors"
              >
                Home
              </a>
              <a
                href="#about"
                className="hover:text-foreground transition-colors"
              >
                About ER:LC
              </a>
              <a
                href="#lore"
                className="hover:text-foreground transition-colors"
              >
                Rules & Ranks
              </a>
              <a
                href="#apply"
                className="hover:text-foreground transition-colors"
              >
                Apply
              </a>
            </div>
            <div className="text-3xl">🐻</div>
            <div className="text-xs text-muted-foreground text-center sm:text-right">
              <p className="mb-1">
                © {new Date().getFullYear()} Bear Open World Roleplay
              </p>
              <p>
                Built with ❤️ using{" "}
                <a
                  href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-gold hover:underline"
                >
                  caffeine.ai
                </a>
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* APPLICATION STATUS MODAL */}
      <Dialog open={statusOpen} onOpenChange={setStatusOpen}>
        <DialogContent
          className="bg-card border-border max-w-md"
          data-ocid="status.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display text-xl text-foreground">
              Your Application Status
            </DialogTitle>
          </DialogHeader>
          {statusLoading ? (
            <div
              className="flex items-center gap-3 py-4"
              data-ocid="status.loading_state"
            >
              <Loader2 className="w-5 h-5 animate-spin text-gold" />
              <span className="text-muted-foreground">Loading...</span>
            </div>
          ) : appStatus ? (
            <div className="space-y-4 py-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Status</span>
                <StatusBadge status={appStatus.status as string} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Name</span>
                <span className="text-sm text-foreground">
                  {appStatus.name}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Roblox Username
                </span>
                <span className="text-sm text-foreground">
                  {appStatus.inGameName}
                </span>
              </div>
            </div>
          ) : (
            <div className="py-4 text-center" data-ocid="status.empty_state">
              <p className="text-muted-foreground">
                No application found. Submit one below!
              </p>
              <Button
                size="sm"
                className="mt-4 bg-moss text-foreground"
                onClick={() => {
                  setStatusOpen(false);
                  scrollToApply();
                }}
              >
                Apply Now
              </Button>
            </div>
          )}
          <Button
            variant="outline"
            size="sm"
            className="mt-2 border-border text-muted-foreground"
            onClick={() => setStatusOpen(false)}
            data-ocid="status.close_button"
          >
            Close
          </Button>
        </DialogContent>
      </Dialog>

      {/* Login loading overlay */}
      <AnimatePresence>
        {isLoggingIn && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-background/80 backdrop-blur-sm flex items-center justify-center"
            data-ocid="login.loading_state"
          >
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-8 h-8 animate-spin text-gold" />
              <p className="text-muted-foreground">
                Connecting to Internet Identity...
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
