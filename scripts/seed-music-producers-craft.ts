import { connection } from "../src/infrastructure/database/client";
import { MUSIC_PRODUCERS_CRAFT_SEED } from "../src/modules/data-seed/fixtures/music-producers-craft";
import { DataSeedService } from "../src/modules/data-seed/service";

const TARGET_USERNAME = "vipul";

async function run() {
  if (process.env.SEED_MUSIC_CURRICULUM !== "true") {
    console.log(
      "Music curriculum seed disabled; set SEED_MUSIC_CURRICULUM=true to enable it.",
    );
    return;
  }

  console.log(
    `Checking one-time music curriculum seed for user "${TARGET_USERNAME}" under "${MUSIC_PRODUCERS_CRAFT_SEED.target?.disciplineTitle}".`,
  );
  const result = await DataSeedService.seedCurriculum(
    TARGET_USERNAME,
    MUSIC_PRODUCERS_CRAFT_SEED,
  );

  if (result.status === "skipped") {
    console.log(`Seed ${result.seedKey} already completed; no changes made.`);
    return;
  }

  console.log(
    [
      `Seed ${result.seedKey} completed.`,
      `Tasks: ${result.taskCount}`,
      `Subtasks: ${result.subtaskCount}`,
      `Task Yard notes: ${result.noteCount}`,
      `Flashcards: ${result.cardCount}`,
      `Routine variants: ${result.routineVariantCount}`,
    ].join(" "),
  );
}

run()
  .catch((error) => {
    console.error("Music curriculum seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await connection.end();
  });
