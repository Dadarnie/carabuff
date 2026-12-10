using System.Linq;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEngine;

// M9 Android build. Run: Unity -batchmode -quit -projectPath game -buildTarget Android -executeMethod BuildApk.Run
// Output: game/Builds/carabuff.apk (ARM64 for phones + x86_64 for the emulator). Package app.carabuff.game, so it
// installs next to the web-wrapped app (app.carabuff) without replacing it.
public static class BuildApk
{
    public static void Run()
    {
        PlayerSettings.companyName = "Carabuff"; PlayerSettings.productName = "Carabuff";
        PlayerSettings.SetApplicationIdentifier(UnityEditor.Build.NamedBuildTarget.Android, "app.carabuff.game");
        PlayerSettings.bundleVersion = "0.9.0"; PlayerSettings.Android.bundleVersionCode = 9;
        PlayerSettings.SetScriptingBackend(UnityEditor.Build.NamedBuildTarget.Android, ScriptingImplementation.IL2CPP);
        PlayerSettings.Android.targetArchitectures = AndroidArchitecture.ARM64 | AndroidArchitecture.X86_64;
        Debug.Log("ARCH " + PlayerSettings.Android.targetArchitectures);
        PlayerSettings.Android.minSdkVersion = AndroidSdkVersions.AndroidApiLevel26;
        PlayerSettings.defaultInterfaceOrientation = UIOrientation.Portrait;
        PlayerSettings.Android.forceInternetPermission = true; // family server
        var icon = AssetDatabase.LoadAssetAtPath<Texture2D>("Assets/Resources/Icons/house.png");
        if (icon) PlayerSettings.SetIcons(UnityEditor.Build.NamedBuildTarget.Unknown, new[] { icon }, IconKind.Any);
        EditorUserBuildSettings.buildAppBundle = false;
        var scenes = EditorBuildSettings.scenes.Where(s => s.enabled).Select(s => s.path).ToArray();
        if (scenes.Length == 0) // the game builds itself in code (Town.Boot), so an empty start scene is all a build needs
        {
            System.IO.Directory.CreateDirectory("Assets/Scenes");
            var sc = UnityEditor.SceneManagement.EditorSceneManager.NewScene(UnityEditor.SceneManagement.NewSceneSetup.EmptyScene);
            UnityEditor.SceneManagement.EditorSceneManager.SaveScene(sc, "Assets/Scenes/Main.unity");
            EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene("Assets/Scenes/Main.unity", true) };
            scenes = new[] { "Assets/Scenes/Main.unity" };
        }
        var r = BuildPipeline.BuildPlayer(new BuildPlayerOptions { scenes = scenes, locationPathName = "Builds/carabuff.apk", target = BuildTarget.Android, options = BuildOptions.None });
        Debug.Log($"BUILD {r.summary.result} {r.summary.totalSize / 1048576} MB, {r.summary.totalErrors} errors, scenes: {string.Join(",", scenes)}");
        if (r.summary.result != BuildResult.Succeeded) EditorApplication.Exit(1);
    }
}
