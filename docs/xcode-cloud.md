# Configure Xcode Cloud

Create one workflow for this repository. The archive uses the shared scheme `App` in `ios/App/App.xcodeproj`.

## Set the workflow

1. Set the start condition to Branch Changes on `main`.
2. Add an Archive action for iOS. Choose scheme `App`. The scheme already archives with the Release configuration.
3. Distribute that archive to TestFlight and App Store Connect for bundle id `com.bridgeford.learningquest`. Signing is automatic. Team `C3U675BXX9` is already in the project.
4. Leave the workflow build number on the Xcode project. Do not enter a custom build number.

Do not add environment variables. Xcode Cloud sets `CI_PRIMARY_REPOSITORY_PATH` and `CI_BUILD_NUMBER`.

## What runs after clone

`ios/App/ci_scripts/ci_post_clone.sh` is the only custom script. Keep it executable. Xcode Cloud runs it after the clone and before Swift package resolution. There is no `ci_pre_xcodebuild.sh`. Resolution does not delete the web bundle, and it does not reset the build number. `cap sync` has to finish before resolution so `CapApp-SPM` can see `packages/unlock`.

A clean clone does not contain `www/`, `ios/App/App/public`, `ios/App/App/capacitor.config.json`, or `ios/App/App/config.xml`. Those paths are gitignored, and the App target copies the last three into the app. The script recreates them.

1. When Homebrew is on the machine, the script installs Node with `brew install node`. `@capacitor/cli` requires Node 22 or newer. A Linux rehearsal with Node 22 already installed skips Homebrew.
2. The script runs `npm ci` when `package-lock.json` is present, and `npm install` when it is not.
3. The script runs `npm run build:css` and `npm run sync-www`. That is the web build. It writes `www/`.
4. The script runs `npx cap sync ios`. That copies `www/` into `ios/App/App/public` and refreshes the local Swift package.
5. When `CI_BUILD_NUMBER` is set, the script sets both `CURRENT_PROJECT_VERSION` entries to that number plus 8. The committed build is 8, so cloud build 1 archives as 9. The script does not commit the edit. It does not call `agvtool`, because the project does not set `VERSIONING_SYSTEM` to Apple Generic, and `agvtool` would leave `CURRENT_PROJECT_VERSION` unchanged.

When `CI_BUILD_NUMBER` is unset, the script does not open `project.pbxproj`. Run the script that way to rehearse the npm and Capacitor steps. Generated `www/` and `ios/App/App/public` stay gitignored.
