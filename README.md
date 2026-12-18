# Mythstave

[Build your first world](#build-your-first-world) · [Troubleshooting](#troubleshooting) · [Development](#development) · [Deployment](#deployment)

[Open the studio](https://losova.github.io/mythstave/) · [Try a Medusa story prompt](https://losova.github.io/mythstave/?mode=story&pantheon=greek&figure=medusa&period=oceanic-renaissance&style=ink-wash)

A personal worldbuilding studio for writers, animators and visual artists. Start with your own idea or draw four cards. Develop the cast, block out shots and keep a story bible as you go.

![The four decks and the story prompt](design/studio.png)

## Build your first world

Open the studio in a browser. No installation or account is required. Choose **Start blank** if you already have a story, or try the cards below.

1. Draw from 35 pantheons, 153 figures, 35 periods and 35 visual styles. Browse any deck by name or description. Choosing a card locks it through the next shuffles until you unlock it. Each built in setting has its own fictional opening scene. Switch between Omen, Story Hook and Visual Brief.
2. Choose **Build a world** to capture the prompt. Name the world, explain what a rule costs and place the first scene. Or start with one of the three guided projects.
3. Add characters and connect them with a verb. Write scenes, rearrange their order and keep drafts in the journal.
4. Use **Sources** to separate the original account from invented details. Card summaries are starting points. The three guided figures include museum links. Check the source, cultural context and permissions before adapting a story.
5. Print the story bible or save it as Markdown. Download a JSON backup to resume on another device through **My worlds → Import backup**.

![The Last Lantern and its character connections](design/cast.png)

## From a sketch to a sequence

![Three thumbnail sketches and camera notes for The Last Lantern](design/storyboard.png)

Choose **Start blank** to build your own setting without drawing cards. In **Storyboard**, add a shot, sketch the composition, describe the action and give it a duration. Reorder shots to explore pacing. **Print storyboard** includes the drawings and shot notes.

Use **Drafts** to work through a scene, prototype a design or leave a note for tomorrow. Save a snapshot to the journal before making another pass. Journals and drafts stay out of printed and Markdown story bibles unless you opt in. JSON backups keep all your writing and drawings.

## Local storage and sharing

The app has no accounts, submission service or automatic cloud sync. Anyone using the same browser profile can see saved material. Back up before clearing site data. Storage is specific to the site and browser profile. Custom decks have a separate import and export under **Custom decks**. Previous local pulls and decks retain their storage keys.

Share copies a link with built in card IDs and the reading voice. For custom cards, copy the text instead. Shortcuts on the draw surface are Space to shuffle, S to save and C to copy.

## Troubleshooting

- **Missing world**. Return to the same site and browser profile, including the old address if you used a different host. Download a JSON backup there. On the new device, choose **My worlds → Import backup**.
- **Import refused**. Use a world backup up to 10,000,000 bytes. Markdown is for reading. Import deck files through **Custom decks**.
- **Storage blocked**. Save a backup before leaving the tab. Use a regular browser profile with site storage enabled. Keep the backup private because it includes drafts.

## Development

Use Git, Node 24 and npm. Run these commands in a terminal.

```bash
git clone https://github.com/Losova/mythstave.git
cd mythstave
npm ci --ignore-scripts
npm test
npx --no-install vite --host 127.0.0.1
```

Open the printed URL. Create a world, draw a shot and import its backup in a second profile. Stop Vite with Ctrl+C. The `#/admin` route edits local decks and provides no access control. Keep unpublished material out of the build.

## Deployment

For an authorized site at the domain root, build with `npm run build`. For the project's GitHub Pages path, check the production layout locally.

```bash
npm run build -- --base=/mythstave/
npx --no-install vite preview --host 127.0.0.1 --base=/mythstave/
```

Open `/mythstave/` on the preview server. Check images, links, `license.txt` and `notices.txt`. The [Pages workflow](.github/workflows/pages.yml) tests and publishes `dist` on main or manual dispatch.

The React components live in `src/components`, the original decks in `src/data` and the world file format, validation and exports in `src/lib/worlds.js`.

## License

The [Mythstave license](LICENSE) allows personal writing, art practice and private evaluation. Creators keep their rights in their original contributions. Software redistribution, resale, public hosting and paid client production require separate permission.

## Privacy and credits

Read the [privacy and storage guide](public/privacy.html) before working on a shared device. GitHub Pages logs visitor IP addresses. The app stores drafts locally. Keep backups somewhere safe and avoid entering confidential material.

[Third party software notices](public/notices.txt) cover bundled libraries. For corrections, permissions or privacy questions, [contact Duat Realm Studio](https://www.duatrealmstudio.com/contact).
