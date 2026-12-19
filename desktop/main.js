const {app,BrowserWindow,Menu,shell,dialog,ipcMain,screen}=require('electron');
let mainWin=null;
const path=require('path');
// Updates: on start, every 10 minutes and when the window comes back into focus, look for a newer release on GitHub, download it quietly,
// then ask the player whether to restart now or let it install when they close the game.
// The game page shows the news on its title screen (preload.js); an older page that cannot falls back to a plain dialog.
let upState={state:'none'},uiReady=false;
const send=s=>{upState=s;if(mainWin&&!mainWin.isDestroyed())mainWin.webContents.send('update-state',s);};
ipcMain.on('update-ui-ready',()=>{uiReady=true;send(upState);});
function checkForUpdates(){
  if(!app.isPackaged)return;
  try{
    const {autoUpdater}=require('electron-updater');
    ipcMain.on('update-restart',()=>{if(upState.state==='ready')autoUpdater.quitAndInstall(true,true);});
    autoUpdater.autoDownload=true;
    autoUpdater.autoInstallOnAppQuit=true;
    autoUpdater.on('error',()=>{}); // offline, or no release reachable: just play the installed version
    autoUpdater.on('update-available',info=>{if(upState.state==='ready'&&upState.version===info.version)return;send({state:'downloading',version:info.version,percent:0});});
    autoUpdater.on('download-progress',p=>upState.state==='ready'?0:send({state:'downloading',version:upState.version,percent:p.percent}));
    autoUpdater.on('update-downloaded',info=>{
      const again=upState.state==='ready'&&upState.version===info.version;
      send({state:'ready',version:info.version});if(again)return;
      if(uiReady)return;
      const opts={type:'info',title:'Ashen Marches',buttons:['Restart now','Later'],defaultId:0,cancelId:1,noLink:true,
        message:'A new version of Ashen Marches ('+info.version+') is ready.',
        detail:'Restart now to play it. If you\'re in the middle of a battle, pick Later: the update installs by itself when you close the game, and you\'ll have it next time.'};
      const ask=(mainWin&&!mainWin.isDestroyed())?dialog.showMessageBox(mainWin,opts):dialog.showMessageBox(opts);
      ask.then(r=>{if(r.response===0)autoUpdater.quitAndInstall(true,true);}).catch(()=>{});
    });
    // keep looking while the game is open, so every new release downloads and offers a restart, not just the first
    let lastCheck=0;
    const check=()=>{if(upState.state==='downloading')return;lastCheck=Date.now();autoUpdater.checkForUpdates().catch(()=>{});};
    check();
    setInterval(check,10*60*1000);
    app.on('browser-window-focus',()=>{if(Date.now()-lastCheck>3*60*1000)check();});
  }catch(e){}
}
/* the game opens full screen; if the player leaves full screen with F11, the next start remembers that */
const fs_=require('fs'),prefFile=()=>path.join(app.getPath('userData'),'window.json');
const loadPref=()=>{try{return JSON.parse(fs_.readFileSync(prefFile(),'utf8'));}catch(e){return {};}};
const savePref=p=>{try{fs_.writeFileSync(prefFile(),JSON.stringify(Object.assign(loadPref(),p)));}catch(e){}};
/* in full screen the mouse stays on the game's screen (Windows), so it can't drift onto a second monitor.
   Alt+Tab, the Windows key or leaving full screen with F11 lets it go. */
let clip=null;
if(process.platform==='win32'){try{const koffi=require('koffi'),user32=koffi.load('user32.dll');
  koffi.struct('RECT',{left:'long',top:'long',right:'long',bottom:'long'});
  const ClipCursor=user32.func('bool __stdcall ClipCursor(const RECT *r)');clip=r=>ClipCursor(r);}catch(e){clip=null;}}
function lockMouse(win){
  if(!clip)return;let held=false;
  const free=()=>{if(!held)return;held=false;try{clip(null);}catch(e){}};
  const apply=()=>{try{
    if(win.isDestroyed()||!win.isFocused()||win.isMinimized()||!win.isFullScreen())return free();
    const b=screen.dipToScreenRect(win,win.getContentBounds());clip({left:b.x,top:b.y,right:b.x+b.width,bottom:b.y+b.height});held=true;}catch(e){}};
  for(const ev of ['focus','show','restore','move','resize','enter-full-screen'])win.on(ev,apply);
  for(const ev of ['blur','minimize','hide','leave-full-screen','closed'])win.on(ev,free);
  const t=setInterval(()=>{if(win.isDestroyed())return clearInterval(t);apply();},1000);   // Windows drops the clip on some system events
}
function open(){
  const full=loadPref().full!==false;
  const win=mainWin=new BrowserWindow({width:1280,height:800,fullscreen:full,minWidth:800,minHeight:500,backgroundColor:'#120a06',title:'Ashen Marches',
    icon:path.join(__dirname,'build','icon.png'),autoHideMenuBar:true,
    webPreferences:{contextIsolation:true,sandbox:true,nodeIntegration:false,backgroundThrottling:false,preload:path.join(__dirname,'preload.js')}});
  Menu.setApplicationMenu(null);
  lockMouse(win);
  win.loadFile(path.join(__dirname,'game','index.html'));
  // F11 toggles full screen, as players expect from a PC game
  win.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&i.key==='F11'){const f=!win.isFullScreen();win.setFullScreen(f);savePref({full:f});e.preventDefault();}});
  // links (such as the share link) open in the player's own browser
  win.webContents.setWindowOpenHandler(({url})=>{if(/^https?:/.test(url))shell.openExternal(url);return{action:'deny'};});
  win.webContents.on('will-navigate',(e,url)=>{if(/^https?:/.test(url)){e.preventDefault();shell.openExternal(url);}});
}
app.whenReady().then(()=>{open();checkForUpdates();});
app.on('window-all-closed',()=>app.quit());
