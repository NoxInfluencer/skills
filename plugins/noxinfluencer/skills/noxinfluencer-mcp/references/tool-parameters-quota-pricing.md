# MCP tools for quota-pricing

## `list_tool_pricing`

Query Skill Credit unit costs for an explicitly specified tool or action. These are existing-credit consumption units, not membership prices. A unit cost is not an estimated total; use operation-specific preflight when available.

- `tool` (string, optional).
- `action` (string, optional).
- `include_free` (boolean, optional, default true).

## `quota`

Read authoritative remaining Skill Credit and execution access for the authorized account without consuming Credit. Includes execution_available and limitation_reason. Remaining Credit alone does not grant execution access; individual operations may require additional permissions.

No input parameters.
