"use client";

import { useState, useEffect, useCallback } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Lock,
  Bell,
  Sun,
  Moon,
  Save,
  X,
  Pencil,
  Loader2,
  CheckCircle,
  AlertCircle,
  ShieldCheck,
  Calendar,
} from "lucide-react";
import toast from "react-hot-toast";
import profileService from "@/services/profileService";
import { getErrorMessage } from "@/services/api";
import { useAuth } from "@/components/providers/AuthProvider";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function SectionCard({ title, icon: Icon, children }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-6 shadow-soft space-y-5">
      <div className="flex items-center gap-2 border-b border-line pb-4">
        <Icon size={18} className="text-champagne" />
        <h2 className="font-serif text-lg font-bold text-espresso">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function FieldRow({ label, children }) {
  return (
    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3 sm:items-center">
      <label className="text-sm font-medium text-muted sm:text-right">{label}</label>
      <div className="sm:col-span-2">{children}</div>
    </div>
  );
}

function TextInput({ value, onChange, disabled, placeholder, type = "text" }) {
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      disabled={disabled}
      placeholder={placeholder}
      className="w-full rounded-xl border border-line bg-ivory px-4 py-2.5 text-sm text-espresso placeholder:text-muted/60 transition-colors focus:border-champagne focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
    />
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
        checked ? "bg-champagne" : "bg-line"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
      <span className="sr-only">{label}</span>
    </button>
  );
}

