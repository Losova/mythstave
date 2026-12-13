# Mythstave

[Open the studio](https://losova.github.io/mythstave/) · [Try a Medusa story prompt](https://losova.github.io/mythstave/?mode=story&pantheon=greek&figure=medusa&period=oceanic-renaissance&style=ink-wash)

A worldbuilding workspace for writers, animation students and concept artists. Start with four cards and finish with an illustrated brief, a cast, a scene outline and a printable story bible.

![The four decks and the story prompt](design/studio.png)

## Build your first world

1. Draw from 35 pantheons, 153 figures, 35 periods and 35 visual styles. Browse any deck by name or description. Choosing a card locks it through the next shuffles until you unlock it. Each built in setting has its own fictional opening scene. Switch between Omen, Story Hook and Visual Brief.
2. Choose **Build a world** to capture the prompt. Name the world, explain what a rule costs and place the first scene. Or start with one of the three guided projects.
3. Add characters and connect them with a verb. Write scenes, rearrange their order and keep drafts in the journal.
4. Use **Sources** to separate the original account from invented details. Card summaries are starting points. The three guided figures include museum links. Check the source, cultural context and permissions before adapting a story.
5. Print the story bible or save it as Markdown. Download a JSON backup to resume on another device through **My worlds → Import backup**.

![The Last Lantern and its character connections](design/cast.png)

## Run a classroom exercise

Open **The last lantern**, choose **Classroom** and set a ten minute timer. Ask students to sketch three shots that communicate a change without dialogue. Swap boards. Can a peer point to the exact shot where the rule changes? Use their response to revise one pose or camera choice.

**Print blank worksheet** includes the prompt, assignment and instructor notes. The full bible and JSON include student work, feedback and the journal. Review them before sharing. The timer is for the active session.

## Local storage and sharing

The app has no accounts, submission service or automatic cloud sync. Anyone using the same browser profile can see saved material. Keep identifying information out of classroom files. Back up before clearing site data. Storage is specific to the site and browser profile. Custom decks have a separate import and export under **Custom decks**. Previous local pulls and decks retain their storage keys.

Share copies a link with built in card IDs and the reading voice. For custom cards, copy the text instead. Shortcuts on the draw surface are Space to shuffle, S to save and C to copy.

## Development

Use Node 24 and npm. Run `npm ci`, `npm run dev`, `npm test` and `npm run build`. Pages builds with `npm run build -- --base=/mythstave/` after the tests pass on main. The custom deck editor uses `#/admin` for static hosting.

The React components live in `src/components`, the original decks in `src/data` and the world file format, validation and exports in `src/lib/worlds.js`.

## License

The [Mythstave Portfolio, Personal and Classroom License](LICENSE) allows private evaluation, personal writing, classroom use and sharing credited worksheets. Creators keep their rights in their original contributions. Software redistribution, resale, public hosting and paid client production require separate permission.

## Privacy and credits

Read the [privacy and classroom guide](public/privacy.html) before working on a shared device. GitHub Pages logs visitor IP addresses. The app stores drafts locally. Avoid using student records or confidential work. Blank worksheets include instructor notes.

[Third party software notices](public/notices.txt) cover bundled libraries. For corrections, permissions or privacy questions, [contact Duat Realm Studio](https://www.duatrealmstudio.com/contact).
