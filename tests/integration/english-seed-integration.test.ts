import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { db } from "@/infrastructure/database";
import { user } from "@/modules/auth/schema";
import { disciplines } from "@/modules/disciplines/schema";
import { projects } from "@/modules/projects/schema";
import { tasks } from "@/modules/tasks/schema";
import {
  routineVariants,
  routines,
} from "@/modules/routines/schema";
import { DataSeedService } from "@/modules/data-seed/service";
import { ENGLISH_ART_EXPRESSION_SEED } from "@/modules/data-seed/fixtures/english-art-expression";

const SUFFIX = `${Date.now()}_${Math.floor(Math.random() * 1_000_000)}`;
const USER_ID = `english-seed-${SUFFIX}`;
const USERNAME = `english_seed_${SUFFIX}`;

beforeAll(async () => {
  await db.insert(user).values({
    id: USER_ID,
    name: "English Seed",
    email: `english-seed-${SUFFIX}@telos.internal`,
    username: USERNAME,
  });
  await db.insert(disciplines).values({
    userId: USER_ID,
    title: "Spell-casting",
    description: "Existing language discipline.",
  });
});

afterAll(async () => {
  await db.delete(user).where(eq(user.id, USER_ID));
});

describe("English curriculum seed", () => {
  it("creates the project, baseline, 12 weeks, subtasks, handbook, and routine once", async () => {
    const first = await DataSeedService.seedCurriculum(
      USERNAME,
      ENGLISH_ART_EXPRESSION_SEED,
    );
    expect(first.status).toBe("seeded");
    expect(first.taskCount).toBe(13);
    expect(first.subtaskCount).toBe(76);
    expect(first.noteCount).toBe(14);
    expect(first.cardCount).toBe(0);
    expect(first.routineVariantCount).toBe(6);

    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.userId, USER_ID));
    expect(project.title).toBe("English");

    const taskRows = await db
      .select()
      .from(tasks)
      .where(eq(tasks.userId, USER_ID));
    expect(taskRows.filter((task) => task.kind === "one_off")).toHaveLength(89);
    expect(taskRows.filter((task) => task.kind === "routine")).toHaveLength(6);

    const [routine] = await db
      .select()
      .from(routines)
      .where(eq(routines.userId, USER_ID));
    expect(routine.title).toBe("ENGLISH Daily Practice");
    const variants = await db
      .select()
      .from(routineVariants)
      .where(eq(routineVariants.routineId, routine.id));
    expect(variants).toHaveLength(6);

    const second = await DataSeedService.seedCurriculum(
      USERNAME,
      ENGLISH_ART_EXPRESSION_SEED,
    );
    expect(second.status).toBe("skipped");

    const finalRows = await db
      .select({ id: tasks.id })
      .from(tasks)
      .where(eq(tasks.userId, USER_ID));
    expect(finalRows).toHaveLength(95);
  });
});
