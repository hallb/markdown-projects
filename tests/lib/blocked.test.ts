import { describe, expect, it } from "bun:test";
import { createBlockedChecker, filterIssues } from "../../src/lib/computed.ts";
import { DEFAULT_CONFIG } from "../../src/constants.ts";
import type { Issue, PresetConfig } from "../../src/types.ts";

// Status names that say nothing about their category, so the tests show the
// check reads categories from the config and not the names themselves.
const config: PresetConfig = {
  ...DEFAULT_CONFIG,
  issues: {
    ...DEFAULT_CONFIG.issues,
    statuses: {
      triage: [],
      backlog: [{ name: "Icebox", description: "" }],
      unstarted: [{ name: "Ready", description: "" }],
      started: [{ name: "Doing", description: "" }],
      completed: [{ name: "Shipped", description: "" }],
      canceled: [{ name: "Dropped", description: "" }],
    },
  },
};

function makeIssue(id: string, status: string, blockedBy: string[] = []): Issue {
  return {
    id,
    title: id,
    type: null,
    status,
    priority: null,
    labels: [],
    assignee: null,
    milestone: null,
    estimate: null,
    spent: null,
    dueDate: null,
    blockedBy,
    parent: null,
    relatedTo: [],
    checklist: [],
    log: [],
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    blocks: [],
    children: [],
    checklistTotal: 0,
    checklistChecked: 0,
    checklistProgress: null,
    filePath: `${id}.md`,
  };
}

function blockedIds(issues: Issue[], blocked: boolean): string[] {
  return filterIssues(issues, { blocked }, createBlockedChecker(issues, config)).map((i) => i.id);
}

describe("blocked filter", () => {
  it("does not count an issue as blocked when its blocker is completed", () => {
    const issues = [makeIssue("ISS-1", "Shipped"), makeIssue("ISS-2", "Ready", ["ISS-1"])];
    expect(blockedIds(issues, false)).toContain("ISS-2");
    expect(blockedIds(issues, true)).not.toContain("ISS-2");
  });

  it("does not count an issue as blocked when its blocker is canceled", () => {
    const issues = [makeIssue("ISS-1", "Dropped"), makeIssue("ISS-2", "Ready", ["ISS-1"])];
    expect(blockedIds(issues, false)).toContain("ISS-2");
    expect(blockedIds(issues, true)).not.toContain("ISS-2");
  });

  it("counts an issue as blocked when any blocker is still open", () => {
    const issues = [
      makeIssue("ISS-1", "Shipped"),
      makeIssue("ISS-2", "Doing"),
      makeIssue("ISS-3", "Ready", ["ISS-1", "ISS-2"]),
    ];
    expect(blockedIds(issues, true)).toEqual(["ISS-3"]);
    expect(blockedIds(issues, false)).not.toContain("ISS-3");
  });

  it("counts a blocker ID that matches no issue as open", () => {
    const issues = [makeIssue("ISS-1", "Ready", ["ISS-99"])];
    expect(blockedIds(issues, true)).toEqual(["ISS-1"]);
  });

  it("matches blocker IDs and statuses without regard to case", () => {
    const issues = [makeIssue("ISS-1", "shipped"), makeIssue("ISS-2", "Ready", ["iss-1"])];
    expect(blockedIds(issues, false)).toContain("ISS-2");
  });

  it("does not count an issue with no blockers as blocked", () => {
    const issues = [makeIssue("ISS-1", "Ready")];
    expect(blockedIds(issues, false)).toEqual(["ISS-1"]);
    expect(blockedIds(issues, true)).toEqual([]);
  });
});
