"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { FlaskConical, Plus } from "lucide-react";
import type { User } from "@/lib/demo/store";
import type { Activity } from "@/lib/demo/store";
import type { ListPage, ListQuery } from "@/lib/lists";
import type { Locale } from "@/lib/prefs-shared";
import { fill, type Screens } from "@/lib/i18n-screens";
import { dateTime, money } from "@/lib/format";
import { inviteUser, setUserStatus, startTestMode, type InviteState } from "@/lib/actions";
import { useInfiniteList } from "@/components/list/use-infinite-list";
import { useRecordParam } from "@/components/list/use-record-param";
import { DataList, type Column } from "@/components/list/data-list";
import { ListToolbar } from "@/components/list/list-toolbar";
import { Fields, Sheet } from "@/components/ui/sheet";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PendingButton } from "@/components/ui/submit-button";
import { Tag } from "@/components/ui/tag";
import { Avatar } from "@/components/ui/avatar";
import { CopyCode } from "@/components/copy-code";
import { toast } from "@/components/ui/toast";

const STATUS_TABS = [
  ["", "all"],
  ["etkin", "active"],
  ["onay-bekliyor", "pending"],
  ["davetli", "invited"],
  ["askida", "suspended"],
] as const;
const ROLE_OPTIONS = [
  ["yonetici", "admin"],
  ["kurum-yoneticisi", "manager"],
  ["personel", "staff"],
] as const;

export function UsersScreen({
  initial,
  query,
  record,
  orgs,
  s,
  locale,
  readOnly,
}: {
  initial: ListPage<User>;
  query: ListQuery;
  record: User | null;
  orgs: string[];
  s: Pick<Screens, "users" | "list" | "activity">;
  locale: Locale;
  readOnly: boolean;
}) {
  const u = s.users;
  const list = useInfiniteList<User>("kullanicilar", query, initial);
  const rec = useRecordParam();
  const [direct, setDirect] = useState(record);
  const current = rec.open ? (list.items.find((x) => x.code === rec.open) ?? (direct?.code === rec.open ? direct : null)) : null;

  const columns: Column<User>[] = [
    {
      key: "name",
      header: u.name,
      cell: (r) => (
        <span className="flex items-center gap-3">
          <Avatar name={r.name} />
          <span className="min-w-0">
            <span className="block font-medium">{r.name}</span>
            <span className="block truncate text-[13px] leading-[18px] text-muted">{r.email}</span>
          </span>
        </span>
      ),
    },
    { key: "role", header: u.role, cell: (r) => u.roles[r.role] },
    { key: "org", header: u.organisation, cell: (r) => r.org, hideBelow: "lg" },
    { key: "status", header: s.list.status, cell: (r) => <Tag status={r.status}>{u.statuses[r.status]}</Tag> },
    {
      key: "last",
      header: u.lastSignIn,
      cell: (r) => (r.lastSignIn ? <span className="mono text-muted">{dateTime(new Date(r.lastSignIn), locale)}</span> : <span className="text-muted">-</span>),
      hideBelow: "xl",
    },
    { key: "spend", header: u.spend, align: "right", cell: (r) => <span className="mono">{money(r.spend, locale)}</span> },
  ];

  const params = useSearchParams();
  const invite = params.get("davet") === "1" && !readOnly;
  const closeInvite = () => {
    const p = new URLSearchParams(window.location.search);
    p.delete("davet");
    const qs = p.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  };

  const counts = list.counts;
  return (
    <>
      <div className="pt-6">
        <ListToolbar
          query={query}
          searchLabel={u.search}
          clearLabel={s.list.clear}
          tabsLabel={s.list.status}
          numberLocale={locale === "tr" ? "tr-TR" : "en-GB"}
          filters={[
            { param: "rol", label: u.role, all: u.allRoles, options: ROLE_OPTIONS.map(([v, k]) => ({ value: v, label: u.roles[k] })) },
            { param: "kurum", label: u.organisation, all: u.allOrgs, options: orgs.map((o) => ({ value: o, label: o })) },
          ]}
          tabs={STATUS_TABS.map(([v, k]) => ({
            value: v,
            label: k === "all" ? s.list.all : u.statuses[k],
            count: counts[k] ?? 0,
          }))}
        />
      </div>
      <div className="mt-4">
        <DataList
          list={list}
          columns={columns}
          rowKey={(r) => r.code}
          rowLabel={(r) => r.name}
          rowHref={(r) => rec.href(r.code)}
          onOpen={(r) => rec.show(r.code)}
          labels={s.list}
          card={(r) => (
            <span className="flex items-center gap-3">
              <Avatar name={r.name} size={36} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate font-medium">{r.name}</span>
                  <Tag status={r.status}>{u.statuses[r.status]}</Tag>
                </span>
                <span className="block truncate text-[13px] leading-[18px] text-muted">
                  {u.roles[r.role]} · {r.org}
                </span>
              </span>
            </span>
          )}
        />
      </div>
      <InviteSheet
        open={invite}
        onClose={closeInvite}
        orgs={orgs}
        s={s}
        onInvited={(user) => {
          list.prepend(user);
          closeInvite();
          toast(u.invited);
        }}
      />
      <UserSheet
        user={current}
        onClose={rec.hide}
        s={s}
        locale={locale}
        readOnly={readOnly}
        onChange={(next) => {
          list.updateItem((x) => x.code === next.code, next);
          setDirect(next);
        }}
      />
    </>
  );
}

