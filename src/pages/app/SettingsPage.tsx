import { Building, CreditCard, Shield, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const SettingsPage = () => (
  <div className="space-y-6 max-w-3xl">
    <div>
      <h1 className="font-display text-2xl font-bold text-foreground">Settings</h1>
      <p className="text-sm text-muted-foreground mt-1">Manage your organization, branding, and subscription</p>
    </div>

    <div className="card-elevated p-6 space-y-4">
      <div className="flex items-center gap-3 mb-2">
        <Building className="h-5 w-5 text-primary" />
        <h3 className="font-display font-semibold text-foreground">Organization</h3>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div><label className="text-sm font-medium text-foreground mb-1.5 block">Organization Name</label><Input defaultValue="Istanbul Dental Excellence" /></div>
        <div><label className="text-sm font-medium text-foreground mb-1.5 block">Country</label><Input defaultValue="Turkey" /></div>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div><label className="text-sm font-medium text-foreground mb-1.5 block">Industry</label><Input defaultValue="AI Governance & Compliance" /></div>
        <div><label className="text-sm font-medium text-foreground mb-1.5 block">Primary Contact</label><Input defaultValue="ayse@dentalexcellence.com" /></div>
      </div>
      <Button>Save Changes</Button>
    </div>

    <div className="card-elevated p-6">
      <div className="flex items-center gap-3 mb-4">
        <CreditCard className="h-5 w-5 text-primary" />
        <h3 className="font-display font-semibold text-foreground">Subscription</h3>
      </div>
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold bg-primary/10 text-primary border-primary/20">Professional Plan</span>
        <span className="text-sm text-muted-foreground">$199/mo · 10 seats · Renews Apr 15, 2025</span>
      </div>
    </div>

    <div className="card-elevated p-6">
      <div className="flex items-center gap-3 mb-4">
        <Bell className="h-5 w-5 text-primary" />
        <h3 className="font-display font-semibold text-foreground">Notifications</h3>
      </div>
      <div className="space-y-3 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-foreground">Email notifications for status changes</span>
          <span className="text-xs text-cynify-success font-medium">Enabled</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-foreground">Incident alerts</span>
          <span className="text-xs text-cynify-success font-medium">Enabled</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-foreground">Document upload notifications</span>
          <span className="text-xs text-cynify-success font-medium">Enabled</span>
        </div>
      </div>
    </div>

    <div className="card-elevated p-6">
      <div className="flex items-center gap-3 mb-4">
        <Shield className="h-5 w-5 text-primary" />
        <h3 className="font-display font-semibold text-foreground">Security</h3>
      </div>
      <div className="space-y-3 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-foreground">Two-Factor Authentication</span>
          <span className="text-xs text-cynify-success font-medium">Enabled</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-foreground">Session Timeout</span>
          <span className="text-muted-foreground">30 minutes</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-foreground">Password Policy</span>
          <span className="text-muted-foreground">Strong (12+ chars, mixed)</span>
        </div>
      </div>
    </div>
  </div>
);

export default SettingsPage;
