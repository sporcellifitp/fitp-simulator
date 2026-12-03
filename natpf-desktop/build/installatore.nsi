; NATPF Simulator: installazione per Windows 10/11 a 64 bit (richiesta del 04/11/2026).
; Compilata con makensis (anche da Linux, senza wine) da natpf-desktop/scripts/costruisci.mjs, che passa:
;   VERSION (2026.1104.5)  BUILD (2026-11-04.5)  SRC (dist/win-unpacked)  ELENCO (dist/elenco.nsh: file del programma)
;   ICONA, LATO, TESTATA (grafica in build/)  OUT (eseguibile da creare)
; Fa: copia il programma in Programmi, collegamenti nel menu Start e sul desktop, regola del firewall di Windows
; «NATPF Simulator» (solo rete locale: i telefoni raggiungono il gioco), voce in «App installate» con la
; disinstallazione. I dati (certificati, impostazioni, registri) restano in %LOCALAPPDATA%\NATPF.
; Il programma di disinstallazione si scrive durante l'installazione (WriteUninstaller): niente wine per costruirlo.
; Unico eseguibile dal 07/11/2026 (niente portatile): installa la prima volta e aggiorna sopra l'installazione esistente
; (stessa cartella, senza disinstallare e senza chiedere la cartella). Aggiornamento dal gioco (natpf-desktop/src/
; aggiornamenti.mjs): il programma scarica questo file e lo avvia con «/S /AGGIORNA» (permesso di Windows), poi si
; chiude; l'installer aspetta che si chiuda, aggiorna in silenzio e riapre il gioco senza i permessi di amministratore.
Unicode true
ManifestDPIAware true
SetCompressor /SOLID lzma
SetCompressorDictSize 64

!include "MUI2.nsh"
!include "FileFunc.nsh"
!include "LogicLib.nsh"
!include "x64.nsh"
!include "WinVer.nsh"
!include "${ELENCO}"

; B79.6: due prodotti dallo stesso file (natpf-desktop/src/prodotto.mjs). costruisci.mjs passa NOME, EXE, DISINST, REGOLA,
; DATI (cartella in %LOCALAPPDATA%) e, per il programma senza stand, SENZA_STAND. Senza queste voci valgono i nomi di
; sempre, quelli di «NATPF Simulator» (la fiera): chiave di disinstallazione, regola del firewall e cartella non cambiano.
; Il generico «Tennis Simulator» ha i suoi: i due programmi si installano sullo stesso PC senza toccarsi.
; (le cinque voci si passano insieme: se manca NOME valgono tutte quelle della fiera)
!ifndef NOME
!define NOME "NATPF Simulator"
!define EXE "NATPF Simulator.exe"
!define DISINST "Disinstalla NATPF Simulator.exe"
!define REGOLA "NATPF Simulator"
!define DATI "NATPF"
!endif
!define CHIAVE "Software\Microsoft\Windows\CurrentVersion\Uninstall\${NOME}"

Name "${NOME}"
Caption "Installazione di ${NOME} ${BUILD}"
UninstallCaption "Disinstallazione di ${NOME}"
OutFile "${OUT}"
InstallDir "$PROGRAMFILES64\${NOME}"
RequestExecutionLevel admin
BrandingText "${NOME} ${BUILD}"

!define MUI_ICON "${ICONA}"
!define MUI_UNICON "${ICONA}"
!define MUI_WELCOMEFINISHPAGE_BITMAP "${LATO}"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "${LATO}"
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_RIGHT
!define MUI_HEADERIMAGE_BITMAP "${TESTATA}"
!define MUI_HEADERIMAGE_UNBITMAP "${TESTATA}"
!define MUI_ABORTWARNING

