import { useEffect, useState } from "react";
import type { Save } from "./save";
import { requestVault, slot } from "./vault";
export default function CloudPanel({
  save,
  sync,
  commit,
  compare,
}: {
  save: Save;
  sync: () => void;
  commit: (change: boolean) => void;
  compare: (remote: Save) => void;
}) {
  const [online, setOnline] = useState(false),
    [code, setCode] = useState(localStorage.getItem(slot) || ""),
    [input, setInput] = useState(""),
    [visible, reveal] = useState(false),
    [busy, setBusy] = useState(false),
    [hint, status] = useState("");
  useEffect(() => {
    requestVault("GET")
      .then((r) => setOnline(r.enabled))
      .catch(() => {});
  }, []);
  async function connect() {
    setBusy(true);
    try {
      const snapshot = structuredClone(save);
      const existing = input.trim();
      if (existing) {
        const remote: Save = await requestVault("GET", existing);
        if (remote.version !== 1) throw Error("Update required for this save.");
        localStorage.setItem(slot, existing);
        setCode(existing);
        setInput("");
        if (remote.revision !== save.revision) {
          save.base = "";
          commit(false);
          compare(remote);
          return;
        }
      } else {
        const { code } = await requestVault("POST", "", snapshot);
        localStorage.setItem(slot, code);
        setCode(code);
        reveal(true);
      }
      save.base = snapshot.revision;
      commit(false);
      status("Cloud save connected.");
    } catch (e) {
      status((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  if (!online && !code)
    return <p>Saving on this device. Cloud storage is unavailable.</p>;
  return (
    <section>
      <h3>Cloud saves</h3>
      <p>
        Keep your recovery code private. Anyone with it can load or replace this
        save. Your callsign is separate.
      </p>
      {code ? (
        <>
          <p>
            Syncs every 30 seconds while connected. Save this code before
            clearing browser data.
          </p>
          {visible && (
            <p>
              <code style={{ userSelect: "all", overflowWrap: "anywhere" }}>
                {code}
              </code>
            </p>
          )}
          <button onClick={() => reveal(!visible)}>
            {visible ? "Hide" : "Show"} code
          </button>{" "}
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(code);
                status("Code copied.");
              } catch {
                reveal(true);
                status("Select the code to copy it.");
              }
            }}
          >
            Copy code
          </button>{" "}
          <button onClick={sync}>Sync now</button>{" "}
          <button
            onClick={() => {
              if (
                confirm(
                  "Disconnect this device? Keep your recovery code to reconnect.",
                )
              ) {
                localStorage.removeItem(slot);
                location.reload();
              }
            }}
          >
            Disconnect
          </button>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void connect();
          }}
        >
          <input
            autoComplete="off"
            type="password"
            aria-label="Recovery code"
            placeholder="Existing recovery code"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            disabled={
              busy || (!!input.trim() && !/^[\w-]{32}$/.test(input.trim()))
            }
          >
            {input.trim() ? "Compare saves" : "Create cloud save"}
          </button>
        </form>
      )}
      <p role="status">{hint}</p>
    </section>
  );
}
