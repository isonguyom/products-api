
const pool = require("./db");

async function publishEvent(event) {
  // Simulate publishing to an external message broker.
  console.log("Publishing event:");
  console.log({
    id: event.id,
    type: event.event_type,
    payload: event.payload,
  });
}

async function processOutbox() {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `SELECT id, event_type, payload
       FROM outbox_events
       WHERE status = 'pending'
       ORDER BY created_at, id
       FOR UPDATE SKIP LOCKED
       LIMIT 10`
    );

    for (const event of result.rows) {
      await publishEvent(event);

      await client.query(
        `UPDATE outbox_events
         SET status = 'published',
             attempts = attempts + 1,
             published_at = NOW()
         WHERE id = $1`,
        [event.id]
      );
    }

    await client.query("COMMIT");

    console.log(`Processed ${result.rowCount} event(s).`);
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("Outbox processing failed:", error.message);
    throw error;
  } finally {
    client.release();
  }
}

processOutbox()
  .then(() => pool.end())
  .catch(async () => {
    await pool.end();
    process.exitCode = 1;
  });
