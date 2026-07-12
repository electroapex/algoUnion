import { createFileRoute } from "@tanstack/react-router";
import {
  Settings as SettingsIcon,
  Building2,
  Bell,
  Palette,
  Shield,
  Save,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@/components/admin/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTheme } from "@/lib/theme";
import { toast } from "sonner";
import { settingsRepository, OrganizationSettings } from "@/repositories";

export const Route = createFileRoute("/_authenticated/dashboard/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const queryClient = useQueryClient();
  const { theme, setTheme } = useTheme();

  // Queries
  const { data: orgSettings, isLoading: isOrgLoading } = useQuery({
    queryKey: ["org-settings"],
    queryFn: () => settingsRepository.getOrganizationSettings(),
  });

  const { data: rawNotifSettings, isLoading: isNotifsLoading } = useQuery({
    queryKey: ["notif-settings"],
    queryFn: () => settingsRepository.getNotificationSettings(),
  });
  const notifSettings = Array.isArray(rawNotifSettings) ? rawNotifSettings : [];

  // Local Form states
  const [orgForm, setOrgForm] = useState<OrganizationSettings>({
    name: "",
    website: "",
    contactEmail: "",
    supportPhone: "",
    about: "",
    timezone: "pkt",
    defaultLanguage: "en",
  });

  const [passwordForm, setPasswordForm] = useState({
    current: "",
    newPass: "",
  });

  useEffect(() => {
    if (orgSettings) {
      setOrgForm(orgSettings);
    }
  }, [orgSettings]);

  // Mutations
  const saveOrgMutation = useMutation({
    mutationFn: (data: OrganizationSettings) =>
      settingsRepository.updateOrganizationSettings(data),
    onSuccess: () => {
      toast.success("Settings saved");
      queryClient.invalidateQueries({ queryKey: ["org-settings"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to save settings");
    },
  });

  const notifToggleMutation = useMutation({
    mutationFn: ({ title, enabled }: { title: string; enabled: boolean }) =>
      settingsRepository.updateNotificationSetting(title, enabled),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notif-settings"] });
    },
  });

  const passwordMutation = useMutation({
    mutationFn: () =>
      settingsRepository.updatePassword(
        passwordForm.current,
        passwordForm.newPass,
      ),
    onSuccess: () => {
      toast.success("Password updated");
      setPasswordForm({ current: "", newPass: "" });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update password");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => settingsRepository.deleteWorkspace(),
    onSuccess: () => {
      toast.success("Workspace cleanup initialized");
    },
  });

  const handleSave = () => {
    saveOrgMutation.mutate(orgForm);
  };

  const handlePasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordForm.current || !passwordForm.newPass) {
      toast.error("Password fields required");
      return;
    }
    passwordMutation.mutate();
  };

  const toggleNotif = (title: string, enabled: boolean) => {
    notifToggleMutation.mutate({ title, enabled });
  };

  const isLoading = isOrgLoading || isNotifsLoading;

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Configure your organization, notifications, and workspace preferences."
        icon={SettingsIcon}
        actions={
          <Button
            className="rounded-xl gradient-primary text-primary-foreground border-0"
            onClick={handleSave}
            disabled={isLoading}
          >
            <Save className="mr-2 h-4 w-4" /> Save changes
          </Button>
        }
      />

      <Tabs defaultValue="organization">
        <TabsList className="mb-6 rounded-xl">
          <TabsTrigger value="organization" className="rounded-lg">
            <Building2 className="mr-2 h-3.5 w-3.5" /> Organization
          </TabsTrigger>
          <TabsTrigger value="appearance" className="rounded-lg">
            <Palette className="mr-2 h-3.5 w-3.5" /> Appearance
          </TabsTrigger>
          <TabsTrigger value="notifications" className="rounded-lg">
            <Bell className="mr-2 h-3.5 w-3.5" /> Notifications
          </TabsTrigger>
          <TabsTrigger value="security" className="rounded-lg">
            <Shield className="mr-2 h-3.5 w-3.5" /> Security
          </TabsTrigger>
        </TabsList>

        <TabsContent
          value="organization"
          className="glass-panel p-6 "
        >
          {isOrgLoading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-10 bg-muted/20 rounded" />
              <div className="h-10 bg-muted/20 rounded" />
              <div className="h-10 bg-muted/20 rounded" />
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="orgName">Organization name</Label>
                <Input
                  id="orgName"
                  className="h-11 rounded-xl"
                  value={orgForm.name}
                  onChange={(e) =>
                    setOrgForm({ ...orgForm, name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="orgWeb">Website</Label>
                <Input
                  id="orgWeb"
                  className="h-11 rounded-xl"
                  value={orgForm.website}
                  onChange={(e) =>
                    setOrgForm({ ...orgForm, website: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="orgMail">Primary Email</Label>
                <Input
                  id="orgMail"
                  className="h-11 rounded-xl"
                  value={orgForm.contactEmail}
                  onChange={(e) =>
                    setOrgForm({ ...orgForm, contactEmail: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="orgSupportMail">Support Email (Optional)</Label>
                <Input
                  id="orgSupportMail"
                  className="h-11 rounded-xl"
                  value={orgForm.supportEmail || ""}
                  onChange={(e) =>
                    setOrgForm({ ...orgForm, supportEmail: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="orgPhone">Primary Phone</Label>
                <Input
                  id="orgPhone"
                  className="h-11 rounded-xl"
                  value={orgForm.supportPhone}
                  onChange={(e) =>
                    setOrgForm({ ...orgForm, supportPhone: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="orgSecPhone">Secondary Phone (Optional)</Label>
                <Input
                  id="orgSecPhone"
                  className="h-11 rounded-xl"
                  value={orgForm.secondaryPhone || ""}
                  onChange={(e) =>
                    setOrgForm({ ...orgForm, secondaryPhone: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="orgOffice">Office Address</Label>
                <Input
                  id="orgOffice"
                  className="h-11 rounded-xl"
                  value={orgForm.officeAddress || ""}
                  onChange={(e) =>
                    setOrgForm({ ...orgForm, officeAddress: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="orgCity">City</Label>
                <Input
                  id="orgCity"
                  className="h-11 rounded-xl"
                  value={orgForm.city || ""}
                  onChange={(e) =>
                    setOrgForm({ ...orgForm, city: e.target.value })
                  }
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="orgState">State/Province</Label>
                <Input
                  id="orgState"
                  className="h-11 rounded-xl"
                  value={orgForm.state || ""}
                  onChange={(e) =>
                    setOrgForm({ ...orgForm, state: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="orgPostalCode">Postal Code</Label>
                <Input
                  id="orgPostalCode"
                  className="h-11 rounded-xl"
                  value={orgForm.postalCode || ""}
                  onChange={(e) =>
                    setOrgForm({ ...orgForm, postalCode: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="orgCountry">Country</Label>
                <Input
                  id="orgCountry"
                  className="h-11 rounded-xl"
                  value={orgForm.country || ""}
                  onChange={(e) =>
                    setOrgForm({ ...orgForm, country: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="orgGoogleMaps">Google Maps Link (Embed URL)</Label>
                <Input
                  id="orgGoogleMaps"
                  className="h-11 rounded-xl"
                  value={orgForm.googleMapsLink || ""}
                  placeholder="https://www.google.com/maps/embed?pb=..."
                  onChange={(e) =>
                    setOrgForm({ ...orgForm, googleMapsLink: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="orgAbout">About / Bio</Label>
                <Textarea
                  id="orgAbout"
                  className="rounded-xl"
                  rows={3}
                  value={orgForm.about}
                  onChange={(e) =>
                    setOrgForm({ ...orgForm, about: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Timezone</Label>
                <Select
                  value={orgForm.timezone}
                  onValueChange={(v) => setOrgForm({ ...orgForm, timezone: v })}
                >
                  <SelectTrigger className="h-11 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pkt">
                      Pakistan Standard Time (PKT)
                    </SelectItem>
                    <SelectItem value="utc">UTC</SelectItem>
                    <SelectItem value="est">Eastern Time</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Default language</Label>
                <Select
                  value={orgForm.defaultLanguage}
                  onValueChange={(v) =>
                    setOrgForm({ ...orgForm, defaultLanguage: v })
                  }
                >
                  <SelectTrigger className="h-11 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="ur">Urdu</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent
          value="appearance"
          className="glass-panel p-6 "
        >
          <div className="space-y-6">
            <div>
              <Label className="mb-3 block">Theme</Label>
              <div className="grid gap-3 sm:grid-cols-3">
                {(["light", "dark", "system"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTheme(t)}
                    className={`rounded-xl border p-4 text-left transition ${theme === t ? "border-primary bg-primary/5" : "border-border/60 hover:border-primary/40"}`}
                  >
                    <div
                      className="mb-2 h-16 rounded-lg"
                      style={{
                        background:
                          t === "light"
                            ? "linear-gradient(135deg, #fff, #f4f4f5)"
                            : t === "dark"
                              ? "linear-gradient(135deg, #0f172a, #1e293b)"
                              : "linear-gradient(135deg, #fff 50%, #0f172a 50%)",
                      }}
                    />
                    <div className="text-sm font-medium capitalize">{t}</div>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-border/60 p-4">
              <div>
                <div className="font-medium">Compact density</div>
                <div className="text-xs text-muted-foreground">
                  Reduce spacing across tables and lists.
                </div>
              </div>
              <Switch />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-border/60 p-4">
              <div>
                <div className="font-medium">Reduce motion</div>
                <div className="text-xs text-muted-foreground">
                  Disable non-essential animations.
                </div>
              </div>
              <Switch />
            </div>
          </div>
        </TabsContent>

        <TabsContent
          value="notifications"
          className="glass-panel p-6 "
        >
          <div className="space-y-4">
            {isNotifsLoading
              ? Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-16 animate-pulse rounded-xl bg-muted/20 border border-border/60"
                  />
                ))
              : notifSettings.map((n) => (
                  <div
                    key={n.title}
                    className="flex items-center justify-between rounded-xl border border-border/60 p-4"
                  >
                    <div>
                      <div className="font-medium">{n.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {n.desc}
                      </div>
                    </div>
                    <Switch
                      checked={n.enabled}
                      onCheckedChange={(v) => toggleNotif(n.title, v)}
                    />
                  </div>
                ))}
          </div>
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <div className="glass-panel p-6 ">
            <h3 className="mb-4 font-display font-semibold">Password</h3>
            <form
              onSubmit={handlePasswordUpdate}
              className="grid gap-4 md:grid-cols-2"
            >
              <div className="space-y-2">
                <Label htmlFor="curPass">Current password</Label>
                <Input
                  id="curPass"
                  type="password"
                  className="h-11 rounded-xl"
                  value={passwordForm.current}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      current: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="newPass">New password</Label>
                <Input
                  id="newPass"
                  type="password"
                  className="h-11 rounded-xl"
                  value={passwordForm.newPass}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      newPass: e.target.value,
                    })
                  }
                />
              </div>
              <div className="md:col-span-2">
                <Button
                  type="submit"
                  className="rounded-xl gradient-primary text-primary-foreground border-0"
                >
                  Update password
                </Button>
              </div>
            </form>
          </div>
          <div className="glass-panel p-6 ">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Two-factor authentication</div>
                <div className="text-xs text-muted-foreground">
                  Add an extra layer of security to your account.
                </div>
              </div>
              <Switch
                onCheckedChange={(v) =>
                  toast.success(`Two-factor auth ${v ? "enabled" : "disabled"}`)
                }
              />
            </div>
          </div>
          <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-destructive">
                  Delete workspace
                </div>
                <div className="text-xs text-muted-foreground">
                  Permanently remove the Algo Union workspace and all data.
                </div>
              </div>
              <Button
                variant="destructive"
                className="rounded-xl"
                onClick={() => deleteMutation.mutate()}
              >
                Delete
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
