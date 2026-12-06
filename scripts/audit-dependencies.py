"""Audit every resolved npm package; report only explicitly reviewed scanner discrepancies."""
import json
import pathlib
import re
import urllib.request

lock = pathlib.Path("pnpm-lock.yaml").read_text()
section = lock.split("\npackages:\n", 1)[1].split("\nsnapshots:\n", 1)[0]
entries = []
for line in section.splitlines():
    if re.match(r"^  \S.*:$", line):
        name, version = line.strip()[:-1].strip("'").rsplit("@", 1)
        entries.append({"package": {"name": name, "ecosystem": "npm"}, "version": version})
assert entries, "Empty lockfile inventory"

# OSV's legacy 7.x range for this advisory currently has no upper bound.
# Upstream explicitly fixes the supported 11.x line in 11.4.14; 11.4.25
# also has the guard in the composer source. Retain the raw hit, require the
# regression test, and exempt this exact package/version/advisory only.
# https://github.com/intlify/vue-i18n/security/advisories/GHSA-mp7h-j8pr-w35w
reviewed = {("vue-i18n", "11.4.25", "GHSA-mp7h-j8pr-w35w")}
hits, exceptions = [], []
for start in range(0, len(entries), 100):
    batch = entries[start:start + 100]
    req = urllib.request.Request(
        "https://api.osv.dev/v1/querybatch",
        data=json.dumps({"queries": batch}).encode(),
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=45) as response:
        results = json.load(response)["results"]
    assert len(results) == len(batch), "Incomplete OSV response"
    for entry, result in zip(batch, results):
        for vuln in result.get("vulns", []):
            key = (entry["package"]["name"], entry["version"], vuln["id"])
            row = {"name": key[0], "version": key[1], "id": key[2]}
            (exceptions if key in reviewed else hits).append(row)
report = {"scanned": len(entries), "unreviewed": hits, "reviewed_discrepancies": exceptions}
pathlib.Path("audit-results").mkdir(exist_ok=True)
pathlib.Path("audit-results/osv.json").write_text(json.dumps(report, indent=2) + "\n")
print("OSV_RESULT", json.dumps(report), flush=True)
raise SystemExit(bool(hits))
