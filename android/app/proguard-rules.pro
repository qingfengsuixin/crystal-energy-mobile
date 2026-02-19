# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:

# React Native
-keep class com.facebook.react.** { *; }
-keep class com.facebook.hermes.** { *; }

# SQLite
-keep class org.pgsqlite.** { *; }
-keep class net.sqlcipher.** { *; }

# React Native SVG
-keep public class com.horcrux.svg.** { *; }

# React Native View Shot
-keep class fr.greweb.reactnativeviewshot.** { *; }

# React Native FS
-keep class com.rnfs.** { *; }

# React Native Share
-keep class cl.json.** { *; }
