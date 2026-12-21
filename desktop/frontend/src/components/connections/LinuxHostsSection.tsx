import { useCoreText } from "../../i18n";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { GetVersion, PeerRemove } from "../../../bridge/commands";
import type { PeerClient } from "../../peer/usePeerState";
import { MACHINE } from "../../i18n/machineLabels";
import { useAppStore } from "../../store/app";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { TEXT_ACTION } from "../ui/buttons";
import { Group, GroupHeader } from "./GroupedList";
import { PeerRow } from "./PeerRow";
import { AddLinuxHost } from "./AddLinuxHost";
import { HostAutoUpdateRow } from "./HostAutoUpdateRow";

// Always shown in Settings, unlike the Macs list: a server has no lpm on it to
// discover and no one sitting at it to approve a request, so the only way it can
// appear there is if that is where you go to add it. The Server screen adds hosts
// through its own choices, so it leaves out the add row (`adding`).
export function LinuxHostsSection({
  hosts,
  refresh,
  adding = true,
}: {
  hosts: PeerClient[];
  refresh: () => Promise<void>;
  adding?: boolean;
}) {
  const tr = useCoreText();
  const [removePeer, setRemovePeer] = useState<PeerClient | null>(null);
  const openSSHProject = useAppStore((s) => s.openSSHProject);

  // This Mac's version, to tell whether a host has fallen behind it.
  const [appVersion, setAppVersion] = useState("");
  useEffect(() => {
    void GetVersion()
      .then((v) => setAppVersion(String(v ?? "")))
      .catch(() => {});
  }, []);

  return (
    <section className="mt-8">
      <GroupHeader>{tr("connected:linuxHostsYouConnectTo")}</GroupHeader>
      <p className="mb-3 text-[12px] leading-relaxed text-[var(--text-muted)]">
        {tr("connected:aLinuxHostRunsLpmItselfSo")} {MACHINE.thisMachine} {tr("connected:sleeps")}
      </p>
      <Group>
        {hosts.map((p) => (
          <PeerRow
            key={p.slug}
            peer={p}
            onRemove={setRemovePeer}
            refresh={refresh}
            appVersion={appVersion}
          />
        ))}
        {adding && <AddLinuxHost refresh={refresh} />}
      </Group>
      {hosts.length > 0 && <HostAutoUpdateRow />}
      {adding && (
        <div className="mt-2 flex flex-wrap items-center gap-x-1 text-[12px] text-[var(--text-muted)]">
          <span>{tr("connected:onlyNeedOneFolderWithNothingInstalled")}</span>
          <button type="button" onClick={openSSHProject} className={`-ml-0.5 ${TEXT_ACTION}`}>
            {tr("connected:addAnSshProject")}
            <ArrowRight size={12} />
          </button>
        </div>
      )}

      <ConfirmDialog
        open={removePeer !== null}
        title={tr("connected:disconnectLinuxHost")}
        variant="destructive"
        confirmLabel={tr("connected:disconnectAlt")}
        body={
          <>
            {tr("connected:disconnectFrom")}{" "}
            <span className="font-medium text-[var(--text-primary)]">
              {removePeer?.alias || removePeer?.host}
            </span>
            {tr("connected:itsProjectsWillNoLongerAppearHere")} {MACHINE.thisMachine} {tr("connected:isRemovedThereTooAnythingRunningOn")}
          </>
        }
        onCancel={() => setRemovePeer(null)}
        onConfirm={() => {
          if (removePeer) void PeerRemove(removePeer.slug).then(refresh);
          setRemovePeer(null);
        }}
      />
    </section>
  );
}
