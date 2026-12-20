'use strict'

// Adds "Recipe Grabber" to the iOS Share sheet: a Share Extension target
// (ShareViewController.swift, ported from tether's OpenCollabShare) that turns
// the shared reel into recipegrabber://share?text=… and opens the app. The
// app does the rest. ios/ is generated (CNG), so the target is added here
// rather than by hand in Xcode.

const fs = require('fs')
const path = require('path')
const { withDangerousMod, withXcodeProject } = require('expo/config-plugins')

const NAME = 'RecipeGrabberShare'
const SOURCES = ['ShareViewController.swift']
const DEPLOYMENT_TARGET = '16.4'

function infoPlist(displayName, version, build) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>CFBundleDevelopmentRegion</key>
	<string>$(DEVELOPMENT_LANGUAGE)</string>
	<key>CFBundleDisplayName</key>
	<string>${displayName}</string>
	<key>CFBundleExecutable</key>
	<string>$(EXECUTABLE_NAME)</string>
	<key>CFBundleIdentifier</key>
	<string>$(PRODUCT_BUNDLE_IDENTIFIER)</string>
	<key>CFBundleInfoDictionaryVersion</key>
	<string>6.0</string>
	<key>CFBundleName</key>
	<string>$(PRODUCT_NAME)</string>
	<key>CFBundlePackageType</key>
	<string>$(PRODUCT_BUNDLE_PACKAGE_TYPE)</string>
	<key>CFBundleShortVersionString</key>
	<string>${version}</string>
	<key>CFBundleVersion</key>
	<string>${build}</string>
	<key>NSExtension</key>
	<dict>
		<key>NSExtensionAttributes</key>
		<dict>
			<key>NSExtensionActivationRule</key>
			<dict>
				<key>NSExtensionActivationSupportsText</key>
				<true/>
				<key>NSExtensionActivationSupportsWebURLWithMaxCount</key>
				<integer>1</integer>
				<key>NSExtensionActivationSupportsWebPageWithMaxCount</key>
				<integer>1</integer>
			</dict>
		</dict>
		<key>NSExtensionPointIdentifier</key>
		<string>com.apple.share-services</string>
		<key>NSExtensionPrincipalClass</key>
		<string>$(PRODUCT_MODULE_NAME).ShareViewController</string>
	</dict>
</dict>
</plist>
`
}

const withExtensionFiles = (config) =>
  withDangerousMod(config, [
    'ios',
    (config) => {
      const dir = path.join(config.modRequest.platformProjectRoot, NAME)
      fs.mkdirSync(dir, { recursive: true })
      for (const file of SOURCES) {
        fs.copyFileSync(path.join(__dirname, file), path.join(dir, file))
      }
      fs.writeFileSync(
        path.join(dir, 'Info.plist'),
        infoPlist(config.name, config.version || '1.0.0', String(config.ios?.buildNumber || '1'))
      )
      return config
    }
  ])

const withExtensionTarget = (config) =>
  withXcodeProject(config, (config) => {
    const project = config.modResults
    if (project.pbxTargetByName(NAME)) return config
    const bundleId = `${config.ios.bundleIdentifier}.share`

    // Folder group with the sources and the plist, under the project's main group.
    const group = project.addPbxGroup([...SOURCES, 'Info.plist'], NAME, NAME)
    const mainGroup = project.getFirstProject().firstProject.mainGroup
    project.addToPbxGroup(group.uuid, mainGroup)

    // addTarget('app_extension') also embeds the .appex into the app (Copy
    // Files → PlugIns) and makes the app target depend on it.
    const target = project.addTarget(NAME, 'app_extension', NAME, bundleId)
    project.addBuildPhase(SOURCES, 'PBXSourcesBuildPhase', 'Sources', target.uuid)
    project.addBuildPhase([], 'PBXResourcesBuildPhase', 'Resources', target.uuid)
    project.addBuildPhase([], 'PBXFrameworksBuildPhase', 'Frameworks', target.uuid)

    // The embed phase must copy into PlugIns and be named like Xcode's own.
    const copyPhases = project.hash.project.objects.PBXCopyFilesBuildPhase || {}
    for (const [key, phase] of Object.entries(copyPhases)) {
      if (typeof phase !== 'object' || phase.name !== '"Copy Files"') continue
      phase.name = '"Embed Foundation Extensions"'
      phase.dstSubfolderSpec = 13
      phase.dstPath = '""'
      copyPhases[`${key}_comment`] = 'Embed Foundation Extensions'
    }

    const configs = project.pbxXCBuildConfigurationSection()
    for (const entry of Object.values(configs)) {
      if (typeof entry !== 'object' || entry.buildSettings?.PRODUCT_NAME !== `"${NAME}"`) continue
      Object.assign(entry.buildSettings, {
        INFOPLIST_FILE: `${NAME}/Info.plist`,
        PRODUCT_BUNDLE_IDENTIFIER: `"${bundleId}"`,
        SWIFT_VERSION: '5.0',
        IPHONEOS_DEPLOYMENT_TARGET: DEPLOYMENT_TARGET,
        TARGETED_DEVICE_FAMILY: '"1,2"',
        CODE_SIGN_STYLE: 'Automatic',
        CLANG_ENABLE_MODULES: 'YES',
        GENERATE_INFOPLIST_FILE: 'NO',
        CURRENT_PROJECT_VERSION: String(config.ios?.buildNumber || '1'),
        MARKETING_VERSION: config.version || '1.0.0',
        SKIP_INSTALL: 'YES',
        APPLICATION_EXTENSION_API_ONLY: 'YES',
        ...(config.ios?.appleTeamId ? { DEVELOPMENT_TEAM: config.ios.appleTeamId } : {})
      })
    }
    return config
  })

module.exports = (config) => withExtensionTarget(withExtensionFiles(config))
