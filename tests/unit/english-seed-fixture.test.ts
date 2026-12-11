import { describe, expect, it } from "vitest";
import { ENGLISH_ART_EXPRESSION_SEED } from "@/modules/data-seed/fixtures/english-art-expression";
import { createProjectSchema } from "@/modules/projects/validation";
import { createTaskSchema } from "@/modules/tasks/validation";
import { createRoutineSchema } from "@/modules/routines/validation";
import {
  taskYardNoteSchema,
} from "@/modules/notifications/validation";

const validationProjectId = "00000000-0000-4000-8000-000000000000";

describe("English expression seed fixture", () => {
  it("contains the supplied baseline, 12 weeks, and practice routine", () => {
    expect(ENGLISH_ART_EXPRESSION_SEED.project.title).toBe("English");
    expect(ENGLISH_ART_EXPRESSION_SEED.target).toEqual({
      disciplineTitle: "Spell-casting",
      projectTitle: "English",
      createProjectIfMissing: true,
      rejectExistingProjectTasks: true,
    });
    expect(ENGLISH_ART_EXPRESSION_SEED.tasks).toHaveLength(13);
    expect(
      ENGLISH_ART_EXPRESSION_SEED.tasks.reduce(
        (total, task) => total + task.subtasks.length,
        0,
      ),
    ).toBe(76);
    expect(ENGLISH_ART_EXPRESSION_SEED.routine?.variants).toHaveLength(6);
  });

  it("fits Telos validation limits and preserves the full handbook note", () => {
    createProjectSchema.parse({
      disciplineId: validationProjectId,
      ...ENGLISH_ART_EXPRESSION_SEED.project,
    });

    for (const task of ENGLISH_ART_EXPRESSION_SEED.tasks) {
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
      for (const note of task.taskYard?.notes ?? []) {
        taskYardNoteSchema.parse(note);
      }
    }

    const routine = ENGLISH_ART_EXPRESSION_SEED.routine;
    createRoutineSchema.parse({
      projectId: validationProjectId,
      title: routine!.title,
      startDate: routine!.startDate,
      variants: routine!.variants,
    });
  });
});
