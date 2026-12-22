"""Read only the server's public MCP allowlist. Match its Python schema serialization."""
import hashlib
import json
from pathlib import Path
import re
import sys


def public_tools(server):
    server = server.resolve(strict=True)

    def read(relative):
        path = (server / relative).resolve(strict=True)
        if not path.is_relative_to(server) or not path.is_file() or path.stat().st_size > 4 * 1024**2:
            raise ValueError(f"Invalid contract location: {relative}")
        return json.loads(path.read_text(encoding="utf-8"))

    catalog = read("contracts/catalogs/noxinfluencer_skill_key.json")
    scope = catalog["external_scope"]
    if scope != "noxinfluencer.agent.user" or not catalog["tools"]:
        raise ValueError("Review the public MCP scope and catalog before syncing")
    seen = set()
    for entry in catalog["tools"]:
        name, domain, path = entry["name"], entry["domain"], entry["source_contract"]
        if (not re.fullmatch(r"[a-z][a-z0-9_]+", name) or name in seen
                or name == "list_membership_pricing"
                or not re.fullmatch(r"[a-z][a-z0-9_]+", domain)
                or not re.fullmatch(r"contracts/capabilities/[a-zA-Z0-9_-]+\.json", path)):
            raise ValueError(f"Invalid public tool entry: {name}")
        seen.add(name)
        c = read(path)
        schema = c["input_schema"]
        encoded = json.dumps(schema, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
        digest = hashlib.sha256(encoded.encode()).hexdigest()
        readonly = c["read_only"]
        hints = {
            "readOnlyHint": c.get("read_only_hint", readonly),
            "destructiveHint": c.get("destructive_hint", False),
            "idempotentHint": c.get("idempotent_hint", readonly),
            "openWorldHint": c.get("open_world_hint", True),
        }
        if (c["tool_name"] != name or digest != entry["input_schema_sha256"]
                or c.get("mcp_exposed", readonly) is not True
                or c["permission_scope"] != entry["internal_scope"]
                or c["risk_level"] != entry["risk_level"] or c["risk_level"] not in {"low", "medium", "high"}
                or not isinstance(readonly, bool) or not all(isinstance(v, bool) for v in hints.values())):
            raise ValueError(f"Public contract mismatch: {name}")
        # Never copy private dispatch, routes, CLI options or implementation metadata.
        yield dict(name=name, title=c["title"], description=c["description"], domain=domain,
                   scope=scope, internal_scope=entry["internal_scope"], backend_risk=c["risk_level"],
                   read_only=readonly, annotations=hints, input_schema_sha256=digest,
                   source_contract=path, input_schema=schema, output_schema=c["output_schema"])


if __name__ == "__main__":
    tools = list(public_tools(Path(sys.argv[1])))
    sys.stdout.buffer.write(json.dumps(tools, ensure_ascii=False, allow_nan=False).encode("utf-8"))
