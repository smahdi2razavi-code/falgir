// دسترسی به مخازن
// سرور Maven گوگل (dl.google.com) برای برخی کشورها از جمله ایران بسته است و هنگام Gradle Sync
// خطای «could not resolve plugin artifact 'com.android.application...'» می‌دهد.
// وقتی falgir.useMirror در gradle.properties برابر true باشد، اول از میرور استفاده می‌شود
// و اگر پیدا نشد سراغ خود گوگل می‌رود.
val useMirror = (extra.properties["falgir.useMirror"] as String? ?: "true").toBoolean()

pluginManagement {
    val mirror = (extra.properties["falgir.useMirror"] as String? ?: "true").toBoolean()
    repositories {
        if (mirror) {
            maven {
                name = "GoogleMirror"
                url = uri("https://maven.aliyun.com/repository/google")
            }
        }
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        if (useMirror) {
            maven {
                name = "GoogleMirror"
                url = uri("https://maven.aliyun.com/repository/google")
            }
        }
        google()
        mavenCentral()
    }
}

rootProject.name = "Falgir"
include(":app")
