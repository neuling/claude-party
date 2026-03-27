// Write a status message at the bottom of the terminal without disrupting output.
// Saves cursor, moves to last row, clears line, writes message, restores cursor.
function showStatus(msg) {
  const rows = process.stdout.rows || 24;
  process.stdout.write(
    `\x1b7\x1b[${rows};1H\x1b[2K${msg}\x1b8`
  );
}

module.exports = { showStatus };
