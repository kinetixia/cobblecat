# Privacy

streetsmith has no telemetry, account or key.

- `fetch` downloads public Overture Maps and Mapterhorn files from Amazon S3. The server sees your IP address and which parts of the files you ask for, which can show the area you chose. No game files are sent.
- `list` and `build` work offline. `view` runs a server that only this computer can reach.
- The map, your cards and the model are saved in `.streetsmith/` in your project, which git ignores. Delete the folder to remove them.
- In Claude Code, your messages and the command output are handled under your Claude Code settings.
