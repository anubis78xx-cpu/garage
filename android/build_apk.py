"""Builds the APK of Garage into dist/.

    python android/build_apk.py

Needs JDK 17 and Gradle 8.11 (JAVA_HOME and "gradle" in the PATH, or both unpacked in
%LOCALAPPDATA%/Android), and the Android SDK (ANDROID_HOME, or android/local.properties).
"""
import json
import os
import re
import shutil
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
TOOLS = os.path.join(os.environ.get("LOCALAPPDATA", ""), "Android")


def tool(prefix):
    names = sorted(os.listdir(TOOLS)) if os.path.isdir(TOOLS) else []
    return next((os.path.join(TOOLS, n) for n in names if n.startswith(prefix)), None)


def main():
    env = dict(os.environ)
    jdk, gradle = tool("jdk-17"), tool("gradle-")
    if jdk:
        env["JAVA_HOME"] = jdk
    if os.path.isdir(os.path.join(TOOLS, "Sdk")):
        env.setdefault("ANDROID_HOME", os.path.join(TOOLS, "Sdk"))
    exe = os.path.join(gradle, "bin", "gradle.bat") if gradle else shutil.which("gradle")
    if not exe:
        sys.exit("Gradle introuvable.")
    subprocess.run([exe, "-p", HERE, "assembleRelease", "-q"], check=True, env=env)
    text = open(os.path.join(HERE, "app", "build.gradle"), encoding="utf-8").read()
    version = re.search(r'versionName "([^"]+)"', text).group(1)
    os.makedirs(os.path.join(APP, "dist"), exist_ok=True)
    apk = os.path.join(APP, "dist", f"Garage-{version}.apk")
    shutil.copy2(os.path.join(HERE, "app", "build", "outputs", "apk", "release", "app-release.apk"), apk)
    print(json.dumps({"success": True, "apk": apk, "version": version}, ensure_ascii=False))


if __name__ == "__main__":
    main()
