// Passend zu Flutter 3.35.1 (offizielles Template): KEIN plugins-Block im Root.
// Plugin-Versionen werden in settings.gradle.kts deklariert (apply false fuer AGP/Kotlin),
// das Flutter-Gradle-Plugin kommt per includeBuild aus dem Flutter-SDK (ohne Version im App-Modul).
allprojects {
    repositories {
        google()
        mavenCentral()
    }
}

val newBuildDir: Directory =
    rootProject.layout.buildDirectory
        .dir("../../build")
        .get()
rootProject.layout.buildDirectory.value(newBuildDir)

subprojects {
    val newSubprojectBuildDir: Directory = newBuildDir.dir(project.name)
    project.layout.buildDirectory.value(newSubprojectBuildDir)
}
subprojects {
    project.evaluationDependsOn(":app")
}

tasks.register<Delete>("clean") {
    delete(rootProject.layout.buildDirectory)
}
