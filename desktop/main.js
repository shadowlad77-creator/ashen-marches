const {app,BrowserWindow,Menu,shell,dialog,ipcMain}=require('electron');
let mainWin=null;
const path=require('path');
// Updates: on start, look for a newer release on GitHub, download it quietly,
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
    autoUpdater.on('update-available',info=>send({state:'downloading',version:info.version,percent:0}));
    autoUpdater.on('download-progress',p=>send({state:'downloading',version:upState.version,percent:p.percent}));
    autoUpdater.on('update-downloaded',info=>{
      send({state:'ready',version:info.version});
      if(uiReady)return;
      const opts={type:'info',title:'Ashen Marches',buttons:['Restart now','Later'],defaultId:0,cancelId:1,noLink:true,
        message:'A new version of Ashen Marches ('+info.version+') is ready.',
        detail:'Restart now to play it. If you\'re in the middle of a battle, pick Later: the update installs by itself when you close the game, and you\'ll have it next time.'};
      const ask=(mainWin&&!mainWin.isDestroyed())?dialog.showMessageBox(mainWin,opts):dialog.showMessageBox(opts);
      ask.then(r=>{if(r.response===0)autoUpdater.quitAndInstall(true,true);}).catch(()=>{});
    });
    autoUpdater.checkForUpdates().catch(()=>{});
  }catch(e){}
}
/* the game opens full screen; if the player leaves full screen with F11, the next start remembers that */
const fs_=require('fs'),prefFile=()=>path.join(app.getPath('userData'),'window.json');
const loadPref=()=>{try{return JSON.parse(fs_.readFileSync(prefFile(),'utf8'));}catch(e){return {};}};
const savePref=p=>{try{fs_.writeFileSync(prefFile(),JSON.stringify(Object.assign(loadPref(),p)));}catch(e){}};
function open(){
  const full=loadPref().full!==false;
  const win=mainWin=new BrowserWindow({width:1280,height:800,fullscreen:full,minWidth:800,minHeight:500,backgroundColor:'#120a06',title:'Ashen Marches',
    icon:path.join(__dirname,'build','icon.png'),autoHideMenuBar:true,
    webPreferences:{contextIsolation:true,sandbox:true,nodeIntegration:false,backgroundThrottling:false,preload:path.join(__dirname,'preload.js')}});
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname,'game','index.html'));
  // F11 toggles full screen, as players expect from a PC game
  win.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&i.key==='F11'){const f=!win.isFullScreen();win.setFullScreen(f);savePref({full:f});e.preventDefault();}});
  // links (such as the share link) open in the player's own browser
  win.webContents.setWindowOpenHandler(({url})=>{if(/^https?:/.test(url))shell.openExternal(url);return{action:'deny'};});
  win.webContents.on('will-navigate',(e,url)=>{if(/^https?:/.test(url)){e.preventDefault();shell.openExternal(url);}});
}
app.whenReady().then(()=>{open();checkForUpdates();});
app.on('window-all-closed',()=>app.quit());
