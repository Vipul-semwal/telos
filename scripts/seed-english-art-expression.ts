import { connection } from "../src/infrastructure/database/client";
import { ENGLISH_ART_EXPRESSION_SEED } from "../src/modules/data-seed/fixtures/english-art-expression";
import { DataSeedService } from "../src/modules/data-seed/service";

const TARGET_USERNAME = "vipul";

async function run() {
  if (process.env.SEED_ENGLISH_CURRICULUM !== "true") {
    console.log(
      "English curriculum seed disabled; set SEED_ENGLISH_CURRICULUM=true to enable it.",
    );
    return;
  }

  console.log(
    `Checking one-time English curriculum seed for user "${TARGET_USERNAME}" under "${ENGLISH_ART_EXPRESSION_SEED.target?.disciplineTitle}".`,
  );
  const result = await DataSeedService.seedCurriculum(
    TARGET_USERNAME,
    ENGLISH_ART_EXPRESSION_SEED,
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
    console.error("English curriculum seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await connection.end();
  });
