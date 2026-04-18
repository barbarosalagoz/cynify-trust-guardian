import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { ShieldCheck, Users as UsersIcon, KeyRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUserRole } from "@/hooks/useUserRole";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface ProfileRow {
  user_id: string;
  email: string | null;
  display_name: string | null;
  must_change_password: boolean;
  is_seeded: boolean;
  created_at: string;
}

interface RoleRow {
  user_id: string;
  role: string;
}

export default function SuperadminPage() {
  const { loading, isSuperadmin } = useUserRole();
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!isSuperadmin) return;
    (async () => {
      const [{ data: p }, { data: r }] = await Promise.all([
        supabase.from("profiles").select("user_id,email,display_name,must_change_password,is_seeded,created_at").order("created_at", { ascending: false }),
        supabase.from("user_roles").select("user_id,role"),
      ]);
      setProfiles((p ?? []) as ProfileRow[]);
      setRoles((r ?? []) as RoleRow[]);
      setFetching(false);
    })();
  }, [isSuperadmin]);

  if (loading) return <div className="p-6"><Skeleton className="h-32 w-full" /></div>;
  if (!isSuperadmin) return <Navigate to="/app" replace />;

  const rolesByUser = roles.reduce<Record<string, string[]>>((acc, r) => {
    (acc[r.user_id] ||= []).push(r.role);
    return acc;
  }, {});

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <ShieldCheck className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Platform Administration</h1>
          <p className="text-sm text-muted-foreground">Superadmin-only controls. Manage users, roles, and tenants.</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total accounts</CardDescription>
            <CardTitle className="text-3xl">{profiles.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground flex items-center gap-1.5">
            <UsersIcon className="h-3.5 w-3.5" /> All registered users
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Superadmins</CardDescription>
            <CardTitle className="text-3xl">{roles.filter((r) => r.role === "superadmin").length}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" /> Full system access
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pending password change</CardDescription>
            <CardTitle className="text-3xl">{profiles.filter((p) => p.must_change_password).length}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground flex items-center gap-1.5">
            <KeyRound className="h-3.5 w-3.5" /> Forced rotation outstanding
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Users & Roles</CardTitle>
          <CardDescription>System-wide directory. Tenant restrictions are bypassed for superadmins.</CardDescription>
        </CardHeader>
        <CardContent>
          {fetching ? (
            <Skeleton className="h-32 w-full" />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Display name</TableHead>
                  <TableHead>Roles</TableHead>
                  <TableHead>Flags</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {profiles.map((p) => (
                  <TableRow key={p.user_id}>
                    <TableCell className="font-mono text-xs">{p.email}</TableCell>
                    <TableCell>{p.display_name ?? "—"}</TableCell>
                    <TableCell className="space-x-1">
                      {(rolesByUser[p.user_id] ?? ["user"]).map((r) => (
                        <Badge key={r} variant={r === "superadmin" ? "default" : "secondary"}>{r}</Badge>
                      ))}
                    </TableCell>
                    <TableCell className="space-x-1">
                      {p.is_seeded && <Badge variant="outline">seeded</Badge>}
                      {p.must_change_password && <Badge variant="outline" className="border-amber-500/40 text-amber-600 dark:text-amber-400">must change pw</Badge>}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