!define MUI_WELCOMEPAGE_TITLE "Installazione di ${NOME}"
; B98.3: nel prodotto per casa (SENZA_STAND) le stesse pagine con parole di tutti i giorni: niente «firewall», «certificati»
; o cartelle di sistema; la regola si crea lo stesso, qui sotto
!ifdef SENZA_STAND
!define MUI_WELCOMEPAGE_TEXT "Versione ${BUILD}.$\r$\n$\r$\nSe ${NOME} è già installato viene aggiornato: i tuoi progressi e le tue impostazioni restano.$\r$\n$\r$\nVerranno creati i collegamenti nel menu Start e sul desktop, e il gioco viene preparato per usare il telefono come racchetta sulla Wi-Fi di casa.$\r$\n$\r$\nSe ${NOME} è aperto, verrà chiuso.$\r$\n$\r$\nFai clic su Avanti per continuare."
!else
!define MUI_WELCOMEPAGE_TEXT "Versione ${BUILD}.$\r$\n$\r$\nSe ${NOME} è già installato viene aggiornato: impostazioni e certificati restano.$\r$\n$\r$\nVerranno creati i collegamenti nel menu Start e sul desktop e una regola del firewall di Windows che apre il gioco ai telefoni della rete locale (solo dispositivi della stessa rete).$\r$\n$\r$\nSe ${NOME} è aperto, verrà chiuso.$\r$\n$\r$\nFai clic su Avanti per continuare."
!endif
!insertmacro MUI_PAGE_WELCOME
; aggiornamento: la cartella è quella dell'installazione precedente, non si chiede
!define MUI_PAGE_CUSTOMFUNCTION_PRE SaltaCartella
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_TITLE "${NOME} è installato"
!ifdef SENZA_STAND
!define FINE_COMANDI "Il gioco si apre a schermo intero. F11 passa dallo schermo intero alla finestra; con il tasto destro sul gioco trovi gli altri comandi (schermo, telefono, esci)."
!else
!define FINE_COMANDI "Il gioco si apre a schermo intero sul monitor più grande (il ledwall, se collegato come monitor esteso). Con il solo mouse: tasto destro sul gioco per i comandi del programma (pannello dello stand, schermo, rete, ricarica, esci). Con una tastiera: F9 pannello, F11 schermo intero, Ctrl+Maiusc+M monitor successivo."
!endif
!ifdef SENZA_STAND
!define MUI_FINISHPAGE_TEXT "Avvialo dal collegamento sul desktop o dal menu Start.$\r$\n$\r$\n${FINE_COMANDI}"
!else
!define MUI_FINISHPAGE_TEXT "Avvialo dal collegamento sul desktop o dal menu Start.$\r$\n$\r$\n${FINE_COMANDI}$\r$\n$\r$\nCertificati e impostazioni: %LOCALAPPDATA%\${DATI} (restano anche se disinstalli)."
!endif
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_TEXT "Avvia ${NOME}"
!define MUI_FINISHPAGE_RUN_FUNCTION Avvia
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "Italian"

VIProductVersion "${VERSION}.0"
VIFileVersion "${VERSION}.0"
VIAddVersionKey /LANG=${LANG_ITALIAN} "ProductName" "${NOME}"
VIAddVersionKey /LANG=${LANG_ITALIAN} "FileDescription" "Installazione di ${NOME}"
VIAddVersionKey /LANG=${LANG_ITALIAN} "ProductVersion" "${BUILD}"
VIAddVersionKey /LANG=${LANG_ITALIAN} "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=${LANG_ITALIAN} "CompanyName" "${NOME}"
VIAddVersionKey /LANG=${LANG_ITALIAN} "LegalCopyright" "${NOME}"

; 1 se avviato dal gioco per aggiornare (/AGGIORNA); cartella dell'installazione precedente (vuota se non c'è)
Var AGGIORNA
Var PRECEDENTE

