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
import { MUSIC_PRODUCERS_CRAFT_SEED } from "@/modules/data-seed/fixtures/music-producers-craft";

const SUFFIX = `${Date.now()}_${Math.floor(Math.random() * 1_000_000)}`;
const USER_ID = `music-seed-${SUFFIX}`;
const USERNAME = `music_seed_${SUFFIX}`;

beforeAll(async () => {
  await db.insert(user).values({
    id: USER_ID,
    name: "Music Seed",
    email: `music-seed-${SUFFIX}@telos.internal`,
    username: USERNAME,
  });
  await db.insert(disciplines).values({
    userId: USER_ID,
    title: "Quests and Imps",
    description: "Existing creative discipline.",
  });
});

afterAll(async () => {
  await db.delete(user).where(eq(user.id, USER_ID));
});

describe("music curriculum seed", () => {
  it("creates the project, 12 tasks, 83 subtasks, and seven-day routine once", async () => {
    const first = await DataSeedService.seedCurriculum(
      USERNAME,
      MUSIC_PRODUCERS_CRAFT_SEED,
    );
    expect(first.status).toBe("seeded");
    expect(first.taskCount).toBe(12);
    expect(first.subtaskCount).toBe(83);
    expect(first.noteCount).toBe(12);
    expect(first.cardCount).toBe(0);
    expect(first.routineVariantCount).toBe(7);

    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.userId, USER_ID));
    expect(project.title).toBe("MUSIC — The Producer's Craft");

    const taskRows = await db
      .select()
      .from(tasks)
      .where(eq(tasks.userId, USER_ID));
    expect(taskRows.filter((task) => task.kind === "one_off")).toHaveLength(95);
    expect(taskRows.filter((task) => task.kind === "routine")).toHaveLength(7);

    const [routine] = await db
      .select()
      .from(routines)
      .where(eq(routines.userId, USER_ID));
    expect(routine.title).toBe("MUSIC Daily Practice");
    const variants = await db
      .select()
      .from(routineVariants)
      .where(eq(routineVariants.routineId, routine.id));
    expect(variants).toHaveLength(7);

    const second = await DataSeedService.seedCurriculum(
      USERNAME,
      MUSIC_PRODUCERS_CRAFT_SEED,
    );
    expect(second.status).toBe("skipped");

    const finalTaskRows = await db
      .select({ id: tasks.id })
      .from(tasks)
      .where(eq(tasks.userId, USER_ID));
    expect(finalTaskRows).toHaveLength(102);
  });
});