function StatusMsg({ type, message }) {
  if (!message) return null;
  return (
    <div
      className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm ${
        type === "success"
          ? "border border-green-200 bg-green-50 text-green-700"
          : "border border-red-200 bg-red-50 text-red-700"
      }`}
    >
      {type === "success" ? <CheckCircle size={15} /> : <AlertCircle size={15} />}
      <span>{message}</span>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ProfilePage() {
  const { setUser } = useAuth();

  // ── Profile state ──────────────────────────────────────────────────────────
  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null); // { type, text }

  // ── Password state ─────────────────────────────────────────────────────────
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [savingPw, setSavingPw] = useState(false);
  const [pwMsg, setPwMsg] = useState(null);

  // ── Settings state ─────────────────────────────────────────────────────────
  const [settings, setSettings] = useState({ emailNotifications: true, smsNotifications: false, theme: "light" });
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState(null);

  // ── Load profile + settings ────────────────────────────────────────────────
  const loadProfile = useCallback(async () => {
    setLoadingProfile(true);
    try {
      const [pRes, sRes] = await Promise.all([
        profileService.getProfile(),
        profileService.getSettings(),
      ]);
      const u = pRes.data.user;
      setProfile(u);
      setForm({ name: u.name || "", phone: u.phone || "", address: u.address || "" });
      setSettings(sRes.data.settings || { emailNotifications: true, smsNotifications: false, theme: "light" });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoadingProfile(false);
    }
  }, []);

  useEffect(() => { loadProfile(); }, [loadProfile]);

  // ── Profile save ───────────────────────────────────────────────────────────
  async function handleSaveProfile() {
    setProfileMsg(null);
    setSavingProfile(true);
    try {
      const res = await profileService.updateProfile(form);
      setProfile(res.data.user);
      setEditing(false);
      setProfileMsg({ type: "success", text: "Profile updated successfully." });
      toast.success("Profile updated");
    } catch (err) {
      setProfileMsg({ type: "error", text: getErrorMessage(err) });
    } finally {
      setSavingProfile(false);
    }
  }

  function handleCancelEdit() {
    if (profile) {
      setForm({ name: profile.name || "", phone: profile.phone || "", address: profile.address || "" });
    }
    setEditing(false);
    setProfileMsg(null);
  }

  // ── Password change ────────────────────────────────────────────────────────
  async function handleChangePassword(e) {
    e.preventDefault();
    setPwMsg(null);
    setSavingPw(true);
    try {
      await profileService.changePassword(pwForm);
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPwMsg({ type: "success", text: "Password changed successfully." });
      toast.success("Password changed");
    } catch (err) {
      setPwMsg({ type: "error", text: getErrorMessage(err) });
    } finally {
      setSavingPw(false);
    }
  }

  // ── Settings save ──────────────────────────────────────────────────────────
  async function handleSaveSettings(patch) {
    const updated = { ...settings, ...patch };
    setSettings(updated); // optimistic
    setSettingsMsg(null);
    setSavingSettings(true);
    try {
      const res = await profileService.updateSettings(updated);
      const saved = res.data.settings;
      setSettings(saved);
      // Push the new settings into AuthContext so the theme useEffect in
      // AuthProvider fires immediately across the whole app
      setUser((prev) => prev ? { ...prev, settings: saved } : prev);
      setSettingsMsg({ type: "success", text: "Settings saved." });
    } catch (err) {
      setSettingsMsg({ type: "error", text: getErrorMessage(err) });
      setSettings(settings); // revert optimistic update
    } finally {
      setSavingSettings(false);
    }
  }

  // ─── Render ────────────────────────────────────────────────────────────────

  if (loadingProfile) {
    return (
      <DashboardLayout defaultTab="settings">
        <div className="flex items-center justify-center py-24">
          <Loader2 size={32} className="animate-spin text-champagne" />
        </div>
      </DashboardLayout>
    );
  }

  const initials = profile?.name
    ? profile.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
    : "?";

  const roleLabel = profile?.role
    ? profile.role.charAt(0).toUpperCase() + profile.role.slice(1)
    : "";

  return (
    <DashboardLayout defaultTab="settings">
      <div className="max-w-2xl mx-auto space-y-6">

        {/* ── Page heading ─────────────────────────────────────────────── */}
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-champagne/15">
            <User size={22} className="text-champagne" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-bold text-espresso">Profile &amp; Settings</h1>
            <p className="text-sm text-muted">Manage your account and preferences</p>
          </div>
        </div>

        {/* ── 1. Profile Overview ────────────────────────────────────────── */}
        <SectionCard title="Profile Overview" icon={User}>
          <div className="flex items-center gap-5">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-champagne text-xl font-bold text-white shadow-soft">
              {initials}
            </div>
            <div className="min-w-0 space-y-1">
              <p className="font-serif text-xl font-bold text-espresso truncate">{profile?.name}</p>
              <p className="text-sm text-muted truncate">{profile?.email}</p>
              <div className="flex flex-wrap gap-2 mt-1">
                <span className="inline-flex items-center gap-1 rounded-full border border-champagne/30 bg-champagne/10 px-2.5 py-0.5 text-xs font-semibold text-espresso">
                  <ShieldCheck size={11} className="text-champagne" />
                  {roleLabel}
                </span>
                {profile?.createdAt && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-line bg-ivory px-2.5 py-0.5 text-xs text-muted">
                    <Calendar size={11} />
                    Member since {new Date(profile.createdAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
                  </span>
                )}
              </div>
            </div>
          </div>
        </SectionCard>

        {/* ── 2. Personal Information ───────────────────────────────────── */}
        <SectionCard title="Personal Information" icon={Pencil}>
          {profileMsg && <StatusMsg type={profileMsg.type} message={profileMsg.text} />}

          <div className="space-y-4">
            <FieldRow label="Full Name">
              <TextInput
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                disabled={!editing}
                placeholder="Your full name"
              />
            </FieldRow>

            <FieldRow label="Email Address">
              <TextInput
                value={profile?.email || ""}
                disabled
                placeholder="Email address"
              />
              <p className="mt-1 text-xs text-muted">Email cannot be changed.</p>
            </FieldRow>

            <FieldRow label="Phone Number">
              <TextInput
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                disabled={!editing}
                placeholder="Phone number"
              />
            </FieldRow>

            <FieldRow label="Address">
              <textarea
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                disabled={!editing}
                placeholder="Your address (optional)"
                rows={2}
                className="w-full rounded-xl border border-line bg-ivory px-4 py-2.5 text-sm text-espresso placeholder:text-muted/60 transition-colors focus:border-champagne focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 resize-none"
              />
            </FieldRow>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            {!editing ? (
              <button
                type="button"
                onClick={() => { setEditing(true); setProfileMsg(null); }}
                className="flex items-center gap-2 rounded-xl bg-champagne px-5 py-2.5 text-sm font-semibold text-white hover:bg-champagne/90 transition-colors"
              >
                <Pencil size={15} />
                Edit Profile
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleSaveProfile}
                  disabled={savingProfile}
                  className="flex items-center gap-2 rounded-xl bg-champagne px-5 py-2.5 text-sm font-semibold text-white hover:bg-champagne/90 transition-colors disabled:opacity-50"
                >
                  {savingProfile ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="flex items-center gap-2 rounded-xl border border-line px-5 py-2.5 text-sm font-medium text-espresso hover:bg-ivory transition-colors"
                >
                  <X size={15} />
                  Cancel
                </button>
              </>
            )}
          </div>
        </SectionCard>

        {/* ── 3. Change Password ────────────────────────────────────────── */}
        <SectionCard title="Change Password" icon={Lock}>
          {pwMsg && <StatusMsg type={pwMsg.type} message={pwMsg.text} />}

          <form onSubmit={handleChangePassword} className="space-y-4">
            <FieldRow label="Current Password">
              <TextInput
                type="password"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                placeholder="Enter current password"
              />
            </FieldRow>
            <FieldRow label="New Password">
              <TextInput
                type="password"
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                placeholder="At least 8 chars with letters and numbers"
              />
            </FieldRow>
            <FieldRow label="Confirm Password">
              <TextInput
                type="password"
                value={pwForm.confirmPassword}
                onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                placeholder="Repeat new password"
              />
            </FieldRow>
            <div className="pt-1">
              <button
                type="submit"
                disabled={savingPw}
                className="flex items-center gap-2 rounded-xl bg-espresso px-5 py-2.5 text-sm font-semibold text-white hover:bg-espresso/90 transition-colors disabled:opacity-50"
              >
                {savingPw ? <Loader2 size={15} className="animate-spin" /> : <Lock size={15} />}
                Change Password
              </button>
            </div>
          </form>
        </SectionCard>

        {/* ── 4. Notification Preferences ───────────────────────────────── */}
        <SectionCard title="Notification Preferences" icon={Bell}>
          {settingsMsg && <StatusMsg type={settingsMsg.type} message={settingsMsg.text} />}

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-espresso">Email Notifications</p>
                <p className="text-xs text-muted">Receive updates via email</p>
              </div>
              <Toggle
                checked={settings.emailNotifications}
                onChange={(val) => handleSaveSettings({ emailNotifications: val })}
                label="Email Notifications"
              />
            </div>
            <div className="border-t border-line" />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-espresso">SMS Notifications</p>
                <p className="text-xs text-muted">Receive updates via SMS</p>
              </div>
              <Toggle
                checked={settings.smsNotifications}
                onChange={(val) => handleSaveSettings({ smsNotifications: val })}
                label="SMS Notifications"
              />
            </div>
          </div>

          {savingSettings && (
            <p className="flex items-center gap-1.5 text-xs text-muted">
              <Loader2 size={12} className="animate-spin" /> Saving…
            </p>
          )}
        </SectionCard>

        {/* ── 5. Appearance ─────────────────────────────────────────────── */}
        <SectionCard title="Appearance" icon={Sun}>
          <p className="text-sm text-muted">Choose your preferred theme.</p>
          <div className="flex flex-wrap gap-3">
            {[
              { value: "light", label: "Light Mode", Icon: Sun },
              { value: "dark",  label: "Dark Mode",  Icon: Moon },
            ].map(({ value, label, Icon: ThemeIcon }) => (
              <button
                key={value}
                type="button"
                onClick={() => handleSaveSettings({ theme: value })}
                className={`flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-all ${
                  settings.theme === value
                    ? "border-champagne bg-champagne/10 text-espresso shadow-soft"
                    : "border-line bg-white text-muted hover:border-champagne hover:text-espresso"
                }`}
              >
                <ThemeIcon size={16} className={settings.theme === value ? "text-champagne" : ""} />
                {label}
              </button>
            ))}
          </div>
        </SectionCard>

      </div>
    </DashboardLayout>
  );
}