; Programma aperto (i file sarebbero bloccati): si chiude, chiedendo prima. Nell'aggiornamento dal gioco il
; programma si sta chiudendo da solo: si aspetta fino a 15 secondi prima di chiuderlo
!macro ChiudiProgramma
  nsExec::ExecToStack 'cmd.exe /c tasklist /FI "IMAGENAME eq ${EXE}" /NH | find /I "${EXE}"'
  Pop $0
  Pop $1
  ${If} $0 == 0
  ${AndIf} $AGGIORNA == 1
    DetailPrint "Attesa della chiusura di ${NOME}"
    StrCpy $2 0
    ${Do}
      Sleep 500
      nsExec::ExecToStack 'cmd.exe /c tasklist /FI "IMAGENAME eq ${EXE}" /NH | find /I "${EXE}"'
      Pop $0
      Pop $1
      IntOp $2 $2 + 1
      ${If} $0 != 0
      ${OrIf} $2 >= 30
        ${ExitDo}
      ${EndIf}
    ${Loop}
  ${EndIf}
  ${If} $0 == 0
    MessageBox MB_OKCANCEL|MB_ICONEXCLAMATION "${NOME} è aperto: per continuare verrà chiuso." /SD IDOK IDOK +2
    Abort "Annullato: ${NOME} è ancora aperto."
    DetailPrint "Chiusura di ${NOME}"
    nsExec::Exec 'taskkill /F /T /IM "${EXE}"'
    Pop $0
    Sleep 2000
  ${EndIf}
!macroend

Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "${NOME} richiede Windows 10 o 11 a 64 bit." /SD IDOK
    Abort
  ${EndIf}
  ${IfNot} ${AtLeastBuild} 10240
    MessageBox MB_ICONSTOP "${NOME} richiede Windows 10 o 11 a 64 bit." /SD IDOK
    Abort
  ${EndIf}
  ; /AGGIORNA: aggiornamento avviato dal gioco (con /S), alla fine si riapre il gioco
  StrCpy $AGGIORNA 0
  ${GetParameters} $R0
  ClearErrors
  ${GetOptions} $R0 "/AGGIORNA" $R1
  ${IfNot} ${Errors}
    StrCpy $AGGIORNA 1
  ${EndIf}
  SetRegView 64
  ; aggiornamento: stessa cartella dell'installazione precedente
  StrCpy $PRECEDENTE ""
  ReadRegStr $0 HKLM "${CHIAVE}" "InstallLocation"
  ${If} $0 != ""
  ${AndIf} ${FileExists} "$0\${EXE}"
    StrCpy $INSTDIR $0
    StrCpy $PRECEDENTE $0
  ${EndIf}
FunctionEnd

Function SaltaCartella
  ${If} $PRECEDENTE != ""
    Abort
  ${EndIf}
FunctionEnd