function UserSheet({
  user,
  onClose,
  onChange,
  s,
  locale,
  readOnly,
}: {
  user: User | null;
  onClose: () => void;
  onChange: (u: User) => void;
  s: Pick<Screens, "users" | "list" | "activity">;
  locale: Locale;
  readOnly: boolean;
}) {
  const u = s.users;
  const [shown, setShown] = useState(user);
  const [confirm, setConfirm] = useState<"suspend" | "activate" | null>(null);
  const [pending, startTransition] = useTransition();
  const [testing, startTesting] = useTransition();
  const [loaded, setLoaded] = useState<{ code: string; items: Activity[] } | null>(null);

  // Keep the last record on screen while the panel slides out.
  if (user && user !== shown) setShown(user);

  const code = user?.code;
  const name = user?.name;
  useEffect(() => {
    if (!code || !name) return;
    let live = true;
    fetch(`/api/liste/islem-kaydi?ara=${encodeURIComponent(name)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((p: ListPage<Activity>) => live && setLoaded({ code, items: p.items.slice(0, 5) }))
      .catch(() => live && setLoaded({ code, items: [] }));
    return () => {
      live = false;
    };
  }, [code, name]);
  const recent = loaded && loaded.code === (user ?? shown)?.code ? loaded.items : null;

  const r = user ?? shown;
  if (!r) return null;

  function change(status: "active" | "suspended") {
    startTransition(async () => {
      try {
        const next = await setUserStatus(r!.code, status);
        onChange(next);
        toast(status === "active" ? u.activated : u.suspended);
      } catch {
        toast(u.actionFailed, "error");
      }
      setConfirm(null);
    });
  }

  const canTest = r.role !== "admin";
  return (
    <>
      <Sheet
        open={Boolean(user)}
        onClose={onClose}
        title={r.name}
        subtitle={<Tag status={r.status}>{u.statuses[r.status]}</Tag>}
        closeLabel={s.list.close}
        footer={
          readOnly ? undefined : (
            <>
              {r.status === "suspended" ? (
                <button type="button" onClick={() => setConfirm("activate")} className="btn btn-secondary">
                  {u.activate}
                </button>
              ) : r.status === "pending" ? (
                <PendingButton type="button" className="btn-secondary" pending={pending} onClick={() => change("active")}>
                  {u.approve}
                </PendingButton>
              ) : (
                <button type="button" onClick={() => setConfirm("suspend")} className="btn btn-secondary text-danger">
                  {u.suspend}
                </button>
              )}
              <PendingButton
                type="button"
                pending={testing}
                disabled={!canTest}
                onClick={() => startTesting(() => startTestMode(r.code))}
              >
                <FlaskConical aria-hidden size={16} strokeWidth={1.75} />
                {u.testAs}
              </PendingButton>
            </>
          )
        }
      >
        <Fields
          rows={[
            { label: u.code, value: <CopyCode code={r.code} label={s.list.copy} done={s.list.copied} /> },
            { label: u.email, value: r.email },
            { label: u.role, value: u.roles[r.role] },
            { label: u.organisation, value: r.org },
            { label: u.createdAt, value: <span className="mono">{dateTime(new Date(r.createdAt), locale)}</span> },
            { label: u.lastSignIn, value: r.lastSignIn ? <span className="mono">{dateTime(new Date(r.lastSignIn), locale)}</span> : u.never },
            { label: u.twoFactor, value: r.twoFactor ? u.on : u.off },
            { label: u.spend, value: <span className="mono">{money(r.spend, locale)}</span> },
          ]}
        />
        {!readOnly && (
          <p className="mt-4 rounded-lg bg-sunken px-3 py-2.5 text-[13px] leading-[18px] text-muted">
            {canTest ? u.testAsHint : u.testAdminBlocked}
          </p>
        )}
        <h3 className="mt-6 font-semibold">{u.recent}</h3>
        {recent === null ? (
          <div aria-hidden className="mt-2 grid gap-2">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-11 animate-pulse rounded-lg bg-selected" />
            ))}
          </div>
        ) : recent.length === 0 ? (
          <p className="mt-2 text-muted">{u.noActivity}</p>
        ) : (
          <ul className="mt-1">
            {recent.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 border-b py-2.5 last:border-b-0">
                <span className="min-w-0 truncate">{s.activity.kinds[a.kind]}</span>
                <span className="mono shrink-0 text-muted">{dateTime(new Date(a.at), locale)}</span>
              </li>
            ))}
          </ul>
        )}
      </Sheet>
      <ConfirmDialog
        open={confirm !== null}
        title={fill(confirm === "activate" ? u.activateTitle : u.suspendTitle, { name: r.name })}
        body={confirm === "activate" ? u.activateBody : u.suspendBody}
        confirm={confirm === "activate" ? u.activate : u.suspend}
        cancel={s.list.cancel}
        danger={confirm === "suspend"}
        pending={pending}
        onConfirm={() => change(confirm === "activate" ? "active" : "suspended")}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}

/** Opens the invitation form by adding ?davet=1 to the address. */
export function InviteButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        const p = new URLSearchParams(window.location.search);
        p.set("davet", "1");
        window.history.pushState(null, "", `?${p.toString()}`);
      }}
      className="btn btn-primary"
    >
      <Plus aria-hidden size={16} strokeWidth={2} />
      {label}
    </button>
  );
}

const inputCls =
  "h-10 w-full rounded-lg border bg-bg px-3 outline-none hover:border-control focus-visible:border-brand focus-visible:outline-none aria-invalid:border-danger";

function InviteSheet({
  open,
  onClose,
  onInvited,
  orgs,
  s,
}: {
  open: boolean;
  onClose: () => void;
  onInvited: (u: User) => void;
  orgs: string[];
  s: Pick<Screens, "users" | "list">;
}) {
  const u = s.users;
  const [state, action, pending] = useActionState<InviteState, FormData>(inviteUser, {});
  // A fresh form after each successful invitation.
  const formKey = state.user ? state.at : 0;
  useEffect(() => {
    if (state.user) onInvited(state.user);
    if (state.error === "test-mode") toast(u.testModeError, "error");
    // Only when a new result arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
  const err = state.error;
  const msg = (k: InviteState["error"]) =>
    k === "name" ? u.nameError : k === "email" ? u.emailError : k === "taken" ? u.takenError : k === "org" ? u.orgError : "";
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={u.inviteTitle}
      closeLabel={s.list.close}
      footer={
        <>
          <button type="button" onClick={onClose} className="btn btn-secondary">
            {s.list.cancel}
          </button>
          <PendingButton pending={pending} type="submit" form="invite-form" className="btn-primary">
            {u.send}
          </PendingButton>
        </>
      }
    >
      <p className="text-muted">{u.inviteHint}</p>
      <form key={formKey} id="invite-form" action={action} noValidate className="mt-5 grid gap-5">
        <label className="grid gap-1.5">
          <span className="font-medium">{u.fullName}</span>
          <input name="name" autoComplete="off" aria-invalid={err === "name"} className={inputCls} />
          {err === "name" && <span className="text-[13px] text-danger">{msg(err)}</span>}
        </label>
        <label className="grid gap-1.5">
          <span className="font-medium">{u.email}</span>
          <input name="email" type="email" autoComplete="off" aria-invalid={err === "email" || err === "taken"} className={inputCls} />
          {(err === "email" || err === "taken") && <span className="text-[13px] text-danger">{msg(err)}</span>}
        </label>
        <label className="grid gap-1.5">
          <span className="font-medium">{u.role}</span>
          <select name="role" defaultValue="staff" className={`${inputCls} appearance-none`}>
            <option value="staff">{u.roles.staff}</option>
            <option value="manager">{u.roles.manager}</option>
            <option value="admin">{u.roles.admin}</option>
          </select>
        </label>
        <label className="grid gap-1.5">
          <span className="font-medium">{u.organisation}</span>
          <select name="org" defaultValue="" aria-invalid={err === "org"} className={`${inputCls} appearance-none`}>
            <option value="" disabled>
              {u.chooseOrg}
            </option>
            {orgs.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
          {err === "org" && <span className="text-[13px] text-danger">{msg(err)}</span>}
        </label>
      </form>
    </Sheet>
  );
}
