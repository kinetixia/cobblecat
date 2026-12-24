# Privacy

cobblecat has no telemetry, account or key.

- `fetch` downloads public Overture Maps and Mapterhorn files from Amazon S3. The server sees your IP address and which parts of the files you ask for, which can show the area you chose. No game files are sent.
- `look` asks Amazon S3 for satellite pictures and, in Poland, mapy.geoportal.gov.pl for aerial photos of the same area. With `--wms` it asks the service you name.
- `photos` asks api.panoramax.xyz and commons.wikimedia.org for pictures of the area, and downloads them from the servers they name.
- `research`, `list` and `build` work offline. The searches are made by Claude Code with its own web tools, so street and house names go to the search service. `view` runs a server that only this computer can reach.
- The map, pictures, your cards and the model are saved in `.cobblecat/` in your project, which git ignores. Delete the folder to remove them.
- In Claude Code, your messages and the command output are handled under your Claude Code settings.
