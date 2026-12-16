; Ashen Marches Lite: the game files plus a shortcut that opens them in Microsoft Edge's app window (no tabs, no address bar).
Unicode true
SetCompressor /SOLID lzma
!include "MUI2.nsh"
!include "WordFunc.nsh"
!define APP "Ashen Marches"
!define VER "1.0.1"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\AshenMarchesLite"
Name "${APP}"
OutFile "Ashen-Marches-Lite-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\AshenMarches"
RequestExecutionLevel user
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_FUNCTION PlayNow
!define MUI_FINISHPAGE_RUN_TEXT "Play Ashen Marches now"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
VIProductVersion "${VER}.0"
VIAddVersionKey "ProductName" "${APP}"
VIAddVersionKey "FileDescription" "${APP} installer"
VIAddVersionKey "FileVersion" "${VER}"
VIAddVersionKey "ProductVersion" "${VER}"
VIAddVersionKey "LegalCopyright" ""
Var EDGE
Var URL

Function FindEdge
  ReadRegStr $EDGE HKLM "Software\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe" ""
  StrCmp $EDGE "" 0 +2
  ReadRegStr $EDGE HKCU "Software\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe" ""
  StrCmp $EDGE "" 0 +2
  StrCpy $EDGE "$PROGRAMFILES32\Microsoft\Edge\Application\msedge.exe"
  IfFileExists $EDGE +2 0
  StrCpy $EDGE ""
  ${WordReplace} "$INSTDIR\game\index.html" "\" "/" "+" $URL
  StrCpy $URL "file:///$URL"
FunctionEnd

Function PlayNow
  StrCmp $EDGE "" 0 +3
  ExecShell "open" "$INSTDIR\game\index.html"
  Return
  Exec '"$EDGE" --app="$URL" --window-size=1280,800'
FunctionEnd

!macro Link where
  StrCmp $EDGE "" 0 +3
  CreateShortcut "${where}" "$INSTDIR\game\index.html" "" "$INSTDIR\icon.ico" 0
  Goto +2
  CreateShortcut "${where}" "$EDGE" '--app="$URL" --window-size=1280,800' "$INSTDIR\icon.ico" 0
!macroend

Section "Install"
  SetOutPath "$INSTDIR"
  File /r "game"
  File "icon.ico"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  Call FindEdge
  CreateDirectory "$SMPROGRAMS\${APP}"
  !insertmacro Link "$SMPROGRAMS\${APP}\${APP}.lnk"
  !insertmacro Link "$DESKTOP\${APP}.lnk"
  CreateShortcut "$SMPROGRAMS\${APP}\Uninstall ${APP}.lnk" "$INSTDIR\Uninstall.exe"
  WriteRegStr HKCU "${UNKEY}" "DisplayName" "${APP}"
  WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "${VER}"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "${UNKEY}" "InstallLocation" "$INSTDIR"
  WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  Delete "$DESKTOP\${APP}.lnk"
  RMDir /r "$SMPROGRAMS\${APP}"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${UNKEY}"
SectionEnd
