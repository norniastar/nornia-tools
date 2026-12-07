CREATE TABLE IF NOT EXISTS tool_usage (
  day TEXT NOT NULL,
  tool TEXT NOT NULL CHECK (tool IN ('uuid', 'url-codec', 'text-code-diff')),
  browser TEXT NOT NULL,
  ip TEXT NOT NULL,
  uses INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (day, tool, browser, ip)
) WITHOUT ROWID;