; aggiornamento dal gioco finito: si riapre il gioco (senza i permessi dell'installer, tramite Esplora risorse)
Function .onInstSuccess
  ${If} $AGGIORNA == 1
    Call Avvia
  ${EndIf}
FunctionEnd

; aggiornamento dal gioco non riuscito (disco pieno, file bloccati): il gioco si è già chiuso e l'installazione è
; silenziosa, quindi un messaggio senza /SD (si vede anche con /S) che dice come riprovare; se il programma c'è ancora
; (errore prima di toglierlo) si riapre
Function .onInstFailed
  ${If} $AGGIORNA == 1
    MessageBox MB_ICONSTOP "Aggiornamento di ${NOME} non riuscito (spazio sul disco o file bloccati?).$\r$\n$\r$\nImpostazioni e certificati sono conservati. Per riprovare apri a mano l'installer scaricato:$\r$\n$EXEPATH"
    ${If} ${FileExists} "$INSTDIR\${EXE}"
      Call Avvia
    ${EndIf}
  ${EndIf}
FunctionEnd

; avvio dalla pagina finale senza i permessi di amministratore dell'installazione (lo apre Esplora risorse)
Function Avvia
  Exec '"$WINDIR\explorer.exe" "$INSTDIR\${EXE}"'
FunctionEnd

Section "${NOME}"
  SectionIn RO
  SetRegView 64
  SetShellVarContext all
  !insertmacro ChiudiProgramma
  ; versione precedente nella stessa cartella: via i suoi file (solo quelli del programma), poi i nuovi
  ${If} ${FileExists} "$INSTDIR\${EXE}"
    DetailPrint "Aggiornamento della versione precedente"
    !insertmacro RimuoviProgramma
  ${EndIf}
  SetOutPath "$INSTDIR"
  ; con /S un file che non si scrive viene saltato (scelta predefinita «Ignora») e resta l'errore: l'installazione
  ; si ferma (.onInstFailed avvisa) invece di lasciare un programma a metà senza dirlo
  ClearErrors
  File /r "${SRC}/*"
  WriteUninstaller "$INSTDIR\${DISINST}"
  ${If} ${Errors}
  ${OrIfNot} ${FileExists} "$INSTDIR\${EXE}"
    Abort "Copia dei file non riuscita."
  ${EndIf}

  CreateShortCut "$SMPROGRAMS\${NOME}.lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\${EXE}" 0
  CreateShortCut "$DESKTOP\${NOME}.lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\${EXE}" 0

  ; firewall: HTTPS del gioco (8443), pagina del certificato (8081), WebRTC dei telefoni; solo dalla rete locale
  DetailPrint "Regola del firewall di Windows «${REGOLA}» (solo rete locale)"
  ; via anche le regole legate all'eseguibile: se qualcuno ha premuto «Annulla» sull'avviso del firewall, Windows ha
  ; creato regole di blocco, che vincono su quelle che consentono
  nsExec::ExecToLog 'netsh advfirewall firewall delete rule name="${REGOLA}"'
  Pop $0
  nsExec::ExecToLog 'netsh advfirewall firewall delete rule name=all program="$INSTDIR\${EXE}"'
  Pop $0
  nsExec::ExecToLog 'netsh advfirewall firewall add rule name="${REGOLA}" dir=in action=allow program="$INSTDIR\${EXE}" enable=yes profile=any remoteip=localsubnet'
  Pop $0
  ${If} $0 != 0
!ifdef SENZA_STAND
    MessageBox MB_ICONEXCLAMATION "Il gioco è installato, ma il collegamento dei telefoni non è stato preparato (codice $0).$\r$\nSe il telefono non si collega: tasto destro sul gioco → Rete per i telefoni → Ripara il collegamento." /SD IDOK
!else
    MessageBox MB_ICONEXCLAMATION "Regola del firewall non creata (codice $0).$\r$\nIl gioco funziona; per i telefoni, nel programma: tasto destro sul gioco → Rete per i telefoni → Apri la rete ai telefoni." /SD IDOK
!endif
  ${EndIf}

  WriteRegStr HKLM "${CHIAVE}" "DisplayName" "${NOME}"
  WriteRegStr HKLM "${CHIAVE}" "DisplayVersion" "${BUILD}"
  WriteRegStr HKLM "${CHIAVE}" "Publisher" "${NOME}"
  WriteRegStr HKLM "${CHIAVE}" "DisplayIcon" '"$INSTDIR\${EXE}",0'
  WriteRegStr HKLM "${CHIAVE}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKLM "${CHIAVE}" "UninstallString" '"$INSTDIR\${DISINST}"'
  WriteRegStr HKLM "${CHIAVE}" "QuietUninstallString" '"$INSTDIR\${DISINST}" /S'
  WriteRegDWORD HKLM "${CHIAVE}" "NoModify" 1
  WriteRegDWORD HKLM "${CHIAVE}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  WriteRegDWORD HKLM "${CHIAVE}" "EstimatedSize" "$0"
SectionEnd

Section "Uninstall"
  SetRegView 64
  SetShellVarContext all
  !insertmacro ChiudiProgramma
  DetailPrint "Regola del firewall «${REGOLA}»: via"
  nsExec::ExecToLog 'netsh advfirewall firewall delete rule name="${REGOLA}"'
  Pop $0
  nsExec::ExecToLog 'netsh advfirewall firewall delete rule name=all program="$INSTDIR\${EXE}"'
  Pop $0
  Delete "$SMPROGRAMS\${NOME}.lnk"
  Delete "$DESKTOP\${NOME}.lnk"
  !insertmacro RimuoviProgramma
  Delete "$INSTDIR\${DISINST}"
  RMDir "$INSTDIR"
  DeleteRegKey HKLM "${CHIAVE}"
SectionEnd
