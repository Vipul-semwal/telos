import { describe, expect, it } from "vitest";
import { MUSIC_PRODUCERS_CRAFT_SEED } from "@/modules/data-seed/fixtures/music-producers-craft";
import { createProjectSchema } from "@/modules/projects/validation";
import { createTaskSchema } from "@/modules/tasks/validation";
import { createRoutineSchema } from "@/modules/routines/validation";

const validationProjectId = "00000000-0000-4000-8000-000000000000";

describe("music producers craft seed fixture", () => {
  it("contains the supplied project, curriculum, and routine counts", () => {
    expect(MUSIC_PRODUCERS_CRAFT_SEED.project.title).toBe(
      "MUSIC — The Producer's Craft",
    );
    expect(MUSIC_PRODUCERS_CRAFT_SEED.target).toEqual({
      disciplineTitle: "Quests and Imps",
      projectTitle: "MUSIC — The Producer's Craft",
      createProjectIfMissing: true,
      rejectExistingProjectTasks: true,
    });
    expect(MUSIC_PRODUCERS_CRAFT_SEED.tasks).toHaveLength(12);
    expect(
      MUSIC_PRODUCERS_CRAFT_SEED.tasks.reduce(
        (total, task) => total + task.subtasks.length,
        0,
      ),
    ).toBe(83);
    expect(MUSIC_PRODUCERS_CRAFT_SEED.routine?.variants).toHaveLength(7);
  });

  it("fits the Telos field and hierarchy constraints", () => {
    createProjectSchema.parse({
      disciplineId: validationProjectId,
      ...MUSIC_PRODUCERS_CRAFT_SEED.project,
    });

    const taskTitles = new Set<string>();
    for (const task of MUSIC_PRODUCERS_CRAFT_SEED.tasks) {
      expect(taskTitles.has(task.title)).toBe(false);
      taskTitles.add(task.title);
      expect(task.subtasks.length).toBeGreaterThanOrEqual(3);
      expect(task.subtasks.length).toBeLessThanOrEqual(8);

      createTaskSchema.parse({
        projectId: validationProjectId,
        title: task.title,
        description: task.description,
        estimatedDurationSeconds: task.estimatedMinutes * 60,
        priority: task.priority,
      });

      for (const subtask of task.subtasks) {
        createTaskSchema.parse({
          projectId: validationProjectId,
          parentTaskId: validationProjectId,
          title: subtask.title,
          description: subtask.description,
          estimatedDurationSeconds: subtask.estimatedMinutes * 60,
        });
      }
    }

    const routine = MUSIC_PRODUCERS_CRAFT_SEED.routine;
    expect(routine).toBeDefined();
    createRoutineSchema.parse({
      projectId: validationProjectId,
      title: routine!.title,
      startDate: routine!.startDate,
      variants: routine!.variants,
    });
  });
});
