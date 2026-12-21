import { useCoreText } from "../i18n";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "./ui/Modal";
import { RemoteFolderBrowserModal } from "./RemoteFolderBrowserModal";
import { CloneProgressPanel } from "./CloneProgressPanel";
import { XIcon } from "./icons";
import { slugify } from "../slugify";
import { useAppStore } from "../store/app";
import { useCloneOffer } from "../clone/cloneOffer";
import { remoteHost, repoNameFromUrl } from "../clone/gitRemote";
import { useCloneRun } from "../clone/useCloneRun";
import { BrowseFolder } from "../../bridge/commands";
import { getSettings } from "../store/settings";
import { gitUrlSchema, projectNameSchema } from "../forms/schemas";
import {
  modalErrorBannerClass,
  modalErrorInputClass,
  modalErrorTextClass,
  modalInputClass,
  modalInputDefaults,
} from "../forms/styles";

const schema = z.object({
  url: gitUrlSchema,
  branch: z.string().trim(),
  destParent: z.string().trim().min(1, "Pick a destination folder."),
  name: projectNameSchema,
});

type FormValues = z.infer<typeof schema>;

const cloningLabel = (percent: number | null | undefined, label: string) =>
  percent == null ? label : `${label} ${percent}%`;

const DEFAULT_VALUES: FormValues = {
  url: "",
  branch: "",
  destParent: "",
  name: "",
};

