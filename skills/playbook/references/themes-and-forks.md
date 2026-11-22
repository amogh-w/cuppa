# Themes, templates and forks

Lessons from extending other people's code: Playnite Fullscreen themes, a static-site template with an update flow, and forks of open-source apps. Entries use `entry-template.md`, newest first.

## Stay compatible with upstream by using extension points

- **Detail:** A template update overwrites every file it lists as owned (layouts, most components, the build config, helpers). Customize through user-owned places instead: component slots sorted by filename, a user stylesheet, a user scripts folder, user setup hooks, and a user-owned plugin that claims a region. If a template file truly must change, say so and list it as a known override.
- **Use it when:** customising anything that has an "update template" flow.

## Fork strategy: keep your work on a branch, expect upstream to replace it

- **Detail:** Features sent upstream may be merged, then removed and rebuilt by the author. Keep the old work on a backup branch and let `main` follow upstream plus new commits. If a maintainer does not merge outside pull requests, send ideas as issues. Read a licence before reusing another author's code or assets.

## Playnite themes: no hot reload, junction the theme, back up configs

- **Detail:** Desktop and Fullscreen are separate themes. There is no live XAML preview outside Blend or Visual Studio 2017/2019; restart Playnite after each change. Install a theme under test as a junction from `%APPDATA%\Playnite\Themes\Fullscreen\<ThemeId>` to the source folder after backing up any copy. Installing or updating replaces the whole theme directory. Never edit the built-in themes (copy them first). Close Playnite before editing `config.json` or `fullscreenConfig.json` by hand, because it rewrites them on exit, and keep backups. A script that shuts Playnite down, sets the theme and restarts takes about 8 s. XAML errors appear in `playnite.log` and `extensions.log`.

## Do not run scripts from a downloaded package

- **Detail:** A downloaded `.pthm` is a zip of third-party content: read it, do not execute it. Edit the extracted release folder when the repository holds only a manifest and images.

## Do not re-send a setting on a timer when the receiver acts on change

- **Found by:** songs stuck on one track and a trailer's song not starting
- **Detail:** Re-sending a volume every 0.4 s cut an add-on's fade-out short, and it changes songs only once the fade ends. Send a setting only when it changes. Persist a value yourself when the host never saves it, and write config at once instead of on clean exit. Follow the file actually playing, not the item under the cursor, for a now-playing line. Block controller input from reaching the page behind an add-on's window.

## Design experiments that failed

- **Detail:** Album art in a now-playing line did not fit the look; a scrolling title looked cut off, so text with trailing dots stayed. Re-measure performance after upstream fixes before taking up old performance work.

## Study before building

- **Detail:** Compare the theme against its neighbours in a checklist (what others have, what yours has, what to verify) and keep the evidence: file listings, changelogs, logs. Mark items "verify" until checked in the running app.