export function AddCloneRepoModal() {
  const tr = useCoreText();
  const open = useAppStore((s) => s.cloneModalOpen);
  const onClose = useAppStore((s) => s.closeAddCloneModal);
  const busy = useAppStore((s) => s.addingCloneProject);
  const onCreate = useAppStore((s) => s.addCloneProject);
  const target = useAppStore((s) => s.addProjectTarget);
  const dismissOffer = useCloneOffer((s) => s.dismiss);
  const takePrefill = useCloneOffer((s) => s.takePrefill);
  const run = useCloneRun(target?.slug ?? null);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [stopError, setStopError] = useState("");
  const [browserOpen, setBrowserOpen] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, dirtyFields },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULT_VALUES,
    mode: "onBlur",
  });

  useEffect(() => {
    if (open) return;
    reset(DEFAULT_VALUES);
    setShowAdvanced(false);
    setSubmitError("");
    setStopError("");
    setBrowserOpen(false);
  }, [open, reset]);

  useEffect(() => {
    if (!open || target) return; // a local default dir is meaningless on a peer
    const dir = getSettings().defaultProjectDirectory;
    if (dir) setValue("destParent", dir, { shouldDirty: false, shouldValidate: true });
  }, [open, target, setValue]);

  useEffect(() => {
    if (!open) return;
    const url = takePrefill();
    if (url) setValue("url", url, { shouldValidate: true });
  }, [open, takePrefill, setValue]);

  const url = watch("url");
  const nameDirty = !!dirtyFields.name;
  useEffect(() => {
    if (nameDirty) return;
    setValue("name", repoNameFromUrl(url), { shouldDirty: false });
  }, [url, nameDirty, setValue]);

  const setDest = (dir: string) =>
    setValue("destParent", dir, { shouldDirty: true, shouldValidate: true });

  const pickDest = async () => {
    if (busy) return;
    if (target) {
      setBrowserOpen(true);
      return;
    }
    try {
      const dir = await BrowseFolder(getSettings().defaultProjectDirectory);
      if (dir) setDest(dir);
    } catch {
      // BrowseFolder is the user's own picker; cancellations are normal.
    }
  };

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError("");
    setStopError("");
    try {
      const outcome = await run.start((cloneId) =>
        onCreate({
          name: slugify(values.name),
          url: values.url,
          branch: values.branch,
          destParent: values.destParent,
          cloneId,
        }),
      );
      if (outcome === "cancelled") onClose();
      else dismissOffer(values.url.trim());
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : String(err ?? "Clone failed");
      setSubmitError(msg);
    }
  });

  const cancelClone = () => {
    run.cancel().catch((err) => {
      const where = target ? ` on ${target.alias}` : "";
      setStopError(`Couldn't stop the clone${where}: ${err instanceof Error ? err.message : String(err)}`);
    });
  };
  const closeOrCancel = busy ? cancelClone : onClose;

  const textInputProps = { ...modalInputDefaults, disabled: busy } as const;

  const errorText = (msg: string) => (
    <p className={`mt-1 ${modalErrorTextClass}`}>{msg}</p>
  );
  const hintText = (msg: string) => (
    <p className="mt-1 text-[11px] text-[var(--text-muted)]">{msg}</p>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      closeOnBackdrop={!busy && !browserOpen}
      closeOnEscape={!busy && !browserOpen}
      zIndexClassName="z-[60]"
      contentClassName="w-[460px] rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] p-5 shadow-xl"
    >
      <form onSubmit={onSubmit} noValidate>
        <div className="flex items-start justify-between">
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            {tr("projects:clone")}
          </h3>
          <button
            type="button"
            onClick={closeOrCancel}
            disabled={run.cancelling}
            aria-label={busy ? tr("projects:cancelClone") : tr("projects:close")}
            className="-mr-1 -mt-1 rounded p-1 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] disabled:opacity-40"
          >
            <XIcon />
          </button>
        </div>

        <p className="mt-2 text-[11px] leading-relaxed text-[var(--text-muted)]">
          {target
            ? tr("projects:cloneRemote", { host: target.alias })
            : tr("projects:cloneHint")}
        </p>

        {submitError && (
          <div className={`mt-4 ${modalErrorBannerClass}`}>
            {tr("services:couldnTCloneTheRepository")} {submitError}
          </div>
        )}

        <div className="mt-4 grid grid-cols-1 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              {tr("projects:url")}
            </label>
            <input
              autoFocus
              placeholder="https://github.com/owner/repo.git"
              aria-invalid={!!errors.url}
              className={`${modalInputClass} ${errors.url ? modalErrorInputClass : ""}`}
              {...register("url")}
              {...textInputProps}
            />
            {hintText("HTTPS or SSH URL. Uses your existing Git credentials.")}
            {errors.url && errorText(errors.url.message ?? "")}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              {tr("projects:destination")}
            </label>
            <div className="grid grid-cols-[1fr_auto] gap-2">
              <input
                readOnly
                placeholder={tr("projects:pickParent")}
                aria-invalid={!!errors.destParent}
                className={`${modalInputClass} ${errors.destParent ? modalErrorInputClass : ""}`}
                onClick={pickDest}
                {...register("destParent")}
                {...textInputProps}
              />
              <button
                type="button"
                onClick={pickDest}
                disabled={busy}
                className="shrink-0 rounded-md border border-[var(--border)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] disabled:opacity-40"
              >
                {tr("services:choose")}
              </button>
            </div>
            {hintText(tr("projects:subfolder"))}
            {errors.destParent && errorText(errors.destParent.message ?? "")}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              {tr("projects:name")}
            </label>
            <input
              placeholder="my-repo"
              aria-invalid={!!errors.name}
              className={`${modalInputClass} ${errors.name ? modalErrorInputClass : ""}`}
              {...register("name")}
              {...textInputProps}
            />
            {errors.name && errorText(errors.name.message ?? "")}
          </div>

          <div>
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              disabled={busy}
              aria-expanded={showAdvanced}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-secondary)] disabled:opacity-40"
            >
              <span
                className={`inline-block transition-transform ${showAdvanced ? "rotate-90" : ""}`}
              >
                ›
              </span>
              {tr("projects:advanced")}
            </button>
            {showAdvanced && (
              <div className="mt-2">
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  {tr("projects:branch")}{" "}
                  <span className="font-normal text-[var(--text-muted)]">
                    {tr("projects:optional")}
                  </span>
                </label>
                <input
                  placeholder="main"
                  className={modalInputClass}
                  {...register("branch")}
                  {...textInputProps}
                />
                {hintText(
                  tr("projects:blank"),
                )}
              </div>
            )}
          </div>
        </div>

        {busy && (
          <CloneProgressPanel progress={run.progress} host={remoteHost(url)} cancelling={run.cancelling} />
        )}
        {stopError && <p className={`mt-2 ${modalErrorTextClass}`}>{stopError}</p>}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={closeOrCancel}
            disabled={run.cancelling}
            className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] disabled:opacity-40"
          >
            {run.cancelling ? tr("projects:cancelling") : tr("projects:cancel")}
          </button>
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-[var(--text-primary)] px-4 py-2 text-sm font-medium text-[var(--bg-primary)] transition-all hover:opacity-90 disabled:opacity-40"
          >
            {busy ? cloningLabel(run.progress?.percent, tr("projects:cloning")) : tr("projects:clone")}
          </button>
        </div>

        {busy && (
          <p className="mt-2 text-right text-[11px] text-[var(--text-muted)]">
            {tr("projects:cancelHint")}
          </p>
        )}
      </form>
      {target && (
        <RemoteFolderBrowserModal
          open={browserOpen}
          slug={target.slug}
          alias={target.alias}
          title={tr("projects:choose")}
          confirmLabel={tr("projects:useFolder")}
          onChoose={(dir) => {
            setDest(dir);
            setBrowserOpen(false);
          }}
          onClose={() => setBrowserOpen(false)}
        />
      )}
    </Modal>
  );
}
